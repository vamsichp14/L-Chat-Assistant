package com.kpit.limas.server.security;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigInteger;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * The Class KeycloakTokenUtil.
 */
@Component
public class KeycloakTokenUtil {

    private static final Logger LOGGER = LoggerFactory.getLogger(KeycloakTokenUtil.class);
    private static final String BEARER_PREFIX = "Bearer ";
    private static final String AUTHORIZATION = "Authorization";

    private final KeycloakProperties keycloakProperties;
    private final long jwtLeewaySeconds;
    private final String authProvider;

    /**
     * Instantiates a new keycloak token util.
     *
     * @param keycloakProperties
     *     the keycloak properties
     * @param jwtLeewaySeconds
     *     accepted clock skew while validating jwt time claims
     */
    @Autowired
    public KeycloakTokenUtil(KeycloakProperties keycloakProperties,
            @Value("${auth.jwt.allowed-clock-skew-seconds:${auth.jwt.leeway-seconds:60}}") long jwtLeewaySeconds,
            @Value("${auth.provider:keycloak}") String authProvider) {
        this.keycloakProperties = keycloakProperties;
        this.jwtLeewaySeconds = Math.max(0L, jwtLeewaySeconds);
        this.authProvider = authProvider;
    }

    /**
     * Process token.
     *
     * @param httpRequest
     *     the http request
     * @param httpResponse
     *     the http response
     * 
     * @return the map
     * 
     * @throws IOException
     *     Signals that an I/O exception has occurred.
     */
    @SuppressWarnings("PMD.ReturnEmptyCollectionRatherThanNull")
    @SuppressFBWarnings(value = "SERVLET_HEADER", justification = "Authorization header is the expected authentication input and is validated before use")
    public Map<String, String> processToken(HttpServletRequest httpRequest, HttpServletResponse httpResponse) throws IOException {
        final String authHeader = httpRequest.getHeader(AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith(BEARER_PREFIX)) {
            LOGGER.error("Missing or invalid Authorization header for URI: {}", httpRequest.getRequestURI());
            httpResponse.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing or invalid Authorization header");
            return null;
        }

        final var token = authHeader.substring(BEARER_PREFIX.length());

        try {
            // Verify and extract claims
            Map<String, String> claims = getClaimsFromToken(token);
            if ("cognito".equalsIgnoreCase(authProvider)
                    && (!claims.containsKey("email") || claims.get("email") == null || claims.get("email").isBlank())) {
                try {
                    claims.putAll(fetchUserInfoClaims(token));
                } catch (IOException exception) {
                    LOGGER.warn("Unable to retrieve user-info claims: {}", exception.getMessage());
                }
            }
            return claims;
        } catch (JWTVerificationException e) {
            LOGGER.error("Invalid token: {}", e.getMessage());
            httpResponse.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid token");
            return null; // Explicitly return null only on failure
        } catch (Exception e) {
            LOGGER.error("Unexpected error while processing token: {}", e.getMessage());
            httpResponse.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Error processing token");
            return null;
        }
    }

