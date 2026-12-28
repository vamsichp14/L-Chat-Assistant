package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.Feature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * The Interface IFeatureRepository.
 */
@Repository
public interface IfeatureRepository extends JpaRepository<Feature, Long> {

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
    public Feature findByStringId(String stringId);
    
    /**
     * Find by uuid.
     *
     * @param uuid string id
     * @return Feature
     */
    public Feature findByUuid(String uuid);
}
