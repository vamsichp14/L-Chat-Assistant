package com.kpit.limas.service;

import java.io.IOException;
import java.util.Properties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * The Class LimasUtils.
 */
@Component
public class LimasUtils {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LimasUtils.class);

    /**
     * Gets the properties.
     *
     * @param propertyFile the property file
     * @return the properties
     */
    public Properties getProperties(final String propertyFile) {
        Properties props = null;
        props = new Properties();
        try (var inputStream = getClass().getClassLoader().getResourceAsStream(propertyFile);) {
            if (inputStream != null) {
                props.load(inputStream);
            } else {
                LOGGER.error("ElasticSearchInterceptor : property file {} not found in the classpath", propertyFile);
            }
        } catch (final IOException e) {
            LOGGER.error("Exception while reading properties file {}", propertyFile, e);
        }
        return props;
    }

    /**
     * Sanitize logger value.
     *
     * @param value the value
     * @return the string
     */
    public static String sanitizeLoggerValue(String value) {
        return value.replaceAll("[\n\r\t]", "_");
    }
}
