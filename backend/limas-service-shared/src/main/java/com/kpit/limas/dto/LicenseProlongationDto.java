package com.kpit.limas.dto;

/**
 * The Class LicenseProlongationDto.
 */
public class LicenseProlongationDto extends LicenseFeatureDto {

    /** The clientId. */
    protected String clientId;

    /**
     * Gets the clientId.
     *
     * @return the clientId
     */
    public String getClientId() {
        return clientId;
    }

    /**
     * Sets the clientId.
     *
     * @param clientId the new clientId
     */
    public void setClientId(String clientId) {
        this.clientId = clientId;
    }
}