    public String extractEmailFromIdToken(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            return null;
        }
        try {
            return getClaimsFromToken(idToken).get("email");
        } catch (JWTVerificationException exception) {
            LOGGER.warn("Unable to validate ID token: {}", exception.getMessage());
            return null;
        }
    }

    private Map<String, String> fetchUserInfoClaims(String token) throws IOException {
        String userInfoUrl = keycloakProperties.getUserInfoUrl();
        if (userInfoUrl == null || userInfoUrl.isBlank()) {
            userInfoUrl = new JSONObject(readUrl(keycloakProperties.getWellKnownUrl())).optString("userinfo_endpoint");
        }
        if (userInfoUrl == null || userInfoUrl.isBlank()) {
            return new HashMap<>();
        }

        var connection = URI.create(userInfoUrl).toURL().openConnection();
        connection.setRequestProperty(AUTHORIZATION, BEARER_PREFIX + token);
        connection.setRequestProperty("Accept", "application/json");
        try (InputStream inputStream = connection.getInputStream()) {
            JSONObject userInfo = new JSONObject(new String(inputStream.readAllBytes(), StandardCharsets.UTF_8));
            Map<String, String> claims = new HashMap<>();
            for (String key : userInfo.keySet()) {
                Object value = userInfo.get(key);
                if (value instanceof String stringValue) {
                    claims.put(key, stringValue);
                }
            }
            return claims;
        }
    }

    private Map<String, String> getClaimsFromToken(String token) {
        final String wellKnownUrl = keycloakProperties.getWellKnownUrl();
        try {
            RSAPublicKey publicKey = fetchPublicKey(wellKnownUrl, token);
            var algorithm = Algorithm.RSA256(publicKey, null);

            JWTVerifier verifier = JWT.require(algorithm)
                    .acceptLeeway(jwtLeewaySeconds)
                    .build();
            DecodedJWT jwt = verifier.verify(token);

            Map<String, String> claims = new HashMap<>(jwt.getClaims().size());
            for (String key : jwt.getClaims().keySet()) {
                claims.put(key, jwt.getClaim(key).asString());
            }

            return claims;
        } catch (GeneralSecurityException | IOException | IllegalArgumentException e) {
            throw new JWTVerificationException("Error processing token for well-known URL: " + wellKnownUrl, e);
        }
    }

    private static RSAPublicKey fetchPublicKey(
            String wellKnownUrl,
            String token
    ) throws GeneralSecurityException, IOException {

        // 1. Decode token header to get kid
        var decodedJwt = JWT.decode(token);
        String tokenKid = decodedJwt.getKeyId();

        // 2. Fetch well-known configuration
        var config = new JSONObject(readUrl(wellKnownUrl));
        var jwksUri = config.getString("jwks_uri");

        // 3. Fetch JWKS
        var jwks = new JSONObject(readUrl(jwksUri));
        var keys = jwks.getJSONArray("keys");

        // 4. Find matching signing key
        for (var i = 0; i < keys.length(); i++) {
            var key = keys.getJSONObject(i);

            var kid = key.optString("kid");
            var x509Thumbprint = key.optString("x5t");
            var x509Sha256Thumbprint = key.optString("x5t#S256");
            var use = key.optString("use");
            var alg = key.optString("alg");

            boolean matchingKeyId = tokenKid != null
                    && (sameKeyId(tokenKid, kid)
                    || sameKeyId(tokenKid, x509Thumbprint)
                    || sameKeyId(tokenKid, x509Sha256Thumbprint));
            boolean signingKey = use.isEmpty() || "sig".equals(use);
            boolean rsaSha256Key = alg.isEmpty() || "RS256".equals(alg);

            if (matchingKeyId && signingKey && rsaSha256Key) {

                var n = key.getString("n");
                var e = key.getString("e");

                byte[] modulusBytes = Base64.getUrlDecoder().decode(n);
                byte[] exponentBytes = Base64.getUrlDecoder().decode(e);

                var modulus = new BigInteger(1, modulusBytes);
                var exponent = new BigInteger(1, exponentBytes);

                var spec =
                        new RSAPublicKeySpec(modulus, exponent);

                return (RSAPublicKey) KeyFactory
                        .getInstance("RSA")
                        .generatePublic(spec);
            }
        }

        throw new IllegalStateException(
                "No matching signing key found for kid: " + tokenKid
        );
    }
    
    private static boolean sameKeyId(String tokenKid, String jwksKid) {
        if (jwksKid == null || jwksKid.isEmpty()) {
            return false;
        }
        return normalizeKeyId(tokenKid).equals(normalizeKeyId(jwksKid));
    }

    private static String normalizeKeyId(String keyId) {
        return keyId.replace('+', '-').replace('/', '_').replace("=", "");
    }

    @SuppressFBWarnings(value = "URLCONNECTION_SSRF_FD", justification = "The URL comes from configured OIDC metadata and the linked jwks_uri")
    private static String readUrl(String urlString) throws IOException {
        try (InputStream is = URI.create(urlString).toURL().openStream()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        }
    }
}
