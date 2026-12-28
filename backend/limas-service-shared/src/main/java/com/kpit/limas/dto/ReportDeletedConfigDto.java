package com.kpit.limas.dto;

import java.util.Collection;
import java.util.Date;

/**
 * The Class ReportDeletedConfigDTO.
 */
public class ReportDeletedConfigDto {

    /** The expiration date. */
    private Date expirationDate;

    /** The created by. */
    private String createdBy;

    /** The deleted by. */
    private String deletedBy;

    /** The group name. Optional exact user-applied filter (single value). */
    private String groupName;

    /** Exact group names for mandatory authorization scope. Null for Admin. */
    private Collection<String> groupNames;

    /** Exact product profile names for mandatory authorization scope. Null for Admin. */
    private Collection<String> productProfileNames;

    /** Exact profile role names for mandatory authorization scope. Null for Admin. */
    private Collection<String> profileRoleNames;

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
     * Gets the created by.
     *
     * @return the created by
     */
    public String getCreatedBy() {
        return createdBy;
    }

    /**
     * Sets the created by.
     *
     * @param createdBy the new created by
     */
    public void setCreatedBy(final String createdBy) {
        this.createdBy = createdBy;
    }

    /**
     * Gets the deleted by.
     *
     * @return the deleted by
     */
    public String getDeletedBy() {
        return deletedBy;
    }

    /**
     * Sets the deleted by.
     *
     * @param deletedBy the new deleted by
     */
    public void setDeletedBy(final String deletedBy) {
        this.deletedBy = deletedBy;
    }

    /**
     * Gets the group name.
     *
     * @return the group name
     */
    public String getGroupName() {
        return groupName;
    }

    /**
     * Sets the group name.
     *
     * @param groupName the new group name
     */
    public void setGroupName(final String groupName) {
        this.groupName = groupName;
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

}
