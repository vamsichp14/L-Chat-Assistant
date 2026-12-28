package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.dao.repository.IupdateConfigRepository;
import com.kpit.limas.service.api.IupdateConfigService;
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
 * The Class UpdateConfigServiceImpl.
 */
@Service
public class UpdateConfigServiceImpl implements IupdateConfigService {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(UpdateConfigServiceImpl.class);

    /** The update config repository. */
    @Autowired
    IupdateConfigRepository updateConfigRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<UpdateConfig> findAll() {
        return updateConfigRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the update config
     */
    @Override
    public UpdateConfig findOne(long id) {
        Optional<UpdateConfig> value = updateConfigRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return updateConfigRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the update config
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public UpdateConfig save(UpdateConfig e) {
        return updateConfigRepository.save(e);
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
    public boolean delete(UpdateConfig e) throws LimasException {
        var result = false;
        try {
            updateConfigRepository.delete(e);
            result = true;
        } catch (final Exception ex) {
            logger.error("Exception while deleting update repository", ex);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the update config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public UpdateConfig update(UpdateConfig e) throws LimasException {
        Optional<UpdateConfig> value = updateConfigRepository.findById(e.getId());
        UpdateConfig entity = value.orElseThrow();
        if (null != entity) {
            return updateConfigRepository.save(e);
        } else {
            throw new LimasException("Entity not found :" + e.getId(),
                    new LimasException("Entity not found :" + e.getId()));
        }
    }

}
