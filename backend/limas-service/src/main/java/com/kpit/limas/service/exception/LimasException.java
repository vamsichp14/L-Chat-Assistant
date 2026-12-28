package com.kpit.limas.service.exception;

import java.io.Serializable;

/**
 * The Class LimasException.
 */
public class LimasException extends Exception implements Serializable {

    /**
     * Instantiates a new limas exception.
     *
     * @param string the string
     */
    public LimasException(final String string) {
        super(string);
    }

    /**
     * Instantiates a new limas exception.
     *
     * @param exception the exception
     */
    public LimasException(Exception exception) {
        super(exception);
    }

    /**
     * Instantiates a new limas exception.
     *
     * @param message   the message
     * @param exception the exception
     */
    public LimasException(String message, Exception exception) {
        super(message, exception);
    }

}
