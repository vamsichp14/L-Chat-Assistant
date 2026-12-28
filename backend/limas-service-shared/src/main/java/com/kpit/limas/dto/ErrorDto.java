package com.kpit.limas.dto;

/**
 * The Class ErrorDto.
 */
public class ErrorDto {

    /** The response code. */
    private Integer responseCode = 200;

    /**
     * Gets the response code.
     *
     * @return the response code
     */
    public Integer getResponseCode() {
        return responseCode;
    }

    /**
     * Sets the response code.
     *
     * @param responseCode the new response code
     */
    public void setResponseCode(Integer responseCode) {
        this.responseCode = responseCode;
    }
}
