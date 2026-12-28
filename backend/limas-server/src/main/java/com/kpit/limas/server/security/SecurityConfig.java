package com.kpit.limas.server.security;

import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import jodd.util.StringUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.ClaimAccessor;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtDecoders;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.util.ObjectUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * One SecurityFilterChain per path pattern.
 */
@EnableWebSecurity
@Configuration
@EnableMethodSecurity(prePostEnabled = true)
@SuppressWarnings({ "PMD.TooManyMethods", "java:S5738" })
public class SecurityConfig {

    /** The Constant ROLES. */
    private static final String ROLES = "roles";

    /** The Constant ROLE. */
    private static final String ROLE = "ROLE_";

    /** The permissions. */
    @Value("${spring.security.oauth2.resourceserver.jwt.authorities-claim-name-permission}")
    private String permissions;

    /** The role claim. */
    @Value("${spring.security.oauth2.resourceserver.jwt.authorities-claim-name-role}")
    private String roleClaim;

    /** The configured OAuth client id used for provider-specific client roles. */
    @Value("${auth.client-id:${keycloak.clientid:}}")
    private String clientId;

    /** The provider-specific role claim, for example cognito:groups. */
    @Value("${auth.roles-claim:cognito:groups}")
    private String providerRolesClaim;

    /** The issuer uri. */
    @Value("${auth.issuer-uri:${spring.security.oauth2.resourceserver.jwt.issuer-uri}}")
    private String issuerUri;

    /** The domain name. */
    @Value("${domain.name:#{null}}")
    private String domainName;

    /** The allowed origins. */
    private final Set<String> allowedOrigins = new HashSet<>();

    /**
     * Cors configuration source.
     *
     * @return the cors configuration source
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        if (!ObjectUtils.isEmpty(domainName)) {
            allowedOrigins.add(domainName);
        }
        var cors = new CorsConfiguration();
        cors.setAllowedOrigins(List.copyOf(allowedOrigins));
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("*"));
        cors.setAllowCredentials(false);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        return source;
    }

    /**
     * Basic auth chain.
     *
     * @param http the http
     * @return the security filter chain
     * @throws Exception the exception
     */
    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    @SuppressWarnings("PMD.SignatureDeclareThrowsException")
    public SecurityFilterChain basicAuthChain(HttpSecurity http) throws Exception  {
        http.securityMatcher(new AntPathRequestMatcher("/basic/**")).csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults());

