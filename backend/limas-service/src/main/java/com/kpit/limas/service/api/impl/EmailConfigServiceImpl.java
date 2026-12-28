package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.dao.repository.IemailConfigRepository;
import com.kpit.limas.service.api.IemailConfigService;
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
 * The Class EmailConfigServiceImpl.
 */
@Service
public class EmailConfigServiceImpl implements IemailConfigService {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(EmailConfigServiceImpl.class);

    /** The email config repo. */
    @Autowired
    IemailConfigRepository emailConfigRepo;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<EmailConfig> findAll() {
        return emailConfigRepo.findAll();
    }

    /**
     * Find one.
     *
     * @param finalId the final id
     * @return the email config
     */
    @Override
    public EmailConfig findOne(long finalId) {
        Optional<EmailConfig> value = emailConfigRepo.findById(finalId);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return emailConfigRepo.count();
    }

    /**
     * Save.
     *
     * @param finalE the final E
     * @return the email config
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public EmailConfig save(EmailConfig finalE) {
        return emailConfigRepo.save(finalE);
    }

    /**
     * Delete.
     *
     * @param finalE the final E
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(EmailConfig finalE) throws LimasException {
        var result = false;
        try {
            emailConfigRepo.delete(finalE);
            result = true;
        } catch (final Exception ex) {
            logger.error("Exception while deleting email configuration", ex);
        }
        return result;

    }

    /**
     * Update.
     *
     * @param finalE the final E
     * @return the email config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public EmailConfig update(EmailConfig finalE) throws LimasException {
        Optional<EmailConfig> value = emailConfigRepo.findById(finalE.getId());
        EmailConfig entity = value.orElseThrow();
        if (null != entity) {
            return emailConfigRepo.save(finalE);
        } else {
            throw new LimasException("Entity not found. Bad request" + finalE);
        }
    }

}
