package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class AuthLevelDao.
 *
 */
public class AuthLevelDao {

    private String authLevelName;

    private int value;

    private Set<String> featureNames = new HashSet<>();

    public String getAuthLevelName() {
        return authLevelName;
    }

    public void setAuthLevelName(String authLevelName) {
        this.authLevelName = authLevelName;
    }

    public int getValue() {
        return value;
    }

    public void setValue(int value) {
        this.value = value;
    }

    public Set<String> getFeatureNames() {
        return new HashSet<>(featureNames);
    }

    public void setFeatureNames(Set<String> featureNames) {
        this.featureNames = new HashSet<>(featureNames);
    }

    /**
     * The Class AuthLevelDao.
     *
     */
    public AuthLevelDao(String authLevelName, int value, Set<String> featureNames) {
        super();
        this.authLevelName = authLevelName;
        this.value = value;
        this.featureNames = new HashSet<>(featureNames);
    }

    public AuthLevelDao() {
        super();
    }
}
