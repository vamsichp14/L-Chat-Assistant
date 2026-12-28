package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.dto.GroupDto;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.GroupServiceImplUtils;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
 * The Class GroupController.
 */
@RestController
@RequestMapping("/limas/api/usergroups")
@OpenAPIDefinition(tags = { @Tag(name = "UserGroup", description = "Operations pertaining to user groups") })
@PreAuthorize("hasRole('ADMIN')")
public class GroupController {

    /** The Constant API_CRITERIA_ID. */
    private static final String API_CRITERIA_ID = "id";

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    @Value("${limas.entities.select.criteria}")
    private String apiCriteria;

    @Autowired
    private GroupServiceImplUtils groupServiceImplUtils;

    /**
     * create method will create user.
     *
     * @param groupDto will provide DTO.
     * @return ResponseEntity in format of Group
     * @throws LimasException will provide type of exception.
     */
    @PostMapping
    @Operation(summary = "Create a group")
    public ResponseEntity<GroupDto> create(@RequestBody @Valid GroupDto groupDto) throws LimasException {
        Group group = new Group();
        group.setName(groupDto.getName());
        group.setComment(groupDto.getComment());
        group.setEnabled(true);
        group.setIsCustomerConfig(false);
        group.setChildren(groupDto.getChildren());
        group.setParent(groupDto.getParent());
        Group persistedGroup = groupService.save(group);
        var dto = groupServiceImplUtils.getDtoMapping(persistedGroup);
        return new ResponseEntity<>(dto, HttpStatus.CREATED);
    }

    /**
     * getByGroupName.
     *
     * @param groupDto the group
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping(value = "/name", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Get by group name")
    public ResponseEntity<GroupDto> getByGroupName(@RequestBody GroupDto groupDto) throws LimasException {
        Group group = new Group();
        group.setName(groupDto.getName());
        group.setComment(groupDto.getComment());
        group.setEnabled(true);
        group.setIsCustomerConfig(false);
        Group groupName = groupService.findByName(group.getName());
        if (null == groupName) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            var dto = groupServiceImplUtils.getDtoMapping(groupName);
            return new ResponseEntity<>(dto, HttpStatus.OK);
        }
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @GetMapping
    @Operation(summary = "List all groups")
    public ResponseEntity<List<Group>> findAll() {
        List<Group> groups = groupService.findAll();
        return new ResponseEntity<>(groups, HttpStatus.OK);
    }

    /**
     * find the name.
     *
     * @param name the name
     * @return the response entity
     */
    @GetMapping(value = "{name}")
    @Operation(summary = "Find group by name")
    public ResponseEntity<GroupDto> find(@PathVariable("name") String name) {
        Group group = groupService.findByName(name);
        if (null == group) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            var dto = groupServiceImplUtils.getDtoMapping(group);
            return new ResponseEntity<>(dto, HttpStatus.OK);
        }
    }

    /**
     * findByIde.
     *
     * @param idString the id
     * @return the response entity
     */
    @GetMapping(value = "i/{id}")
    @Operation(summary = "Find group by identity (id)")
    public ResponseEntity<GroupDto> findById(@PathVariable("id") String idString) {
        Group group = resolveGroup(idString);

        if (null == group) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            var dto = groupServiceImplUtils.getDtoMapping(group);
            return new ResponseEntity<>(dto, HttpStatus.OK);
        }
    }

    /**
     * delete.
     *
     * @param idString the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a group")
    public ResponseEntity<HttpStatus> delete(@PathVariable("id") String idString) throws LimasException {
        try {
            Group group;
            try {
                group = groupService.findOne(Long.parseLong(idString));
            } catch (final java.util.NoSuchElementException e) {
                group = null;
            }
            if (null == group) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            if (groupService.delete(group)) {
                return new ResponseEntity<>(HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }

        } catch (final Exception e) {
            throw new LimasException("Exception in deleting " + e.getMessage(), e);
        }
    }

    private Group resolveGroup(String idString) {
        Group group;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            long id = Long.parseLong(idString);
            group = groupService.findOne(id);
        } else {
            group = groupService.findByUuid(idString);
        }
        return group;
    }

    /**
     * update method will update group.
     *
     * @param group will provide group variables.
     * @return ResponseEntity type as Group
     * @throws LimasException will throw type of exception.
     */
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @PutMapping
    @Operation(summary = "Update a group")
    public ResponseEntity<Group> update(@RequestBody @Valid Group group) throws LimasException {
        Group persistedGroup = groupService.update(group);
        return new ResponseEntity<>(persistedGroup, HttpStatus.CREATED);
    }

    /**
     * findAndCreate.
     *
     * @param name the name
     *
     * @return the response entity
     * @throws LimasException the limas exception
     * @deprecated Created new controller which can accept RequestBody as GroupDto
     */
    @SuppressWarnings("unchecked")
    @Deprecated(since = "2.13.7", forRemoval = true)
    @PostMapping(value = "{name}")
    @Operation(summary = "Find group by name")
    public ResponseEntity<GroupDto> findAndCreate(@PathVariable("name") String name) throws LimasException {
        var dto = groupService.getOrCreateGroup(name);
        return new ResponseEntity<>(dto, HttpStatus.CREATED);
    }

    /**
     * Find and create post.
     *
     * @param groupDto the group dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping(value = "/usergroup")
    @Operation(summary = "Find group by name")
    public ResponseEntity<GroupDto> findAndCreatePost(@RequestBody @Valid GroupDto groupDto) throws LimasException {
        var dto = groupService.getOrCreateGroup(groupDto.getName());
        return new ResponseEntity<>(dto, HttpStatus.CREATED);
    }
}
