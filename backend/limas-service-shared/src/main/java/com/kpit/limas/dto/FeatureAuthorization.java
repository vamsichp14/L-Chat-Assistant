package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Feature;
import java.util.Date;
import java.util.Objects;


/**
 * The Class FeatureAuthorization.
 */
public class FeatureAuthorization {

    /** The feature. */
    private Feature feature;

    /** The authorization level. */
    private AuthorizationLevel authorizationLevel;

    /** The creation date. */
    private Date creationDate;

    /** The granted version. */
    private String grantedVersion;

    /**
     * Instantiates a new feature authorization.
     */
    public FeatureAuthorization() {
        super();
    }

    /**
     * Instantiates a new feature authorization.
     *
     * @param feature the feature
     * @param authorizationLevel the authorization level
     * @param creationDate the creation date
     * @param grantedVersion the granted version
     */
    public FeatureAuthorization(final Feature feature, final AuthorizationLevel authorizationLevel,
            final Date creationDate, final String grantedVersion) {
        super();
        this.feature = feature;
        this.authorizationLevel = authorizationLevel;
        this.creationDate = creationDate;
        this.grantedVersion = grantedVersion;
    }

    /**
     * Gets the feature.
     *
     * @return the feature
     */
    public Feature getFeature() {
        return feature;
    }

    /**
     * Sets the feature.
     *
     * @param feature the new feature
     */
    public void setFeature(final Feature feature) {
        this.feature = feature;
    }

    /**
     * Gets the authorization level.
     *
     * @return the authorization level
     */
    public AuthorizationLevel getAuthorizationLevel() {
        return authorizationLevel;
    }

    /**
     * Sets the authorization level.
     *
     * @param authorizationLevel the new authorization level
     */
    public void setAuthorizationLevel(final AuthorizationLevel authorizationLevel) {
        this.authorizationLevel = authorizationLevel;
    }

    /**
     * Gets the creation date.
     *
     * @return the creation date
     */
    public Date getCreationDate() {
        return creationDate;
    }

    /**
     * Sets the creation date.
     *
     * @param creationDate the new creation date
     */
    public void setCreationDate(final Date creationDate) {
        this.creationDate = creationDate;
    }

    /**
     * Gets the granted version.
     *
     * @return the granted version
     */
    public String getGrantedVersion() {
        return grantedVersion;
    }

    /**
     * Sets the granted version.
     *
     * @param grantedVersion the new granted version
     */
    public void setGrantedVersion(final String grantedVersion) {
        this.grantedVersion = grantedVersion;
    }

    @Override
    public int hashCode() {
        return Objects.hash(authorizationLevel, creationDate, feature, grantedVersion);
    }



    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }    
        if (obj == null) {
            return false;
        }    
        if (getClass() != obj.getClass()) {
            return false;
        }    
        FeatureAuthorization other = (FeatureAuthorization) obj;
        return Objects.equals(authorizationLevel, other.authorizationLevel) && Objects.equals(creationDate, other.creationDate) && Objects.equals(feature, other.feature)
                && Objects.equals(grantedVersion, other.grantedVersion);
    }

    /**
     * To string.
     *
     * @return the string
     */
    @Override
    public String toString() {
        return "FeatureAuthorization [feature=" + feature + ", authorizationLevel=" + authorizationLevel
                + ", creationDate=" + creationDate + ", grantedVersion=" + grantedVersion + "]";
    }
}
