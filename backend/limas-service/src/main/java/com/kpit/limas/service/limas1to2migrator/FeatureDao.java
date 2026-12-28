package com.kpit.limas.service.limas1to2migrator;

/**
 * The Class FeatureDao.
 *
 */
public class FeatureDao {

    private String name;

    private String featureId;

    private String parentFeatureName;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFeatureId() {
        return featureId;
    }

    public void setFeatureId(String featureId) {
        this.featureId = featureId;
    }

    public String getParentFeatureName() {
        return parentFeatureName;
    }

    public void setParentFeatureName(String parentFeatureName) {
        this.parentFeatureName = parentFeatureName;
    }

    /**
     * The Class FeatureDao.
     *
     */
    public FeatureDao(String name, String featureId, String parentFeatureName) {
        super();
        this.name = name;
        this.featureId = featureId;
        this.parentFeatureName = parentFeatureName;
    }

    public FeatureDao() {
        super();
    }

}
