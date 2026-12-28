package com.kpit.limas.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * The Class LicenseFeatureDto.
 */
public class LicenseFeatureDto {

    /** The email. */
    @NotBlank(message = "Email cannot be empty")
    protected String email;

    /** The hardware id. */
    @NotBlank(message = "Hardware id cannot be empty")
    protected String hardwareId;

    /** The feature id. */
    @NotBlank(message = "feature id cannot be empty")
    protected String featureId;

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
    public void setEmail(String email) {
        this.email = email;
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
    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    /**
     * Gets the feature id.
     *
     * @return the feature id
     */
    public String getFeatureId() {
        return featureId;
    }

    /**
     * Sets the feature id.
     *
     * @param featureId the new feature id
     */
    public void setFeatureId(String featureId) {
        this.featureId = featureId;
    }
}
