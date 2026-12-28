package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseQueryDto;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Date;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface IFloatingLicenseService.
 */
@SuppressWarnings("PMD.TooManyMethods")
public interface IfloatingLicenseService extends IgenericService<FloatingLicense, Long> {

    /**
     * Save.
     *
     * @param dto the dto
     * @return the floating license
     * @throws LimasException the limas exception
     */
    public FloatingLicense save(FloatingLicenseRequestDto dto) throws LimasException;

    /**
     * Find by expiring on.
     *
     * @param date the date
     * @return the list
     */
    public List<FloatingLicense> findByExpiringOn(Date date);

    /**
     * Find by expiring on.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    public List<FloatingLicense> findByExpiringOn(Date date, long systemUserId);

    /**
     * Delete.
     *
     * @param floatingLicenses the floating licenses
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    public boolean delete(List<FloatingLicense> floatingLicenses) throws LimasException;

    /**
     * Prolong.
     *
     * @param dto the dto
     * @return the floating license
     * @throws LimasException the limas exception
     */
    public FloatingLicense prolong(FlProlongationDto dto) throws LimasException;

    /**
     * Release.
     *
     * @param id the id
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    public boolean release(long id) throws LimasException;

    /**
     * Find by user id.
     *
     * @param userId the user id
     * @return the list
     */
    public List<FloatingLicense> findByUserId(long userId);

    /**
     * Find by user email.
     *
     * @param email the email
     * @return the list
     * @throws LimasException the limas exception
     */
    public List<FloatingLicense> findByUserEmail(String email) throws LimasException;

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the list
     */
    public List<FloatingLicense> findByProfileRole(ProfileRole profileRole);

    /**
     * Find all floating licenses pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    public Page<ReportFloatingLicenseQueryDto> findAllFloatingLicensesPagable(final Pageable pageable)
            throws LimasException;

    /**
     * Find filtered floating licenses.
     *
     * @param page                     the page
     * @param reportFloatingLicensedto the report floating licensedto
     * @return the page
     * @throws LimasException the limas exception
     */
    public Page<ReportFloatingLicenseQueryDto> findFilteredFloatingLicenses(final Pageable page,
            final ReportFloatingLicenseDto reportFloatingLicensedto) throws LimasException;

    /**
     * Prepare export data from floating licenses.
     *
     * @param response                 the response
     * @param reportFloatingLicensedto the report floating licensedto
     * @throws LimasException the limas exception
     * @throws IOException    the IO Exception
     */
    public void prepareExportDataFromFloatingLicenses(final HttpServletResponse response,
            final ReportFloatingLicenseDto reportFloatingLicensedto) throws LimasException, IOException;

    /**
     * Find by expiring on pageable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    public Page<FloatingLicense> findByExpiringOnPageable(final Pageable pageable, final Date date,
            final long systemUserId);

    /**
     * Find by user clientId.
     *
     * @param clientId the clientId
     * @return the list
     * @throws LimasException the limas exception
     */
    public List<FloatingLicense> findByUserClientId(String clientId) throws LimasException;
}
