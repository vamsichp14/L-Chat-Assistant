package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.ProfileRoleMappingDto;
import com.kpit.limas.dto.UserProfileRoleMappingDto;
import com.kpit.limas.service.LimasUtils;
import com.kpit.limas.service.api.IlimasConnectorService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import java.nio.charset.StandardCharsets;
import java.security.KeyManagementException;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.text.MessageFormat;
import java.util.Set;
import org.apache.commons.codec.binary.Base64;
import org.apache.hc.client5.http.classic.HttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.BasicHttpClientConnectionManager;
import org.apache.hc.client5.http.socket.ConnectionSocketFactory;
import org.apache.hc.client5.http.socket.PlainConnectionSocketFactory;
import org.apache.hc.client5.http.ssl.NoopHostnameVerifier;
import org.apache.hc.client5.http.ssl.SSLConnectionSocketFactory;
import org.apache.hc.core5.http.config.Registry;
import org.apache.hc.core5.http.config.RegistryBuilder;
import org.apache.hc.core5.ssl.SSLContexts;
import org.apache.hc.core5.ssl.TrustStrategy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

/**
 * The Class LimasConnectorServiceImpl.
 */
@SuppressWarnings("java:java:S1874")
@Service
public class LimasConnectorServiceImpl implements IlimasConnectorService {

    /** The Constant LOGGER. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LimasConnectorServiceImpl.class);

    /** The Constant FORMAT_LIMAS_CONNECTOR_URL. */
    private static final MessageFormat FORMAT_LIMAS_CONNECTOR_URL = new MessageFormat("{0}{1}");

    /** The Limas connector url. */
    @Value("${limas.connector.url}")
    private String limasConnectorUrl;

    /** The profile role mgmt api. */
    @Value("${limas.connector.profile.rolemgmt.api}")
    private String profileRoleMgmtApi;

    /** The connector api user. */
    @Value("${limas.connector.api.user}")
    private String connectorApiUser;

    /** The connector api pass. */
    @Value("${limas.connector.api.password}")
    private String connectorApiPass;

    /** The rest template builder. */
    @Autowired
    private RestTemplateBuilder restTemplateBuilder;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /**
     * Update user profile role in connector.
     *
     * @param userProfileRoleMapping the user profile role mapping
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Override
    public ResponseEntity<UserProfileRoleMappingDto> updateUserProfileRoleInConnector(final UserProfileRoleMappingDto userProfileRoleMapping)
            throws LimasException {
        if (LOGGER.isInfoEnabled()) {
            LOGGER.info("Sending PUT request to limas connector for updating user profile roles {}", LimasUtils.sanitizeLoggerValue(userProfileRoleMapping.getEmail()));
        }
        var template = restTemplateBuilder.build();
        ResponseEntity<UserProfileRoleMappingDto> responseEntity = null;
        final var formattedUrl = String
                .format(FORMAT_LIMAS_CONNECTOR_URL.format(new String[] { limasConnectorUrl, profileRoleMgmtApi }), "");
        try {
            // Accept all SSL certificates if available for the server.
            final HttpComponentsClientHttpRequestFactory requestFactory = getRequestFactory();
            template = new RestTemplate(requestFactory);

            responseEntity = template.exchange(formattedUrl, HttpMethod.PUT,
                    new HttpEntity<>(userProfileRoleMapping, createBasicHeaders()), UserProfileRoleMappingDto.class);
        } catch (final RestClientException e) {
            LOGGER.error("Failed to send PUT request to limas connector for updating profile roles of user {} ",
                    userProfileRoleMapping.getEmail());
            throw new LimasException("LIMAS backend exception: Failed to update user: "
                    + userProfileRoleMapping.getEmail() + " profile roles in connector", e);
        }

        return responseEntity;
    }

    /**
     * Creates the basic headers.
     *
     * @return the http headers
     */
    private MultiValueMap<String, String> createBasicHeaders() {
        final String auth = connectorApiUser + ":" + connectorApiPass;
        final byte[] encodedAuth = Base64.encodeBase64(auth.getBytes(StandardCharsets.US_ASCII));
        final String authHeader = "Basic " + new String(encodedAuth, StandardCharsets.UTF_8);

        MultiValueMap<String, String> headers = new HttpHeaders();
        headers.add(HttpHeaders.AUTHORIZATION, authHeader);
        headers.add(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE);
        headers.add(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);
        return headers;
    }

    /**
     * Gets the request factory.
     *
     * @return the request factory
     */
    public HttpComponentsClientHttpRequestFactory getRequestFactory() {
        final var requestFactory = new HttpComponentsClientHttpRequestFactory();

        final TrustStrategy acceptingTrustStrategy = (cert, authType) -> true;

        try {
            final var sslContext = SSLContexts.custom().loadTrustMaterial(null, acceptingTrustStrategy).build();

            final var sslsf = new SSLConnectionSocketFactory(sslContext, NoopHostnameVerifier.INSTANCE);

            final Registry<ConnectionSocketFactory> socketFactoryRegistry = RegistryBuilder.<ConnectionSocketFactory>create().register("https", sslsf)
                    .register("http", new PlainConnectionSocketFactory()).build();

            final var connectionManager = new BasicHttpClientConnectionManager(socketFactoryRegistry);

            final HttpClient httpClient = HttpClients.custom().setConnectionManager(connectionManager).build();

            requestFactory.setHttpClient(httpClient);
        } catch (final NoSuchAlgorithmException | KeyStoreException | KeyManagementException e) {
            LOGGER.warn("Exception while configuring for SSL", e);
        }
        return requestFactory;
    }

    /**
     * Update U ser profile roles in limas.
     *
     * @param userProfileRoleMapping the user profile role mapping
     * @return the user
     * @throws LimasException the limas exception
     */
    @Override
    public User updateUserProfileRolesInLimas(UserProfileRoleMappingDto userProfileRoleMapping) throws LimasException {
        final User existingUser = userService.findByEmail(userProfileRoleMapping.getEmail());
        var isUserModified = false;
        for (final ProfileRoleMappingDto profileRoleMapping : userProfileRoleMapping.getProfileRoleMappingDtos()) {
            for (final License license : existingUser.getLicenses()) {
                if (profileRoleMapping.getProfileName().equalsIgnoreCase(license.getProductProfile().getName())
                        && !profileRoleMapping.getProfileRole().equalsIgnoreCase(license.getProfileRole().getName())) {
                    final ProfileRole newProfileRole = getNewProfileRole(license.getProductProfile().getProfileRoles(),
                            profileRoleMapping);
                    if (newProfileRole != null) {
                        license.setProfileRole(newProfileRole);
                        isUserModified = true;
                    }
                }
            }
        }
        if (isUserModified) {
            try {
                return userService.save(existingUser);
            } catch (final LimasException e) {
                LOGGER.error("Failed to update user profile roles in LIMAS server for user {} ",
                        userProfileRoleMapping.getEmail());
                throw new LimasException("LIMAS backend exception: Failed to update user: "
                        + userProfileRoleMapping.getEmail() + " profile roles in LIMAS server", e);
            }
        }
        return existingUser;
    }

    /**
     * Gets the new profile role.
     *
     * @param profileRoles       the profile roles
     * @param profileRoleMapping the profile role mapping
     * @return the new profile role
     */
    private ProfileRole getNewProfileRole(Set<ProfileRole> profileRoles, ProfileRoleMappingDto profileRoleMapping) {
        for (final ProfileRole profileRole : profileRoles) {
            if (profileRole.getName().equalsIgnoreCase(profileRoleMapping.getProfileRole())) {
                return profileRole;
            }
        }
        return null;
    }
}
