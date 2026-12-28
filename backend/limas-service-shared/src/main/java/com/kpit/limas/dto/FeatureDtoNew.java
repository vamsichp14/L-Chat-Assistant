package com.kpit.limas.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import java.util.HashSet;
import java.util.Set;

/**
 * FeatureDtoNew will provide mechanism for DTO.
 *
 */
public class FeatureDtoNew {
    /** The id. */
    private long id;
    /** The version time. */
    private java.sql.Timestamp versionTime;
    /** The name. */
    private String name;
    /** The string id. */
    private String stringId;
    /** The parent. */
    private Feature parent;
    /** The children. */
    private Set<Feature> children = new HashSet<>();
    /** The feature version. */
    private Set<FeatureVersion> featureVersion = new HashSet<>();
    /** The access level. */
    private Set<AccessLevel> accessLevel = new HashSet<>();
    /** The product profiles. */
    @JsonIgnore
    private Set<ProductProfile> productProfiles;
    /**
     * Default value is false. This value is set while exporting license
     */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /**
     * Instantiates a new feature.
     */
    public FeatureDtoNew() {
    }

    /**
     * Instantiates a new feature.
     *
     * @param name            the name
     * @param stringId        the string id
     * @param parent          the parent
     * @param children        the children
     * @param featureVersions the feature versions
     * @param accessLevels    the access levels
     */
    public FeatureDtoNew(final String name, final String stringId, final Feature parent, final Set<Feature> children,
            final Set<FeatureVersion> featureVersions, final Set<AccessLevel> accessLevels) {
        this.name = name;
        this.stringId = stringId;
        this.parent = parent;
        if (null != children) {
            this.children = children;
        }
        if (null != featureVersions) {
            this.featureVersion.addAll(featureVersion);
        }
        if (null != accessLevels) {
            this.accessLevel.addAll(accessLevels);
        }
    }

    /**
     * Gets the version time.
     *
     * @return the version time
     */
    public java.sql.Timestamp getVersionTime() {
        return versionTime;
    }

    /**
     * Sets the version time.
     *
     * @param versionTime the new version time
     */
    public void setVersionTime(java.sql.Timestamp versionTime) {
        this.versionTime = versionTime;
    }

    /**
     * Gets the name.
     *
     * @return the name
     */
    public String getName() {
        return name;
    }

    /**
     * Sets the name.
     *
     * @param name the new name
     */
    public void setName(final String name) {
        this.name = name;
    }

    /**
     * Gets the parent.
     *
     * @return the parent
     */
    public Feature getParent() {
        return parent;
    }

    /**
     * Sets the parent.
     *
     * @param parent the new parent
     */
    public void setParent(final Feature parent) {
        this.parent = parent;
    }

    /**
     * Gets the children.
     *
     * @return the children
     */
    public Set<Feature> getChildren() {
        return children;
    }

    /**
     * Sets the children.
     *
     * @param children the new children
     */
    public void setChildren(final Set<Feature> children) {
        this.children.clear();
        this.children.addAll(children);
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
        this.featureVersion.clear();
        this.featureVersion.addAll(featureVersion);
    }

    /**
     * Gets the access level.
     *
     * @return the access level
     */
    public Set<AccessLevel> getAccessLevel() {
        return accessLevel;
    }

    /**
     * Sets the access level.
     *
     * @param accessLevel the new access level
     */
    public void setAccessLevel(Set<AccessLevel> accessLevel) {
        this.accessLevel.clear();
        this.accessLevel.addAll(accessLevel);
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Gets the string id.
     *
     * @return the string id
     */
    public String getStringId() {
        return stringId;
    }

    /**
     * Sets the string id.
     *
     * @param stringId the new string id
     */
    public void setStringId(String stringId) {
        this.stringId = stringId;
    }

    /**
     * Gets the product profiles.
     *
     * @return the product profiles
     */
    public Set<ProductProfile> getProductProfiles() {
        return productProfiles;
    }

    /**
     * Sets the product profiles.
     *
     * @param productProfiles the new product profiles
     */
    public void setProductProfiles(Set<ProductProfile> productProfiles) {
        this.productProfiles = productProfiles;
    }

    /**
     * Gets the checks if is customer config.
     *
     * @return the checks if is customer config
     */
    public Boolean getIsCustomerConfig() {
        return isCustomerConfig;
    }

    /**
     * Sets the checks if is customer config.
     *
     * @param isCustomerConfig the new checks if is customer config
     */
    public void setIsCustomerConfig(Boolean isCustomerConfig) {
        this.isCustomerConfig = isCustomerConfig;
    }

    /**
     * To string.
     *
     * @return the string
     */
    @Override
    public String toString() {
        return "Feature [id=" + id + ", versionTime=" + versionTime + ", name=" + name + ", stringId=" + stringId
                + ", children=" + children + ", isCustomerConfig=" + isCustomerConfig + "]";
    }
}
