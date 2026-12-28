package com.kpit.limas.dto;

/**
 * The Class ProfileFeatureContext.
 */
public class ProfileFeatureContext {

    /** The profile id. */
    long profileId;
    
    /** The feature id. */
    long featureId;

    /**
     * Gets the profile id.
     *
     * @return the profile id
     */
    public long getProfileId() {
        return profileId;
    }

    /**
     * Sets the profile id.
     *
     * @param profileId the new profile id
     */
    public void setProfileId(long profileId) {
        this.profileId = profileId;
    }

    /**
     * Gets the feature id.
     *
     * @return the feature id
     */
    public long getFeatureId() {
        return featureId;
    }

    /**
     * Sets the feature id.
     *
     * @param featureId the new feature id
     */
    public void setFeatureId(long featureId) {
        this.featureId = featureId;
    }

}
