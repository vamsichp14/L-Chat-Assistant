package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import java.util.Date;
import java.util.Set;
import java.util.Collection;


/**
 * The Class ReportFloatingLicenseDTO.
 */
public class ReportFloatingLicenseDto {

    /** The product profile. */
    private Set<ProductProfile> productProfile;

    /** The profile role. */
    private Set<ProfileRole> profileRole;

    /** The feature. */
    private Set<Feature> feature;

    /** The feature version. */
    private Set<FeatureVersion> featureVersion;

    /** The expiration date. */
    private Date expirationDate;

    /** The created date. */
    private Date createdDate;

    /** The email. */
    private String email;

    /** The hardware id. */
    private Set<HardwareId> hardwareId;

    /** Group IDs used as authorization scope for Super User. Null or empty for Admin. */
    private Collection<Long> groupIds;

    /**
     * Gets the product profile.
     *
     * @return the product profile
     */
    public Set<ProductProfile> getProductProfile() {
        return productProfile;
    }

    /**
     * Sets the product profile.
     *
     * @param productProfile the new product profile
     */
    public void setProductProfile(Set<ProductProfile> productProfile) {
        this.productProfile = productProfile;
    }

    /**
     * Gets the profile role.
     *
     * @return the profile role
     */
    public Set<ProfileRole> getProfileRole() {
        return profileRole;
    }

    /**
     * Sets the profile role.
     *
     * @param profileRole the new profile role
     */
    public void setProfileRole(Set<ProfileRole> profileRole) {
        this.profileRole = profileRole;
    }

    /**
     * Gets the feature.
     *
     * @return the feature
     */
    public Set<Feature> getFeature() {
        return feature;
    }

    /**
     * Sets the feature.
     *
     * @param feature the new feature
     */
    public void setFeature(Set<Feature> feature) {
        this.feature = feature;
    }

    /**
     * Gets the feature version.
     *
     * @return the feature version
     */
    public Set<FeatureVersion> getFeatureVersion() {
        return featureVersion;
    }

    /**
     * Sets the feature version.
     *
     * @param featureVersion the new feature version
     */
    public void setFeatureVersion(Set<FeatureVersion> featureVersion) {
        this.featureVersion = featureVersion;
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
     * Sets the expiration date.
     *
     * @param expirationDate the new expiration date
     */
    public void setExpirationDate(Date expirationDate) {
        this.expirationDate = expirationDate;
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
    public void setCreatedDate(Date createdDate) {
        this.createdDate = createdDate;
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
    public void setEmail(String email) {
        this.email = email;
    }

    /**
     * Gets the hardware id.
     *
     * @return the hardware id
     */
    public Set<HardwareId> getHardwareId() {
        return hardwareId;
    }

    /**
     * Sets the hardware id.
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final Set<HardwareId> hardwareId) {
        this.hardwareId = hardwareId;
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
