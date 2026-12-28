package com.kpit.limas.server.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * The Class OpenApiConfig.
 */
@Configuration
public class OpenApiConfig {
    
    /**
     * Custom open API.
     *
     * @return the open API
     */
    @Bean
    public OpenAPI customOpenApi() {
        final var securitySchemeName = "bearerAuth";
        return new OpenAPI().info(new Info().title("LIMAS API").version("2.0").description("API documentation with OAuth2 support"))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName)).components(new Components().addSecuritySchemes(securitySchemeName,
                        new SecurityScheme().name(securitySchemeName).type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}