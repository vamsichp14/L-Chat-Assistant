package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import java.util.Date;
import java.util.Set;


/**
 * The Class LicenseReportDto.
 */
public class LicenseReportDto {

    /** The group. */
    protected Set<Group> group;
    
    /** The product profile. */
    protected Set<ProductProfile> productProfile;
    
    /** The profile role. */
    protected Set<ProfileRole> profileRole;
    
    /** The feature. */
    protected Set<Feature> feature;
    
    /** The feature version. */
    protected Set<FeatureVersion> featureVersion;
    
    /** The created date. */
    protected Date createdDate;
    
    /** The modified date. */
    protected Date modifiedDate;
    
    /** The expiration date. */
    protected Date expirationDate;
    
    /** The maintenance date. */
    protected Date maintenanceDate;

    /**
     * Instantiates a new license report dto.
     */
    public LicenseReportDto() {
        super();
    }
    
    /**
     * Gets the group.
     *
     * @return the group
     */
    public Set<Group> getGroup() {
        return group;
    }

    /**
     * Sets the group.
     *
     * @param group the new group
     */
    public void setGroup(final Set<Group> group) {
        this.group = group;
    }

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
    public void setProductProfile(final Set<ProductProfile> productProfile) {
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
    public void setProfileRole(final Set<ProfileRole> profileRole) {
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
    public void setFeature(final Set<Feature> feature) {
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
    public void setFeatureVersion(final Set<FeatureVersion> featureVersion) {
        this.featureVersion = featureVersion;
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
}
