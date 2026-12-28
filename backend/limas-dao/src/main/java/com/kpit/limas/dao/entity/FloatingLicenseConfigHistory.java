package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.util.Date;
import lombok.NoArgsConstructor;

/**
 * The Class FloatingLicenseConfigHistory.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@NoArgsConstructor
@SuppressWarnings("PMD.TooManyFields")
public class FloatingLicenseConfigHistory {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The floating license config id. */
    private long floatingLicenseConfigId;

    /** The version id. */
    private long versionId;

    /** The enabled. */
    private boolean enabled;

    /** The expiration date. */
    private Date expirationDate;

    /** The maintenance date. */
    private Date maintenanceDate;

    /** The created date. */
    private Date createdDate;

    /** The modified date. */
    private Date modifiedDate;

    /** The group name. */
    private String groupName;

    /** The product profile name. */
    private String productProfileName;

    /** The profile role name. */
    private String profileRoleName;

    /** The created by. */
    private String createdBy;

    /** The deleted by. */
    private String deletedBy;

    /** The number of licenses. */
    private int numberOfLicenses;

    /** The number of occupied licenses. */
    private int numberOfOccupiedLicenses;

    /** The max checkout time in hours. */
    private int maxCheckoutTimeInHours;

    /** The available for checkout. */
    private boolean availableForCheckout;

    /** The feature name. */
    private String featureName;

    /** The feature version. */
    private String featureVersion;

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Gets the floating license config id.
     *
     * @return the floating license config id
     */
    public long getFloatingLicenseConfigId() {
        return floatingLicenseConfigId;
    }

    /**
     * Sets the version id.
     *
     * @param versionId the new version id
     */
    public void setVersionId(final long versionId) {
        this.versionId = versionId;
    }

    /**
     * Checks if is enabled.
     *
     * @return true, if is enabled
     */
    public boolean isEnabled() {
        return enabled;
    }
    
    /**
     * Sets the floating license config id.
     *
     * @param floatingLicenseConfigId the new floating license config id
     */
    public void setFloatingLicenseConfigId(final long floatingLicenseConfigId) {
        this.floatingLicenseConfigId = floatingLicenseConfigId;
    }

    /**
     * Sets the enabled.
     *
     * @param enabled the new enabled
     */
    public void setEnabled(final boolean enabled) {
        this.enabled = enabled;
    }

    /**
     * Gets the expiration date.
     *
     * @return the expiration date
     */
    public Date getExpirationDate() {
        return expirationDate;
    }
    
    /**
     * Gets the version id.
     *
     * @return the version id
     */
    public long getVersionId() {
        return versionId;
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
     * Gets the maintenance date.
     *
     * @return the maintenance date
     */
    public Date getMaintenanceDate() {
        return maintenanceDate;
    }

    /**
     * Sets the maintenance date.
     *
     * @param maintenanceDate the new maintenance date
     */
    public void setMaintenanceDate(final Date maintenanceDate) {
        this.maintenanceDate = maintenanceDate;
    }

    /**
     * Gets the created date.
     *
     * @return the created date
     */
    public Date getCreatedDate() {
        return createdDate;
    }

    /**
     * Sets the created date.
     *
     * @param createdDate the new created date
     */
    public void setCreatedDate(final Date createdDate) {
        this.createdDate = createdDate;
    }

    /**
     * Gets the modified date.
     *
     * @return the modified date
     */
    public Date getModifiedDate() {
        return modifiedDate;
    }

    /**
     * Sets the modified date.
     *
     * @param modifiedDate the new modified date
     */
    public void setModifiedDate(final Date modifiedDate) {
        this.modifiedDate = modifiedDate;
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
    public void setGroupName(String groupName) {
        this.groupName = groupName;
    }

    /**
     * Gets the product profile name.
     *
     * @return the product profile name
     */
    public String getProductProfileName() {
        return productProfileName;
    }

    /**
     * Sets the product profile name.
     *
     * @param productProfileName the new product profile name
     */
    public void setProductProfileName(String productProfileName) {
        this.productProfileName = productProfileName;
    }

    /**
     * Gets the profile role name.
     *
     * @return the profile role name
     */
    public String getProfileRoleName() {
        return profileRoleName;
    }

    /**
     * Sets the profile role name.
     *
     * @param profileRoleName the new profile role name
     */
    public void setProfileRoleName(String profileRoleName) {
        this.profileRoleName = profileRoleName;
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
     * Gets the number of licenses.
     *
     * @return the number of licenses
     */
    public int getNumberOfLicenses() {
        return numberOfLicenses;
    }

    /**
     * Sets the number of licenses.
     *
     * @param numberOfLicenses the new number of licenses
     */
    public void setNumberOfLicenses(final int numberOfLicenses) {
        this.numberOfLicenses = numberOfLicenses;
    }

    /**
     * Gets the number of occupied licenses.
     *
     * @return the number of occupied licenses
     */
    public int getNumberOfOccupiedLicenses() {
        return numberOfOccupiedLicenses;
    }

    /**
     * Sets the number of occupied licenses.
     *
     * @param numberOfOccupiedLicenses the new number of occupied licenses
     */
    public void setNumberOfOccupiedLicenses(final int numberOfOccupiedLicenses) {
        this.numberOfOccupiedLicenses = numberOfOccupiedLicenses;
    }

    /**
     * Gets the max checkout time in hours.
     *
     * @return the max checkout time in hours
     */
    public int getMaxCheckoutTimeInHours() {
        return maxCheckoutTimeInHours;
    }

    /**
     * Sets the max checkout time in hours.
     *
     * @param maxCheckoutTimeInHours the new max checkout time in hours
     */
    public void setMaxCheckoutTimeInHours(final int maxCheckoutTimeInHours) {
        this.maxCheckoutTimeInHours = maxCheckoutTimeInHours;
    }

    /**
     * Checks if is available for checkout.
     *
     * @return true, if is available for checkout
     */
    public boolean isAvailableForCheckout() {
        return availableForCheckout;
    }

    /**
     * Sets the available for checkout.
     *
     * @param availableForCheckout the new available for checkout
     */
    public void setAvailableForCheckout(final boolean availableForCheckout) {
        this.availableForCheckout = availableForCheckout;
    }

    /**
     * Gets the feature name.
     *
     * @return the feature name
     */
    public String getFeatureName() {
        return featureName;
    }

    /**
     * Sets the feature name.
     *
     * @param featureName the new feature name
     */
    public void setFeatureName(String featureName) {
        this.featureName = featureName;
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

}
