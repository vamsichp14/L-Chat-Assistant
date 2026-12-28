package com.kpit.limas.dto;

/**
 * The Class UpdateDto.
 */
public class UpdateDto extends FeatureUpdatesDto {

    /** The email. */
    private String email;

    /** The clientId. */
    private String clientId;

    /** The hardware id. */
    private String hardwareId;

    /**
     * Gets the email.
     *
     * @return the email
     */
    public String getEmail() {
        return email;
    }

    /**
     * Sets the email.
     *
     * @param email the new email
     */
    public void setEmail(final String email) {
        this.email = email;
    }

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
    public void setClientId(final String clientId) {
        this.clientId = clientId;
    }

    /**
     * Gets the hardware id.
     *
     * @return the hardware id
     */
    public String getHardwareId() {
        return hardwareId;
    }

    /**
     * Sets the hardware id.
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final String hardwareId) {
        this.hardwareId = hardwareId;
    }
}
