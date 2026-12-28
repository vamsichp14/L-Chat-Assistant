package com.kpit.limas.server;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.actuate.autoconfigure.endpoint.web.CorsEndpointProperties;
import org.springframework.boot.actuate.autoconfigure.endpoint.web.WebEndpointProperties;
import org.springframework.boot.actuate.autoconfigure.web.server.ManagementPortType;
import org.springframework.boot.actuate.endpoint.ExposableEndpoint;
import org.springframework.boot.actuate.endpoint.web.EndpointLinksResolver;
import org.springframework.boot.actuate.endpoint.web.EndpointMapping;
import org.springframework.boot.actuate.endpoint.web.EndpointMediaTypes;
import org.springframework.boot.actuate.endpoint.web.ExposableWebEndpoint;
import org.springframework.boot.actuate.endpoint.web.WebEndpointsSupplier;
import org.springframework.boot.actuate.endpoint.web.annotation.ControllerEndpointsSupplier;
import org.springframework.boot.actuate.endpoint.web.annotation.ServletEndpointsSupplier;
import org.springframework.boot.actuate.endpoint.web.servlet.WebMvcEndpointHandlerMapping;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;
import org.springframework.context.annotation.Bean;
import org.springframework.core.env.Environment;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.util.StringUtils;

/**
 * The Class LimasServerApplication.
 */
@SpringBootApplication(scanBasePackages = { "com.kpit.limas" })
@EnableScheduling
public class LimasServerApplication extends SpringBootServletInitializer {

    /**
     * The main method.
     *
     * @param args the arguments
     */
    public static void main(String[] args) {
        SpringApplication.run(LimasServerApplication.class, args);
    }

    /**
     * Secret key encryptor.
     *
     * @return the string encryptor
     */
//    @SuppressFBWarnings(value = "HARD_CODE_PASSWORD", justification = "Password is hardcoded for testing purposes only and not used in production")
//    @Bean(name = "encryptorBean")
//    public StringEncryptor secretKeyEncryptor() {
//        final var encryptor = new PooledPBEStringEncryptor();
//        final var config = new SimpleStringPBEConfig();
//        config.setPassword("sedfgwefpoi3ldowe");
//        config.setAlgorithm("PBEWithMD5AndDES");
//        config.setKeyObtentionIterations("1000");
//        config.setPoolSize("1");
//        config.setProviderName("SunJCE");
//        config.setSaltGeneratorClassName("org.jasypt.salt.RandomSaltGenerator");
//        config.setStringOutputType("base64");
//        encryptor.setConfig(config);
//        return encryptor;
//    }

    /**
     * webEndpointServletHandlerMapping.
     *
     * @param webEndpointsSupplier        the raw webEndpointsSupplier
     * @param servletEndpointsSupplier    the raw servletEndpointsSupplier
     * @param controllerEndpointsSupplier the raw controllerEndpointsSupplier
     * @param endpointMediaTypes          the raw endpointMediaTypes
     * @param corsProperties              the raw corsProperties
     * @param webEndpointProperties       the raw webEndpointProperties
     * @param environment                 the raw environment
     * @return the WebMvcEndpointHandlerMapping
     */
    @Bean
    @SuppressWarnings("removal")
    public WebMvcEndpointHandlerMapping webEndpointServletHandlerMapping(WebEndpointsSupplier webEndpointsSupplier, ServletEndpointsSupplier servletEndpointsSupplier,
            ControllerEndpointsSupplier controllerEndpointsSupplier, EndpointMediaTypes endpointMediaTypes, CorsEndpointProperties corsProperties,
            WebEndpointProperties webEndpointProperties, Environment environment) {
        final List<ExposableEndpoint<?>> allEndpoints = new ArrayList<>();
        final Collection<ExposableWebEndpoint> webEndpoints = webEndpointsSupplier.getEndpoints();
        allEndpoints.addAll(webEndpoints);
        allEndpoints.addAll(servletEndpointsSupplier.getEndpoints());
        allEndpoints.addAll(controllerEndpointsSupplier.getEndpoints());
        final String basePath = webEndpointProperties.getBasePath();
        final var endpointMapping = new EndpointMapping(basePath);
        final boolean shouldRegisterLinksMapping = this.shouldRegisterLinksMapping(webEndpointProperties, environment, basePath);
        return new WebMvcEndpointHandlerMapping(endpointMapping, webEndpoints, endpointMediaTypes, corsProperties.toCorsConfiguration(),
                new EndpointLinksResolver(allEndpoints, basePath), shouldRegisterLinksMapping);
    }

    /**
     * Should register links mapping.
     *
     * @param webEndpointProperties the web endpoint properties
     * @param environment           the environment
     * @param basePath              the base path
     * @return true, if successful
     */
    private boolean shouldRegisterLinksMapping(WebEndpointProperties webEndpointProperties, Environment environment, String basePath) {
        return webEndpointProperties.getDiscovery().isEnabled() && (StringUtils.hasText(basePath) || ManagementPortType.get(environment) == ManagementPortType.DIFFERENT);
    }
}
