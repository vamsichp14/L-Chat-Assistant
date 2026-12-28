package com.kpit.limas.service.api;


import com.kpit.limas.dao.entity.LicenseRequest;
import jakarta.mail.MessagingException;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface ILicenserRequestService.
 */
public interface IlicenserRequestService extends IgenericService<LicenseRequest, Long> {

    /**
     * Find all.
     *
     * @param pageable the pageable
     * @return the page
     */
    public Page<LicenseRequest> findAll(final Pageable pageable);

    /**
     * Find by processed on is null.
     *
     * @param pageable the pageable
     * @return the page
     */
    public Page<LicenseRequest> findByProcessedOnIsNull(final Pageable pageable);

    /**
     * Find by processed on is not null.
     *
     * @param pageable the pageable
     * @return the page
     */
    public Page<LicenseRequest> findByProcessedOnIsNotNull(final Pageable pageable);

    /**
     * Send notification.
     *
     * @param request the request
     * @param isRequestProcessed the is request processed
     * @throws MessagingException the messaging exception
     */
    public void sendNotification(final LicenseRequest request, final boolean isRequestProcessed)
            throws MessagingException;

    /**
     * Valid.
     *
     * @param request the request
     * @return true, if successful
     */
    public boolean valid(final LicenseRequest request);

    /**
     * Find by email and processed on is null.
     *
     * @param email the email
     * @return the license request
     */
    LicenseRequest findByEmailAndProcessedOnIsNull(final String email);

    /**
     * Find recent request by email.
     *
     * @param emaidId the emaid id
     * @return the license request
     */
    public LicenseRequest findRecentRequestByEmail(final String emaidId);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    List<LicenseRequest> findByEmail(final String email);

    /**
     * Delete all license requests by email.
     *
     * @param email the email
     * @return true, if successful
     */
    boolean deleteAllLicenseRequestsByEmail(final String email);
}
