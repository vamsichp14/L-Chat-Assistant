package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.AccessLevel;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IAccessLevelRepository.
 */
public interface IaccessLevelRepository extends JpaRepository<AccessLevel, Long> {

    /**
     * Find by access level id and feature id.
     *
     * @param accessLevelId the access level id
     * @param featureId     the feature id
     * @return the list
     */
    List<AccessLevel> findByAccessLevelIdAndFeatureId(long accessLevelId, long featureId);

    AccessLevel findByAccessLevelNameAndFeatureId(String var1, long var2);

    void deleteByFeatureId(Long id);

}
