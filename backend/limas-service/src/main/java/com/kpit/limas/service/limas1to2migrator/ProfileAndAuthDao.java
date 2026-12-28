package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class ProfileNAuthDao.
 *
 */
public class ProfileAndAuthDao {

    private String profileName;

    private Set<String> featureNames = new HashSet<>();

    public String getProfileName() {
        return profileName;
    }

    public void setProfileName(String profileName) {
        this.profileName = profileName;
    }

    public Set<String> getFeatureNames() {
        return new HashSet<>(featureNames);
    }

    public void setFeatureNames(Set<String> featureNames) {
        this.featureNames = new HashSet<>(featureNames);
    }

    /**
     * ProfileAndAuthDao method.
     *
     */
    public ProfileAndAuthDao(String profileName, Set<String> featureNames) {
        super();
        this.profileName = profileName;
        this.featureNames = new HashSet<>(featureNames);
    }

    public ProfileAndAuthDao() {
        super();
    }

}
