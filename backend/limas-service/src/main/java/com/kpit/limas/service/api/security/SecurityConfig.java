package com.kpit.limas.service.api.security;

import com.kpit.limas.service.exception.LimasException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * The Class SecurityConfig.
 */
@Configuration
@EnableWebSecurity
@Profile("development")
public class SecurityConfig {
    
    
    /** The error message. */
    private String errorMessage = "Error configuring security filter chain: ";

    /**
     * Filter chain.
     *
     * @param http the http
     * @return the security filter chain
     * @throws Exception the exception
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws LimasException {
        try {
            http.csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll().requestMatchers("/resources/**")
                    .permitAll().requestMatchers("/limas/**").fullyAuthenticated().requestMatchers("/").anonymous())
                .httpBasic(Customizer.withDefaults()).logout(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
            return http.build();
        } catch (Exception e) {
            throw new LimasException(errorMessage + e.getMessage(), e);
        }

        
    }

}