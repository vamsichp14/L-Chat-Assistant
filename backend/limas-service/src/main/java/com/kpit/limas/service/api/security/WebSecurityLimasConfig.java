package com.kpit.limas.service.api.security;

import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * The Class WebSecurityLimasConfig.
 */
@Configuration
@Profile("development")
public class WebSecurityLimasConfig {
    
    /**
     * User details service.
     *
     * @return the user details service
     */
    @Bean
    @Profile("development")
    protected UserDetailsService userDetailsService(IsystemUserRepository systemUserRepository) {
        return userName -> {
            final SystemUser systemUser = systemUserRepository.findByUserName(userName);
            if (systemUser != null) {
                if (Boolean.FALSE.equals(systemUser.getIsCustomerConfig())) {
                    return new User(systemUser.getUserName(), systemUser.getPassword(), systemUser.isEnabled(), systemUser.isEnabled(),
                        systemUser.isEnabled(), systemUser.isEnabled(), AuthorityUtils.createAuthorityList("SUPERUSER"));
                } else {
                    throw new UsernameNotFoundException("could not find the user '" + userName + "'");
                }
            } else {
                throw new UsernameNotFoundException("could not find the user '" + userName + "'");
            }
        };
    }

    /**
     * Cors configurer.
     *
     * @return the web mvc configurer
     */
    @Bean
    @Profile("development")
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**").allowedOrigins("http://localhost:8000").allowedMethods("GET", "DELETE", "POST", "PUT", "OPTIONS").allowedHeaders("*");
            }
        };
    }
}
