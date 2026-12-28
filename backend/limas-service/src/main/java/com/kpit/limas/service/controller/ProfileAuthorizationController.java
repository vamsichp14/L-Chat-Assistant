package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dto.ProfileAuthorizationDto;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.service.api.IprofileAuthorizationService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class ProfileAuthorizationController.
 */
@RestController
@RequestMapping("/limas/api/pauth")
@OpenAPIDefinition(tags = {
    @Tag(name = "ProfileAuthorization", description = "Operations pertaining to product profile authorizations which "
            + "comprises of access level, profile name, profile role, feature and feature version") })
@PreAuthorize("hasRole('ADMIN')")
public class ProfileAuthorizationController {

    /** The profile authorization service. */
    @Autowired
    IprofileAuthorizationService profileAuthorizationService;
    
    @Autowired
    private ModelMapper modelMapper;

    /**
     * Creates the.
     *
     * @param authorization the authorization
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Operation(summary = "Create a produt profile authorization")
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public ResponseEntity<ProfileAuthorizationDto> create(@RequestBody ProfileAuthorizationDto authorization) throws LimasException {

        // create email config
        ProfileAuthorization prAuthorization = new ProfileAuthorization();
        prAuthorization.setAccessLevelId(authorization.getAccessLevelId());
        prAuthorization.setFeatureId(authorization.getFeatureId());
        prAuthorization.setFeatureVersionId(authorization.getFeatureVersionId());
        prAuthorization.setProductProfileId(authorization.getProductProfileId());
        prAuthorization.setProfileRoleId(authorization.getProfileRoleId());        
        ProfileAuthorization profileAuthorization = profileAuthorizationService.save(prAuthorization);
        ProfileAuthorizationDto profileAuthorizationDto = generateProfileAuthDto(profileAuthorization);
        return new ResponseEntity<>(profileAuthorizationDto, HttpStatus.CREATED);
    }

    /**
     * Profile authorization dto generator.
     *
     * @param profileAuthorization object.
     * @return dto.
     */
    private ProfileAuthorizationDto generateProfileAuthDto(ProfileAuthorization profileAuthorization) {
        ProfileAuthorizationDto profileAuthorizationDto = new ProfileAuthorizationDto();
        profileAuthorizationDto.setProductProfileId(profileAuthorization.getProductProfileId());
        profileAuthorizationDto.setAccessLevelId(profileAuthorization.getAccessLevelId());
        profileAuthorizationDto.setFeatureId(profileAuthorization.getFeatureId());
        profileAuthorizationDto.setFeatureVersionId(profileAuthorization.getFeatureVersionId());
        profileAuthorizationDto.setId(profileAuthorization.getId());
        profileAuthorizationDto.setProfileRoleId(profileAuthorization.getProfileRoleId());
        return profileAuthorizationDto;
    }

    /**
     * Update.
     *
     * @param authorizationDto the authorization
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update a produt profile authorization")
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public ResponseEntity<ProfileAuthorizationDto> update(@RequestBody ProfileAuthorizationDto authorizationDto)
            throws LimasException {
        ProfileAuthorization authorization = modelMapper.map(authorizationDto, ProfileAuthorization.class);
        
        ProfileAuthorization profileAuthorization = profileAuthorizationService.update(authorization);
        ProfileAuthorizationDto profileAuthorizationDto = generateProfileAuthDto(profileAuthorization);
        return new ResponseEntity<>(profileAuthorizationDto, HttpStatus.OK);
    }

    /**
     * Update bulk.
     *
     * @param authorization the authorization
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "b")
    @Operation(summary = "Update a list of produt profile authorizations")
    public ResponseEntity<List<ProfileAuthorization>> updateBulk(@RequestBody List<ProfileAuthorization> authorization)
            throws LimasException {
        List<ProfileAuthorization> profileAuthorization = profileAuthorizationService.updateBulk(authorization);
        return new ResponseEntity<>(profileAuthorization, HttpStatus.OK);
    }

    /**
     * Delete.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a produt profile authorization")
    public ResponseEntity<HttpStatus> delete(@PathVariable("id") long id) throws LimasException {
        ProfileAuthorization customer = profileAuthorizationService.findOne(id);
        if (profileAuthorizationService.delete(customer)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update version.
     *
     * @param requestDto the request dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "profile/role")
    @Operation(summary = "Update a profile role with new featureVersion")
    public ResponseEntity<ProfileUpdateReportDto> updateVersion(@RequestBody ProfileUpdateDto requestDto)
            throws LimasException {
        ProfileUpdateReportDto profileAuthorization = profileAuthorizationService.updateProfileRole(requestDto);
        if (profileAuthorization.getStatus() != 0) {
            return new ResponseEntity<>(profileAuthorization, HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(profileAuthorization, HttpStatus.OK);
    }

}
