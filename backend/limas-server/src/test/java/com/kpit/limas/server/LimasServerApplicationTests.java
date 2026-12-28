package com.kpit.limas.server;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.azure.storage.blob.BlobServiceClient;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.boot.test.context.TestConfiguration;
import org.junit.jupiter.api.condition.DisabledIfSystemProperty;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.security.oauth2.jwt.JwtDecoder;


/**
 * The Class LimasServerApplicationTests.
 */
@DisabledIfSystemProperty(
	    named = "org.jenkinsci.plugins.pipeline.maven.reportsFolder",
	    matches = ".*jenkins.*",
	    disabledReason = "Disabled as all tests relies on class keyclok which is many time getting down due to cache"
	)
	@SpringBootTest(
	    webEnvironment = WebEnvironment.RANDOM_PORT,
	    properties = "spring.main.allow-bean-definition-overriding=true"
	)
	class LimasServerApplicationTests {

    /**
     * Context loads.
     */
    @Test
     void contextLoads() {
        assertTrue(true);
    }

    @TestConfiguration
    static class TestOverrides {

        @Bean(name = "blobServiceClient")
        @Primary
        BlobServiceClient blobServiceClient() {
            return Mockito.mock(BlobServiceClient.class);
        }

        @Bean(name = "keycloakJwtDecoder")
        @Primary
        JwtDecoder keycloakJwtDecoder() {
            return Mockito.mock(JwtDecoder.class);
        }
    }
}
