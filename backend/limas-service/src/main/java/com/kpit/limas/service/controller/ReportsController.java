package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dto.ReportDeletedConfigDto;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigQueryDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseQueryDto;
import com.kpit.limas.dto.ReportStandardLicenseDto;
import com.kpit.limas.dto.ReportStandardLicensesQueryDto;
import com.kpit.limas.service.api.IapprovalScopeService;
import com.kpit.limas.service.api.IfloatingLicenseConfigHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IlicenseHistoryService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class ReportsController.
 */
@RestController
@RequestMapping("/limas/api/report")
@OpenAPIDefinition(tags = { @Tag(name = "Reports", description = "Operations pertaining to reports") })
@SuppressWarnings("PMD.TooManyMethods")
@PreAuthorize("hasRole('SUPERUSER')")
public class ReportsController {

    /** The Constant logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ReportsController.class);

    /** The Constant INVALID_REQUEST_MESSAGE. */
    private static final String INVALID_REQUEST_MESSAGE = "Invalid request {}";

    /** The approval scope service. */
    @Autowired
    IapprovalScopeService approvalScopeService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The floating license config service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The floating license config history service. */
    @Autowired
    IfloatingLicenseConfigHistoryService floatingLicenseConfigHistoryService;

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /** The license history service. */
    @Autowired
    IlicenseHistoryService licenseHistoryService;

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /** The floating license history service. */
    @Autowired
    IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /**
     * Find by parameters.
     *
     * @param page                      the page
     * @param size                      the size
     * @param reportFloatingLicenseConfigDto the report floating license config dto
     * @return the response entity
     */
    @PostMapping(value = "/filteredconfigs", params = { "page", "size" })
    @Operation(summary = "List all floating license configurations for the given parameters")
    public ResponseEntity<Page<ReportFloatingLicenseConfigQueryDto>> findByParameters(
            final @RequestParam("page") int page, final @RequestParam("size") int size,
            @RequestBody ReportFloatingLicenseConfigDto reportFloatingLicenseConfigDto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Filtered configs report: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateFloatingConfigScope(reportFloatingLicenseConfigDto, email);

                // Super User with no assigned Groups or Profiles gets an empty result — never the global fallback
                final boolean noGroupScope = reportFloatingLicenseConfigDto.getGroup() == null
                        || reportFloatingLicenseConfigDto.getGroup().isEmpty();
                final boolean noProfileScope = reportFloatingLicenseConfigDto.getProductProfile() == null
                        || reportFloatingLicenseConfigDto.getProductProfile().isEmpty();
                if (noGroupScope && noProfileScope) {
                    final PageRequest pageRequest = PageRequest.of(page, size);
                    return new ResponseEntity<>(new PageImpl<>(java.util.Collections.emptyList(), pageRequest, 0), HttpStatus.OK);
                }
            }

