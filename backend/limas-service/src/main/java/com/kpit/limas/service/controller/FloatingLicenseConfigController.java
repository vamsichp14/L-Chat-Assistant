package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.text.DateFormat;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class FloatingLicenseConfigController.
 */
@RestController
@RequestMapping("/limas/api/flconfig")
@OpenAPIDefinition(tags = {
    @Tag(name = "FloatingLicenseConfig", description = "Operations pertaining to floating license configurations") })
@PreAuthorize("hasRole('SUPERUSER')")
@SuppressFBWarnings(value = "ENTITY_LEAK", justification = "This controller preserves the existing floating license configuration response contract")
public class FloatingLicenseConfigController {

    private static final String EXCEPTION_MSG = "Exception while parsing the data";

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(FloatingLicenseConfigController.class);

    private static final String DATE_FORMAT = "MMMM d, yyyy";

    /** The floating license config service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /**
     * Delete.
     *
     * @param sysUsrName the sys usr name
     * @param id         the id
     * @return the response entity
     */

    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @DeleteMapping(value = "{sysUsrName}/{id}")
    @Operation(summary = "Delete a floating license config")
    public ResponseEntity<HttpStatus> delete(final @PathVariable("sysUsrName") String sysUsrName,
            final @PathVariable("id") long id) {
        try {
            final FloatingLicenseConfig featureConfig = floatingLicenseConfigService.findOne(id);
            if (null == featureConfig) {
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            }
            if (floatingLicenseConfigService.deleteFloatingLicenseConfigAndSaveHistory(featureConfig, sysUsrName)) {
                return new ResponseEntity<>(HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        } catch (final Exception e) {
            logger.error("Exception while deleting the floating license config", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find by expiration date.
     *
     * @param dateString the date string
     * @return the response entity
     */
    @GetMapping(value = "e/{date}")
    @Operation(summary = "List all floating license configurations by expiration date")
    public ResponseEntity<List<FloatingLicenseConfig>> findByExpirationDate(
            final @PathVariable("date") String dateString) {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        try {
            date = format.parse(dateString);
        } catch (final ParseException e) {
            logger.error(EXCEPTION_MSG, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);

        }
        List<FloatingLicenseConfig> licenseConfigs = floatingLicenseConfigService.findByExpirationDate(date);
        return new ResponseEntity<>(licenseConfigs, HttpStatus.OK);

    }

    /**
     * Find by expiration date.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @return the response entity
     */
    @GetMapping(value = "e/{date}/{sysUsrId}")
    @Operation(summary = "List all floating license configurations by expiration date for the given system user")
    public ResponseEntity<List<FloatingLicenseConfig>> findByExpirationDate(
            final @PathVariable("date") String dateString, final @PathVariable("sysUsrId") String sysUsrId) {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (final ParseException e) {
            logger.error(EXCEPTION_MSG, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        List<FloatingLicenseConfig> licenseConfigs = floatingLicenseConfigService.findByExpirationDate(date, sysId);
        return new ResponseEntity<>(licenseConfigs, HttpStatus.OK);

    }

    /**
     * Find by expiration date pagable.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @param page       the page
     * @param size       the size
     * @return the response entity
     */
    @GetMapping(value = "e/{date}/{sysUsrId}", params = { "page", "size" })
    @Operation(summary = "List all floating license configurations by expiration date for table paging")
    public ResponseEntity<Page<FloatingLicenseConfig>> findByExpirationDatePagable(
            final @PathVariable("date") String dateString, final @PathVariable("sysUsrId") String sysUsrId,
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (final ParseException e) {
            logger.error(EXCEPTION_MSG, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        Page<FloatingLicenseConfig> licenseConfigs = floatingLicenseConfigService
                .findByExpirationDatePagable(PageRequest.of(page, size), date, sysId);
        return new ResponseEntity<>(licenseConfigs, HttpStatus.OK);

    }

    /**
     * Find by maintenance date.
     *
     * @param dateString the date string
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "m/{date}")
    @Operation(summary = "List all floating license configurations by maintenance date")
    public ResponseEntity<List<FloatingLicenseConfig>> findByMaintenanceDate(
            final @PathVariable("date") String dateString) throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        var date = format.parse(dateString);
        List<FloatingLicenseConfig> licenses = floatingLicenseConfigService.findByMaintenanceDate(date);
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
    @Operation(summary = "List all floating license configurations by maintenance date for the given system user")
    public ResponseEntity<List<FloatingLicenseConfig>> findByMaintenanceDate(
            final @PathVariable("date") String dateString, final @PathVariable("sysUsrId") String sysUsrId)
            throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        var date = format.parse(dateString);
        var sysId = Long.parseLong(sysUsrId);
        List<FloatingLicenseConfig> licenses = floatingLicenseConfigService.findByMaintenanceDate(date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find by maintenance date pagable.
     *
     * @param dateString the date string
     * @param sysUsrId   the sys usr id
     * @param page       the page
     * @param size       the size
     * @return the response entity
     * @throws ParseException the parse exception
     */
    @GetMapping(value = "m/{date}/{sysUsrId}", params = { "page", "size" })
    @Operation(summary = "List all floating license configurations by maintenance date for table paging")
    public ResponseEntity<Page<FloatingLicenseConfig>> findByMaintenanceDatePagable(
            final @PathVariable("date") String dateString, final @PathVariable("sysUsrId") String sysUsrId,
            final @RequestParam("page") int page, final @RequestParam("size") int size) throws ParseException {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(sysUsrId);
        } catch (final ParseException e) {
            logger.error(EXCEPTION_MSG, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        Page<FloatingLicenseConfig> licenses = floatingLicenseConfigService
                .findByMaintenanceDatePagable(PageRequest.of(page, size), date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Find.
     *
     * @param id the id
     * @return the response entity
     */
    @GetMapping(value = "u/{id}")
    @Operation(summary = "List floating license configurations using identity (id)")
    public ResponseEntity<List<FloatingLicenseConfig>> find(final @PathVariable("id") long id) {
        final List<FloatingLicenseConfig> config = floatingLicenseConfigService.findByUser(id);
        return new ResponseEntity<>(config, HttpStatus.OK);
    }

}
