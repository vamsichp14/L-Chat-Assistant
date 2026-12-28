package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.CloudFeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FeatureAuthorization;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FeatureAuthorizationResponseDto;
import com.kpit.limas.dto.LicenseProlongationDto;
import com.kpit.limas.dto.ResponseDto;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.FeatureAuthorizationException;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.text.DateFormat;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class LicenseController.
 */
@RestController
@RequestMapping("/limas/api/license")
@OpenAPIDefinition(tags = { @Tag(name = "License", description = "Operations pertaining to user licenses") })
@SuppressWarnings("PMD.TooManyMethods")
@SuppressFBWarnings(value = "ENTITY_LEAK", justification = "This controller preserves the existing license response contract used by current clients")
public class LicenseController {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(LicenseController.class);

    /** The Constant TOKEN_ERROR_MSG. */
    private static final String TOKEN_ERROR_MSG = "token not found";

    private static final String DATE_FORMAT = "MMMM d, yyyy";

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all licenses")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<List<License>> findAll() {
        List<License> licenses = licenseService.findAll();
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find by expiry date.
     *
     * @param dateString the date string
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "e/{date}")
    @Operation(summary = "List all licenses by expiration date")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<List<License>> findByExpiryDate(final @PathVariable("date") String dateString)
            throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        var date = format.parse(dateString);
        List<License> licenses = licenseService.findByExpiryDate(date);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find by expiry date.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "e/{date}/{sysUsrId}")
    @PreAuthorize("hasRole('SUPERUSER')")
    @Operation(summary = "List all licenses by expiration date for the given system user")
    public ResponseEntity<List<License>> findByExpiryDate(final @PathVariable("date") String dateString,
            final @PathVariable("sysUsrId") String sysUsrId) throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (ParseException e) {
            SLF4JLOGGER.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        List<License> licenses = licenseService.findByExpirationDate(date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find by expiry date pagable.
     *
     * @param dateString the date string
     * @param page       the page
     * @param size       the size
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "e/{date}/{page}/{size}")
    @PreAuthorize("hasRole('SUPERUSER')")
    @Operation(summary = "List all licenses by expiration date for table paging")
    public ResponseEntity<List<License>> findByExpiryDatePagable(final @PathVariable("date") String dateString,
            final @RequestParam("page") int page, final @RequestParam("size") int size) throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        var date = format.parse(dateString);
        Page<License> licenses = licenseService.findByExpirationDatePagable(PageRequest.of(page, size), date);
        return new ResponseEntity<>(licenses.getContent(), HttpStatus.OK);
    }

    /**
     * Find by expiry date pagable.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @param page       the page
     * @param size       the size
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "e/{date}/{page}/{size}{sysUsrId}")
    @Operation(summary = "List all licenses by expiration date for table paging")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<List<License>> findByExpiryDatePagable(final @PathVariable("date") String dateString,
            final @PathVariable("sysUsrId") String sysUsrId, final @RequestParam("page") int page,
            final @RequestParam("size") int size) throws ParseException {
        DateFormat simpleDateFormat = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long systemId;
        try {
            date = simpleDateFormat.parse(dateString);
            systemId = Long.parseLong(sysUsrId);
        } catch (ParseException e) {
            SLF4JLOGGER.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        Page<License> licenses = licenseService.findByExpirationDatePagable(PageRequest.of(page, size), date, systemId);
        return new ResponseEntity<>(licenses.getContent(), HttpStatus.OK);
    }

    /**
     * Find by expiry date pageable.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @param page       the page
     * @param size       the size
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "e/{date}/{sysUsrId}", params = { "page", "size" })
    @PreAuthorize("hasRole('SUPERUSER')")
    @Operation(summary = "List all licenses by expiration date for table paging for the given system user")
    public ResponseEntity<Page<License>> findByExpiryDatePageable(final @PathVariable("date") String dateString,
        final @PathVariable("sysUsrId") String sysUsrId, final @RequestParam("page") int page, final @RequestParam("size") int size)
        throws ParseException {
        return parseDateAndFindLicenses(dateString, sysUsrId, page, size);
    }

    /**
     * Parses the date and find licenses.
     *
     * @param dateString the date string
     * @param sysUsrId the sys usr id
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    private ResponseEntity<Page<License>> parseDateAndFindLicenses(String dateString, String sysUsrId, int page, int size) {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (ParseException e) {
            SLF4JLOGGER.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        Page<License> licenses = licenseService.findByExpirationDatePagable(PageRequest.of(page, size), date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);

    }

    /**
     * Find by maintenance date.
     *
     * @param dateString the date string
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "m/{date}")
    @Operation(summary = "List all licenses by maintenance date")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<List<License>> findByMaintenanceDate(final @PathVariable("date") String dateString)
            throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        date = format.parse(dateString);
        List<License> licenses = licenseService.findByMaintenanceDate(date);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find by maintenance date.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "m/{date}/{sysUsrId}")
    @Operation(summary = "List all licenses by maintenance date for the given system user")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<List<License>> findByMaintenanceDate(final @PathVariable("date") String dateString,
            final @PathVariable("sysUsrId") String sysUsrId) throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (ParseException e) {
            SLF4JLOGGER.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        List<License> licenses = licenseService.findByMaintenanceDate(date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find by maintenance date pageable.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @param page       the page
     * @param size       the size
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "m/{date}/{sysUsrId}", params = { "page", "size" })
    @Operation(summary = "List all licenses by maintenance date for table paging for the given system user")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Page<License>> findByMaintenanceDatePageable(final @PathVariable("date") String dateString,
            final @PathVariable("sysUsrId") String sysUsrId, final @RequestParam("page") int page,
            final @RequestParam("size") int size) throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (ParseException e) {
            SLF4JLOGGER.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        Page<License> licenses = licenseService.findByMaintenanceDatePagable(PageRequest.of(page, size), date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Gets the encrypted license.
     *
     * @param email the email
     * @return the encrypted license
     */
    @GetMapping(value = "enc/i/{email:.+}")
    @Operation(summary = "Fetch encrypted license for the given user")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Map<String, Object>> getEncryptedLicense(final @PathVariable("email") String email) {
        final User user = userService.findByEmail(email);

        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (user.getLicenses().isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            if (user.getGdprConsent() != null) {
                final Map<String, Object> encryptedLicense = licenseService.getEccEncryptedLicense(user);
                return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
            } else {
                try {
                    final User savedUser = userService.save(user);
                    if (savedUser.getGdprConsent() != null) {
                        final Map<String, Object> encryptedLicense = licenseService.getEccEncryptedLicense(user);
                        return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
                    } else {
                        SLF4JLOGGER.error("Error updating the gdpr for the existing user {}", savedUser.getEmail());
                        return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
                    }
                } catch (LimasException e) {
                    SLF4JLOGGER.error("Error updating the gdpr for the existing user", e);
                    return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
                }
            }
        }
    }

    /**
     * Gets the un encrypted license.
     *
     * @param email the email
     * @return the un encrypted license
     */
    @GetMapping(value = "i/{email:.+}")
    @Operation(summary = "Fetch Unencrypted license for the given user")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Map<String, Object>> getUnEncryptedLicense(final @PathVariable("email") String email) {
        final User user = userService.findByEmail(email);

        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (user.getLicenses().isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            if (user.getGdprConsent() != null) {
                final Map<String, Object> unEncryptedLicense = licenseService.getAesEncryptedLicense(user);
                return new ResponseEntity<>(unEncryptedLicense, HttpStatus.OK);
            } else {
                try {
                    final User savedUser = userService.save(user);
                    if (savedUser.getGdprConsent() != null) {
                        final Map<String, Object> unEncryptedLicense = licenseService.getAesEncryptedLicense(user);
                        return new ResponseEntity<>(unEncryptedLicense, HttpStatus.OK);
                    } else {
                        SLF4JLOGGER.error("Error updating the gdpr for the existing user {}", savedUser.getEmail());
                        return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
                    }
                } catch (LimasException e) {
                    SLF4JLOGGER.error("Error updating the gdpr for the existing user", e);
                    return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
                }
            }
        }
    }

    /**
     * Gets the user with security token.
     *
     * @param email the email
     * @return the user with security token
     */
    @Operation(method = "getUserWithSecurityToken", summary = "Get security token for the existing users without token or creating license request")
    @PostMapping(value = "/token")
    public ResponseEntity<ResponseDto> getUserWithSecurityToken(final @RequestBody String email) {
        final User user = userService.findByEmail(email);
        return getSecurityToken(user);
    }

    /**
     * Gets the user with security token.
     *
     * @param email the email
     * @return the user with security token
     */
    private ResponseEntity<ResponseDto> getSecurityToken(final User user) {
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            final ResponseDto response = new ResponseDto();
            if (user.getSecurityToken() != null) {
                response.setData(user.getSecurityToken().getToken());
                return new ResponseEntity<>(response, HttpStatus.OK);
            } else {
                try {
                    final User savedUser = userService.save(user);
                    if (savedUser.getSecurityToken() != null) {
                        response.setData(savedUser.getSecurityToken().getToken());
                        return new ResponseEntity<>(response, HttpStatus.OK);
                    } else {
                        response.setData(TOKEN_ERROR_MSG);
                        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
                    }
                } catch (final LimasException e) {
                    SLF4JLOGGER.error("Error updating the token for the existing user", e);
                    response.setData(TOKEN_ERROR_MSG);
                    return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
                }
            }
        }
    }

    /**
     * Send license via email.
     *
     * @param email the email
     * @return the response entity
     */
    @Operation(method = "sendLicenseOverEmail", summary = "Send license to the user over email")
    @GetMapping(value = "/enc/i/{email:.+}/send")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Boolean> sendLicenseViaEmail(final @PathVariable("email") String email) {
        final User user = userService.findByEmail(email);

        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            try {
                final boolean isEmailSuccessfull = licenseService.sendLicenseViaEmail(user);
                return new ResponseEntity<>(isEmailSuccessfull, HttpStatus.OK);
            } catch (final LimasException e) {
                SLF4JLOGGER.error("Exception while sending the user license over email", e);
                return new ResponseEntity<>(Boolean.FALSE, HttpStatus.INTERNAL_SERVER_ERROR);
            }

        }
    }

    /**
     * Prolong license.
     *
     * @param dto the dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/prolong")
    @Operation(summary = "Prolong or extend license with configured ping back time")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Map<String, Object>> prolongLicense(@RequestBody LicenseProlongationDto dto)
            throws LimasException {
        final Map<String, Object> licenseEncrypted = licenseService.prolong(dto);
        if (null == licenseEncrypted) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(licenseEncrypted, HttpStatus.OK);
    }

    /**
     * Prolong unenc encrypted license.
     *
     * @param dto the dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/unenc/prolong")
    @Operation(summary = "Prolong or extend license with configured ping back time")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Map<String, Object>> prolongUnEncryptedLicense(@RequestBody LicenseProlongationDto dto)
            throws LimasException {
        final Map<String, Object> licenseUnEncrypted = licenseService.prolongUnEncryptedLicense(dto);

        if (null == licenseUnEncrypted) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(licenseUnEncrypted, HttpStatus.OK);
    }

    /**
     * Creates the feature authorization.
     *
     * @param frequestDto the f request dto
     * @return the response entity
     */
    @PostMapping(value = "/featureauthorization")
    @Operation(summary = "Get feature authorization for a particular feature and version")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeatureAuthorizationResponseDto> createFeatureAuthorization(
            @Valid final @RequestBody FeatureAuthorizationRequestDto frequestDto) {
        FeatureAuthorizationResponseDto featureAuthorizationResponseDto = new FeatureAuthorizationResponseDto();
        List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
        try {
            featureAuthorizations = licenseService.createFeatureAuthorization(frequestDto);
            if (!featureAuthorizations.isEmpty()) {
                featureAuthorizationResponseDto.setFeatureAuthorizations(featureAuthorizations);
                featureAuthorizationResponseDto.setEmail(frequestDto.getEmail());
                featureAuthorizationResponseDto.setMessage("Successfully obtained feature authorizations for user license");
                return new ResponseEntity<>(featureAuthorizationResponseDto, HttpStatus.OK);
            } else {
                featureAuthorizationResponseDto.setEmail(frequestDto.getEmail());
                featureAuthorizationResponseDto.setMessage("Feature authorizations not found for user license");
                featureAuthorizationResponseDto.setFeatureAuthorizations(featureAuthorizations);
                return new ResponseEntity<>(featureAuthorizationResponseDto, HttpStatus.NOT_FOUND);
            }
        } catch (FeatureAuthorizationException e) {
            featureAuthorizationResponseDto.setMessage(e.getMessage());
            featureAuthorizationResponseDto.setEmail(frequestDto.getEmail());
            featureAuthorizationResponseDto.setFeatureAuthorizations(featureAuthorizations);
            SLF4JLOGGER.error("No feature authorizations found for the requested user");
            return new ResponseEntity<>(featureAuthorizationResponseDto, HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Gets the feature authorization cloud.
     *
     * @param frequestDto the f request dto
     * @return the feature authorization cloud
     */
    @PostMapping(value = "/featureauthorization/cloud")
    @Operation(summary = "Get feature authorization for a particular feature and version used in cloud")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FeatureAuthorizationResponseDto> getFeatureAuthorizationCloud(
            @Valid final @RequestBody CloudFeatureAuthorizationRequestDto frequestDto) {
        FeatureAuthorizationResponseDto responseDto = new FeatureAuthorizationResponseDto();
        List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
        try {
            featureAuthorizations = licenseService.createFeatureAuthorizationCloud(frequestDto);
            if (featureAuthorizations != null && !featureAuthorizations.isEmpty()) {
                responseDto.setFeatureAuthorizations(featureAuthorizations);
                responseDto.setEmail(frequestDto.getEmail());
                responseDto.setMessage("Successfully obtained feature authorizations for user license");
                return new ResponseEntity<>(responseDto, HttpStatus.OK);
            } else {
                responseDto.setEmail(frequestDto.getEmail());
                responseDto.setMessage("Feature authorizations not found for user license");
                responseDto.setFeatureAuthorizations(featureAuthorizations);
                return new ResponseEntity<>(responseDto, HttpStatus.NOT_FOUND);
            }
        } catch (FeatureAuthorizationException e) {
            responseDto.setMessage(e.getMessage());
            responseDto.setEmail(frequestDto.getEmail());
            responseDto.setFeatureAuthorizations(featureAuthorizations);
            SLF4JLOGGER.error("No feature authorizations found for the requested user");
            return new ResponseEntity<>(responseDto, HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Gets the user with security token.
     *
     * @param clientId the clientId
     * @return the user with security token
     */
    @Operation(method = "getUserWithSecurityToken", summary = "Get security token for the existing users without token or creating license request")
    @PostMapping("/token/clientid")
    public ResponseEntity<ResponseDto> getUserWithSecurityTokenByClientId(final @RequestBody String clientId) {
        final User user = userService.findByClientId(clientId);
        return getSecurityToken(user);
    }

}
