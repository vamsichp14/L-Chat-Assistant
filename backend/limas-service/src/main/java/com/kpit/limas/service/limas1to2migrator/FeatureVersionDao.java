package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class FeatureVersionDao.
 *
 */
public class FeatureVersionDao {

    private String featureName;

    private Set<String> featureVersions = new HashSet<>();

    public String getFeatureName() {
        return featureName;
    }

    public Set<String> getFeatureVersions() {
        return new HashSet<>(featureVersions);
    }

    /**
     * FeatureVersionDao method.
     *
     */
    public FeatureVersionDao(String featureName, Set<String> featureVersions) {
        super();
        this.featureName = featureName;
        this.featureVersions = new HashSet<>(featureVersions);
    }

    public FeatureVersionDao() {
        super();
    }

}
