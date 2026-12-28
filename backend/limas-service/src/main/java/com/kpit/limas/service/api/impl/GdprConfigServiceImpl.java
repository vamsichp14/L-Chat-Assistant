package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.repository.IgdprConfigRepository;
import com.kpit.limas.service.api.IgdprConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * The Class GdprConfigServiceImpl.
 */
@Service
public class GdprConfigServiceImpl implements IgdprConfigService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GdprConfigServiceImpl.class);

    /** The gdpr config repository. */
    @Autowired
    IgdprConfigRepository gdprConfigRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<GdprConfig> findAll() {
        return gdprConfigRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the gdpr config
     */
    @Override
    public GdprConfig findOne(final long id) {
        Optional<GdprConfig> value = gdprConfigRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return gdprConfigRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the gdpr config
     * @throws LimasException the limas exception
     */
    @Override
    public GdprConfig save(final GdprConfig e) throws LimasException {
        return gdprConfigRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     */
    @Override
    public boolean delete(final GdprConfig e) {
        var result = false;
        try {
            gdprConfigRepository.delete(e);
            result = true;
        } catch (Exception ex) {
            LOGGER.error("Exception while deleting update repository", ex);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the gdpr config
     * @throws LimasException the limas exception
     */
    @Override
    public GdprConfig update(final GdprConfig e) throws LimasException {
        return gdprConfigRepository.save(e);
    }

}
