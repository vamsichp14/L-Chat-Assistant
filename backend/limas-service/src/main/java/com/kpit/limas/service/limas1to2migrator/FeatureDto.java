package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class FeatureDto.
 *
 */
public class FeatureDto {

    private Set<FeatureDao> features = new HashSet<>();

    public Set<FeatureDao> getFeatures() {
        return new HashSet<>(features);
    }

    public FeatureDto(Set<FeatureDao> features) {
        super();
        this.features = new HashSet<>(features);
    }

    public FeatureDto() {
        super();
    }

}
