package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class FeatureVersionDto.
 *
 */
public class FeatureVersionDto {

    private Set<FeatureVersionDao> featureVersionDaos = new HashSet<>();

    public Set<FeatureVersionDao> getFeatureVersionDaos() {
        return new HashSet<>(featureVersionDaos);
    }

    public FeatureVersionDto(Set<FeatureVersionDao> featureVersionDaos) {
        super();
        this.featureVersionDaos = new HashSet<>(featureVersionDaos);
    }

    public FeatureVersionDto() {
        super();
    }

}
