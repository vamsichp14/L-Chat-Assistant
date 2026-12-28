package com.kpit.limas.dto;

/**
 * The Class ProfileUpdateDto.
 */
public class ProfileUpdateDto extends FeatureUpdatesDto {

    /** The profile. */
    private String profile;
    
    /** The profile role. */
    private String profileRole;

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

}
