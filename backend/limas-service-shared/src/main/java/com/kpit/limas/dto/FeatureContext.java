package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Feature;
import java.util.Set;


/**
 * The Class FeatureContext.
 */
public class FeatureContext {

    /** The feature. */
    private Feature feature;
    
    /** The assigned profiles. */
    private Set<String> assignedProfiles;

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
    public void setFeature(Feature feature) {
        this.feature = feature;
    }

    /**
     * Gets the assigned profiles.
     *
     * @return the assigned profiles
     */
    public Set<String> getAssignedProfiles() {
        return assignedProfiles;
    }

    /**
     * Sets the assigned profiles.
     *
     * @param assignedProfiles the new assigned profiles
     */
    public void setAssignedProfiles(Set<String> assignedProfiles) {
        this.assignedProfiles = assignedProfiles;
    }

}
