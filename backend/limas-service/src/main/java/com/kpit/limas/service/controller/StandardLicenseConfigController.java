package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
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
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class StandardLicenseConfigController.
 *
 * @author vankadarit
 */
@RestController
@RequestMapping("/limas/api/slconfig")
@OpenAPIDefinition(tags = {
    @Tag(name = "StandardLicenseConfig", description = "Operations pertaining to standard license configurations") })
@PreAuthorize("hasRole('SUPERUSER')")
@SuppressFBWarnings(
        value = {"ENTITY_LEAK", "ENTITY_MASS_ASSIGNMENT"},
        justification = "This controller preserves the existing standard license configuration request and response contract")
public class StandardLicenseConfigController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(StandardLicenseConfigController.class);

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /**
     * Delete.
     *
     * @param id the id
     * @return the response entity
     */

    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a standard license config")
    public ResponseEntity<HttpStatus> delete(final @PathVariable("id") long id) {
        try {
            final StandardLicenseConfig standardConfig = standardLicenseConfigService.findOne(id);
            if (null == standardConfig) {
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            }
            if (standardLicenseConfigService.delete(standardConfig)) {
                return new ResponseEntity<>(HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        } catch (final Exception e) {
            LOGGER.error("Exception while deleting the floating license config", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Creates the.
     *
     * @param standardLicenseConfig the standard license config
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @PostMapping
    @Operation(summary = "Create a standard license config")
    public ResponseEntity<StandardLicenseConfig> create(@RequestBody StandardLicenseConfig standardLicenseConfig)
            throws LimasException {

        StandardLicenseConfig config = standardLicenseConfigService.findOne(standardLicenseConfig.getId());
        if (null != config) {
            return new ResponseEntity<>(config, HttpStatus.CONFLICT);
        }
        var standardLicenseConfigRes = standardLicenseConfigService.save(standardLicenseConfig);
        return new ResponseEntity<>(standardLicenseConfigRes, HttpStatus.CREATED);
    }

    /**
     * Update std configs.
     *
     * @param standardLicenseConfigs the standard license configs
     * @return the response entity
     */

    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @PutMapping
    @Operation(summary = "Update StdConfigs")
    public ResponseEntity<List<StandardLicenseConfig>> updateStdConfigs(
            @RequestBody List<StandardLicenseConfig> standardLicenseConfigs) {
        try {
            List<StandardLicenseConfig> persistedStdConfigs = standardLicenseConfigService
                    .updateStdConfigs(standardLicenseConfigs);
            return new ResponseEntity<>(persistedStdConfigs, HttpStatus.CREATED);
        } catch (final Exception e) {
            LOGGER.error("Exception while updating the standard license config", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all std configs")
    public ResponseEntity<List<StandardLicenseConfigResponse>> findAll() {
        List<StandardLicenseConfig> standardLicenseConfigs = standardLicenseConfigService.findAll();
        return new ResponseEntity<>(mapStandardLicenseConfigs(standardLicenseConfigs), HttpStatus.OK);
    }

    // ========================================================================
    // Private static response classes for GET /slconfig
    // ========================================================================

    private static class StandardLicenseConfigResponse {
        public long id;
        public long versionId;
        public boolean enabled;
        public Date expirationDate;
        public Date maintenanceDate;
        public Date createdDate;
        public Date modifiedDate;
        public int numberOfLicenses;
        public int numberOfOccupiedLicenses;
        public Boolean isCustomerConfig;
        public ProductProfileResponse productProfile;
        public ProfileRoleResponse profileRole;

        @SuppressWarnings("unused")
        public StandardLicenseConfigResponse() {}
    }

    private static class ProductProfileResponse {
        public long id;
        public String name;

        @SuppressWarnings("unused")
        public ProductProfileResponse() {}
    }

    private static class ProfileRoleResponse {
        public long id;
        public String name;
        public int value;

        @SuppressWarnings("unused")
        public ProfileRoleResponse() {}
    }

    // ========================================================================
    // Private mapping methods for GET /slconfig
    // ========================================================================

    private List<StandardLicenseConfigResponse> mapStandardLicenseConfigs(List<StandardLicenseConfig> configs) {
        if (configs == null || configs.isEmpty()) {
            return Collections.emptyList();
        }
        List<StandardLicenseConfigResponse> result = new ArrayList<>(configs.size());
        for (StandardLicenseConfig config : configs) {
            result.add(mapStandardLicenseConfig(config));
        }
        return result;
    }

    private StandardLicenseConfigResponse mapStandardLicenseConfig(StandardLicenseConfig config) {
        StandardLicenseConfigResponse r = new StandardLicenseConfigResponse();
        r.id = config.getId();
        r.versionId = config.getVersionId();
        r.enabled = config.isEnabled();
        r.expirationDate = config.getExpirationDate();
        r.maintenanceDate = config.getMaintenanceDate();
        r.createdDate = config.getCreatedDate();
        r.modifiedDate = config.getModifiedDate();
        r.numberOfLicenses = config.getNumberOfLicenses();
        r.numberOfOccupiedLicenses = config.getNumberOfOccupiedLicenses();
        r.isCustomerConfig = config.getIsCustomerConfig();
        r.productProfile = mapProductProfile(config.getProductProfile());
        r.profileRole = mapProfileRole(config.getProfileRole());
        return r;
    }

    private ProductProfileResponse mapProductProfile(ProductProfile productProfile) {
        if (productProfile == null) {
            return null;
        }
        ProductProfileResponse r = new ProductProfileResponse();
        r.id = productProfile.getId();
        r.name = productProfile.getName();
        return r;
    }

    private ProfileRoleResponse mapProfileRole(ProfileRole profileRole) {
        if (profileRole == null) {
            return null;
        }
        ProfileRoleResponse r = new ProfileRoleResponse();
        r.id = profileRole.getId();
        r.name = profileRole.getName();
        r.value = profileRole.getValue();
        return r;
    }
}