        return http.build();
    }

    /**
     * Custom token chain.
     *
     * @param http the http
     * @param customJwtFilter the custom jwt filter
     * @param rateLimitingFilter the rate limiting filter
     * @return the security filter chain
     * @throws Exception the exception
     */
    @Bean
    @Order(2)
    @SuppressWarnings("PMD.SignatureDeclareThrowsException")
    public SecurityFilterChain customTokenChain(HttpSecurity http, @Lazy Jwtfilter customJwtFilter, @Lazy RateLimitingFilter rateLimitingFilter) throws Exception {
        http.securityMatcher(new AntPathRequestMatcher("/secure/limas/api/**")).csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                .addFilterBefore(customJwtFilter, UsernamePasswordAuthenticationFilter.class).addFilterAfter(rateLimitingFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /**
     * Keycloak chain.
     *
     * @param http the http
     * @return the security filter chain
     * @throws Exception the exception
     */
    @Bean
    @Order(3)
    @SuppressWarnings("PMD.SignatureDeclareThrowsException")
    public SecurityFilterChain keycloakChain(HttpSecurity http) throws Exception {

        http.securityMatcher(new AntPathRequestMatcher("/limas/api/**"))
            .cors(Customizer.withDefaults())
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.requestMatchers(HttpMethod.OPTIONS, "/limas/api/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/limas/api/request").permitAll()
                .requestMatchers(HttpMethod.GET, "/limas/api/gdprconfig/*").permitAll()
                .requestMatchers("/limas/api/license/token/**", "/limas/api/password/reset", "/limas/api/gdprconfig", "/health", "/swagger-ui/**",
                    "/swagger-ui.html", "/v3/api-docs/**", "/webjars/**", "/actuator/**", "/admin", "/favicon.ico", "/favicon-32x32.png",
                    "/api/open-id-providers/**")
                .permitAll().anyRequest().authenticated())
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())));

        return http.build();
    }

    /**
     * Global chain.
     *
     * @param http the http
     * @return the security filter chain
     * @throws Exception the exception
     */
    @Bean
    @Order(4)
    @SuppressWarnings("PMD.SignatureDeclareThrowsException")
    public SecurityFilterChain globalChain(HttpSecurity http) throws Exception {

        http.csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.requestMatchers("/health", "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**", "/webjars/**",
                "/actuator/**", "/admin", "/favicon.ico", "/favicon-32x32.png", "/api/open-id-providers").permitAll().anyRequest().denyAll());

        return http.build();
    }

    /**
     * Jwt authentication converter.
     *
     * @return the jwt authentication converter
     */
    private JwtAuthenticationConverter jwtAuthenticationConverter() {
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            List<GrantedAuthority> authorities = new ArrayList<>();

            addRealmAuthorities(jwt, authorities);
            addClientAuthorities(jwt, authorities);
            addClaimAuthorities(jwt.getClaim(roleClaim), authorities);
            addClaimAuthorities(jwt.getClaim(providerRolesClaim), authorities);
            addPermissionAuthorities(jwt.getClaimAsStringList(permissions), authorities);

            return authorities;
        });
        return converter;
    }

    /**
     * Adds the realm authorities.
     *
     * @param jwt the jwt
     * @param authorities the authorities
     */
    private void addRealmAuthorities(ClaimAccessor jwt, List<GrantedAuthority> authorities) {
        Map<String, Object> realmAccess = jwt.getClaim("realm_access");
        if (realmAccess != null) {
            @SuppressWarnings("unchecked")
            List<String> roles = (List<String>) realmAccess.get(ROLES);
            if (roles != null) {
                roles.forEach(role -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(role))));
            }
        }
    }

    /**
     * Adds the client authorities.
     *
     * @param jwt the jwt
     * @param authorities the authorities
     */
    private void addClientAuthorities(ClaimAccessor jwt, List<GrantedAuthority> authorities) {
        Map<String, Object> resourceAccess = jwt.getClaim("resource_access");
        if (resourceAccess != null && !ObjectUtils.isEmpty(clientId) && resourceAccess.containsKey(clientId)) {
            @SuppressWarnings("unchecked")
            Map<String, Object> clientMap = (Map<String, Object>) resourceAccess.get(clientId);
            @SuppressWarnings("unchecked")
            List<String> clientRoles = (List<String>) clientMap.get(ROLES);
            if (clientRoles != null) {
                clientRoles.forEach(role -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(role))));
            }
        }
    }

    /**
     * Adds the claim authorities.
     *
     * @param claimValue the claim value
     * @param authorities the authorities
     */
    @SuppressFBWarnings(
            value = "ITC_INHERITANCE_TYPE_CHECKING",
            justification = "JWT role claims are provided either as a single string or a collection depending on issuer configuration")
    private void addClaimAuthorities(Object claimValue, List<GrantedAuthority> authorities) {
        if (claimValue instanceof Collection<?> roles) {
            roles.stream()
                .filter(String.class::isInstance)
                .map(String.class::cast)
                .forEach(role -> authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(role))));
            return;
        }

        if (claimValue instanceof String roleStr) {
            authorities.add(new SimpleGrantedAuthority(ROLE + StringUtil.toUpperCase(roleStr)));
        }
    }

    /**
     * Adds the permission authorities.
     *
     * @param permissions the permissions
     * @param authorities the authorities
     */
    private void addPermissionAuthorities(Collection<String> permissions, Collection<GrantedAuthority> authorities) {
        if (permissions == null) {
            return;
        }
        if (permissions.contains("user:create")) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }
        if (permissions.contains("user:write")) {
            authorities.add(new SimpleGrantedAuthority("ROLE_SUPERUSER"));
        }
    }

    /**
     * Keycloak jwt decoder.
     *
     * @return the jwt decoder
     */
    @Bean
    JwtDecoder keycloakJwtDecoder() {
        return JwtDecoders.fromIssuerLocation(issuerUri);
    }

    /**
     * Password encoder.
     *
     * @return the password encoder
     */
    @Bean
    public static PasswordEncoder passwordEncoder() {
        return new LimasPasswordEncoder();
    }
}
