package com.kpit.limas.server.security;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.service.api.IsystemUserService;
import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.JWSVerifier;
import com.nimbusds.jose.crypto.ECDSAVerifier;
import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jose.jwk.ECKey;
import com.nimbusds.jose.jwk.JWK;
import com.nimbusds.jose.jwk.KeyType;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jwt.SignedJWT;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.text.ParseException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import javax.crypto.SecretKey;
import jodd.util.StringUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.ClaimAccessor;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.util.StreamUtils;


/**
 * The Class Jwtfilter.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@SuppressFBWarnings(
        value = {"SERVLET_HEADER", "SERVLET_PARAMETER"},
        justification = "This filter is responsible for validating authentication headers, request parameters and fixed JSON error bodies")
@SuppressWarnings({"PMD.TooManyMethods", "PMD.CyclomaticComplexity"})
public class Jwtfilter implements Filter {

    /** The Constant LOGGER. */
    private static final Logger LOGGER = LoggerFactory.getLogger(Jwtfilter.class);
    private static final long MAX_IAT_SKEW_SECONDS = 300;
    private static final String ROLES = "roles";
    private static final String ROLE = "ROLE_";

    /** JTI Replay Detection Cache - stores used JTI values with request context, expiration timestamp and usage counts. */
    private static final ConcurrentMap<String, Long> JTI_CACHE = new ConcurrentHashMap<>();
    private static final ConcurrentMap<String, Integer> JTI_USAGE = new ConcurrentHashMap<>();

    /**
     * Create a cache key combining JTI, method, and URI to allow retries of the same request.
     * but prevent replay of the same JTI for different requests
     */
    private String createJtiCacheKey(String jti, String method, String requestUri) {
        return jti + "|" + method.toUpperCase(Locale.ROOT) + "|" + requestUri;
    }

    /** The Constant AUTHORIZATION. */
    private static final String AUTHORIZATION = "Authorization";

    

    /** The Constant BEARER_PREFIX. */
    private static final String BEARER_PREFIX = "Bearer ";

    /** The Constant DPOP_PREFIX. */
    private static final String DPOP_PREFIX = "DPoP ";

    /** The Constant POP_SIGNATURE_HEADER. */
    private static final String POP_SIGNATURE_HEADER = "x-pop-signature";

    /** The Constant INVALID_TOKEN. */
    private static final String INVALID_TOKEN = "Invalid token";

    /** The Constant OPTIONS_METHOD. */
    private static final String OPTIONS_METHOD = "OPTIONS";

    /** The Constant INVALID_REQUEST_MSG. */
    private static final String INVALID_REQUEST_MSG = "Invalid request or response type";

    /** The Constant TOKEN_USER_ADMIN. */
    private static final String TOKEN_USER_ADMIN = "dG9rZW51c2Vy";

    // -----------------------------------------------------------------
    // Ignored endpoint constants (unchanged)
    /** The Constant IGNORE_LIMAS_API_ENDPOINT_REQUEST. */
    // -----------------------------------------------------------------
    private static final String IGNORE_LIMAS_API_ENDPOINT_REQUEST = "/limas/api/request";

    /** The Constant IGNORE_LIMAS_API_ENDPOINT_REQUEST_TOKEN. */
    private static final String IGNORE_LIMAS_API_ENDPOINT_REQUEST_TOKEN = "/limas/api/license/token";

    /** The Constant IGNORE_LIMAS_API_ENDPOINT_REQUEST_TOKEN_CLIENT. */
    private static final String IGNORE_LIMAS_API_ENDPOINT_REQUEST_TOKEN_CLIENT = "/limas/api/license/token/clientid";

    /** The Constant IGNORE_ACTUATOR_ENDPOINT_INFO. */
    private static final String IGNORE_ACTUATOR_ENDPOINT_INFO = "/actuator/info";

    /** The Constant IGNORE_ACTUATOR_ENDPOINT_HEALTH. */
    private static final String IGNORE_ACTUATOR_ENDPOINT_HEALTH = "/actuator/health";

    /** The Constant IGNORE_SWAGGER_ENDPOINT_API_DOC. */
    private static final String IGNORE_SWAGGER_ENDPOINT_API_DOC = "/v3/api-docs/swagger-config";

    /** The Constant IGNORE_SWAGGER_ENDPOINT_HTML. */
    private static final String IGNORE_SWAGGER_ENDPOINT_HTML = "/swagger-ui/index.html";

    /** The Constant SECURE_LIMAS_API_ENDPOINT_REQUEST. */
    private static final String SECURE_LIMAS_API_ENDPOINT_REQUEST = "/secure/limas/api";

    /** The Constant IGNORE_LIMAS_API_ENDPOINT_GDPRCONFIG. */
    private static final String IGNORE_LIMAS_API_ENDPOINT_GDPRCONFIG = "/limas/api/gdprconfig";

    /** Public GET-only lookup of a GDPR config by id. */
    private static final String IGNORE_LIMAS_API_ENDPOINT_GDPRCONFIG_BY_ID = "/limas/api/gdprconfig/*";

    /** The Constant IGNORE_LIMAS_API_ENDPOINT_PASSWORD_RESET. */
    private static final String IGNORE_LIMAS_API_ENDPOINT_PASSWORD_RESET = "/limas/api/password/reset";

    /** The Constant IGNORE_SWAGGER_INITIALIZER. */
    private static final String IGNORE_SWAGGER_INITIALIZER = "/swagger-ui/swagger-initializer.js";

    /** The Constant IGNORE_SWAGGER_BUNDLE. */
    private static final String IGNORE_SWAGGER_BUNDLE = "/swagger-ui/swagger-ui-bundle.js";

    /** The Constant IGNORE_SWAGGER_PRESET. */
    private static final String IGNORE_SWAGGER_PRESET = "/swagger-ui/swagger-ui-standalone-preset.js";

    /** The Constant IGNORE_SWAGGER_ALL. */
    private static final String IGNORE_SWAGGER_ALL = "/swagger-ui.html";

    /** The Constant IGNORE_FAVICON32. */
    private static final String IGNORE_FAVICON32 = "/swagger-ui/favicon-32x32.png";

    /** The Constant IGNORE_ADMIN. */
    private static final String IGNORE_ADMIN = "/v3/api-docs/springshop-admin";

    /** The Constant IGNORE_API_DOC. */
    private static final String IGNORE_API_DOC = "/v3/api-docs";

    /** The Constant IGNORE_FAVICON. */
    private static final String IGNORE_FAVICON = "/favicon.ico";

    private static final String URI_SUFFIX = ") for URI: ";

    /** The Constant IGNORED_ENDPOINTS. */
    private static final List<String> IGNORED_ENDPOINTS = Arrays.asList(IGNORE_LIMAS_API_ENDPOINT_REQUEST, IGNORE_LIMAS_API_ENDPOINT_REQUEST_TOKEN,
            IGNORE_LIMAS_API_ENDPOINT_REQUEST_TOKEN_CLIENT, IGNORE_ACTUATOR_ENDPOINT_INFO, IGNORE_ACTUATOR_ENDPOINT_HEALTH, IGNORE_SWAGGER_ENDPOINT_API_DOC,
            IGNORE_LIMAS_API_ENDPOINT_GDPRCONFIG, IGNORE_LIMAS_API_ENDPOINT_PASSWORD_RESET, IGNORE_SWAGGER_INITIALIZER, IGNORE_SWAGGER_BUNDLE, IGNORE_SWAGGER_ALL,
            IGNORE_SWAGGER_PRESET, IGNORE_FAVICON, IGNORE_ADMIN, IGNORE_API_DOC, IGNORE_FAVICON32, IGNORE_SWAGGER_ENDPOINT_HTML);

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;
    
    @Autowired
    private KeycloakTokenUtil keycloakTokenUtil;

    @Value("${auth.jwk-set-uri:${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}}")
    private String jwkSetUri;

    @Value("${auth.client-id:${keycloak.clientid:}}")
    private String clientId;

    @Value("${auth.roles-claim:cognito:groups}")
    private String providerRolesClaim;

    @Value("${auth.email-claim:email}")
    private String emailClaim;

    @Value("${auth.provider:keycloak}")
    private String authProvider;

    @Value("${security.enforceProof:false}")
    private boolean enforceProof;

    /** The path matcher. */
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    // -----------------------------------------------------------------
    // Helper – decide whether JWT processing can be skipped
    /**
     * Should skip authentication.
     *
     * @param request the request
     * @return true, if successful
     */
    // -----------------------------------------------------------------
    private boolean shouldSkipAuthentication(HttpServletRequest request) {
        String requestUri = request.getServletPath();
        String method = request.getMethod();

        // Basic auth – internal services
        final String authHeader = request.getHeader(AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Basic ") && !request.getRequestURI().contains(SECURE_LIMAS_API_ENDPOINT_REQUEST)) {
            return true;
        }

        // CORS pre‑flight
        return OPTIONS_METHOD.equalsIgnoreCase(method)
                || ("GET".equalsIgnoreCase(method) && pathMatcher.match(IGNORE_LIMAS_API_ENDPOINT_GDPRCONFIG_BY_ID, requestUri))
                || IGNORED_ENDPOINTS.stream().anyMatch(pattern -> pathMatcher.match(pattern, requestUri));
    }

    // -----------------------------------------------------------------
    // JWT validation (unchanged apart from minor refactor)
    /**
     * Handle jwt authentication.
     *
     * @param request  the request
     * @param response the response
     * @param chain    the chain
     * @throws IOException      Signals that an I/O exception has occurred.
     * @throws ServletException the servlet exception
     */
    // -----------------------------------------------------------------
    private void handleOauthAuthentication(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {

        final String authHeader = request.getHeader(AUTHORIZATION);
        if (authHeader == null) {
            LOGGER.error("Missing or invalid Authorization header for URI: {}", request.getRequestURI());
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing or invalid Authorization header");
            return;
        }

        // Bearer token OR PoP protected requests: Authorization: Bearer <access_token> + X-PoP-Signature header
        if (authHeader.startsWith(BEARER_PREFIX)) {
            handleBearerTokenAuthentication(request, response, chain, authHeader);
            return;
        }

        // DPoP protected requests: Authorization: DPoP <access_token>
        if (authHeader.startsWith(DPOP_PREFIX)) {
            final var accessToken = authHeader.substring(DPOP_PREFIX.length());
            final String dpopProof = request.getHeader("Dpop");
            if (dpopProof == null) {
                LOGGER.error("Missing or invalid DPoP proof header for URI: {}", request.getRequestURI());
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing or invalid DPoP proof header");
                return;
            }

            try {
                String verifiedJkt = verifyDpopProof(dpopProof, accessToken, request);
                if (null == verifiedJkt) {
                    LOGGER.error("DPoP proof validation failed for URI: {}", request.getRequestURI());
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid DPoP proof");
                    return;
                }

                // If DPoP proof valid, validate the access token as before
                validateDpopToken(accessToken, verifiedJkt);
                LOGGER.debug("DPoP + access token validated successfully for URI: {}", request.getRequestURI());
                chain.doFilter(request, response);
                return;
            } catch (Exception e) {
                LOGGER.error("Error validating DPoP/proof for URI: {}", request.getRequestURI(), e);
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid token or DPoP proof");
                return;
            }
        }

        LOGGER.error("Unsupported Authorization scheme for URI: {}", request.getRequestURI());
        response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unsupported Authorization scheme");
    }

    private void handleBearerTokenAuthentication(HttpServletRequest request, HttpServletResponse response, FilterChain chain, final String authHeader) throws IOException {
        final var popSignature = request.getHeader(POP_SIGNATURE_HEADER);
        if (popSignature != null) {
            // PoP-signed request
            final var accessToken = authHeader.substring(BEARER_PREFIX.length());
            try {
                validatePopToken(accessToken, popSignature, request);
                LOGGER.debug("PoP token + signature validated successfully for URI: {}", request.getRequestURI());
                chain.doFilter(request, response);
            } catch (Exception e) {
                LOGGER.error("Error validating PoP signature for URI: {}", request.getRequestURI(), e);
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid PoP signature");
            }
        } else {
            // No PoP signature present. Decide based on configuration whether plain Bearer is allowed.
            final String token = authHeader.substring(BEARER_PREFIX.length());
            if (!enforceProof) {
                try {
                    validateToken(token);
                    LOGGER.debug("Plain Bearer token validated (proof enforcement disabled) for URI: {}", request.getRequestURI());
                    chain.doFilter(request, response);
                } catch (Exception e) {
                    LOGGER.error("Invalid JWT token for URI: {}", request.getRequestURI(), e);
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, INVALID_TOKEN);
                }
            } else {
                LOGGER.error("Plain Bearer token rejected; PoP/DPoP proof required for URI: {}", request.getRequestURI());
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "PoP/DPoP proof required");
            }
        }
    }

    private void handleJwtAuthentication(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {
        final String authHeader = request.getHeader(AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith(BEARER_PREFIX)) {
            LOGGER.error("Missing or invalid Authorization header for URI: {}", request.getRequestURI());
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing or invalid Authorization header");
            return;
        }
        final String token = authHeader.substring(BEARER_PREFIX.length());
        try {
            validateJwtWithNoSignature(token);
            LOGGER.debug("Plain Bearer token validated (proof enforcement disabled) for URI: {}", request.getRequestURI());
            chain.doFilter(request, response);
        } catch (Exception e) {
            LOGGER.error("Invalid JWT token for URI: {}", request.getRequestURI(), e);
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, INVALID_TOKEN);
        }
    }

    /**
     * Validate token.
     *
     * @param token the token
     */
    private void validateToken(String token) {
        try {
            // 1. Create a decoder pointing to your Keycloak JWKS endpoint
            NimbusJwtDecoder jwtDecoder = NimbusJwtDecoder.withJwkSetUri(this.jwkSetUri).build();

            // 2. Decode & Verify signature/claims (handles AS public key automatically)
            var jwt = jwtDecoder.decode(token);

            // 4. Create Authentication for Spring Security
            extractAuthentication(jwt);
        } catch (JwtException e) {
            throw new SecurityException("Access Token signature or binding validation failed" + e.getMessage(), e);
        } catch (RuntimeException e) {
            throw new SecurityException("Unexpected runtime failure during token validation" + e.getMessage(), e);
        }
    }

    private void validateJwtWithNoSignature(String token) {
        Claims claims;
        // -----------------------------------------------------------------
        // 1️⃣ Parse & verify the signature
        // -----------------------------------------------------------------
        try {
            Claims parsed = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload();
            claims = parsed;
            LOGGER.info("Token issued at {}", claims.getIssuedAt());

        } catch (SignatureException e) {
            throw new SecurityException("Invalid JWT signature" + e.getMessage(), e);
        } catch (Exception e) {
            throw new SecurityException(INVALID_TOKEN + e.getMessage(), e);
        }

        // -----------------------------------------------------------------
        // 2️⃣ At this point the token is considered valid – add the default role
        // -----------------------------------------------------------------
        List<GrantedAuthority> authorities = new ArrayList<>();

        // default role that you asked for
        authorities.add(new SimpleGrantedAuthority("ROLE_LICENSEUSER"));

        String principal = claims.getSubject();

        Authentication authentication = new UsernamePasswordAuthenticationToken(principal, null, // credentials are already verified
            authorities); // granted authorities (includes LICENSEUSER)

        SecurityContextHolder.getContext().setAuthentication(authentication);

        LOGGER.debug("Token validated successfully – default role LICENSEUSER added for principal {}", principal);
    }

    private void validateDpopToken(String accessToken, String verifiedJkt) {
        try {
            // 1. Create a decoder pointing to your Keycloak JWKS endpoint
            NimbusJwtDecoder jwtDecoder = NimbusJwtDecoder.withJwkSetUri(this.jwkSetUri).build();

            // 2. Decode & Verify signature/claims (handles AS public key automatically)
            var jwt = jwtDecoder.decode(accessToken);

            // 3. Validate DPoP Binding (cnf.jkt)
            // Keycloak 26.x nests jkt under the 'cnf' claim
            Map<String, Object> cnf = jwt.getClaim("cnf");
            String tokenJkt = (cnf != null) ? (String) cnf.get("jkt") : null;

            if (tokenJkt == null || !tokenJkt.equals(verifiedJkt)) {
                LOGGER.error("DPoP thumbprint mismatch! Token jkt: {}, Proof jkt: {}", tokenJkt, verifiedJkt);
                throw new SecurityException("Access token not bound to DPoP key (token.jkt=" + tokenJkt + ", proof.jkt="
                        + verifiedJkt + ")");
            }
            extractAuthentication(jwt);
        } catch (JwtException e) {
            throw new SecurityException("Invalid DPoP Access Token: " + e.getMessage() + " (verifiedJkt=" + verifiedJkt + ")", e);
        }

    }

    private void extractAuthentication(Jwt jwt) {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_LICENSEUSER"));
        // Keycloak: realm roles
        Map<String, Object> realmAccess = jwt.getClaim("realm_access");
        if (realmAccess != null) {
            @SuppressWarnings("unchecked")
            List<String> roles = (List<String>) realmAccess.get(ROLES);
            if (roles != null) {
                roles.forEach(r -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(r))));
            }
        }

        // Keycloak: client roles
        Map<String, Object> resourceAccess = jwt.getClaim("resource_access");

        if (resourceAccess != null) {
            @SuppressWarnings("unchecked")
            Map<String, Object> clientMap = (Map<String, Object>) resourceAccess.get(clientId);
            if (clientMap != null) {
                @SuppressWarnings("unchecked")
                List<String> clientRoles = (List<String>) clientMap.get(ROLES);
                if (clientRoles != null) {
                    clientRoles.forEach(
                            role -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(role))));
                }
            }
        }

        // Provider-specific roles, including Cognito groups.
        getAuthoritiesForRolesClaim(jwt.getClaim(providerRolesClaim), authorities);
        getAuthoritiesForRolesClaim(jwt.getClaim(ROLES), authorities);
        // 2. Create the final Authentication object
        // Passing the 'authorities' list here is what makes hasRole() work in your controllers
        Authentication auth = new UsernamePasswordAuthenticationToken(jwt.getSubject(), null, authorities);

        // 3. Set the context
        SecurityContextHolder.getContext().setAuthentication(auth);
        String principal = jwt.getSubject();
        LOGGER.info("DPoP Token successfully validated for user: {}", principal);
    }

    private void getAuthoritiesForRolesClaim(Object rolesClaim, List<GrantedAuthority> authorities) {
        switch (rolesClaim) {
            case Collection<?> azureRoles -> azureRoles.stream().filter(String.class::isInstance).map(obj -> (String) obj)
                .forEach(role -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(role))));

            case String roleStr -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(roleStr)));
            case null -> {
            }
            default -> { /* Handle unexpected types */
            }
        }
    }

    /**
     * Check if a JTI (JWT ID) has already been used for this specific request (replay detection).
     * Allows retries of the same request (same method + URI + JTI) but prevents reuse for different requests
     * Returns false if JTI is new, true if it's a replay
     */
    private boolean isJtiReplay(String jti, String method, String requestUri) {
        if (jti == null || jti.isEmpty()) {
            return false; // No JTI, skip replay check
        }

        // Clean expired entries (older than 5 minutes) and their usage counts
        long now = System.currentTimeMillis();
        JTI_CACHE.entrySet().removeIf(entry -> {
            boolean expired = entry.getValue() < now;
            if (expired) {
                JTI_USAGE.remove(entry.getKey());
            }
            return expired;
        });

        // Create composite key: jti|method|uri
        String cacheKey = createJtiCacheKey(jti, method, requestUri);

        // Allow up to 2 uses for the same JTI+request (first try + one immediate retry)
        final var allowedUses = 2;
        int used = JTI_USAGE.getOrDefault(cacheKey, 0);
        return used >= allowedUses;
    }

    /**
     * Register a JTI as used for this specific request for the next 5 minutes.
     * Allows retries of the same request but prevents reuse for different requests
     */
    private void registerJti(String jti, String method, String requestUri) {
        if (jti == null || jti.isEmpty()) {
            return; // No JTI to register
        }
        long expirationTime = System.currentTimeMillis() + (MAX_IAT_SKEW_SECONDS * 1000);
        String cacheKey = createJtiCacheKey(jti, method, requestUri);
        JTI_CACHE.put(cacheKey, expirationTime);
        JTI_USAGE.merge(cacheKey, 1, Integer::sum);
        LOGGER.debug("JTI registered for replay protection: {} (method={}, uri={}, usage={})", jti, method, requestUri, JTI_USAGE.get(cacheKey));
    }

    /**
     * Verify DPoP proof header JWT against the access token and request.
     * Validations performed:
     * - signature verification using issuer JWKS
     * - htm matches HTTP method
     * - htu matches request URL (or endsWith request URI)
     * - ath equals base64url(SHA-256(accessToken))
     * - iat within acceptable skew (5 minutes)
     * - jti not replayed
     */
    private String verifyDpopProof(String dpopProof, String accessToken, HttpServletRequest request) {
        try {
            var proofJwt = SignedJWT.parse(dpopProof);
            JWSHeader header = proofJwt.getHeader();

            if (!verifyDpopTyp(header)) {
                LOGGER.error("DPoP proof 'typ' must be 'dpop+jwt'");
                return null;
            }

            var claims = proofJwt.getJWTClaimsSet();

            if (!validateDpopHtm(claims, request)) {
                return null;
            }
            if (!validateDpopHtu(claims, request)) {
                return null;
            }
            if (!validateDpopAth(claims, accessToken)) {
                return null;
            }
            if (!validateDpopIatAndJti(claims, request)) {
                return null;
            }

            var jwk = verifyJwk(proofJwt, header);

            if (!verifyTokenBinding(accessToken, jwk)) {
                LOGGER.error("DPoP public key does not match the thumbprint bound to the access token");
                return null;
            }
            var jkt = jwk.computeThumbprint().toString();
            LOGGER.debug("DPoP Proof validated. Computed JKT: {}", jkt);
            return jkt;
        } catch (Exception e) {
            LOGGER.error("DPoP validation exception: {}", e.getMessage());
            return null;
        }
    }

    private JWK verifyJwk(SignedJWT proofJwt, JWSHeader header) throws JOSEException {
        var jwk = header.getJWK();
        if (jwk == null) {
            LOGGER.error("DPoP proof missing 'jwk' in header");
            return null;
        }

        JWSVerifier verifier = createVerifierForJwk(jwk);
        if (verifier == null) {
            LOGGER.error("Unsupported JWK type: {}", jwk.getKeyType());
            return null;
        }

        if (!proofJwt.verify(verifier)) {
            LOGGER.error("DPoP proof signature verification failed");
            return null;
        }
        return jwk;
    }

    private boolean verifyDpopTyp(JWSHeader header) {
        try {
            return header.getType() != null && "dpop+jwt".equalsIgnoreCase(header.getType().toString());
        } catch (Exception e) {
            return false;
        }
    }

    private JWSVerifier createVerifierForJwk(JWK jwk) throws JOSEException {
        if (KeyType.RSA.equals(jwk.getKeyType())) {
            var rsaKey = (RSAKey) jwk;
            return new RSASSAVerifier(rsaKey.toRSAPublicKey());
        } else if (KeyType.EC.equals(jwk.getKeyType())) {
            var ecKey = (ECKey) jwk;
            return new ECDSAVerifier(ecKey.toECPublicKey());
        }
        return null;
    }

    private boolean validateDpopHtm(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) throws ParseException {
        var htm = claims.getStringClaim("htm");
        if (htm == null || !htm.equalsIgnoreCase(request.getMethod())) {
            LOGGER.error("DPoP HTM mismatch. Expected: {}, Got: {}", request.getMethod(), htm);
            return false;
        }
        return true;
    }

    private boolean validateDpopHtu(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) throws ParseException {
        var htu = claims.getStringClaim("htu");
        var currentUrl = request.getRequestURL().toString();
        if (htu == null) {
            LOGGER.error("DPoP proof missing 'htu' claim");
            return false;
        }
        String htuNormalized = htu;
        String currentNormalized = currentUrl;
        try {
            var htuUri = new URI(htu);
            var currUri = new URI(currentUrl);
            var htuNoQuery = new URI(htuUri.getScheme(), htuUri.getUserInfo(), htuUri.getHost(), htuUri.getPort(), htuUri.getPath(), null, null);
            var currNoQuery = new URI(currUri.getScheme(), currUri.getUserInfo(), currUri.getHost(), currUri.getPort(), currUri.getPath(), null, null);
            htuNormalized = htuNoQuery.toString();
            currentNormalized = currNoQuery.toString();
        } catch (URISyntaxException e) {
            int q = htu.indexOf('?');
            if (q > 0) {
                htuNormalized = htu.substring(0, q);
            }
            int cq = currentUrl.indexOf('?');
            if (cq > 0) {
                currentNormalized = currentUrl.substring(0, cq);
            }
        }
        if (!htuNormalized.equals(currentNormalized)) {
            LOGGER.error("DPoP HTU mismatch (normalized). Expected: {}, Got: {}. raw expected: {}, raw got: {}", currentNormalized, htuNormalized, currentUrl, htu);
            return false;
        }
        return true;
    }

    private boolean validateDpopAth(com.nimbusds.jwt.JWTClaimsSet claims, String accessToken) throws NoSuchAlgorithmException, ParseException {
        var ath = claims.getStringClaim("ath");
        if (ath == null) {
            LOGGER.error("DPoP proof missing 'ath' claim");
            return false;
        }
        var md = MessageDigest.getInstance("SHA-256");
        byte[] hashedToken = md.digest(accessToken.getBytes(StandardCharsets.US_ASCII));
        var expectedAth = Base64.getUrlEncoder().withoutPadding().encodeToString(hashedToken);
        if (!expectedAth.equals(ath)) {
            LOGGER.error("DPoP 'ath' claim does not match the provided access token");
            return false;
        }
        return true;
    }

    private boolean validateDpopIatAndJti(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) {
        Date iat = claims.getIssueTime();
        if (iat == null) {
            LOGGER.error("DPoP proof missing 'iat'");
            return false;
        }
        long now = System.currentTimeMillis() / 1000L;
        long iatSec = iat.getTime() / 1000L;
        if (Math.abs(now - iatSec) > MAX_IAT_SKEW_SECONDS) {
            LOGGER.error("DPoP proof expired or too far in future (iat: {}, now: {})", iatSec, now);
            return false;
        }

        String jti = claims.getJWTID();
        if (jti == null || jti.isEmpty()) {
            LOGGER.error("DPoP proof missing 'jti' claim");
            return false;
        }
        String method = request.getMethod();
        var uri = request.getRequestURL().toString();
        if (isJtiReplay(jti, method, uri)) {
            String cacheKey = createJtiCacheKey(jti, method, uri);
            int used = JTI_USAGE.getOrDefault(cacheKey, 0);
            LOGGER.error("DPoP proof replay detected for same request! JTI: {} (method={}, uri={}) usage={}", jti, method, uri, used);
            LOGGER.debug("Current JTI cache size: {}, usage map size: {}", JTI_CACHE.size(), JTI_USAGE.size());
            return false;
        }
        registerJti(jti, method, uri);
        return true;
    }

    private boolean verifyTokenBinding(String accessToken, JWK jwk) {
        try {
            var at = SignedJWT.parse(accessToken);
            Map<String, Object> cnf = (Map<String, Object>) at.getJWTClaimsSet().getClaim("cnf");
            if (cnf == null || !cnf.containsKey("jkt")) {
                LOGGER.error("Access token is not DPoP-bound (missing cnf/jkt)");
                return false;
            }

            String expectedJkt = (String) cnf.get("jkt");
            var actualJkt = jwk.toPublicJWK().computeThumbprint().toString();
            return actualJkt.equals(expectedJkt);
        } catch (ParseException | JOSEException e) {
            // Checked exceptions that can occur in this block
            LOGGER.warn("Token binding verification failed due to parse/algorithm error", e);
            return false;
        } catch (RuntimeException e) {
            return false;
        }
    }

    /**
     * Validate PoP token (RFC 9449).
     *
     * <p>
     * PoP binds a token to a specific key via cnf.jkt claim and signs each request.
     * Unlike DPoP, PoP uses X-PoP-Signature header containing a JWT with:
     * <ul>
     * <li>ts (timestamp)</li>
     * <li>m (HTTP method)</li>
     * <li>u (request URI)</li>
     * <li>b (request body hash, optional)</li>
     * <li>jkt (key thumbprint, must match token cnf.jkt)</li>
     * </ul>
     *
     * <p>
     * Supports both:
     * <ul>
     * <li>cnf.jkt (thumbprint) - RFC 9449 standard</li>
     * <li>cnf.jwk (full JWK) - Alternative implementation</li>
     * </ul>
     */
    private void validatePopToken(String accessToken, String popSignature, HttpServletRequest request) {
        try {
            verifyPopSignature(popSignature, request);
            NimbusJwtDecoder jwtDecoder = NimbusJwtDecoder.withJwkSetUri(this.jwkSetUri).build();
            var jwt = jwtDecoder.decode(accessToken);

            var sigJwt = SignedJWT.parse(popSignature);
            JWSHeader header = sigJwt.getHeader();
            checkJwk(request, sigJwt, header);

            var claims = sigJwt.getJWTClaimsSet();

            String tokenJkt = getTokenJktFromJwt(jwt, request);

            validatePopJktMatch(claims, tokenJkt, request);
            validatePopMethod(claims, request);
            validatePopU(claims, request);
            validatePopTs(claims, request);
            validatePopJti(claims, request);

            extractAuthentication(jwt);
            LOGGER.info("PoP token successfully validated for user: {}", jwt.getSubject());

        } catch (JOSEException | ParseException e) {
            LOGGER.error("PoP validation failed for URI: {} : {}", request != null ? request.getRequestURI() : "<unknown>", e.getMessage());
            throw new SecurityException("PoP validation error for URI: " + (request != null ? request.getRequestURI() : "<unknown>"), e);
        }
    }

    private void verifyPopSignature(String popSignature, HttpServletRequest request) {
        if (popSignature.isBlank() || !popSignature.contains(".")) {
            LOGGER.error("PoP signature header is null/empty/invalid for URI: {}", request.getRequestURI());
            throw new SecurityException("Missing or invalid X-PoP-Signature for URI: " + request.getRequestURI());
        }
    }

    private void checkJwk(HttpServletRequest request, SignedJWT sigJwt, JWSHeader header) throws JOSEException {
        var jwk = header.getJWK();
        if (jwk == null) {
            LOGGER.error("PoP signature missing 'jwk' in header for URI: {}", request.getRequestURI());
            throw new SecurityException("PoP signature missing public key for URI: " + request.getRequestURI());
        }

        veryifyJws(request, sigJwt, jwk);
    }

    /**
     * Veryify JWS.
     *
     * @param request the request
     * @param sigJwt the sig jwt
     * @param jwk the jwk
     * @throws JOSEException the JOSE exception
     */
    private void veryifyJws(HttpServletRequest request, SignedJWT sigJwt, JWK jwk) throws JOSEException {
        JWSVerifier verifier = createVerifierForJwk(jwk);
        if (verifier == null) {
            LOGGER.error("Unsupported JWK type in PoP signature for URI: {} : {}", request.getRequestURI(), jwk.getKeyType());
            throw new SecurityException("Unsupported key type in PoP signature: " + jwk.getKeyType() + " for URI: " + request.getRequestURI());
        }

        if (!sigJwt.verify(verifier)) {
            LOGGER.error("PoP signature verification failed for URI: {}", request.getRequestURI());
            throw new SecurityException("Invalid PoP signature for URI: " + request.getRequestURI());
        }
    }

    private String getTokenJktFromJwt(Jwt jwt, HttpServletRequest request) {
        Map<String, Object> cnf = jwt.getClaim("cnf");
        if (cnf == null) {
            LOGGER.error("PoP access token missing cnf claim for URI: {}", request.getRequestURI());
            throw new SecurityException("Token is not PoP-bound (missing cnf) for URI: " + request.getRequestURI());
        }

        Object jktObj = cnf.get("jkt");
        if (jktObj != null) {
            LOGGER.debug("Token has cnf.jkt binding");
            return (String) jktObj;
        }

        Object jwkObj = cnf.get("jwk");
        if (jwkObj instanceof Map<?, ?>) {
            try {
                @SuppressWarnings("unchecked")
                Map<String, Object> jwkMap = (Map<String, Object>) jwkObj;
                var tokenJwk = JWK.parse(new ObjectMapper().writeValueAsString(jwkMap));
                String tokenJkt = tokenJwk.computeThumbprint().toString();
                LOGGER.debug("Token has cnf.jwk, computed jkt: {}", tokenJkt);
                return tokenJkt;
            } catch (JsonProcessingException | ParseException | JOSEException e) {
                LOGGER.error("Failed to parse cnf.jwk from token for URI: {} : {}", request.getRequestURI(), e.getMessage());
                throw new SecurityException("Invalid cnf.jwk in token for URI: " + request.getRequestURI(), e);
            }
        }
        LOGGER.error("PoP access token missing cnf/jkt or cnf/jwk claim for URI: {}", request.getRequestURI());
        throw new SecurityException("Token is not PoP-bound (missing cnf.jkt/cnf.jwk) for URI: " + request.getRequestURI());
    }

    private void validatePopJktMatch(com.nimbusds.jwt.JWTClaimsSet claims, String tokenJkt, HttpServletRequest request) throws ParseException {
        var sigJkt = claims.getStringClaim("jkt");
        if (sigJkt == null || !sigJkt.equals(tokenJkt)) {
            LOGGER.error("PoP signature jkt mismatch for URI: {}. Token jkt: {}, Signature jkt: {}", request.getRequestURI(), tokenJkt, sigJkt);
            throw new SecurityException("PoP key binding mismatch (token.jkt=" + tokenJkt + ", sig.jkt=" + sigJkt + URI_SUFFIX + request.getRequestURI());
        }
    }

    private void validatePopMethod(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) throws ParseException {
        var m = claims.getStringClaim("m");
        if (m == null || !m.equalsIgnoreCase(request.getMethod())) {
            LOGGER.error("PoP method mismatch for URI: {}. Expected: {}, Got: {}", request.getRequestURI(), request.getMethod(), m);
            throw new SecurityException("PoP method binding mismatch (expected=" + request.getMethod() + ", got=" + m + URI_SUFFIX + request.getRequestURI());
        }
    }

    private void validatePopU(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) throws ParseException {
        var u = claims.getStringClaim("u");
        var currentUrl = request.getRequestURL().toString();
        if (u == null) {
            LOGGER.error("PoP signature missing 'u' claim for URI: {}", request.getRequestURI());
            throw new SecurityException("PoP URI binding missing for URI: " + request.getRequestURI());
        }
        String unormalized = u;
        String currentNormalized = currentUrl;
        try {
            var uuri = new URI(u);
            var currUri = new URI(currentUrl);
            var unoQuery = new URI(uuri.getScheme(), uuri.getUserInfo(), uuri.getHost(), uuri.getPort(), uuri.getPath(), null, null);
            var currNoQuery = new URI(currUri.getScheme(), currUri.getUserInfo(), currUri.getHost(), currUri.getPort(), currUri.getPath(), null, null);
            unormalized = unoQuery.toString();
            currentNormalized = currNoQuery.toString();
        } catch (URISyntaxException e) {
            int q = u.indexOf('?');
            if (q > 0) {
                unormalized = u.substring(0, q);
            }
            int cq = currentUrl.indexOf('?');
            if (cq > 0) {
                currentNormalized = currentUrl.substring(0, cq);
            }
        }
        if (!unormalized.equals(currentNormalized)) {
            LOGGER.error("PoP URI mismatch (normalized). Expected: {}, Got: {}. raw expected: {}, raw got: {}", currentNormalized, unormalized, currentUrl, u);
            throw new SecurityException("PoP URI binding mismatch (expected=" + currentNormalized + ", got=" + unormalized + URI_SUFFIX + request.getRequestURI());
        }
    }

    private void validatePopTs(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) throws ParseException {
        var ts = claims.getDateClaim("ts");
        if (ts == null) {
            LOGGER.error("PoP signature missing 'ts' claim for URI: {}", request.getRequestURI());
            throw new SecurityException("PoP signature missing timestamp for URI: " + request.getRequestURI());
        }
        long now = System.currentTimeMillis() / 1000L;
        long tsSec = ts.getTime() / 1000L;
        if (Math.abs(now - tsSec) > MAX_IAT_SKEW_SECONDS) {
            LOGGER.error("PoP signature timestamp too old or in future for URI: {} (ts: {}, now: {})", request.getRequestURI(), tsSec, now);
            throw new SecurityException("PoP signature expired or timestamp invalid (ts=" + tsSec + ", now=" + now + URI_SUFFIX + request.getRequestURI());
        }
    }

    private void validatePopJti(com.nimbusds.jwt.JWTClaimsSet claims, HttpServletRequest request) throws ParseException {
        var jti = claims.getStringClaim("jti");
        if (jti != null && !jti.isEmpty()) {
            String cacheKey = createJtiCacheKey(jti, request.getMethod(), request.getRequestURL().toString());
            if (isJtiReplay(jti, request.getMethod(), request.getRequestURL().toString())) {
                int used = JTI_USAGE.getOrDefault(cacheKey, 0);
                LOGGER.error("PoP signature replay detected for same request! JTI: {} (method={}, uri={}) usage={}", jti, request.getMethod(), request.getRequestURL(), used);
                LOGGER.debug("Current JTI cache size: {}, usage map size: {}", JTI_CACHE.size(), JTI_USAGE.size());
                throw new SecurityException("PoP signature replay detected (jti=" + jti + ", usage=" + used + URI_SUFFIX + request.getRequestURI());
            }
            registerJti(jti, request.getMethod(), request.getRequestURL().toString());
        }
    }

    /**
     * Gets the base 64 encoded secret key.
     *
     * @return the base 64 encoded secret key
     */
    private SecretKey getSigningKey() {
        SystemUser systemUser = systemUserService.findByUserName(TOKEN_USER_ADMIN);
        String auth = systemUser.getUserName() + ":" + systemUser.getPassword();
        byte[] encoded = Base64.getEncoder().encode(auth.getBytes(StandardCharsets.US_ASCII));
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(new String(encoded, StandardCharsets.UTF_8)));
    }

    // -----------------------------------------------------------------
    // Input‑sanitisation helpers
    /**
     * Are query params valid.
     *
     * @param request the request
     * @return true, if successful
     */
    // -----------------------------------------------------------------
    private boolean areQueryParamsValid(HttpServletRequest request) {
        Map<String, String[]> paramMap = request.getParameterMap();

        for (Map.Entry<String, String[]> entry : paramMap.entrySet()) {
            String[] values = entry.getValue();
            if (values != null) {
                for (String value : values) {
                    if (!XssValidationUtils.isUrlValid(value)) {
                        LOGGER.warn("Invalid query parameter detected: {} = {}", entry.getKey(), value);
                        return false;
                    }
                }
            }
        }
        return true;
    }

    // -----------------------------------------------------------------
    // 2️ Body sanitisation – this runs **before** the controller
    // -----------------------------------------------------------------
    /**
     * Reads the raw request body, validates it, and returns a new
     * {@link CachedBodyHttpServletRequest} that contains the same bytes.
     *
     * @param request  the request
     * @param response the response
     * @return a wrapped request that downstream code can read normally, or
     *         {@code null} if validation failed (the filter will have already
     *         written the error response).
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private CachedBodyHttpServletRequest validateAndWrapBody(HttpServletRequest request, HttpServletResponse response) throws IOException {

        // 1️ Read the raw bytes – StreamUtils copies the whole InputStream.
        // This **consumes** the original stream but the bytes are kept
        // in the 'rawBody' array.
        byte[] rawBody = StreamUtils.copyToByteArray(request.getInputStream());
        String bodyAsString = new String(rawBody, StandardCharsets.UTF_8);

        // 2️ Run your XSS / business‑logic validation.
        if (!XssValidationUtils.isJsonSafe(bodyAsString)) {
            LOGGER.warn("Request body failed XSS validation. Payload: {}", bodyAsString);
            sendForbidden(response, "Invalid request body.");
            return null; // stop further processing
        }

        // 3️⃣ Wrap the request with the cached body so downstream can read it.
        return new CachedBodyHttpServletRequest(request, rawBody);
    }

    private static boolean isValidEmail(String value) {
        return value != null && value.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    }

    private static String firstClaim(Map<String, String> claims, String configuredClaim, String... fallbackClaims) {
        String value = claims.get(configuredClaim);
        if (value != null && !value.isBlank()) {
            return value;
        }
        for (String claimName : fallbackClaims) {
            value = claims.get(claimName);
            if (value != null && !value.isBlank()) {
                return value;
            }
        }
        return null;
    }

    // -----------------------------------------------------------------
    // 5️⃣ Core doFilter implementation
    /**
     * Do filter.
     *
     * @param req   the req
     * @param res   the res
     * @param chain the chain
     * @throws IOException      Signals that an I/O exception has occurred.
     * @throws ServletException the servlet exception
    */
    // -----------------------------------------------------------------
    @Override
    @SuppressWarnings("PMD.CyclomaticComplexity")
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {

        // ---- 1️⃣ Basic type check -------------------------------------------------
        if (!(req instanceof HttpServletRequest) || !(res instanceof HttpServletResponse)) {
            throw new ServletException(INVALID_REQUEST_MSG + ": " + req.getClass().getName() + ", " + res.getClass().getName());
        }

        HttpServletRequest httpRequest = (HttpServletRequest) req;
        HttpServletResponse httpResponse = (HttpServletResponse) res;

        // ---- 2️⃣ Query‑parameter validation ---------------------------------------
        if (!areQueryParamsValid(httpRequest)) {
            sendForbidden(httpResponse, "Invalid query parameters.");
            return;
        }

        // ---- 3️⃣ Body validation (executed *before* the controller) ---------------
        CachedBodyHttpServletRequest wrappedRequest = validateAndWrapBody(httpRequest, httpResponse);
        if (wrappedRequest == null) {
            // validation failed – response already written inside validateAndWrapBody
            return;
        }

        // ---- 4️⃣ JWT handling (only for the protected URLs) -----------------------
        if (httpRequest.getServletPath().startsWith("/secure/limas/api/")) {
            handleJwtAuthentication(wrappedRequest, httpResponse, chain);
            return;
        }

        // Skip JWT for ignored endpoints / OPTIONS, etc.
        if (shouldSkipAuthentication(httpRequest)) {
            chain.doFilter(wrappedRequest, httpResponse);
            return;
        }

        if (!httpRequest.getServletPath().startsWith("/secure/limas/api/")) {

            Map<String, String> claims = keycloakTokenUtil.processToken(httpRequest, httpResponse);
            if (claims != null) {
                var systemUser = new SystemUser();
                String email = firstClaim(claims, emailClaim, "email", "preferred_username");
                if ("cognito".equalsIgnoreCase(authProvider)) {
                    String idToken = httpRequest.getHeader(AUTHORIZATION).substring(BEARER_PREFIX.length());
                    email = keycloakTokenUtil.extractEmailFromIdToken(idToken);
                }
                if (!isValidEmail(email)) {
                    LOGGER.warn("Authenticated token does not contain a valid email claim; system user will not be persisted");
                    chain.doFilter(wrappedRequest, httpResponse);
                    return;
                }

                // LIMAS identifies system users by email. Do not persist Cognito sub/username values as userName.
                String userName = email;
                systemUser.setUserName(userName);
                systemUser.setEmail(email);

                if (userName != null) {
                    SystemUser systemUserByUserName = systemUserService.findByUserName(userName);
                    if (systemUserByUserName == null) {
                        try {
                            systemUserService.save(systemUser);
                            LOGGER.debug("Persisted the system user with username: {}", userName);
                        } catch (Exception e) {
                            LOGGER.debug("Failed persist the system user with username : {}", userName, e);
                        }
                    }
                }
            }
            chain.doFilter(wrappedRequest, httpResponse);
            return;
        }
        // Perform OAuth authentication
        handleOauthAuthentication(wrappedRequest, httpResponse, chain);
    }

    /**
     * Send forbidden.
     *
     * @param response the response
     * @param message  the message
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private void sendForbidden(HttpServletResponse response, String message) throws IOException {
        ErrorResponse error = new ErrorResponse();
        error.setStatus(HttpStatus.FORBIDDEN.value());
        error.setMessage(message);

        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType("application/json");
        new ObjectMapper().writeValue(response.getWriter(), error);
    }

    // -----------------------------------------------------------------
    // JSON helper (unchanged)
    /**
     * Convert object to json.
     *
     * @param object the object
     * @return the string
     * @throws JsonProcessingException the json processing exception
     */
    // -----------------------------------------------------------------
    public String convertObjectToJson(Object object) throws JsonProcessingException {
        return object == null ? null : new ObjectMapper().writeValueAsString(object);
    }

    /**
     * Destroy.
     */
    @Override
    public void destroy() {
        // No resources to clean up
    }

    // -----------------------------------------------------------------
    // Simple DTO for error responses (kept from original code)
    /**
     * The Class ErrorResponse.
     */
    // -----------------------------------------------------------------
    public static class ErrorResponse {

        /** The status. */
        private int status;

        /** The message. */
        private String message;

        /**
         * Gets the status.
         *
         * @return the status
         */
        public int getStatus() {
            return status;
        }

        /**
         * Sets the status.
         *
         * @param status the new status
         */
        public void setStatus(int status) {
            this.status = status;
        }

        /**
         * Gets the message.
         *
         * @return the message
         */
        public String getMessage() {
            return message;
        }

        /**
         * Sets the message.
         *
         * @param message the new message
         */
        public void setMessage(String message) {
            this.message = message;
        }
    }
}
