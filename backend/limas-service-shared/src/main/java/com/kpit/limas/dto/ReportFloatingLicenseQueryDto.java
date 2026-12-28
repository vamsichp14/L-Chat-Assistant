package com.kpit.limas.dto;

import java.util.Date;

/**
 * The Class ReportFloatingLicenseQueryDTO.
 */
public class ReportFloatingLicenseQueryDto {

    /** The product profile. */
    private String productProfile;
    
    /** The profile role. */
    private String profileRole;
    
    /** The expiring on. */
    private Date expirationDate;
    
    /** The created on. */
    private Date createdDate;
    
    /** The deleted on. */
    private Date deletedOn;
    
    /** The feature. */
    private String feature;
    
    /** The feature version. */
    private String featureVersion;
    
    /** The email. */
    private String email;
    
    /** The hardware id. */
    private String hardwareId;
    
    /** The contact. */
    private String contact;

    /**
     * Gets the product profile.
     *
     * @return the product profile
     */
    public String getProductProfile() {
        return productProfile;
    }

    /**
     * Sets the product profile.
     *
     * @param productProfile the new product profile
     */
    public void setProductProfile(final String productProfile) {
        this.productProfile = productProfile;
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
    public void setProfileRole(final String profileRole) {
        this.profileRole = profileRole;
    }

    /**
     * Gets the expiration date.
     *
     * @return the expirationDate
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
     * Gets the created on.
     *
     * @return the created on
     */
    public Date getCreatedDate() {
        return createdDate;
    }

    /**
     * Sets the created on.
     *
     * @param createdDate the new created on
     */
    public void setCreatedDate(final Date createdDate) {
        this.createdDate = createdDate;
    }

    /**
     * Gets the feature.
     *
     * @return the feature
     */
    public String getFeature() {
        return feature;
    }

    /**
     * Sets the feature.
     *
     * @param feature the new feature
     */
    public void setFeature(final String feature) {
        this.feature = feature;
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
     * Gets the contact.
     *
     * @return the contact
     */
    public String getContact() {
        return contact;
    }

    /**
     * Sets the contact.
     *
     * @param contact the new contact
     */
    public void setContact(final String contact) {
        this.contact = contact;
    }

    /**
     * Gets the deleted on.
     *
     * @return the deleted on
     */
    public Date getDeletedOn() {
        return deletedOn;
    }

    /**
     * Sets the deleted on.
     *
     * @param deletedOn the new deleted on
     */
    public void setDeletedOn(final Date deletedOn) {
        this.deletedOn = deletedOn;
    }

}
