package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * The Class ProfileAuthorization.
 */
@Entity
@Table(name = "PROFILE_AUTHORIZATION", uniqueConstraints = { @UniqueConstraint(columnNames = { "PRODUCT_PROFILE_ID",
    "profileRoleId", "featureId", "featureVersionId", "accessLevelId" }, name = "UK_PROF_AUTH_ALL") })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class ProfileAuthorization {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The product profile id. */
    @Column(name = "PRODUCT_PROFILE_ID")
    private long productProfileId;
    
    /** The profile role id. */
    private long profileRoleId;
    
    /** The feature id. */
    private long featureId;
    
    /** The feature version id. */
    private long featureVersionId;
    
    /** The access level id. */
    private long accessLevelId;

    /**
     * Instantiates a new profile authorization.
     */
    public ProfileAuthorization() {
    }

    /**
     * Instantiates a new profile authorization.
     *
     * @param productProfileId the product profile id
     * @param profileRoleId the profile role id
     * @param featureId the feature id
     * @param featureVersionId the feature version id
     */
    public ProfileAuthorization(final long productProfileId, final long profileRoleId, final long featureId,
            final long featureVersionId) {
        super();
        this.productProfileId = productProfileId;
        this.profileRoleId = profileRoleId;
        this.featureId = featureId;
        this.featureVersionId = featureVersionId;
    }

    /**
     * Instantiates a new profile authorization.
     *
     * @param productProfileId the product profile id
     * @param profileRoleId the profile role id
     * @param featureId the feature id
     * @param featureVersionId the feature version id
     * @param accessLevelId the access level id
     */
    public ProfileAuthorization(final long productProfileId, final long profileRoleId, final long featureId,
            final long featureVersionId, final long accessLevelId) {
        super();
        this.productProfileId = productProfileId;
        this.profileRoleId = profileRoleId;
        this.featureId = featureId;
        this.featureVersionId = featureVersionId;
        this.accessLevelId = accessLevelId;
    }

    /**
     * Gets the product profile id.
     *
     * @return the product profile id
     */
    public long getProductProfileId() {
        return productProfileId;
    }

    /**
     * Sets the product profile id.
     *
     * @param productProfileId the new product profile id
     */
    public void setProductProfileId(final long productProfileId) {
        this.productProfileId = productProfileId;
    }

    /**
     * Gets the profile role id.
     *
     * @return the profile role id
     */
    public long getProfileRoleId() {
        return profileRoleId;
    }

    /**
     * Sets the profile role id.
     *
     * @param profileRoleId the new profile role id
     */
    public void setProfileRoleId(final long profileRoleId) {
        this.profileRoleId = profileRoleId;
    }

    /**
     * Gets the feature id.
     *
     * @return the feature id
     */
    public long getFeatureId() {
        return featureId;
    }

    /**
     * Sets the feature id.
     *
     * @param featureId the new feature id
     */
    public void setFeatureId(final long featureId) {
        this.featureId = featureId;
    }

    /**
     * Gets the feature version id.
     *
     * @return the feature version id
     */
    public long getFeatureVersionId() {
        return featureVersionId;
    }

    /**
     * Sets the feature version id.
     *
     * @param featureVersionId the new feature version id
     */
    public void setFeatureVersionId(final long featureVersionId) {
        this.featureVersionId = featureVersionId;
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
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }


    /**
     * Gets the access level id.
     *
     * @return the access level id
     */
    public long getAccessLevelId() {
        return accessLevelId;
    }

    /**
     * Sets the access level id.
     *
     * @param accessLevelId the new access level id
     */
    public void setAccessLevelId(long accessLevelId) {
        this.accessLevelId = accessLevelId;
    }
    
    public void setId(long id) {
        this.id = id;
    }

    /**
     * To string.
     *
     * @return the string
     */
    @Override
    public String toString() {
        return "ProfileAuthorization [id=" + id + ", productProfileId=" + productProfileId + ", profileRoleId="
                + profileRoleId + ", featureId=" + featureId + ", featureVersionId=" + featureVersionId
                + ", accessLevelId=" + accessLevelId + "]";
    }

}
