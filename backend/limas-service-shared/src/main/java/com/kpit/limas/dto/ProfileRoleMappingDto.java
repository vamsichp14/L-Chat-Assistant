package com.kpit.limas.dto;

/**
 * The Class ProfileRoleMappingDto.
 */
public class ProfileRoleMappingDto {

    /** The profile name. */
    private String profileName;

    /** The profile role. */
    private String profileRole;

    private String isOverwrite;

    /**
     * Gets the profile name.
     *
     * @return the profile name
     */
    public String getProfileName() {
        return profileName;
    }

    /**
     * Sets the profile name.
     *
     * @param profileName the new profile name
     */
    public void setProfileName(String profileName) {
        this.profileName = profileName;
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
     * Instantiates a new profile role mapping dto.
     *
     * @param profileName the profile name
     * @param profileRole the profile role
     */
    public ProfileRoleMappingDto(String profileName, String profileRole) {
        super();
        this.profileName = profileName;
        this.profileRole = profileRole;
    }

    /**
     * Instantiates a new profile role mapping dto.
     */
    public ProfileRoleMappingDto() {
        super();
    }

    public String getIsOverwrite() {
        return isOverwrite;
    }

    public void setIsOverwrite(String isOverwrite) {
        this.isOverwrite = isOverwrite;
    }

}
