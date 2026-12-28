package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Date;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface IFloatingLicenseHistoryService.
 */
public interface IfloatingLicenseHistoryService extends IgenericService<FloatingLicenseHistory, Long> {

    /**
     * Save floating license history.
     *
     * @param flicenses the f licenses
     * @param deletedOn the deleted on
     * @throws LimasException the limas exception
     */
    public void saveFloatingLicenseHistory(final List<FloatingLicense> flicenses, final Date deletedOn)
            throws LimasException;

    /**
     * Find all deleted floating license pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<FloatingLicenseHistory> findAllDeletedFloatingLicensePagable(final Pageable pageable) throws LimasException;

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    List<FloatingLicenseHistory> findByEmail(final String email);

    /**
     * Delete all licenses by email.
     *
     * @param email the email
     * @return true, if successful
     */
    boolean deleteAllLicensesByEmail(final String email);

    /**
     * Find filtered deleted floating licenses.
     *
     * @param pageable                 the pageable
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<FloatingLicenseHistory> findFilteredDeletedFloatingLicenses(final Pageable pageable,
            final ReportDeletedLicenseDto reportDeletedFloatingdto) throws LimasException;

    /**
     * Prepare export data from floating licenses.
     *
     * @param response                 the response
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @throws LimasException the limas exception
     */
    void prepareExportDataFromFloatingLicenses(final HttpServletResponse response,
            final ReportDeletedLicenseDto reportDeletedFloatingdto) throws LimasException;
}
