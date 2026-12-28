package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.LicenceRequestDto;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserDto;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.entity.SystemUserRoleDto;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.dto.LicenceRqstDto;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import jakarta.transaction.Transactional.TxType;
import jakarta.validation.Valid;
import java.util.List;
import org.modelmapper.ModelMapper;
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
 * The Class LicenseRequestController.
 */
@RestController
@RequestMapping("/limas/api/request")
@OpenAPIDefinition(tags = { @Tag(name = "LicenseRequest", description = "Operations pertaining to license requests") })
@SuppressWarnings("PMD.TooManyMethods")
public class LicenseRequestController {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(LicenseRequestController.class);

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The licenser request service. */
    @Autowired
    IlicenserRequestService licenserRequestService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /**
     * Creates the.
     *
     * @param requestDto the request
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "createLicenseRequest", summary = "Create license request for the user")
    @PostMapping
    public ResponseEntity<LicenceRequestDto> create(@Valid final @RequestBody LicenceRequestDto requestDto) throws LimasException {
        final LicenseRequest request = generateLicenseRequestFromDto(requestDto);
        if (licenserRequestService.valid(request)) {
            final var pendingLicenseRequest = licenserRequestService.findByEmailAndProcessedOnIsNull(request.getEmail());
            if (pendingLicenseRequest == null) {
                final LicenseRequest licenseRequest = licenserRequestService.save(request);
                try {
                    licenserRequestService.sendNotification(licenseRequest, false);
                } catch (final Exception e) {
                    SLF4JLOGGER.error("Failed to send email for the license request", e);
                }
                final LicenceRequestDto licenseRequestDto = generateLicenseRequestDto(licenseRequest);
                return new ResponseEntity<>(licenseRequestDto, HttpStatus.CREATED);
            } else {
                final LicenceRequestDto pendingLicenseRequestDto = generateLicenseRequestDto(pendingLicenseRequest);
                return new ResponseEntity<>(pendingLicenseRequestDto, HttpStatus.CONFLICT);
            }
        } else {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * License request dto generator.
     *
     * @param licenseRequest object.
     * @return dto.
     */
    private LicenceRequestDto generateLicenseRequestDto(LicenseRequest licenseRequest) {
        final LicenceRequestDto requestDto = new LicenceRequestDto();
        requestDto.setId(licenseRequest.getId());
        requestDto.setUserName(licenseRequest.getUserName());
        requestDto.setPassword(licenseRequest.getPassword());
        requestDto.setFirstName(licenseRequest.getFirstName());
        requestDto.setLastName(licenseRequest.getLastName());
        requestDto.setEmail(licenseRequest.getEmail());
        requestDto.setCompany(licenseRequest.getCompany());
        requestDto.setContact(licenseRequest.getContact());
        requestDto.setLocal(licenseRequest.getLocal());
        requestDto.setHardwareId(licenseRequest.getHardwareId());
        requestDto.setFeatureName(licenseRequest.getFeatureName());
        requestDto.setFeatureVersion(licenseRequest.getFeatureVersion());
        requestDto.setEnabled(licenseRequest.isEnabled());
        requestDto.setReasonofRequest(licenseRequest.getReasonofRequest());
        requestDto.setGdprConsentStatus(licenseRequest.getGdprConsentStatus());
        if (licenseRequest.getSystemUser() != null) {
            requestDto.setSystemUserDto(generateSystemUserDto(licenseRequest.getSystemUser()));
        }
        return requestDto;
    }

    /**
     * System user dto generator.
     *
     * @param system user object.
     * @return dto.
     */
    private SystemUserDto generateSystemUserDto(SystemUser systemUser) {
        return new SystemUserDto(systemUser.getEmail(), systemUser.getFirstName(), systemUser.getLastName(), systemUser.getEmail(), systemUser.getCompany(),
                systemUser.getContact(), systemUser.getLocal(), systemUser.getPassword(), systemUser.isEnabled(), systemUser.getId(),
                generateSystemUserRoleDto(systemUser.getSystemUserRole()));
    }

    /**
     * System user role dto generator.
     *
     * @param systemUserRole object.
     * @return dto.
     */
    private SystemUserRoleDto generateSystemUserRoleDto(SystemUserRole systemUserRole) {
        final SystemUserRoleDto systemUserRoleDto = new SystemUserRoleDto();
        systemUserRoleDto.setId(systemUserRole.getId());
        systemUserRoleDto.setName(systemUserRole.getName());
        return systemUserRoleDto;
    }

    /**
     * License request object generator.
     *
     * @param requestDto Dto.
     * @return object.
     */
    private LicenseRequest generateLicenseRequestFromDto(final LicenceRequestDto requestDto) {
        final LicenseRequest request = new LicenseRequest();
        request.setUserName(requestDto.getUserName());
        request.setPassword(requestDto.getPassword());
        request.setFirstName(requestDto.getFirstName());
        request.setLastName(requestDto.getLastName());
        request.setEmail(requestDto.getEmail());
        request.setCompany(requestDto.getCompany());
        request.setContact(requestDto.getContact());
        request.setLocal(requestDto.getLocal());
        request.setHardwareId(requestDto.getHardwareId());
        request.setFeatureName(requestDto.getFeatureName());
        request.setFeatureVersion(requestDto.getFeatureVersion());
        request.setEnabled(true);
        request.setReasonofRequest(requestDto.getReasonofRequest());
        request.setGdprConsentStatus(requestDto.getGdprConsentStatus());
        request.setId(requestDto.getId());
        return request;
    }

