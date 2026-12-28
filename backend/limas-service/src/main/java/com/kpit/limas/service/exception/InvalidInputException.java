package com.kpit.limas.service.exception;

import java.io.Serializable;

/**
 * The Class InvalidInputException.
 */
public class InvalidInputException extends LimasException implements Serializable {

    /**
     * Instantiates a new invalid input exception.
     *
     * @param exception the exception
     */
    public InvalidInputException(Exception exception) {
        super(exception);
    }

    /**
     * Instantiates a new invalid input exception.
     *
     * @param string the string
     */
    public InvalidInputException(String string) {
        super(string);
    }

    /**
     * Instantiates a new invalid input exception.
     *
     * @param message   the message
     * @param exception the exception
     */
    public InvalidInputException(String message, Exception exception) {
        super(message, exception);
    }
}
