package com.kpit.limas.server.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * The Class KeycloakProperties.
 */
@Configuration
public class KeycloakProperties {

//    /** The issuer uri. */
//    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
//    private String issuerUri;
    
    @Value("${auth.openid-configuration-uri:${spring.security.oauth2.resourceserver.jwt.openid-configuration-uri}}")
    private String wellKnownUrl;

    @Value("${auth.user-info-uri:}")
    private String userInfoUrl;

    /**
     * Gets the well known url.
     *
     * @return the well known url
     */
    public String getWellKnownUrl() {
        return this.wellKnownUrl;
    }

    public String getUserInfoUrl() {
        return this.userInfoUrl;
    }
}