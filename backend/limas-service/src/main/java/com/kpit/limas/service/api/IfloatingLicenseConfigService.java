package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigQueryDto;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface IFloatingLicenseConfigService.
 *
 * @author amodm1
 */
@SuppressWarnings("PMD.TooManyMethods")
public interface IfloatingLicenseConfigService extends IgenericService<FloatingLicenseConfig, Long> {

    /**
     * Find by expiration date.
     *
     * @param date the date
     * @return the list
     */
    List<FloatingLicenseConfig> findByExpirationDate(final Date date);

    /**
     * Find by expiration date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    List<FloatingLicenseConfig> findByExpirationDate(final Date date, final long systemUserId);

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @return the list
     */
    List<FloatingLicenseConfig> findByMaintenanceDate(final Date date);

    /**
     * Find by maintenance date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    List<FloatingLicenseConfig> findByMaintenanceDate(final Date date, final long systemUserId);

    /**
     * Find by group.
     *
     * @param group the group
     * @return the list
     */
    List<FloatingLicenseConfig> findByGroup(final Group group);

    /**
     * Find by user.
     *
     * @param userId the user id
     * @return the list
     */
    List<FloatingLicenseConfig> findByUser(final long userId);

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the list
     */
    List<FloatingLicenseConfig> findByProfileRole(final ProfileRole profileRole);

    /**
     * Find by expiration date pagable.
     *
     * @param pageable the pageable
     * @param date     the date
     * @param sysId    the sys id
     * @return the page
     */
    Page<FloatingLicenseConfig> findByExpirationDatePagable(final Pageable pageable, final Date date, final long sysId);

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable the pageable
     * @param date     the date
     * @param sysId    the sys id
     * @return the page
     */
    Page<FloatingLicenseConfig> findByMaintenanceDatePagable(final Pageable pageable, final Date date,
            final long sysId);

    /**
     * This methods saves the deleted config in config history table and the
     * respective user who deletes the config is also saved in the history.
     *
     * @param featureConfig the feature config
     * @param sysUsrName    - {@link SystemUser} the systemuser who deleted it
     * @return boolean - {@link boolean} - if successfully deleted returns true
     * @throws LimasException the limas exception
     */
    boolean deleteFloatingLicenseConfigAndSaveHistory(final FloatingLicenseConfig featureConfig,
            final String sysUsrName) throws LimasException;

    /**
     * retrieves all configs available in the config table with paging option.
     *
     * @param pageable the pageable
     * @return FloatingLicenseConfig - {@link FloatingLicenseConfig} returns list of
     *         configs
     * @throws LimasException the limas exception
     */
    Page<ReportFloatingLicenseConfigQueryDto> findAllConfigsPagable(final Pageable pageable) throws LimasException;

    /**
     * Filtered search with paging option, the DTO is used to store search
     * parameters which are used in the search query.
     *
     * @param page                        - {@link Pageable} Object containing
     *                                    pagination information.
     * @param reportFloatingLicenseConfig - {@link ReportFloatingLicenseConfigDto}
     *                                    saves all respective search parameters
     * @return FloatingLicenseConfig - {@link FloatingLicenseConfig} returns list of
     *         configs
     * @throws LimasException the limas exception
     */
    Page<ReportFloatingLicenseConfigQueryDto> findFilteredConfigsPagable(final Pageable page,
            final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) throws LimasException;

    /**
     * this method gathers all data which is required for Export function and the
     * response is generated (Excel).
     *
     * @param response   - {@link HttpServletResponse} a servlet response
     * @param reportsDto the reports DTO
     * @throws LimasException the limas exception
     */
    void prepareExportDataFromConfigs(final HttpServletResponse response,
            final ReportFloatingLicenseConfigDto reportsDto) throws LimasException;

    /**
     * it gets the respective feature featureversions and profilerole for a product
     * profile.
     *
     * @param pp -{@link ProductProfile} takes productProfile
     * @param pr -{@link ProfileRole} takes profileRole
     * @return Map
     */
    Map<String, String> appendFeatureAndFeatureVersions(final ProductProfile pp, final ProfileRole pr);

    /**
     * Find by profile and group.
     *
     * @param profile the profile
     * @param group   the group
     * @return the floating license config
     */
    FloatingLicenseConfig findByProfileAndGroup(final ProductProfile profile, final Group group);

}
