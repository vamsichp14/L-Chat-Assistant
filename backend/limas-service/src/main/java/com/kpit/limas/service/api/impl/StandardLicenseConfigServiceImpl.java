package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class StandardLicenseConfigServiceImpl.
 *
 * @author vankadarit
 */
@Service
public class StandardLicenseConfigServiceImpl implements IstandardLicenseConfigService {

    /** The standard license config repository. */
    @Autowired
    IstandardLicenseConfigRepository standardLicenseConfigRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<StandardLicenseConfig> findAll() {
        return standardLicenseConfigRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the standard license config
     */
    @Override
    public StandardLicenseConfig findOne(long id) {
        return standardLicenseConfigRepository.findById(id);
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return standardLicenseConfigRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the standard license config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public StandardLicenseConfig save(StandardLicenseConfig e) throws LimasException {
        return standardLicenseConfigRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(final StandardLicenseConfig e) throws LimasException {
        StandardLicenseConfig standardLicenseConfig = standardLicenseConfigRepository.findById(e.getId());
        if (standardLicenseConfig != null) {
            try {
                standardLicenseConfigRepository.delete(standardLicenseConfig);
                return true;
            } catch (Exception e1) {
                throw new LimasException("Exception in limas licence " + e1.getMessage(), e1);
            }
        }
        return false;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the standard license config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public StandardLicenseConfig update(final StandardLicenseConfig e) throws LimasException {
        return standardConfigUpdate(e);
    }

    /**
     * Standard config update.
     *
     * @param e the e
     * @return the standard license config
     */
    private StandardLicenseConfig standardConfigUpdate(final StandardLicenseConfig e) {
        StandardLicenseConfig standardLicenseConfig = standardLicenseConfigRepository.findById(e.getId());
        if (null == standardLicenseConfig) {
            return null;
        }

        standardLicenseConfig.setCreatedDate(e.getCreatedDate());
        standardLicenseConfig.setEnabled(e.isEnabled());
        standardLicenseConfig.setExpirationDate(e.getExpirationDate());
        standardLicenseConfig.setMaintenanceDate(e.getMaintenanceDate());
        standardLicenseConfig.setModifiedDate(new Date());
        standardLicenseConfig.setNumberOfLicenses(e.getNumberOfLicenses());
        standardLicenseConfig.setNumberOfOccupiedLicenses(e.getNumberOfOccupiedLicenses());
        standardLicenseConfig.setProductProfile(e.getProductProfile());
        standardLicenseConfig.setProfileRole(e.getProfileRole());
        standardLicenseConfig.setSystemUser(e.getSystemUser());
        standardLicenseConfig.setCustomer(e.getCustomer());
        standardLicenseConfig.setCustomerConfig(e.getCustomerConfig());

        return standardLicenseConfigRepository.save(standardLicenseConfig);
    }

    /**
     * Update std configs.
     *
     * @param standardLicenseConfigs the standard license configs
     * @return the list
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public List<StandardLicenseConfig> updateStdConfigs(final List<StandardLicenseConfig> standardLicenseConfigs)
            throws LimasException {
        List<StandardLicenseConfig> updatedStdLicenseConfigs = new ArrayList<>();
        for (StandardLicenseConfig standardLicenseConfig : standardLicenseConfigs) {
            if (Boolean.FALSE.equals(standardLicenseConfig.getIsCustomerConfig())) {
                updatedStdLicenseConfigs.add(standardConfigUpdate(standardLicenseConfig));
            }
        }
        return updatedStdLicenseConfigs;
    }

    /**
     * Find by product profile.
     *
     * @param productProfileId the product profile id
     * @return the standard license config
     */
    @Override
    public StandardLicenseConfig findByProductProfile(final long productProfileId) {
        return standardLicenseConfigRepository.findByProductProfile(productProfileId);
    }

}
