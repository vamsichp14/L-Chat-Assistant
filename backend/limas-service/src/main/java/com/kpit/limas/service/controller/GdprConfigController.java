package com.kpit.limas.service.controller;

import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.entity.GdprConfigDto;
import com.kpit.limas.service.api.IgdprConfigService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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
 * The Class GdprConfigController.
 */
@RestController
@RequestMapping("/limas/api/gdprconfig")
@OpenAPIDefinition(tags = {
    @Tag(name = "GdprConfig", description = "Operations pertaining to gdpr configuration on LIMAS") })
//@PreAuthorize("hasRole('ADMIN')") 
public class GdprConfigController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GdprConfigController.class);

    /** The gdpr config service. */
    @Autowired
    IgdprConfigService gdprConfigService;

    /**
     * Creates the.
     *
     * @param gdprConfig the gdpr config
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "createGdprConfig", summary = "Create gdpr config for the current LIMAS server")
    @PostMapping
    public ResponseEntity<GdprConfigDto> create(@RequestBody GdprConfigDto gdprConfig) throws LimasException {
        // create gdpr config
        if (null != gdprConfig) {
            GdprConfig gdprCnf = new GdprConfig();
            gdprCnf.setGdprComplianceRequired(gdprConfig.isGdprComplianceRequired());
            gdprCnf.setGdprLicense(gdprConfig.getGdprLicense());            
            GdprConfig savedGdprConfig = gdprConfigService.save(gdprCnf);
            GdprConfigDto gdprConfigDto = generateGdprConfigDto(savedGdprConfig);
            return new ResponseEntity<>(gdprConfigDto, HttpStatus.CREATED);
        } else {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

    }

    /**
     * Gdpr config dto generator.
     *
     * @param gdprConfig object.
     * @return dto.
     */
    private GdprConfigDto generateGdprConfigDto(GdprConfig gdprConfig) {
        GdprConfigDto configDto = new GdprConfigDto();
        configDto.setId(gdprConfig.getId());
        configDto.setGdprLicense(gdprConfig.getGdprLicense());
        configDto.setGdprComplianceRequired(gdprConfig.isGdprComplianceRequired());
        return configDto;
    }

    /**
     * Find.
     *
     * @param id the id
     * @return the response entity
     */
    @Operation(method = "findGdprConfigById", summary = "Find gdpr config using identity (id)")
    @GetMapping(value = "{id}")
    public ResponseEntity<GdprConfigDto> find(final @PathVariable("id") long id) {
        final GdprConfig gdprConfig = gdprConfigService.findOne(id);
        if (null == gdprConfig) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            GdprConfigDto gdprConfigDto = generateGdprConfigDto(gdprConfig);
            return new ResponseEntity<>(gdprConfigDto, HttpStatus.OK);
        }
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @Operation(method = "getGdprConfig", summary = "List all gdpr configs")
    @GetMapping
    public ResponseEntity<List<GdprConfig>> findAll() {
        List<GdprConfig> gdprConfigs = gdprConfigService.findAll();
        return new ResponseEntity<>(gdprConfigs, HttpStatus.OK);
    }

    /**
     * Update.
     *
     * @param gdprConfigDto the gdpr config
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "updateGdprConfig", summary = "Update gdpr config")
    @PutMapping
    public ResponseEntity<GdprConfigDto> update(final @RequestBody GdprConfigDto gdprConfigDto) throws LimasException {
        GdprConfig gdpr =  new GdprConfig();
        gdpr.setGdprComplianceRequired(gdprConfigDto.isGdprComplianceRequired());
        gdpr.setGdprLicense(gdprConfigDto.getGdprLicense());
        gdpr.setId(gdprConfigDto.getId());
        final GdprConfig updatedGdprConfig = gdprConfigService.update(gdpr);
        GdprConfigDto updatedGdprConfigDto = generateGdprConfigDto(updatedGdprConfig);
        return new ResponseEntity<>(updatedGdprConfigDto, HttpStatus.CREATED);
    }

    /**
     * Delete.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "revokeGdprConfig", summary = "Delete gdpr config")
    @DeleteMapping(value = "{id}")
    public ResponseEntity<HttpStatus> delete(final @PathVariable("id") long id) throws LimasException {
        GdprConfig gdprConfig = gdprConfigService.findOne(id);
        if (gdprConfigService.delete(gdprConfig)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            LOGGER.error("Error while deleting gdpr config for the limas with {}", id);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
