package com.kpit.limas.service.exception;

import java.io.Serializable;

/**
 * The Class FeatureAuthorizationException.
 */
public class FeatureAuthorizationException extends LimasException implements Serializable {

    /**
     * Instantiates a new feature authorization exception.
     *
     * @param string the string
     */
    public FeatureAuthorizationException(final String string) {
        super(string);
    }

    /**
     * Instantiates a new feature authorization exception.
     *
     * @param exception the exception
     */
    public FeatureAuthorizationException(Exception exception) {
        super(exception);
    }

    /**
     * Instantiates a new feature authorization exception.
     *
     * @param message   the message
     * @param exception the exception
     */
    public FeatureAuthorizationException(String message, Exception exception) {
        super(message, exception);
    }
}
