package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgdprConsentRepository;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.api.IlicenseHistoryService;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * The Class GdprConsentServiceImpl.
 */
@Service
public class GdprConsentServiceImpl implements IgdprConsentService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GdprConsentServiceImpl.class);

    /** The gdpr consent repository. */
    @Autowired
    IgdprConsentRepository gdprConsentRepository;

    /** The license history service. */
    @Autowired
    IlicenseHistoryService licenseHistoryService;

    /** The floating license history service. */
    @Autowired
    IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /** The license request service. */
    @Autowired
    IlicenserRequestService licenseRequestService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<GdprConsent> findAll() {
        return gdprConsentRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the gdpr consent
     */
    @Override
    public GdprConsent findOne(final long id) {
        Optional<GdprConsent> value = gdprConsentRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return gdprConsentRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the gdpr consent
     * @throws LimasException the limas exception
     */
    @Override
    public GdprConsent save(final GdprConsent e) throws LimasException {
        return gdprConsentRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     */
    @Override
    public boolean delete(final GdprConsent e) {
        var result = false;
        try {
            userService.deleteDependentUserEntities(e.getUser());
            gdprConsentRepository.delete(e);
            String email = e.getUser().getEmail();
            licenseHistoryService.deleteAllLicensesByEmail(email);
            floatingLicenseHistoryService.deleteAllLicensesByEmail(email);
            licenseRequestService.deleteAllLicenseRequestsByEmail(email);
            result = true;
        } catch (Exception e1) {
            LOGGER.error("Exception while deleting entire user details from limas", e1);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the gdpr consent
     * @throws LimasException the limas exception
     */
    @Override
    public GdprConsent update(final GdprConsent e) throws LimasException {
        return gdprConsentRepository.save(e);
    }

    /**
     * Find by user id.
     *
     * @param userid the userid
     * @return the gdpr consent
     */
    @Override
    public GdprConsent findByUserId(final long userid) {
        return gdprConsentRepository.findByUserId(userid);
    }

    /**
     * Find by user.
     *
     * @param user the user
     * @return the gdpr consent
     */
    @Override
    public GdprConsent findByUser(final User user) {
        return gdprConsentRepository.findByUser(user);
    }
}
