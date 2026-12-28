package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.FeatureVersion;

/**
 * The Interface IFeatureVersionService.
 */
public interface IfeatureVersionService extends IgenericService<FeatureVersion, Long> {
    
    String getFatureVersionOfFeature(final String featureId, final String featureVersion);
    
    void deleteByFeatureId(Long id);
}
