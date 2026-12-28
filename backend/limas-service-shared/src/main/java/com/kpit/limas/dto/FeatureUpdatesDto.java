package com.kpit.limas.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * The Class FeatureUpdatesDto.
 */
public class FeatureUpdatesDto {

    /** The feature id. */
    @NotBlank(message = "feature id cannot be empty")
    protected String featureId;

    /** The feature version. */
    @NotBlank(message = "feature version cannot be empty")
    protected String featureVersion;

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