            final Page<ReportFloatingLicenseConfigQueryDto> floatingLicenseConfigs = floatingLicenseConfigService
                    .findFilteredConfigsPagable(PageRequest.of(page, size), reportFloatingLicenseConfigDto);
            return new ResponseEntity<>(floatingLicenseConfigs, HttpStatus.OK);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find all configs.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "/all", params = { "page", "size" })
    @Operation(summary = "List all Floating License Configurations")
    public ResponseEntity<Page<ReportFloatingLicenseConfigQueryDto>> findAllConfigs(
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        try {
            final Page<ReportFloatingLicenseConfigQueryDto> floatingLicenseConfigs = floatingLicenseConfigService
                    .findAllConfigsPagable(PageRequest.of(page, size));
            if (floatingLicenseConfigs != null && floatingLicenseConfigs.hasContent()) {
                return new ResponseEntity<>(floatingLicenseConfigs, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(floatingLicenseConfigs, HttpStatus.NOT_FOUND);
            }
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find all deleted configs.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "/alldeleted", params = { "page", "size" })
    @Operation(summary = "List all deleted Floating License Configurations")
    public ResponseEntity<Page<FloatingLicenseConfigHistory>> findAllDeletedConfigs(
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        try {
            final Page<FloatingLicenseConfigHistory> deletedConfigs = floatingLicenseConfigHistoryService
                    .findAllDeletedConfigsPagable(PageRequest.of(page, size));
            if (deletedConfigs != null && deletedConfigs.hasContent()) {
                return new ResponseEntity<>(deletedConfigs, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(deletedConfigs, HttpStatus.NOT_FOUND);
            }
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find pageable deleted config history.
     *
     * @param page                   the page
     * @param size                   the size
     * @param reportdeletedConfigdto the reportdeleted configdto
     * @return the response entity
     */
    @PostMapping(value = "/deletedconfigs", params = { "page", "size" })
    @Operation(summary = "List all floating license configurations for the given parameters")
    public ResponseEntity<Page<FloatingLicenseConfigHistory>> findPageableDeletedConfigHistory(
            final @RequestParam("page") int page, final @RequestParam("size") int size,
            @RequestBody ReportDeletedConfigDto reportdeletedConfigdto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Deleted configs report: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateDeletedFloatingConfigScope(reportdeletedConfigdto, email);

                // Super User with no assigned scope gets an empty result — never the global fallback
                final boolean noGroupScope = reportdeletedConfigdto.getGroupNames() == null
                        || reportdeletedConfigdto.getGroupNames().isEmpty();
                final boolean noProfileScope = reportdeletedConfigdto.getProductProfileNames() == null
                        || reportdeletedConfigdto.getProductProfileNames().isEmpty();
                if (noGroupScope && noProfileScope) {
                    final PageRequest pageRequest = PageRequest.of(page, size);
                    return new ResponseEntity<>(new PageImpl<>(java.util.Collections.emptyList(), pageRequest, 0), HttpStatus.OK);
                }
            }

            final Page<FloatingLicenseConfigHistory> deletedConfigs = floatingLicenseConfigHistoryService
                    .findDeletedConfigsPagable(PageRequest.of(page, size), reportdeletedConfigdto);
            return new ResponseEntity<>(deletedConfigs, HttpStatus.OK);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Export floating license configs.
     *
     * @param response                       the response
     * @param reportFloatingLicenseConfigDto the report floating license config dto
     * @return the response entity
     */
    @GetMapping(value = "/excel/export/floatingLicenseConfigs")
    @Operation(summary = "Generate excel report for floating license configurations")
    public ResponseEntity<HttpStatus> exportFloatingLicenseConfigs(final HttpServletResponse response,
            @RequestBody(required = false) ReportFloatingLicenseConfigDto reportFloatingLicenseConfigDto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Floating config export: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                if (reportFloatingLicenseConfigDto == null) {
                    reportFloatingLicenseConfigDto = new ReportFloatingLicenseConfigDto();
                }
                approvalScopeService.populateFloatingConfigScope(reportFloatingLicenseConfigDto, email);
            }

            floatingLicenseConfigService.prepareExportDataFromConfigs(response, reportFloatingLicenseConfigDto);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Export deleted configs.
     *
     * @param response               the response
     * @param reportdeletedConfigdto the reportdeleted configdto
     * @return the response entity
     */
    @PostMapping(value = "/excel/export/deletedconfigs")
    @Operation(summary = "Generate excel report for deleted floating license configurations")
    public ResponseEntity<HttpStatus> exportDeletedConfigs(final HttpServletResponse response,
            @RequestBody ReportDeletedConfigDto reportdeletedConfigdto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Deleted configs export: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateDeletedFloatingConfigScope(reportdeletedConfigdto, email);
            }

            floatingLicenseConfigHistoryService.prepareExportDataFromConfigs(response, reportdeletedConfigdto);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find all pageable standard licenses.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "/allstandardlicenses", params = { "page", "size" })
    @Operation(summary = "List all Standard Licenses")
    public ResponseEntity<Page<ReportStandardLicensesQueryDto>> findAllPageableStandardLicenses(
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        try {
            final Page<ReportStandardLicensesQueryDto> standardLicenses = licenseService
                    .findAllStandardLicensesPagable(PageRequest.of(page, size));
            if (standardLicenses != null && standardLicenses.hasContent()) {
                return new ResponseEntity<>(standardLicenses, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(standardLicenses, HttpStatus.NOT_FOUND);
            }
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find pageable license history.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "/allstandarddeleted", params = { "page", "size" })
    @Operation(summary = "List all deleted standard licenses history")
    public ResponseEntity<Page<LicenseHistory>> findPageableLicenseHistory(
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        try {
            final Page<LicenseHistory> deletedStandardLicenses = licenseHistoryService
                    .findAllDeletedLicensePagable(PageRequest.of(page, size));
            if (deletedStandardLicenses != null && deletedStandardLicenses.hasContent()) {
                return new ResponseEntity<>(deletedStandardLicenses, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(deletedStandardLicenses, HttpStatus.NOT_FOUND);
            }
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find standard licenses.
     *
     * @param page                    the page
     * @param size                    the size
     * @param reportStandardLicensedto the report standard licensedto
     * @return the response entity
     */
    @PostMapping(value = "/standardlicenses", params = { "page", "size" })
    @Operation(summary = "List all standard license for the given parameters")
    public ResponseEntity<Page<ReportStandardLicensesQueryDto>> findStandardLicenses(
            final @RequestParam("page") int page, final @RequestParam("size") int size,
            @RequestBody ReportStandardLicenseDto reportStandardLicensedto) {
        try {
            final Page<ReportStandardLicensesQueryDto> standardLicenses = licenseService
                    .findFilteredStandardLicenses(PageRequest.of(page, size), reportStandardLicensedto);
            return new ResponseEntity<>(standardLicenses, HttpStatus.OK);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find pageable deleted license history.
     *
     * @param page                     the page
     * @param size                     the size
     * @param reportDeletedLicensedto  the report deleted licensedto
     * @return the response entity
     */
    @PostMapping(value = "/deletedlicenses", params = { "page", "size" })
    @Operation(summary = "List all deleted standard licenses for the given parameters")
    public ResponseEntity<Page<LicenseHistory>> findPageableDeletedLicenseHistory(
            final @RequestParam("page") int page, final @RequestParam("size") int size,
            @RequestBody ReportDeletedLicenseDto reportDeletedLicensedto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                // Super User: overwrite scope fields with server-side assigned names.
                // Client-supplied values are not trusted for authorization.
                if (email == null || email.isBlank()) {
                    LOGGER.error("Deleted license report: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateScopeNames(reportDeletedLicensedto, email);

                // A Super User with no assigned groups or profiles must see an empty result,
                // not the global unfiltered fallback.
                if (reportDeletedLicensedto.getGroupNames().isEmpty()
                        && reportDeletedLicensedto.getProductProfileNames().isEmpty()) {
                    final PageRequest pageRequest = PageRequest.of(page, size);
                    return new ResponseEntity<>(new PageImpl<>(java.util.Collections.emptyList(), pageRequest, 0), HttpStatus.OK);
                }
            }

            final Page<LicenseHistory> deletedLicenses = licenseHistoryService
                    .findDeletedLicensePagable(PageRequest.of(page, size), reportDeletedLicensedto);
            return new ResponseEntity<>(deletedLicenses, HttpStatus.OK);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Export standard licenses.
     *
     * @param response                 the response
     * @param reportStandardLicensedto the report standard licensedto
     * @return the response entity
     */
    @GetMapping(value = "/excel/export/standardlicenses")
    @Operation(summary = "Generate excel report for standard licenses")
    public ResponseEntity<HttpStatus> exportStandardLicenses(final HttpServletResponse response,
            @RequestBody(required = false) ReportStandardLicenseDto reportStandardLicensedto) {
        try {
            licenseService.prepareExportDataFromLicenses(response, reportStandardLicensedto);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Export deleted licenses.
     *
     * @param response                the response
     * @param reportdeletedLicensedto the reportdeleted licensedto
     * @return the response entity
     */
    @PostMapping(value = "/excel/export/deletedlicenses")
    @Operation(summary = "Generate excel report for deleted standard licenses")
    public ResponseEntity<HttpStatus> exportDeletedLicenses(final HttpServletResponse response,
            @RequestBody ReportDeletedLicenseDto reportdeletedLicensedto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Deleted license export: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateScopeNames(reportdeletedLicensedto, email);
            }

            licenseHistoryService.prepareExportDataFromLicenses(response, reportdeletedLicensedto);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find all pageable floating licenses.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "/allfloatinglicenses", params = { "page", "size" })
    @Operation(summary = "List all Floating Licenses")
    public ResponseEntity<Page<ReportFloatingLicenseQueryDto>> findAllPageableFloatingLicenses(
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        try {
            final Page<ReportFloatingLicenseQueryDto> floatingLicenses = floatingLicenseService
                    .findAllFloatingLicensesPagable(PageRequest.of(page, size));
            return new ResponseEntity<>(floatingLicenses, HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find pageable floating history.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */
    @GetMapping(value = "/allfloatingdeleted", params = { "page", "size" })
    @Operation(summary = "List all floating licenses deleted history")
    public ResponseEntity<Page<FloatingLicenseHistory>> findPageableFloatingHistory(
            final @RequestParam("page") int page, final @RequestParam("size") int size) {
        try {
            final Page<FloatingLicenseHistory> deletedFloatingLicenses = floatingLicenseHistoryService
                    .findAllDeletedFloatingLicensePagable(PageRequest.of(page, size));
            if (deletedFloatingLicenses != null && deletedFloatingLicenses.hasContent()) {
                return new ResponseEntity<>(deletedFloatingLicenses, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(deletedFloatingLicenses, HttpStatus.NOT_FOUND);
            }
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find floating licenses.
     *
     * @param page                     the page
     * @param size                     the size
     * @param reportFloatingLicensedto the report floating licensedto
     * @return the response entity
     */
    @PostMapping(value = "/floatinglicenses", params = { "page", "size" })
    @Operation(summary = "List all floating license for the given parameters")
    public ResponseEntity<Page<ReportFloatingLicenseQueryDto>> findFloatingLicenses(
            final @RequestParam("page") int page, final @RequestParam("size") int size,
            @RequestBody ReportFloatingLicenseDto reportFloatingLicensedto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Floating license report: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateFloatingLicenseScope(reportFloatingLicensedto, email);

                // Super User with no assigned groups or profiles gets an empty result — never the global fallback
                if ((reportFloatingLicensedto.getGroupIds() == null || reportFloatingLicensedto.getGroupIds().isEmpty())
                        && (reportFloatingLicensedto.getProductProfile() == null || reportFloatingLicensedto.getProductProfile().isEmpty())) {
                    final PageRequest pageRequest = PageRequest.of(page, size);
                    return new ResponseEntity<>(new PageImpl<>(java.util.Collections.emptyList(), pageRequest, 0), HttpStatus.OK);
                }
            }

            final Page<ReportFloatingLicenseQueryDto> floatingLicenses = floatingLicenseService
                    .findFilteredFloatingLicenses(PageRequest.of(page, size), reportFloatingLicensedto);
            return new ResponseEntity<>(floatingLicenses, HttpStatus.OK);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find deleted floating licenses.
     *
     * @param page                     the page
     * @param size                     the size
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @return the response entity
     */
    @PostMapping(value = "/deletedfloating", params = { "page", "size" })
    @Operation(summary = "List all floating license configurations for the given parameters")
    public ResponseEntity<Page<FloatingLicenseHistory>> findDeletedFloatingLicenses(
            final @RequestParam("page") int page, final @RequestParam("size") int size,
            @RequestBody ReportDeletedLicenseDto reportDeletedFloatingdto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Deleted floating license report: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateDeletedFloatingLicenseScope(reportDeletedFloatingdto, email);

                // Super User with no assigned scope gets an empty result — never the global fallback
                final boolean noGroupScope = reportDeletedFloatingdto.getGroupIds() == null
                        || reportDeletedFloatingdto.getGroupIds().isEmpty();
                final boolean noProfileScope = reportDeletedFloatingdto.getProductProfileNames() == null
                        || reportDeletedFloatingdto.getProductProfileNames().isEmpty();
                if (noGroupScope && noProfileScope) {
                    final PageRequest pageRequest = PageRequest.of(page, size);
                    return new ResponseEntity<>(new PageImpl<>(java.util.Collections.emptyList(), pageRequest, 0), HttpStatus.OK);
                }
            }

            final Page<FloatingLicenseHistory> floatingLicenses = floatingLicenseHistoryService
                    .findFilteredDeletedFloatingLicenses(PageRequest.of(page, size), reportDeletedFloatingdto);
            return new ResponseEntity<>(floatingLicenses, HttpStatus.OK);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Export floating licenses.
     *
     * @param response                 the response
     * @param reportFloatingLicensedto the report floating licensedto
     * @return the response entity
     */
    // this endpoint is active floating license licenses are exported.
    @PostMapping(path = "/excel/export/floatinglicenses")
    @Operation(summary = "Generate excel report for floating licenses")
    public ResponseEntity<HttpStatus> exportFloatingLicenses(HttpServletResponse response,
            @RequestBody ReportFloatingLicenseDto reportFloatingLicensedto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Floating license export: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateFloatingLicenseScope(reportFloatingLicensedto, email);
            }

            floatingLicenseService.prepareExportDataFromFloatingLicenses(response, reportFloatingLicensedto);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Export deleted floating licenses.
     *
     * @param response                 the response
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @return the response entity
     */
    // this endpoint is active deleted licenses are exported.
    @PostMapping("/excel/export/deletedfloatinglicenses")
    @Operation(summary = "Generate excel report for floating licenses")
    public ResponseEntity<HttpStatus> exportDeletedFloatingLicenses(HttpServletResponse response,
            @RequestBody ReportDeletedLicenseDto reportDeletedFloatingdto,
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {
        try {
            final boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

            if (!isAdmin) {
                if (email == null || email.isBlank()) {
                    LOGGER.error("Deleted floating license export: authenticated token is missing the email claim");
                    return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
                }
                approvalScopeService.populateDeletedFloatingLicenseScope(reportDeletedFloatingdto, email);
            }

            floatingLicenseHistoryService.prepareExportDataFromFloatingLicenses(response, reportDeletedFloatingdto);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
