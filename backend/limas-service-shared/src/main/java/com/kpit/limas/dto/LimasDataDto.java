package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.User;
import java.util.HashSet;
import java.util.Set;


/**
 * The Class LimasDataDto.
 */
public class LimasDataDto {

    /** The email. */
    private String email;

    /** The client id. */
    private String clientId;

    /** The user. */
    private User user = null;

    /** The group names. */
    private Set<String> groupNames = new HashSet<>();

    /** The groups. */
    private Set<Group> groups = new HashSet<>();

    /** The profile names. */
    private Set<String> profileNames = new HashSet<>();

    /** The profiles. */
    private Set<ProductProfile> profiles = new HashSet<>();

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
     * Gets the client id.
     *
     * @return the client id
     */
    public String getClientId() {
        return clientId;
    }

    /**
     * Sets the client id.
     *
     * @param clientId the new client id
     */
    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    /**
     * Gets the group names.
     *
     * @return the group names
     */
    public Set<String> getGroupNames() {
        return groupNames;
    }

    /**
     * Sets the group names.
     *
     * @param groupNames the new group names
     */
    public void setGroupNames(Set<String> groupNames) {
        this.groupNames = groupNames;
    }

    /**
     * Gets the profile names.
     *
     * @return the profile names
     */
    public Set<String> getProfileNames() {
        return profileNames;
    }

    /**
     * Sets the profile names.
     *
     * @param profileNames the new profile names
     */
    public void setProfileNames(Set<String> profileNames) {
        this.profileNames = profileNames;
    }

    /**
     * Gets the groups.
     *
     * @return the groups
     */
    public Set<Group> getGroups() {
        return groups;
    }

    /**
     * Sets the groups.
     *
     * @param groups the new groups
     */
    public void setGroups(Set<Group> groups) {
        this.groups = groups;
    }

    /**
     * Gets the profiles.
     *
     * @return the profiles
     */
    public Set<ProductProfile> getProfiles() {
        return profiles;
    }

    /**
     * Sets the profiles.
     *
     * @param profiles the new profiles
     */
    public void setProfiles(Set<ProductProfile> profiles) {
        this.profiles = profiles;
    }

    /**
     * Gets the user.
     *
     * @return the user
     */
    public User getUser() {
        return user;
    }

    /**
     * Sets the user.
     *
     * @param user the new user
     */
    public void setUser(User user) {
        this.user = user;
    }

    /**
     * Instantiates a new limas data dto.
     *
     * @param email the email
     * @param clientId the client id
     * @param groupNames the group names
     * @param profileNames the profile names
     */
    public LimasDataDto(String email, String clientId, Set<String> groupNames, Set<String> profileNames) {
        super();
        this.email = email;
        this.clientId = clientId;
        this.groupNames = groupNames;
        this.profileNames = profileNames;
    }

    /**
     * Instantiates a new limas data dto.
     */
    public LimasDataDto() {
        super();
    }
}
