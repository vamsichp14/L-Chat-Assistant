package com.kpit.limas.dto;

import java.util.Collection;
import java.util.Date;

/**
 * The Class ReportDeletedLicenseDTO.
 */
public class ReportDeletedLicenseDto {

    /** The expiration date. */
    private Date expirationDate;

    /** The deletion date. */
    private Date deletionDate;

    /** The email. */
    private String email;

    /** The hardware id. */
    private String hardwareId;

    /** Exact group names used as authorization scope for Super User. Null for Admin. */
    private Collection<String> groupNames;

    /** Exact product profile names used as authorization scope for Super User. Null for Admin. */
    private Collection<String> productProfileNames;

    /** Exact profile role names used as authorization scope for Super User. Null for Admin. */
    private Collection<String> profileRoleNames;

    /** Group IDs for Deleted Floating License scope via floatingLicenseConfigId subquery. Null for Admin and Standard Deleted. */
    private Collection<Long> groupIds;

    /**
     * Gets the expiration date.
     *
     * @return the expiration date
     */
    public Date getExpirationDate() {
        return expirationDate;
    }

    /**
     * Sets the expiration date.
     *
     * @param expirationDate the new expiration date
     */
    public void setExpirationDate(final Date expirationDate) {
        this.expirationDate = expirationDate;
    }

    /**
     * Gets the deletion date.
     *
     * @return the deletion date
     */
    public Date getDeletionDate() {
        return deletionDate;
    }

    /**
     * Sets the deletion date.
     *
     * @param deletionDate the new deletion date
     */
    public void setDeletionDate(final Date deletionDate) {
        this.deletionDate = deletionDate;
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
     * Gets the hardware id.
     *
     * @return the hardware id
     */
    public String getHardwareId() {
        return hardwareId;
    }

    /**
     * Sets the hardware id.
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final String hardwareId) {
        this.hardwareId = hardwareId;
    }

    /**
     * Gets the group names.
     *
     * @return the group names
     */
    public Collection<String> getGroupNames() {
        return groupNames;
    }

    /**
     * Sets the group names.
     *
     * @param groupNames the group names
     */
    public void setGroupNames(final Collection<String> groupNames) {
        this.groupNames = groupNames;
    }

    /**
     * Gets the product profile names.
     *
     * @return the product profile names
     */
    public Collection<String> getProductProfileNames() {
        return productProfileNames;
    }

    /**
     * Sets the product profile names.
     *
     * @param productProfileNames the product profile names
     */
    public void setProductProfileNames(final Collection<String> productProfileNames) {
        this.productProfileNames = productProfileNames;
    }

    /**
     * Gets the profile role names.
     *
     * @return the profile role names
     */
    public Collection<String> getProfileRoleNames() {
        return profileRoleNames;
    }

    /**
     * Sets the profile role names.
     *
     * @param profileRoleNames the profile role names
     */
    public void setProfileRoleNames(final Collection<String> profileRoleNames) {
        this.profileRoleNames = profileRoleNames;
    }

    /**
     * Gets the group ids.
     *
     * @return the group ids
     */
    public Collection<Long> getGroupIds() {
        return groupIds;
    }

    /**
     * Sets the group ids.
     *
     * @param groupIds the group ids
     */
    public void setGroupIds(final Collection<Long> groupIds) {
        this.groupIds = groupIds;
    }

}
