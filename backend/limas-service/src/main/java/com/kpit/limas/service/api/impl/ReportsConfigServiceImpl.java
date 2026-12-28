package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.ReportsConfig;
import com.kpit.limas.dao.repository.IreportsConfigRepository;
import com.kpit.limas.service.api.IreportsConfigService;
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
 * The Class ReportsConfigServiceImpl.
 */
@Service
public class ReportsConfigServiceImpl implements IreportsConfigService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ReportsConfigServiceImpl.class);

    /** The reports config repository. */
    @Autowired
    IreportsConfigRepository reportsConfigRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<ReportsConfig> findAll() {
        return reportsConfigRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the reports config
     */
    @Override
    public ReportsConfig findOne(long id) {
        Optional<ReportsConfig> value = reportsConfigRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return reportsConfigRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the reports config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public ReportsConfig save(final ReportsConfig e) throws LimasException {
        return reportsConfigRepository.save(e);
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
    public boolean delete(final ReportsConfig e) throws LimasException {
        var result = false;
        try {
            reportsConfigRepository.delete(e);
            result = true;
        } catch (final Exception e3) {
            LOGGER.error("Exception while deleting reports entity", e3);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the reports config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public ReportsConfig update(final ReportsConfig e) throws LimasException {
        Optional<ReportsConfig> value = reportsConfigRepository.findById(e.getId());
        final ReportsConfig entity = value.orElseThrow();
        if (null != entity) {
            return reportsConfigRepository.save(e);
        } else {
            throw new LimasException("Bad request for " + e.getId(),
                    new LimasException("Entity not found with id " + e.getId()));
        }
    }
}
