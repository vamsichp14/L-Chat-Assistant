package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dto.SystemUserDto;
import com.kpit.limas.dto.SystemUserRoleDto;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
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
 * The Class SystemUserController.
 */
@RestController
@RequestMapping("/limas/api/sysusers")
@OpenAPIDefinition(tags = { @Tag(name = "SystemUser", description = "Operations pertaining to system user") })
@PreAuthorize("hasRole('ADMIN')") 
public class SystemUserController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SystemUserController.class);

    /** The Constant API_CRITERIA_ID. */
    private static final String API_CRITERIA_ID = "id"; 
    
    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;
    
    @Value("${limas.entities.select.criteria}")
    private String apiCriteria;

    /**
     * Creates the.
     *
     * @param user the user
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Operation(summary = "Create a system user")
    public ResponseEntity<SystemUserDto> create(@RequestBody com.kpit.limas.service.dto.SystemUserDto user)
            throws LimasException {
        SystemUser system = modelMapper.map(user, SystemUser.class);
        SystemUser systemUser = systemUserService.findByUserName(system.getUserName());
        // username should be unique
        if (null != systemUser) {
            return new ResponseEntity<>(generateSystemUserDto(systemUser), HttpStatus.CONFLICT);
        }
        // user email should be unique
        if (systemUserService.valid(system)) {
            systemUser = systemUserService.save(system);
            return new ResponseEntity<>(generateSystemUserDto(systemUser), HttpStatus.CREATED);
        }
        return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
    }

    /**
     * System user dto generator.
     *
     * @param systemUser the system user
     * @return dto.
     */
    private SystemUserDto generateSystemUserDto(SystemUser systemUser) {
        return new SystemUserDto(systemUser.getId(), systemUser.getUserName(), systemUser.getFirstName(),
                systemUser.getLastName(), systemUser.getEmail(), systemUser.getCompany(), systemUser.getContact(),
                systemUser.getLocal(), systemUser.getPassword(), systemUser.isEnabled(), systemUser.getId(),
                generateSystemUserRoleDto(systemUser.getSystemUserRole()), systemUser.getGroups(),
                systemUser.getProfiles());
    }

    /**
     * System user role dto generator.
     *
     * @param systemUserRole object.
     * @return dto.
     */
    private SystemUserRoleDto generateSystemUserRoleDto(SystemUserRole systemUserRole) {
        SystemUserRoleDto systemUserRoleDto = new SystemUserRoleDto();
        systemUserRoleDto.setId(systemUserRole.getId());
        systemUserRoleDto.setName(systemUserRole.getName());
        return systemUserRoleDto;
    }

    /**
     * Find.
     *
     * @param username the username
     * @return the response entity
     */

    @GetMapping(value = "{username}")
    @Operation(summary = "Find a system user for the given user name")
    public ResponseEntity<SystemUserDto> find(@PathVariable("username") String username) {
        SystemUser systemUser = null;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            systemUser = systemUserService.findByUserName(username);
        } else {
            systemUser = systemUserService.findByHashValue(username);
        }
        if (null == systemUser) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(generateSystemUserDto(systemUser), HttpStatus.OK);
        }
    }

    /**
     * Find by id.
     *
     * @param idString the id
     * @return the response entity
     */
    @GetMapping(value = "i/{id}")
    @Operation(summary = "Find a system user for the given id")
    public ResponseEntity<SystemUserDto> findById(@PathVariable("id") String idString) {
        SystemUser systemUser = resolveSystemUser(idString);
        if (null == systemUser) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(generateSystemUserDto(systemUser), HttpStatus.OK);
        }
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all system users")
    public ResponseEntity<List<SystemUser>> findAll() {
        List<SystemUser> systemUsers = systemUserService.findAll();
        if (null == systemUsers || systemUsers.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(systemUsers, HttpStatus.OK);
        }

    }

    /**
     * Find all super users.
     *
     * @return the response entity
     */
    @GetMapping(value = "/all")
    @Operation(summary = "List all super users")
    public ResponseEntity<List<SystemUser>> findAllSuperUsers() {
        final List<SystemUser> superUsers = systemUserService.findAllSuperUsers();
        if (superUsers.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(superUsers, HttpStatus.OK);
        }
    }

    /**
     * Delete.
     *
     * @param useridstring the userid
     * @return the response entity
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a system user")
    public ResponseEntity<SystemUser> delete(@PathVariable("id") String useridstring) {
        try {
            SystemUser systemUser = resolveSystemUser(useridstring);

            if (null == systemUser) {
                return new ResponseEntity<>(HttpStatus.CONFLICT);
            } else {
                systemUserService.delete(systemUser);
            }
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("Exception while deleting system user", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private SystemUser resolveSystemUser(String useridstring) {
        SystemUser systemUser;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            long userid = Long.parseLong(useridstring);
            systemUser = systemUserService.findOne(userid);
        } else {
            systemUser = systemUserService.findByUuid(useridstring);
        }
        return systemUser;
    }

    /**
     * Update.
     *
     * @param user the user
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update a system user")
    public ResponseEntity<SystemUserDto> update(@RequestBody com.kpit.limas.service.dto.SystemUserDto user)
            throws LimasException {
        SystemUser system = modelMapper.map(user, SystemUser.class);
        SystemUser userSaved = systemUserService.findOne(system.getId());
        if (null == userSaved) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        // Validate the incoming values, not the stored row: system users auto-provisioned at
        // login (Jwtfilter) have no role yet, and this update is what assigns it.
        if (systemUserService.validForUpdate(system)) {
            userSaved = systemUserService.update(system);
            return new ResponseEntity<>(generateSystemUserDto(userSaved), HttpStatus.CREATED);
        }
        return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
    }

}
