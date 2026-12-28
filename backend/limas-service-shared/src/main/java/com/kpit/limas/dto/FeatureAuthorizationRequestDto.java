package com.kpit.limas.dto;

import jakarta.validation.constraints.NotBlank;


/**
 * The Class FeatureAuthorizationRequestDto.
 *
 * @author venkatad3 DTO for validating feature authorization
 */
public class FeatureAuthorizationRequestDto extends LicenseFeatureDto {

    /** The feature version. */
    @NotBlank(message = "feature version cannot be empty")
    private String featureVersion;

    /**
     * Instantiates a new feature authorization request dto.
     */
    public FeatureAuthorizationRequestDto() {
        super();
    }

    /**
     * Instantiates a new feature authorization request dto.
     *
     * @param email the email
     * @param hardwareId the hardware id
     * @param featureId the feature id
     * @param featureVersion the feature version
     */
    public FeatureAuthorizationRequestDto(final String email, final String hardwareId, final String featureId,
            final String featureVersion) {
        super();
        this.setEmail(email);
        this.setHardwareId(hardwareId);
        this.setFeatureId(featureId);
        this.featureVersion = featureVersion;
    }

    /**
     * Gets the feature version.
     *
     * @return the feature version
     */
    public String getFeatureVersion() {
        return featureVersion;
    }

    /**
     * Sets the feature version.
     *
     * @param featureVersion the new feature version
     */
    public void setFeatureVersion(final String featureVersion) {
        this.featureVersion = featureVersion;
    }
}
