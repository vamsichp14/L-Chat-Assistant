package com.kpit.limas.server.config;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class ApplicationConfig.
 */
public class ApplicationConfig {


    /** The Constant CFG_FILE_APPLICATION_CONFIG. */
    private static final String CFG_FILE_APPLICATION_CONFIG = "application.properties";

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(ApplicationConfig.class);

    /** The cfg. */
    private Properties cfg;
    
    String exception = "Error reading properties file ";

    /**
     * Instantiates a new application config.
     */
    private ApplicationConfig() {
        // read the file into props object
        try {
            loadProperties();
        } catch (final IOException e) {
            logger.warn("Error reading properties file -> ", e);
        }
    }

    /**
     * Load properties.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     */
    protected final void loadProperties() throws IOException {
        logger.info("Loading properties file {}", CFG_FILE_APPLICATION_CONFIG);

        final var properties = new Properties();
        final InputStream in = getClass().getClassLoader().getResourceAsStream(CFG_FILE_APPLICATION_CONFIG);
        try {
            properties.load(in);
            cfg = properties;
        } catch (final IOException io) {
            logger.warn("Error reading properties file {} ", CFG_FILE_APPLICATION_CONFIG);
            throw new IOException(exception, io);
        } finally {
            in.close();
        }
    }

    /**
     * Gets the property.
     *
     * @param key the key
     * @param dflt the dflt
     * @return the property
     */
    public String getProperty(final String key, final String dflt) {

        String value = cfg.getProperty(key);

        if (value == null) {
            value = cfg.getProperty(dflt);
            if (value == null) {
                return null;
            }
        }
        return value;
    }

    /**
     * Gets the property.
     *
     * @param key the key
     * @return the property
     */
    public String getProperty(final String key) {
        final String value = cfg.getProperty(key);
        if (value == null) {
            return null;
        }
        return value;
    }
}
