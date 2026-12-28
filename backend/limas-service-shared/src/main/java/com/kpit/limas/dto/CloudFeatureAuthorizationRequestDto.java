package com.kpit.limas.dto;

import org.hibernate.validator.constraints.NotEmpty;

/**
 * The Class CloudFeatureAuthorizationRequestDto.
 */
public class CloudFeatureAuthorizationRequestDto {

    /** The email. */
    @SuppressWarnings("deprecation")
    @NotEmpty(message = "Email cannot be empty")
    private String email;

    /** The feature id. */
    @SuppressWarnings("deprecation")
    @NotEmpty(message = "feature id cannot be empty")
    private String featureId;

    /** The feature version. */
    @SuppressWarnings("deprecation")
    @NotEmpty(message = "feature version cannot be empty")
    private String featureVersion;

    /**
     * Instantiates a new cloud feature authorization request dto.
     */
    public CloudFeatureAuthorizationRequestDto() {
        super();
    }

    /**
     * Instantiates a new cloud feature authorization request dto.
     *
     * @param email the email
     * @param featureId the feature id
     * @param featureVersion the feature version
     */
    public CloudFeatureAuthorizationRequestDto(final String email, final String featureId,
            final String featureVersion) {
        super();
        this.email = email;
        this.featureId = featureId;
        this.featureVersion = featureVersion;
    }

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
    public void setFeatureId(final String featureId) {
        this.featureId = featureId;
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
