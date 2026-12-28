package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class FeatureVersionServiceImpl.
 */
@Service
public class FeatureVersionServiceImpl implements IfeatureVersionService {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(FeatureVersionServiceImpl.class);

    /** The feature version repository. */
    @Autowired
    IfeatureVersionRepository featureVersionRepository;

    @Autowired
    private IfeatureService featureService;

    @Autowired
    private IsystemUserRepository systemUserRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<FeatureVersion> findAll() {
        return featureVersionRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the feature version
     */
    @Override
    public FeatureVersion findOne(long id) {
        Optional<FeatureVersion> value = featureVersionRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return featureVersionRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the feature version
     * @throws LimasException the limas exception
     */
    @Override
    public FeatureVersion save(FeatureVersion e) throws LimasException {
        e.setSystemUser(resolveSystemUser(e.getSystemUser()));
        return featureVersionRepository.save(e);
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
    public boolean delete(FeatureVersion e) throws LimasException {
        var result = false;
        try {
            featureVersionRepository.delete(e);
            result = true;
        } catch (Exception e2) {
            logger.error("Exception while deleting featureVersion", e2);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the feature version
     * @throws LimasException the limas exception
     */
    @Override
    public FeatureVersion update(FeatureVersion e) throws LimasException {
        Optional<FeatureVersion> value = featureVersionRepository.findById(e.getId());
        FeatureVersion fv = value.orElseThrow();
        fv.setFeatureVersion(e.getFeatureVersion());
        fv.setFeatureId(e.getFeatureId());
        fv.setDataUpdate(e.isDataUpdate());
        fv.setUploadUpdates(e.isUploadUpdates());
        fv.setSize(e.getSize());
        fv.setUpdateFileReference(e.getUpdateFileReference());
        fv.setSystemUser(resolveSystemUser(e.getSystemUser()));
        return featureVersionRepository.save(fv);
    }

    @Override
    public String getFatureVersionOfFeature(final String featureId, final String ftVersion) {
        FeatureVersion featureVersion = featureService.findByStringId(featureId).getFeatureVersion().stream()
                .filter(featVersion -> ftVersion.equalsIgnoreCase(featVersion.getFeatureVersion())).findFirst()
                .orElse(null);
        if (featureVersion != null) {
            return featureVersion.getUpdateComment();
        }
        return null;
    }
    
    @Override
    public void deleteByFeatureId(Long id) {
        featureVersionRepository.deleteByFeatureId(id);
    }

    /**
     * Ensures the FeatureVersion points to a managed SystemUser or null to avoid
     * transient reference errors when saving.
     */
    private SystemUser resolveSystemUser(SystemUser systemUser) {
        if (systemUser == null) {
            return null;
        }
        if (systemUser.getId() == 0) {
            return null;
        }
        return systemUserRepository.findById(systemUser.getId()).orElse(null);
    }
}
