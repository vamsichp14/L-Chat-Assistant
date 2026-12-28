package com.kpit.limas.dto;

/**
 * The Class KeyResponse.
 */
public class KeyResponse {
    
    /** The symmetric key. */
    private String symmetricKey;

    /**
     * Instantiates a new key response.
     *
     * @param symmetricKey the symmetric key
     */
    public KeyResponse(String symmetricKey) {
        this.symmetricKey = symmetricKey;
    }

    /**
     * Gets the symmetric key.
     *
     * @return the symmetric key
     */
    public String getSymmetricKey() {
        return symmetricKey;
    }
}