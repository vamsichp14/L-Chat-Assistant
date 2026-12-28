package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dto.ReportDeletedConfigDto;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface IFloatingLicenseConfigHistoryService.
 */
public interface IfloatingLicenseConfigHistoryService extends IgenericService<FloatingLicenseConfigHistory, Long> {

    /**
     * Find all deleted configs pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<FloatingLicenseConfigHistory> findAllDeletedConfigsPagable(final Pageable pageable) throws LimasException;

    /**
     * Find deleted configs pagable.
     *
     * @param page the page
     * @param reportdeletedConfigdto the reportdeleted configdto
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<FloatingLicenseConfigHistory> findDeletedConfigsPagable(final Pageable page,
            final ReportDeletedConfigDto reportdeletedConfigdto) throws LimasException;

    /**
     * Prepare export data from configs.
     *
     * @param response the response
     * @param reportDeletedConfigdto the report deleted configdto
     * @throws LimasException the limas exception
     */
    void prepareExportDataFromConfigs(final HttpServletResponse response,
            final ReportDeletedConfigDto reportDeletedConfigdto) throws LimasException;

}
