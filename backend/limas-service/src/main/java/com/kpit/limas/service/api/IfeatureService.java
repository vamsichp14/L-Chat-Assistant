package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dto.FeatureContext;
import com.kpit.limas.dto.FeatureDto;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;


/**
 * The Interface IFeatureService.
 */
public interface IfeatureService extends IgenericService<Feature, Long> {
    
    /**
     * Gets the feature context.
     *
     * @param feature the feature
     * @return the feature context
     */
    public FeatureContext getFeatureContext(Feature feature);

    /**
     * Gets the feature context.
     *
     * @param features the features
     * @return the feature context
     */
    public List<FeatureContext> getFeatureContext(List<Feature> features);

    /**
     * Find by name.
     *
     * @param name the name
     * @return the feature
     */
    public Feature findByName(String name);

    /**
     * Find by string id.
     *
     * @param stringId the string id
     * @return the feature
     */
    public Feature findByStringId(final String stringId);

    /**
     * Update feature list.
     *
     * @param featureDto the feature dto
     * @throws LimasException the limas exception
     */
    public void updateFeatureList(final FeatureDto featureDto) throws LimasException;

    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return Feature
     */
    public Feature findByUuid(String uuid);

}
