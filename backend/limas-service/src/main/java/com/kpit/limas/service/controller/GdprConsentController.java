package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.dto.GdprConsentDto;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class GdprConsentController.
 */
@RestController
@RequestMapping("/limas/api/gdprconsent")
@OpenAPIDefinition(tags = {
    @Tag(name = "Gdpr", description = "Operations pertaining to general data protection regulations") })
public class GdprConsentController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GdprConsentController.class);

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The gdpr consent service. */
    @Autowired
    IgdprConsentService gdprConsentService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /**
     * Creates the.
     *
     * @param gdprConsentDto the gdpr consent
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "saveGdprConsent", summary = "Save GDPR details for user")
    @PostMapping
    public ResponseEntity<GdprConsentDto> create(@Valid final @RequestBody GdprConsentDto gdprConsentDto)
            throws LimasException {

        if (gdprConsentDto != null) {
            GdprConsent gdprcsnt = generateGdprConsentFromDto(gdprConsentDto);
            final GdprConsent savedGdprConsent = gdprConsentService.save(gdprcsnt);
            GdprConsentDto savedGdprConsentDto = generateGdprConsentDto(savedGdprConsent);
            return new ResponseEntity<>(savedGdprConsentDto, HttpStatus.CREATED);
        } else {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Gdpr consent dto generator.
     *
     * @param gdprConsent object.
     * @return dto.
     */
    private GdprConsentDto generateGdprConsentDto(GdprConsent gdprConsent) {
        var gdprcsntDto = new GdprConsentDto();
        gdprcsntDto.setComments(gdprConsent.getComments());
        gdprcsntDto.setId(gdprConsent.getId());
        gdprcsntDto.setStatus(gdprConsent.getStatus());
        gdprcsntDto.setUser(gdprConsent.getUser());
        gdprcsntDto.setVersionTime(gdprConsent.getVersionTime());
        return gdprcsntDto;
    }

    /**
     * Gdpr consent generator from dto.
     *
     * @param gdprConsentDto dto.
     * @return object.
     */
    private GdprConsent generateGdprConsentFromDto(final GdprConsentDto gdprConsentDto) {
        GdprConsent gdprcsnt = new GdprConsent();
        gdprcsnt.setComments(gdprConsentDto.getComments());
        gdprcsnt.setId(gdprConsentDto.getId());
        gdprcsnt.setStatus(gdprConsentDto.getStatus());
        gdprcsnt.setUser(gdprConsentDto.getUser());
        gdprcsnt.setVersionTime(gdprConsentDto.getVersionTime());
        return gdprcsnt;
    }

    /**
     * Find.
     *
     * @param id the id
     * @return the response entity
     */
    @Operation(method = "findGdprConsentById", summary = "Find gdpr details using identity (id)")
    @GetMapping(value = "{id}")
    public ResponseEntity<GdprConsentDto> find(final @PathVariable("id") long id) {
        final GdprConsent gdprConsent = gdprConsentService.findOne(id);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            GdprConsentDto gdprConsentDto = generateGdprConsentDto(gdprConsent);
            return new ResponseEntity<>(gdprConsentDto, HttpStatus.OK);
        }
    }

    /**
     * Update.
     *
     * @param gdprConsent the gdpr consent
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "updateGdprConsentDetails", summary = "Update a gdpr details")
    @PutMapping
    public ResponseEntity<GdprConsentDto> update(final @RequestBody GdprConsentDto gdprConsent) throws LimasException {
        GdprConsent updateRequest = modelMapper.map(gdprConsent, GdprConsent.class);
        GdprConsent newGdprConsent = gdprConsentService.update(updateRequest);
        final GdprConsentDto updategdprConsent = modelMapper.map(newGdprConsent, GdprConsentDto.class);
        return new ResponseEntity<>(updategdprConsent, HttpStatus.CREATED);
    }

    /**
     * Delete.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "revokeGdprConsentDetails", summary = "Revoke GDPR consent and delete all the user information")
    @DeleteMapping(value = "{id}")
    public ResponseEntity<HttpStatus> delete(final @PathVariable("id") long id) throws LimasException {
        GdprConsent gdprConsent = gdprConsentService.findOne(id);
        if (gdprConsentService.delete(gdprConsent)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            LOGGER.error("Error while deleting gdpr consent for the user with id {}", id);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find gdpr consent by user id.
     *
     * @param userId the user id
     * @return the response entity
     */
    @Operation(method = "getGdprConsentDetailsByUserId", summary = "Get Gdpr consent details by userid")
    @GetMapping(value = "u/i/{userid}")
    public ResponseEntity<GdprConsentDto> findGdprConsentByUserId(final @PathVariable("userid") long userId) {
        final GdprConsent gdprConsent = gdprConsentService.findByUserId(userId);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            GdprConsentDto gdprConsentDto = generateGdprConsentDto(gdprConsent);
            return new ResponseEntity<>(gdprConsentDto, HttpStatus.OK);
        }
    }

    /**
     * Find gdpr consent by email.
     *
     * @param email the email
     * @return the response entity
     */
    @Operation(method = "getGdprConsentDetailsByEmailId", summary = "Get Gdpr consent details by emailid")
    @GetMapping(value = "u/{email:.+}")
    public ResponseEntity<GdprConsentDto> findGdprConsentByEmail(@PathVariable("email") String email) {
        final User user = userService.findByEmail(email);
        final GdprConsent gdprConsent = gdprConsentService.findByUser(user);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            GdprConsentDto gdprConsentDto = generateGdprConsentDto(gdprConsent);
            return new ResponseEntity<>(gdprConsentDto, HttpStatus.OK);
        }
    }

    /**
     * Update by email id.
     *
     * @param email       the email
     * @param gdprConsent the gdpr consent
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @Operation(method = "updateGdprConsentDetails", summary = "Update a gdpr details for a particular user")
    @PutMapping(value = "u/{email:.+}")
    public ResponseEntity<GdprConsentDto> updateByEmailId(@PathVariable("email") String email,
            final @RequestBody GdprConsentDto gdprConsent) throws LimasException {

        final User user = userService.findByEmail(email);
        if (null == user || null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        } else {
            gdprConsent.setUser(user);
            GdprConsent updateEmailRequest = modelMapper.map(gdprConsent, GdprConsent.class);
            final GdprConsent updateGdprConsent = gdprConsentService.update(updateEmailRequest);
            final GdprConsentDto updategdprConsent = modelMapper.map(updateGdprConsent, GdprConsentDto.class);
            return new ResponseEntity<>(updategdprConsent, HttpStatus.CREATED);
        }
    }
}
