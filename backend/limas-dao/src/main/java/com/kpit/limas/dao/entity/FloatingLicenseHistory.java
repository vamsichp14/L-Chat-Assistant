package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import java.util.Date;

/**
 * The Class FloatingLicenseHistory.
 */
//@EqualsAndHashCode(callSuper = true)
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings({ "java:S107", "PMD.ExcessiveParameterList" })
public class FloatingLicenseHistory extends FloatingLicenseDao {

    /** The floating license config id. */
    private long floatingLicenseConfigId;

    /** The userEmail. */
    @Column(name = "email")
    private String userEmail;

    /** The contact. */
    private String contact;

    /** The deleted on. */
    private Date deletedOn; // to the hour and minute

    /** The product profile name. */
    private String productProfileName;

    /** The profile role name. */
    private String profileRoleName;

    /** The feature name. */
    private String featureName;

    /** The feature version. */
    private String featureVersion;

    /**
     * Instantiates a new floating license history.
     */
    public FloatingLicenseHistory() {
    }

    /**
     * Instantiates a new floating license history.
     *
     * @param floatingLicenseConfigId the floating license config id
     * @param hardwareId              the hardware id
     * @param userEmail                   the email
     * @param contact                 the contact
     * @param userId                  the user id
     * @param createdOn               the created on
     * @param expiringOn              the expiring on
     * @param deletedOn               the deleted on
     * @param enabled                 the enabled
     * @param productProfileName      the product profile name
     * @param profileRoleName         the profile role name
     * @param featureName             the feature name
     * @param featureVersion          the feature version
     */
    public FloatingLicenseHistory(final long floatingLicenseConfigId, final String hardwareId, final String userEmail,
            final String contact, final long userId, final Date createdOn, final Date expiringOn, final Date deletedOn,
            final boolean enabled, final String productProfileName, final String profileRoleName,
            final String featureName, final String featureVersion) {
        super();
        this.floatingLicenseConfigId = floatingLicenseConfigId;
        this.setHardwareId(hardwareId);
        this.userEmail = userEmail;
        this.contact = contact;
        this.setUserId(userId);
        this.setCreatedOn(createdOn);
        this.setExpiringOn(expiringOn);
        this.deletedOn = deletedOn;
        this.setEnabled(enabled);
        this.productProfileName = productProfileName;
        this.profileRoleName = profileRoleName;
        this.featureName = featureName;
        this.featureVersion = featureVersion;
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
     * Sets the floating license config id.
     *
     * @param floatingLicenseConfigId the new floating license config id
     */
    public void setFloatingLicenseConfigId(final long floatingLicenseConfigId) {
        this.floatingLicenseConfigId = floatingLicenseConfigId;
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

    /**
     * Gets the email.
     *
     * @return the email
     */
    public String getUserEmail() {
        return userEmail;
    }

    /**
     * Sets the userEmail.
     *
     * @param userEmail the new email
     */
    public void setUserEmail(final String userEmail) {
        this.userEmail = userEmail;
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
    public void setProductProfileName(final String productProfileName) {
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
    public void setProfileRoleName(final String profileRoleName) {
        this.profileRoleName = profileRoleName;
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
