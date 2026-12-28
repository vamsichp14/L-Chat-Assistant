package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.text.DateFormat;
import java.text.ParseException;
import java.text.SimpleDateFormat;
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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class FloatingLicenseController.
 */
@RestController
@RequestMapping("/limas/api/flicense")
@OpenAPIDefinition(tags = {
    @Tag(name = "FloatingLicense", description = "Operations pertaining to floating licenses") })
@PreAuthorize("hasRole('SUPERUSER')")
@SuppressFBWarnings(value = "ENTITY_LEAK", justification = "This controller preserves the existing floating license response contract")
public class FloatingLicenseController {

    /** The slf 4 j logger. */
    private  static final Logger slf4jLogger = LoggerFactory.getLogger(FloatingLicenseController.class);

    private static final String DATE_FORMAT = "MMMM d, yyyy";
    
    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /**
     * Creates the.
     *
     * @param requestDto the request dto
     * @return the response entity
     */
    @PostMapping
    @Operation(summary = "Create a floating license")
    public ResponseEntity<FloatingLicense> create(@RequestBody FloatingLicenseRequestDto requestDto) {
        try {
            final FloatingLicense floatingLicense = floatingLicenseService.save(requestDto);
            return new ResponseEntity<>(floatingLicense, HttpStatus.CREATED);
        } catch (LimasException e) {
            return new ResponseEntity<>(new FloatingLicense(), HttpStatus.BAD_REQUEST);
        }

    }

    /**
     * Find by expiring on.
     *
     * @param dateString the date string
     * @return the response entity
     */
    @GetMapping(value = "e/{date}")
    @Operation(summary = "List all floating licenses by expiring date")
    public ResponseEntity<List<FloatingLicense>> findByExpiringOn(@PathVariable("date") String dateString) {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        try {
            date = format.parse(dateString);
        } catch (ParseException e) {
            slf4jLogger.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        List<FloatingLicense> licenses = floatingLicenseService.findByExpiringOn(date);
        return new ResponseEntity<>(licenses, HttpStatus.OK);

    }

    /**
     * Find by expiring on.
     *
     * @param dateString the date string
     * @param systemUserId the system user id
     * @return the response entity
     */
    @GetMapping(value = "e/{date}/{systemUserId}")
    @Operation(summary = "List all floating licenses by expiring date for the given system user")
    public ResponseEntity<List<FloatingLicense>> findByExpiringOn(@PathVariable("date") String dateString,
            @PathVariable("systemUserId") String systemUserId) {
        DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(systemUserId);
        } catch (ParseException e) {
            slf4jLogger.error(e.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        List<FloatingLicense> licenses = floatingLicenseService.findByExpiringOn(date, sysId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);

    }

    /**
     * Prolong license.
     *
     * @param dto the dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "p")
    @Operation(summary = "Prolong or extend floating license with default checkout time")
    public ResponseEntity<FloatingLicense> prolongLicense(@RequestBody FlProlongationDto dto) throws LimasException {
        FloatingLicense floatingLicense = floatingLicenseService.prolong(dto);
        return new ResponseEntity<>(floatingLicense, HttpStatus.OK);
    }

    /**
     * Release license.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "r/{id}")
    @Operation(summary = "Release or delete a floating license")
    public ResponseEntity<Boolean> releaseLicense(@PathVariable("id") long id) throws LimasException {
        return new ResponseEntity<>((Boolean) (floatingLicenseService.release(id)), HttpStatus.OK);
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @GetMapping(value = "u/{email:.+}")
    @Operation(summary = "Find a floating license by user's email")
    public  ResponseEntity<List<FloatingLicense>>  findByEmail(@PathVariable("email") String email) throws LimasException {
        try {
            List<FloatingLicense> licenses;
            licenses = floatingLicenseService.findByUserEmail(email);
            if (!(licenses.isEmpty())) {
                return new ResponseEntity<>(licenses, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (LimasException le) {
            slf4jLogger.error("Exception while finding the Limas license {}", le.getLocalizedMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find by expiring on pageable.
     *
     * @param dateString the date string
     * @param systemUserId the system user id
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "ex/{date}/{systemUserId}", params = { "page", "size" })
    @Operation(summary = "List all floating licenses by expiring date for the given system user")
    public ResponseEntity<Page<FloatingLicense>> findByExpiringOnPageable(final @PathVariable("date") String dateString,
            final @PathVariable("systemUserId") String systemUserId, final @RequestParam("page") int page,
            final @RequestParam("size") int size) {
        final DateFormat format = new SimpleDateFormat(DATE_FORMAT, Locale.ENGLISH);
        Date date;
        long sysId;
        try {
            date = format.parse(dateString);
            sysId = Long.parseLong(systemUserId);
        } catch (final ParseException e) {
            slf4jLogger.error("Exception while parsing date", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        final Page<FloatingLicense> floatingLicenses = floatingLicenseService
                .findByExpiringOnPageable(PageRequest.of(page, size), date, sysId);
        return new ResponseEntity<>(floatingLicenses, HttpStatus.OK);
    }

}
