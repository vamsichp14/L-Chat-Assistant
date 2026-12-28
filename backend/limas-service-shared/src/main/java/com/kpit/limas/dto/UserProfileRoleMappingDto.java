package com.kpit.limas.dto;

import java.util.Set;

/**
 * The Class UserProfileRoleMappingDto.
 */
public class UserProfileRoleMappingDto {

    /** The email. */
    private String email;

    /** The profile role mapping dtos. */
    private Set<ProfileRoleMappingDto> profileRoleMappingDtos;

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
     * Gets the profile role mapping dtos.
     *
     * @return the profile role mapping dtos
     */
    public Set<ProfileRoleMappingDto> getProfileRoleMappingDtos() {
        return profileRoleMappingDtos;
    }

    /**
     * Sets the profile role mapping dtos.
     *
     * @param profileRoleMappingDtos the new profile role mapping dtos
     */
    public void setProfileRoleMappingDtos(Set<ProfileRoleMappingDto> profileRoleMappingDtos) {
        this.profileRoleMappingDtos = profileRoleMappingDtos;
    }

    /**
     * Instantiates a new user profile role mapping dto.
     *
     * @param email the email
     * @param profileRoleMappingDtos the profile role mapping dtos
     */
    public UserProfileRoleMappingDto(String email, Set<ProfileRoleMappingDto> profileRoleMappingDtos) {
        super();
        this.email = email;
        this.profileRoleMappingDtos = profileRoleMappingDtos;
    }

    /**
     * Instantiates a new user profile role mapping dto.
     */
    public UserProfileRoleMappingDto() {
        super();
    }
}
