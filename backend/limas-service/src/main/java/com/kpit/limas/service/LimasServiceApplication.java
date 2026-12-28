package com.kpit.limas.service;

import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * The Class LimasServiceApplication.
 */
@SpringBootApplication(scanBasePackages = { "com.kpit.limas" })
@EnableScheduling
public class LimasServiceApplication {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LimasServiceApplication.class);

    /**
     * Model mapper.
     *
     * @return the model mapper
     */
    @Bean
    public ModelMapper modelMapper() {
        return new ModelMapper();
    }

    /**
     * The main method.
     *
     * @param args the arguments
     */
    public static void main(String[] args) {
        SpringApplication.run(LimasServiceApplication.class, args);
    }

    /**
     * Inits the dev.
     *
     * @param mockDataProvider the mock data provider
     * @return the command line runner
     */
    @Bean
    @Profile("development")
    CommandLineRunner initDev(final MockDataProvider mockDataProvider) {
        return (String... arg0) -> {
            LOGGER.info(
                    "\n ********************************************DEVELOPMENT MODE ON*******************************************************");
            LOGGER.info("Loading mock data");
            mockDataProvider.insertMockData();
        };
    }

    /**
     * Inits the prod.
     *
     * @param dbInitializer the db initializer
     * @return the command line runner
     */
    @Bean
    @Profile("production")
    CommandLineRunner initProd(final LimasDbInitializer dbInitializer) {
        return (String... arg0) -> {
            LOGGER.info(
                    "\n ********************************************PRODUCTION MODE ON*******************************************************");
            LOGGER.info("Loading initialization data");
            dbInitializer.initialize();
        };
    }

    /**
     * Inits the testing.
     *
     * @param mockDataProvider the mock data provider
     * @return the command line runner
     */
    @Bean
    @Profile("testing")
    CommandLineRunner initTesting(final MockDataProvider mockDataProvider) {
        return (String... arg0) -> {
            LOGGER.info(
                    "\n ********************************************TEST MODE ON*******************************************************");
            LOGGER.info("Loading mock data");
            mockDataProvider.insertMockData();

        };
    }
}
