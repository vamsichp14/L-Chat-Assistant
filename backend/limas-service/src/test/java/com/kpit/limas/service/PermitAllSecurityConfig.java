package com.kpit.limas.service;

import com.azure.storage.blob.BlobServiceClient;
import org.mockito.Mockito;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

/**
 * The Class PermitAllSecurityConfig.
 */
@TestConfiguration
public class PermitAllSecurityConfig {

    /**
     * Filter chain.
     *
     * @param http the http
     * @return the security filter chain
     * @throws Exception the exception
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
            .httpBasic(Customizer.withDefaults());   // optional – keeps BasicAuth usable
        return http.build();
    }
    
    @Bean
    public BlobServiceClient blobServiceClient1() {
        // a plain Mockito mock – you can program behaviour if a test needs it
        return Mockito.mock(BlobServiceClient.class);
    }
}