package com.kpit.limas.service.api;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.CloudFeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FeatureAuthorization;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import com.kpit.limas.dto.LicenseProlongationDto;
import com.kpit.limas.dto.ReportStandardLicenseDto;
import com.kpit.limas.dto.ReportStandardLicensesQueryDto;
import com.kpit.limas.service.exception.FeatureAuthorizationException;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.security.PrivateKey;
import java.security.SignatureException;
import java.security.spec.InvalidKeySpecException;
import java.util.Date;
import java.util.List;
import java.util.Map;
import javax.crypto.BadPaddingException;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface ILicenseService.
 *
 * @author amodm1
 */
@SuppressWarnings("PMD.TooManyMethods")
public interface IlicenseService extends IgenericService<License, Long> {

    /**
     * Find by product profile.
     *
     * @param productProfile the product profile
     * @return the list
     */
    List<License> findByProductProfile(final ProductProfile productProfile);

    /**
     * Find by user.
     *
     * @param user the user
     * @return the list
     */
    List<License> findByUser(final User user);

    /**
     * Find by expiry date.
     *
     * @param date the date
     * @return the list
     */
    List<License> findByExpiryDate(final Date date);

    /**
     * Find by expiration date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    List<License> findByExpirationDate(final Date date, final long systemUserId);

    /**
     * Find by expiration date pagable.
     *
     * @param pageable the pageable
     * @param date     the date
     * @return the page
     */
    Page<License> findByExpirationDatePagable(final Pageable pageable, final Date date);

    /**
     * Find by expiration date pagable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    Page<License> findByExpirationDatePagable(final Pageable pageable, final Date date, final long systemUserId);

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @return the list
     */
    List<License> findByMaintenanceDate(final Date date);

    /**
     * Find by maintenance date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    List<License> findByMaintenanceDate(final Date date, final long systemUserId);

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable the pageable
     * @param date     the date
     * @return the page
     */
    Page<License> findByMaintenanceDatePagable(final Pageable pageable, final Date date);

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    Page<License> findByMaintenanceDatePagable(final Pageable pageable, final Date date, final long systemUserId);

    /**
     * Gets the ecc encrypted license.
     *
     * @param user the user
     * @return the ecc encrypted license
     */
    Map<String, Object> getEccEncryptedLicense(final User user);

    /**
     * Gets the aes encrypted license.
     *
     * @param user the user
     * @return the aes encrypted license
     */
    Map<String, Object> getAesEncryptedLicense(final User user);

    /**
     * retrieves all licenses available in the License table with paging option.
     *
     * @param pageable - {@link Pageable} Object containing pagination information.
     * @return License - a list of {@link License} objects with paging information
     * @throws LimasException the limas exception
     */
    Page<ReportStandardLicensesQueryDto> findAllStandardLicensesPagable(final Pageable pageable) throws LimasException;

    /**
     * This methods saves the deleted license in license history table.
     *
     * @param e the e
     * @throws LimasException the limas exception
     */
    void saveDeletedLicense(final License e) throws LimasException;

    /**
     * Filtered search with paging option, the DTO is used to store search
     * parameters which are used in the search query.
     *
     * @param page                     the page
     * @param reportStandardLicensedto - {@link ReportStandardLicenseDto} - used to
     *                                 store all search parameters
     * @return License - a list of {@link License} objects with paging
     * @throws LimasException the limas exception
     */
    Page<ReportStandardLicensesQueryDto> findFilteredStandardLicenses(final Pageable page,
            final ReportStandardLicenseDto reportStandardLicensedto) throws LimasException;

    /**
     * this method gathers all data which is required for Export function and the
     * response is generated (Excel).
     *
     * @param response                 - {@link HttpServletResponse} a servlet
     *                                 response
     * @param reportStandardLicensedto the report standard licensedto
     * @throws LimasException the limas exception
     * @throws IOException    the IOException
     */
    void prepareExportDataFromLicenses(final HttpServletResponse response,
            final ReportStandardLicenseDto reportStandardLicensedto) throws LimasException, IOException;

    /**
     * This function send the user license via email through email server settings
     * present in application settings, if email server settings not present then
     * email server setting are fetched from application.properties file.
     *
     * @param user the user
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    boolean sendLicenseViaEmail(final User user) throws LimasException;

    /**
     * Prolong.
     *
     * @param dto the dto
     * @return the map
     * @throws LimasException the limas exception
     */
    public Map<String, Object> prolong(final LicenseProlongationDto dto) throws LimasException;

    /**
     * Prolong un encrypted license.
     *
     * @param dto the dto
     * @return the map
     * @throws LimasException the limas exception
     */
    public Map<String, Object> prolongUnEncryptedLicense(final LicenseProlongationDto dto) throws LimasException;

    /**
     * createFeatureAuthorization.
     *
     * @param featureAuthorizationRequestDto the featureAuthorizationRequestDto
     * @return the list of FeatureAuthorization
     * @throws FeatureAuthorizationException for Exception
     */
    List<FeatureAuthorization> createFeatureAuthorization(
            final FeatureAuthorizationRequestDto featureAuthorizationRequestDto) throws FeatureAuthorizationException;

    /**
     * This method creates feature authorization objects from a user license based
     * on the featureId and featureVersion passed in the
     * FeatureAuthorizationRequestDto. This method doesn't include hardware id
     * during check.
     *
     * @param cloudFeatureAuthorizationRequestDto for DTO
     *
     * @return the list
     * @throws FeatureAuthorizationException the feature authorization exception
     */

    List<FeatureAuthorization> createFeatureAuthorizationCloud(
            final CloudFeatureAuthorizationRequestDto cloudFeatureAuthorizationRequestDto)
            throws FeatureAuthorizationException;

    /**
     * Find by expiry.
     *
     * @param yesterday the yesterday
     * @param today     the today
     * @return the list
     */
    List<License> findByExpiry(final Date yesterday, final Date today);

    /**
     * getAesEncryptedLicense creates the encrypted license.
     *
     * @param user                    the user
     * @param hardwareId              the hardwareId
     * @param requestId               the requestId
     * @return the Map
     * @throws JsonProcessingException      the JsonProcessingException
     * @throws NoSuchAlgorithmException     the NoSuchAlgorithmException
     * @throws InvalidKeySpecException      the InvalidKeySpecException
     * @throws UnsupportedEncodingException the UnsupportedEncodingException
     * @throws NoSuchPaddingException       the NoSuchPaddingException
     * @throws InvalidKeyException          the InvalidKeyException
     * @throws SignatureException           the SignatureException
     * @throws BadPaddingException          the BadPaddingException
     * @throws IllegalBlockSizeException    the IllegalBlockSizeException
     * @throws LimasException               the LimasException
     */
    Map<String, Object> getAesBasedEncryptedLicense(User user, String hardwareId, String requestId)
            throws JsonProcessingException, NoSuchAlgorithmException, InvalidKeySpecException,
            UnsupportedEncodingException, NoSuchPaddingException, InvalidKeyException, SignatureException,
            BadPaddingException, IllegalBlockSizeException, LimasException;
    
    /**
     * Gets the public key encrypted license.
     *
     * @param user the user
     * @param publicKey the public key
     * @param privateKey the private key
     * @return the public key encrypted license
     * @throws LimasException the limas exception
     */
    Map<String, Object> getLicenseEncryptedByClientPublicKey(User user, String publicKey, PrivateKey privateKey) throws LimasException;
}