    /**
     * Find.
     *
     * @param id the id
     * @return the response entity
     */
    @Operation(method = "findLicenseRequestById", summary = "Find license request using identity (id)")
    @GetMapping(value = "{id}")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<LicenceRequestDto> find(final @PathVariable("id") long id) {
        final LicenseRequest licenseRequest = licenserRequestService.findOne(id);
        if (null == licenseRequest) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            final LicenceRequestDto licenseRequestDto = generateLicenseRequestDto(licenseRequest);
            return new ResponseEntity<>(licenseRequestDto, HttpStatus.OK);
        }
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @Operation(method = "findAllLicenseRequests", summary = "List all license requests")
    @GetMapping
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<List<LicenseRequest>> findAll() {
        final List<LicenseRequest> licenseRequests = licenserRequestService.findAll();
        return new ResponseEntity<>(licenseRequests, HttpStatus.OK);
    }

    /**
     * Find all pagable.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @Operation(method = "findAllPageableLicenseRequests", summary = "List all license requests that are pageable")
    @GetMapping(params = { "page", "size" })
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<Page<LicenseRequest>> findAllPagable(final @RequestParam("page") int page, final @RequestParam("size") int size) {
        final Page<LicenseRequest> licenseRequests = licenserRequestService.findAll(PageRequest.of(page, size));
        return new ResponseEntity<>(licenseRequests, HttpStatus.OK);
    }

    /**
     * Find pending license requests.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @Operation(method = "findPendingLicenseRequests", summary = "List all pending license requests that are yet to be approved")
    @GetMapping(value = "/pending", params = { "page", "size" })
    @PreAuthorize("hasRole('SUPERUSER')")
    @SuppressFBWarnings(value = "ENTITY_LEAK", justification = "The pageable response intentionally exposes the existing license request API model")
    public ResponseEntity<Page<LicenseRequest>> findPendingLicenseRequests(final @RequestParam("page") int page, final @RequestParam("size") int size) {
        final Page<LicenseRequest> licenseRequests = licenserRequestService.findByProcessedOnIsNull(PageRequest.of(page, size));
        return new ResponseEntity<>(licenseRequests, HttpStatus.OK);
    }

    /**
     * Find processed license requests.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @Operation(method = "findProcessedLicenseRequests", summary = "List all approved or deleted license requests")
    @GetMapping(value = "/processed", params = { "page", "size" })
    @PreAuthorize("hasRole('SUPERUSER')")
    @SuppressFBWarnings(value = "ENTITY_LEAK", justification = "The pageable response intentionally exposes the existing license request API model")
    public ResponseEntity<Page<LicenseRequest>> findProcessedLicenseRequests(final @RequestParam("page") int page, final @RequestParam("size") int size) {
        final Page<LicenseRequest> licenseRequests = licenserRequestService.findByProcessedOnIsNotNull(PageRequest.of(page, size));
        return new ResponseEntity<>(licenseRequests, HttpStatus.OK);
    }

    /**
     * Update.
     *
     * @param request the request
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "updateLicenseRequest", summary = "Update a license request")
    @PutMapping
    @Transactional(value = TxType.REQUIRES_NEW)
    public ResponseEntity<LicenceRqstDto> update(@Valid final @RequestBody LicenceRqstDto request) throws LimasException {
        final LicenseRequest mapRequest = modelMapper.map(request, LicenseRequest.class);
        final LicenseRequest licenseRequest = licenserRequestService.update(mapRequest);

        // send email notification to the user
        try {
            licenserRequestService.sendNotification(licenseRequest, true);
        } catch (final Exception e) {
            SLF4JLOGGER.error("Failed to send email for the license request", e);
        }
        final LicenceRequestDto licenseRequestDto = generateLicenseRequestDto(licenseRequest);
        final LicenceRqstDto requestLicense = modelMapper.map(licenseRequestDto, LicenceRqstDto.class);
        return new ResponseEntity<>(requestLicense, HttpStatus.CREATED);

    }

    /**
     * Find pending license request by email id.
     *
     * @param email the email
     * @return the response entity
     */
    @Operation(method = "findPendingLicenseRequestByEmail", summary = "Get pending license request for a given email id which is yet to be approved")
    @GetMapping(value = "/pending/{email:.+}")
    @PreAuthorize("hasRole('SUPERUSER')")
    public ResponseEntity<LicenceRequestDto> findPendingLicenseRequestByEmailId(@PathVariable("email") String email) {

        final LicenseRequest licenseRequest = licenserRequestService.findByEmailAndProcessedOnIsNull(email);
        if (null == licenseRequest) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            final LicenceRequestDto licenseRequestDto = generateLicenseRequestDto(licenseRequest);
            return new ResponseEntity<>(licenseRequestDto, HttpStatus.OK);
        }
    }

}
