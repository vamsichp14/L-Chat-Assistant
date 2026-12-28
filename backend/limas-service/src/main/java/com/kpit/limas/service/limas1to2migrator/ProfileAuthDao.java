package com.kpit.limas.service.limas1to2migrator;

/**
 * The Class ProfileAuthDao.
 *
 */
public class ProfileAuthDao {

    private String featureName;

    private String version;

    private String profileName;

    private String authLevel;

    public String getFeatureName() {
        return featureName;
    }

    public void setFeatureName(String featureName) {
        this.featureName = featureName;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getProfileName() {
        return profileName;
    }

    public void setProfileName(String profileName) {
        this.profileName = profileName;
    }

    public String getAuthLevel() {
        return authLevel;
    }

    public void setAuthLevel(String authLevel) {
        this.authLevel = authLevel;
    }

    /**
     * ProfileAuthDao method.
     *
     */
    public ProfileAuthDao(String featureName, String version, String profileName, String authLevel) {
        super();
        this.featureName = featureName;
        this.version = version;
        this.profileName = profileName;
        this.authLevel = authLevel;
    }

    public ProfileAuthDao() {
        super();
    }
}
