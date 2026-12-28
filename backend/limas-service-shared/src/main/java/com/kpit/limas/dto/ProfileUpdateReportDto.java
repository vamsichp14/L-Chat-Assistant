package com.kpit.limas.dto;

/**
 * The Class ProfileUpdateReportDto.
 */
public class ProfileUpdateReportDto {

    /** The profile. */
    private String profile;
    
    /** The profile role. */
    private String profileRole;
    
    /** The feature id. */
    private String featureId;
    
    /** The feature version. */
    private String featureVersion;
    
    /** The cause of failure. */
    private String causeOfFailure;
    
    /** The status. */
    private int status;

    /**
     * Gets the profile.
     *
     * @return the profile
     */
    public String getProfile() {
        return profile;
    }

    /**
     * Sets the profile.
     *
     * @param profile the new profile
     */
    public void setProfile(String profile) {
        this.profile = profile;
    }

    /**
     * Gets the profile role.
     *
     * @return the profile role
     */
    public String getProfileRole() {
        return profileRole;
    }

    /**
     * Sets the profile role.
     *
     * @param profileRole the new profile role
     */
    public void setProfileRole(String profileRole) {
        this.profileRole = profileRole;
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
    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }

    /**
     * Gets the cause of failure.
     *
     * @return the cause of failure
     */
    public String getCauseOfFailure() {
        return causeOfFailure;
    }

    /**
     * Sets the cause of failure.
     *
     * @param causeOfFailure the new cause of failure
     */
    public void setCauseOfFailure(String causeOfFailure) {
        this.causeOfFailure = causeOfFailure;
    }

    /**
     * Gets the status.
     *
     * @return the status
     */
    public int getStatus() {
        return status;
    }

    /**
     * Sets the status.
     *
     * @param status the new status
     */
    public void setStatus(int status) {
        this.status = status;
    }

}
