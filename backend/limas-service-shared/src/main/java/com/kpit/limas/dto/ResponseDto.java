package com.kpit.limas.dto;

/**
 * The Class ResponseDto.
 */
public class ResponseDto {

    /** The message. */
    private String message;
    
    /** The data. */
    private String data;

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

    /**
     * Gets the data.
     *
     * @return the data
     */
    public String getData() {
        return data;
    }

    /**
     * Sets the data.
     *
     * @param data the new data
     */
    public void setData(final String data) {
        this.data = data;
    }

}
