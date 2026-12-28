package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dto.ProfileRoleDto;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.modelmapper.ModelMapper;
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
 * The Class ProfileRoleController.
 */
@RestController
@RequestMapping("/limas/api/profilerole")
@OpenAPIDefinition(tags = { @Tag(name = "ProfileRole", description = "Operations pertaining to profile roles") })
@PreAuthorize("hasRole('ADMIN')") 
public class ProfileRoleController {

    /** The profile roles service. */
    @Autowired
    IprofileRolesService profileRolesService;

    @Autowired
    private ModelMapper modelMapper;

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all profile roles")
    public ResponseEntity<List<ProfileRole>> findAll() {
        List<ProfileRole> profileRoles = profileRolesService.findAll();
        if (null == profileRoles || profileRoles.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(profileRoles, HttpStatus.OK);
        }
    }

    /**
     * Find by id.
     *
     * @param id the id
     * @return the response entity
     */
    @GetMapping(value = "i/{id}")
    @Operation(summary = "Find a profile role using identity (id)")
    public ResponseEntity<ProfileRoleDto> findById(@PathVariable("id") long id) {
        ProfileRole profileRole = profileRolesService.findOne(id);
        if (null == profileRole) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            ProfileRoleDto profileRoleDto = generateProfileRoleDto(profileRole);
            return new ResponseEntity<>(profileRoleDto, HttpStatus.OK);
        }
    }

    /**
     * Profile role dto generator.
     *
     * @param profileRole object
     * @return dto.
     */
    private ProfileRoleDto generateProfileRoleDto(ProfileRole profileRole) {
        ProfileRoleDto profileRoleDto = new ProfileRoleDto();
        profileRoleDto.setId(profileRole.getId());
        profileRoleDto.setName(profileRole.getName());
        profileRoleDto.setProductProfileId(profileRole.getProductProfileId());
        profileRoleDto.setValue(profileRole.getValue());
        return profileRoleDto;
    }

    /**
     * Creates the.
     *
     * @param profileDto the profile
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Operation(summary = "Create a profile role")
    public ResponseEntity<ProfileRoleDto> create(@RequestBody ProfileRoleDto profileDto) throws LimasException {
        ProfileRole profile = new ProfileRole();
        profile.setName(profileDto.getName());
        profile.setProductProfileId(profileDto.getProductProfileId());
        profile.setValue(profileDto.getValue());
        if (0 != profile.getId()) {
            return new ResponseEntity<>(HttpStatus.CONFLICT);
        }
        ProfileRole profileRole = profileRolesService.save(profile);
        ProfileRoleDto profileRoleDto = generateProfileRoleDto(profileRole);
        return new ResponseEntity<>(profileRoleDto, HttpStatus.CREATED);
    }

    /**
     * Delete.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a profile role")
    public ResponseEntity<ProfileRoleDto> delete(@PathVariable("id") long id) throws LimasException {
        try {
            ProfileRole profileRole = profileRolesService.findOne(id);
            if (null == profileRole) {
                return new ResponseEntity<>(HttpStatus.CONFLICT);
            } else {
                profileRolesService.delete(profileRole);
            }
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            throw new LimasException("Exception while deleting {} " + e.getMessage(), e);
        }
    }

    /**
     * Update.
     *
     * @param user the user
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update a profile role")
    public ResponseEntity<ProfileRoleDto> update(@Valid @RequestBody ProfileRoleDto user) throws LimasException {
        ProfileRole prflRole = modelMapper.map(user, ProfileRole.class);
        ProfileRole profileRole = profileRolesService.findOne(prflRole.getId());
        if (null == profileRole) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            profileRole = profileRolesService.update(prflRole);
        }
        ProfileRoleDto profileRoleDto = generateProfileRoleDto(profileRole);
        return new ResponseEntity<>(profileRoleDto, HttpStatus.CREATED);
    }
}
