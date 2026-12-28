package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.springframework.data.repository.query.Param;

/**
 * The Interface IStandardLicenseConfigService.
 *
 * @author vankadarit
 */
public interface IstandardLicenseConfigService extends IgenericService<StandardLicenseConfig, Long> {

    /**
     * Update std configs.
     *
     * @param standardLicenseConfigs the standard license configs
     * @return the list
     * @throws LimasException the limas exception
     */
    List<StandardLicenseConfig> updateStdConfigs(List<StandardLicenseConfig> standardLicenseConfigs)
            throws LimasException;

    /**
     * Find by product profile.
     *
     * @param productProfileId the product profile id
     * @return the standard license config
     */
    StandardLicenseConfig findByProductProfile(final @Param("productProfileId") long productProfileId);
}
