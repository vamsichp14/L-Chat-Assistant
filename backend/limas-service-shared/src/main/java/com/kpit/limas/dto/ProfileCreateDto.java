package com.kpit.limas.dto;

import java.util.Map;

/**
 * The Class ProfileCreateDto.
 */
public class ProfileCreateDto {

    /** The profile. */
    private String profile;
    
    /** The profile role. */
    private String profileRole;
    
    /** The feature version. */
    private String featureVersion;
    
    /** The feature access level map. */
    private Map<String, String> featureAccessLevelMap;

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
     * Gets the feature access level map.
     *
     * @return the feature access level map
     */
    public Map<String, String> getFeatureAccessLevelMap() {
        return featureAccessLevelMap;
    }

    /**
     * Sets the feature access level map.
     *
     * @param featureAccessLevelMap the feature access level map
     */
    public void setFeatureAccessLevelMap(Map<String, String> featureAccessLevelMap) {
        this.featureAccessLevelMap = featureAccessLevelMap;
    }
}
