package com.kpit.limas.service.exception;

/**
 * The Class ErrorInfo.
 */
public class ErrorInfo {

    /** The url. */
    private String url;
    
    /** The message. */
    private String message;

    /**
     * Instantiates a new error info.
     *
     * @param url the url
     * @param message the message
     */
    public ErrorInfo(String url, String message) {
        this.url = url;
        this.message = message;
    }

    /**
     * Gets the url.
     *
     * @return the url
     */
    public String getUrl() {
        return url;
    }

    /**
     * Sets the url.
     *
     * @param url the new url
     */
    public void setUrl(String url) {
        this.url = url;
    }

    /**
     * Gets the message.
     *
     * @return the message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the message.
     *
     * @param message the new message
     */
    public void setMessage(String message) {
        this.message = message;
    }

}
