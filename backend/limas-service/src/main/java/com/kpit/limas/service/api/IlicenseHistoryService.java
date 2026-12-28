package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface ILicenseHistoryService.
 */
public interface IlicenseHistoryService extends IgenericService<LicenseHistory, Long> {

    /**
     * Find all deleted license pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<LicenseHistory> findAllDeletedLicensePagable(final Pageable pageable) throws LimasException;

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    List<LicenseHistory> findByEmail(final String email);

    /**
     * Delete all licenses by email.
     *
     * @param email the email
     * @return true, if successful
     */
    boolean deleteAllLicensesByEmail(final String email);

    /**
     * Find deleted license pagable.
     *
     * @param page                    the page
     * @param reportDeletedLicensedto the report deleted licensedto
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<LicenseHistory> findDeletedLicensePagable(final Pageable page,
            final ReportDeletedLicenseDto reportDeletedLicensedto) throws LimasException;

    /**
     * Prepare export data from licenses.
     *
     * @param response                the response
     * @param reportdeletedLicensedto the reportdeleted licensedto
     * @throws LimasException the limas exception
     * @throws IOException    the exception
     */
    void prepareExportDataFromLicenses(final HttpServletResponse response,
            final ReportDeletedLicenseDto reportdeletedLicensedto) throws LimasException, IOException;
}
