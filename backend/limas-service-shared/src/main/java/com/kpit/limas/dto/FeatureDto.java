package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Feature;
import java.util.ArrayList;
import java.util.List;


/**
 * The Class FeatureDto.
 */
public class FeatureDto {

    /** The features. */
    private List<Feature> features = new ArrayList<>();

    /**
     * Gets the features.
     *
     * @return the features
     */
    public List<Feature> getFeatures() {
        return features;
    }

    /**
     * Instantiates a new feature dto.
     *
     * @param features the features
     */
    public FeatureDto(List<Feature> features) {
        super();
        this.features = features;
    }

    /**
     * Instantiates a new feature dto.
     */
    public FeatureDto() {
        super();
    }

}
