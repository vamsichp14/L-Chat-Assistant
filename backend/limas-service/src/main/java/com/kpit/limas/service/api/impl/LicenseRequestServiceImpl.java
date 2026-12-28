package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.repository.IlicenseRequestRepository;
import com.kpit.limas.service.api.IemailNotificationService;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.EmailContext;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.List;
import java.util.Optional;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class LicenseRequestServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings("PMD.TooManyMethods")
public class LicenseRequestServiceImpl implements IlicenserRequestService {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(LicenseRequestServiceImpl.class);

    /** The Constant REQUEST_NOTIFICATION_KEY. */
    private static final String REQUEST_NOTIFICATION_KEY = "mail.request.notification";

    /** The Constant REQUEST_PROCESSED_NOTIFICATION_KEY. */
    private static final String REQUEST_PROCESSED_NOTIFICATION_KEY = "mail.request.process.notification";

    /** The license request repository. */
    @Autowired
    IlicenseRequestRepository licenseRequestRepository;

    /** The email notification service. */
    @Autowired
    IemailNotificationService emailNotificationService;

    /** The is email enabled. */
    @Value("${limas.send.email.enabled}")
    private String isEmailEnabled;

    /** The support email address. */
    @Value("${limas.support.email.address}")
    private String supportEmailAddress;

    /**
     * Find all.
     *
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findAll()
     */
    @Override
    public List<LicenseRequest> findAll() {
        return licenseRequestRepository.findAll();
    }

    /**
     * Find all.
     *
     * @param pageable the pageable
     * @return the page
     */
    @Override
    public Page<LicenseRequest> findAll(final Pageable pageable) {
        return licenseRequestRepository.findAll(pageable);
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the license request
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findOne(long)
     */

    @Override
    public LicenseRequest findOne(final long id) {
        Optional<LicenseRequest> value = licenseRequestRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#count(int)
     */
    @Override
    public long count() {
        return licenseRequestRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the license request
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#save(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public LicenseRequest save(final LicenseRequest e) {
        return licenseRequestRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    /*
     * License request cannot be deleted
     */
    @Override
    public boolean delete(LicenseRequest e) throws LimasException {
        // Deleting a license request is not supported
        throw new UnsupportedOperationException();
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the license request
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#update(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public LicenseRequest update(final LicenseRequest e) throws LimasException {
        Optional<LicenseRequest> value = licenseRequestRepository.findById(e.getId());
        LicenseRequest licenseRequest = value.orElseThrow();
        if (null == licenseRequest) {
            throw new LimasException("Licenses request not found" + e);
        }
        licenseRequest.setCompany(e.getCompany());
        licenseRequest.setContact(e.getContact());
        licenseRequest.setEmail(e.getEmail());
        licenseRequest.setFeatureName(e.getFeatureName());
        licenseRequest.setFeatureVersion(e.getFeatureVersion());
        licenseRequest.setFirstName(e.getFirstName());
        licenseRequest.setHardwareId(e.getHardwareId());
        licenseRequest.setLocal(e.getLocal());
        licenseRequest.setSystemUser(e.getSystemUser());
        licenseRequest.setProcessedOn(e.getProcessedOn());
        licenseRequest.setLastName(e.getLastName());
        licenseRequest.setEnabled(e.isEnabled());
        licenseRequest.setUserName(e.getUserName());

        return licenseRequestRepository.save(licenseRequest);
    }

    /**
     * Find by processed on is null.
     *
     * @param pageable the pageable
     * @return the page
     */
    @Override
    public Page<LicenseRequest> findByProcessedOnIsNull(final Pageable pageable) {
        return licenseRequestRepository.findByProcessedOnIsNull(pageable);
    }

    /**
     * Find by processed on is not null.
     *
     * @param pageable the pageable
     * @return the page
     */
    @Override
    public Page<LicenseRequest> findByProcessedOnIsNotNull(final Pageable pageable) {
        return licenseRequestRepository.findByProcessedOnIsNotNull(pageable);
    }

    /**
     * Send notification.
     *
     * @param request            the request
     * @param isRequestProcessed the is request processed
     * @throws MessagingException the messaging exception
     */
    @Override
    public void sendNotification(final LicenseRequest request, final boolean isRequestProcessed)
            throws MessagingException {
        final boolean isEnabled = "true".equals(isEmailEnabled);
        if (isEnabled) {
            EmailContext emailContext = new EmailContext();
            final String toEmail = isRequestProcessed ? request.getEmail() : supportEmailAddress;
            emailContext.setToEmail(toEmail);
            emailContext.setFirstName(request.getFirstName());
            emailContext.setLastName(request.getLastName());
            emailContext.setProcessed(isRequestProcessed);
            final String key = isRequestProcessed ? REQUEST_PROCESSED_NOTIFICATION_KEY : REQUEST_NOTIFICATION_KEY;
            emailContext.setMessageKey(key);
            emailContext.setFromEmail(toEmail);
            final JavaMailSender mailSender = emailNotificationService.mailSender();
            final MimeMessage msg = emailNotificationService.createMimeMessage(emailContext, mailSender);
            mailSender.send(msg);
        }

    }

    /**
     * Valid.
     *
     * @param request the request
     * @return true, if successful
     */
    // LIMAS-794
    @Override
    public boolean valid(final LicenseRequest request) {
        return !StringUtils.isEmpty(request.getEmail()) && !StringUtils.isEmpty(request.getFeatureName())
                && !StringUtils.isEmpty(request.getPassword()) && !StringUtils.isEmpty(request.getFeatureVersion())
                && !StringUtils.isEmpty(request.getHardwareId());
    }

    /**
     * Find by email and processed on is null.
     *
     * @param email the email
     * @return the license request
     */
    @Override
    public LicenseRequest findByEmailAndProcessedOnIsNull(final String email) {
        return licenseRequestRepository.findByEmailAndProcessedOnIsNull(email);
    }

    /**
     * Find recent request by email.
     *
     * @param emaidId the emaid id
     * @return the license request
     */
    @Override
    public LicenseRequest findRecentRequestByEmail(final String emaidId) {
        return licenseRequestRepository.findTopByEmailOrderByReceivedOn(emaidId);
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    @Override
    public List<LicenseRequest> findByEmail(final String email) {
        return licenseRequestRepository.findByEmail(email);
    }

    /**
     * Delete all license requests by email.
     *
     * @param email the email
     * @return true, if successful
     */
    @Override
    public boolean deleteAllLicenseRequestsByEmail(final String email) {
        var result = false;
        try {
            List<LicenseRequest> licenseRequests = licenseRequestRepository.findByEmail(email);
            if (!licenseRequests.isEmpty()) {
                licenseRequestRepository.deleteAll(licenseRequests);
            }
            result = true;
        } catch (Exception e) {
            logger.error("Error while deleting the licenses request for the user {} {}", email, e);
        }
        return result;
    }
}
