package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.StandardLicenseConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * The Interface IStandardLicenseConfigRepository.
 *
 * @author vankadarit
 */
public interface IstandardLicenseConfigRepository extends JpaRepository<StandardLicenseConfig, Long> {

    /**
     * Find by id.
     *
     * @param id the id
     * @return the standard license config
     */
    StandardLicenseConfig findById(@Param("id") long id);

    /**
     * Find by product profile.
     *
     * @param productProfileId the product profile id
     * @return the standard license config
     */
    @Query("select s FROM StandardLicenseConfig s WHERE s.productProfile.id = :productProfileId")
    StandardLicenseConfig findByProductProfile(final @Param("productProfileId") long productProfileId);
}
