package com.kpit.limas.service.limas1to2migrator;

import java.sql.Date;

/**
 * The Class LicenseDao.
 *
 */
@SuppressWarnings("squid:S107")
public class LicenseDao {

    private String email;

    private String hardwareid;

    private Date expiration;

    private Date maintenance;

    private Date creation;

    private String profileName;

    private String featureName;

    private String authLevel;

    private String featureVersion;

    public String getHardwareid() {
        return hardwareid;
    }

    public void setHardwareid(String hardwareid) {
        this.hardwareid = hardwareid;
    }

    public Date getExpiration() {
        return (Date) expiration.clone();
    }

    public void setExpiration(Date expiration) {
        this.expiration = (Date) expiration.clone();
    }

    public Date getMaintenance() {
        return (Date) maintenance.clone();
    }

    public void setMaintenance(Date maintenance) {
        this.maintenance = (Date) maintenance.clone();
    }

    public Date getCreation() {
        return (Date) creation.clone();
    }

    public void setCreation(Date creation) {
        this.creation = (Date) creation.clone();
    }

    public String getProfileName() {
        return profileName;
    }

    public void setProfileName(String profileName) {
        this.profileName = profileName;
    }

    public String getFeatureName() {
        return featureName;
    }

    public void setFeatureName(String featureName) {
        this.featureName = featureName;
    }

    public String getAuthLevel() {
        return authLevel;
    }

    public void setAuthLevel(String authLevel) {
        this.authLevel = authLevel;
    }

    public String getFeatureVersion() {
        return featureVersion;
    }

    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    /**
     * LicenseDao method.
     *
     */
    public LicenseDao(String email, String hardwareid, Date expiration, Date maintenance, Date creation, String profileName, String featureName, String authLevel,
            String featureVersion) {
        super();
        this.email = email;
        this.hardwareid = hardwareid;
        this.expiration = (Date) expiration.clone();
        this.maintenance = (Date) maintenance.clone();
        this.creation = (Date) creation.clone();
        this.profileName = profileName;
        this.featureName = featureName;
        this.authLevel = authLevel;
        this.featureVersion = featureVersion;
    }

    public LicenseDao() {
        super();
    }
}
