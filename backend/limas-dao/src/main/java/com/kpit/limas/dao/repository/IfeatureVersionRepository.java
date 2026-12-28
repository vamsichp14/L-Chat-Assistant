package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.FeatureVersion;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IFeatureVersionRepository.
 */
public interface IfeatureVersionRepository extends JpaRepository<FeatureVersion, Long> {
    FeatureVersion findByFeatureVersionAndFeatureId(String var1, long var2);
    
    void deleteByFeatureId(Long id);

}
