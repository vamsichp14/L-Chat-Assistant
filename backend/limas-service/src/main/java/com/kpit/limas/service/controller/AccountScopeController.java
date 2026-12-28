package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.dto.AccountGroupDto;
import com.kpit.limas.service.dto.AccountProfileDto;
import com.kpit.limas.service.dto.AccountProfileDto.AccountProfileRoleDto;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Returns account-scoped reference data for the authenticated caller.
 *
 * <p>Does not reuse the existing Approval Scope ADMIN shortcut.
 * A caller with ROLE_ADMIN alone receives only their assigned Groups,
 * not all Groups. Only callers with both ROLE_ADMIN and ROLE_SUPERUSER
 * receive all enabled Groups.
 */
@RestController
@RequestMapping("/limas/api/account-scope")
@OpenAPIDefinition(tags = { @Tag(name = "AccountScope", description = "Returns account-scoped reference data for the authenticated caller") })
@PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
public class AccountScopeController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(AccountScopeController.class);

    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    // ========================================================================
    // User Groups
    // ========================================================================

    /**
     * Returns User Groups visible to the authenticated account.
     *
     * <p>ROLE_ADMIN + ROLE_SUPERUSER: returns all enabled Groups.
     * ROLE_ADMIN alone or ROLE_SUPERUSER alone: returns only the
     * enabled Groups directly assigned to the current SystemUser.
     * Empty assignments return HTTP 200 with an empty list.
     *
     * @param authentication the Spring Security authentication token
     * @param email          the email claim extracted from the JWT by Spring Security
     * @return 200 with list of AccountGroupDto; empty list when no assignments exist
     */
    @GetMapping(value = "/usergroups")
    @Operation(summary = "Get User Groups visible to the authenticated account")
    @Transactional(readOnly = true)
    public ResponseEntity<List<AccountGroupDto>> getCurrentAccountUserGroups(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        final boolean isSuperUser = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_SUPERUSER".equals(a.getAuthority()));
        final boolean hasFullAccess = isAdmin && isSuperUser;

        if (hasFullAccess) {
            return new ResponseEntity<>(findAllEnabledGroupsAsDto(), HttpStatus.OK);
        }

        if (email == null || email.isBlank()) {
            LOGGER.error("Authenticated token is missing the email claim");
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final SystemUser systemUser = systemUserService.findByUserName(email);
        if (systemUser == null) {
            return new ResponseEntity<>(new ArrayList<>(), HttpStatus.OK);
        }

        return new ResponseEntity<>(buildAssignedGroupsDto(systemUser), HttpStatus.OK);
    }

    // ========================================================================
    // Product Profiles
    // ========================================================================

    /**
     * Returns Product Profiles visible to the authenticated account.
     *
     * <p>ROLE_ADMIN + ROLE_SUPERUSER: returns all Product Profiles with their roles.
     * ROLE_ADMIN alone or ROLE_SUPERUSER alone: returns only the
     * Product Profiles directly assigned to the current SystemUser.
     * Empty assignments return HTTP 200 with an empty list.
     *
     * @param authentication the Spring Security authentication token
     * @param email          the email claim extracted from the JWT by Spring Security
     * @return 200 with list of AccountProfileDto; empty list when no assignments exist
     */
    @GetMapping(value = "/profiles")
    @Operation(summary = "Get Product Profiles visible to the authenticated account")
    @Transactional(readOnly = true)
    public ResponseEntity<List<AccountProfileDto>> getCurrentAccountProfiles(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        final boolean isSuperUser = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_SUPERUSER".equals(a.getAuthority()));
        final boolean hasFullAccess = isAdmin && isSuperUser;

        if (hasFullAccess) {
            return new ResponseEntity<>(findAllProfilesWithRolesAsDto(), HttpStatus.OK);
        }

        if (email == null || email.isBlank()) {
            LOGGER.error("Authenticated token is missing the email claim");
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final SystemUser systemUser = systemUserService.findByUserName(email);
        if (systemUser == null) {
            return new ResponseEntity<>(new ArrayList<>(), HttpStatus.OK);
        }

        return new ResponseEntity<>(buildAssignedProfilesDto(systemUser), HttpStatus.OK);
    }

    // ========================================================================
    // Private helpers – Groups
    // ========================================================================

    /**
     * Returns all enabled Groups as lightweight DTOs using a JPQL constructor projection.
     *
     * @return list sorted by Group id for deterministic ordering
     */
    private List<AccountGroupDto> findAllEnabledGroupsAsDto() {
        final TypedQuery<AccountGroupDto> query = entityManager.createQuery(
                "SELECT new com.kpit.limas.service.dto.AccountGroupDto("
                        + "g.id, g.name, g.parent.id) "
                        + "FROM Group g "
                        + "WHERE g.enabled = true "
                        + "ORDER BY g.id ASC",
                AccountGroupDto.class);
        return query.getResultList();
    }

    /**
     * Builds AccountGroupDto list from the SystemUser's directly assigned Groups.
     *
     * @param systemUser the authenticated SystemUser
     * @return deduplicated, sorted list; never null
     */
    private List<AccountGroupDto> buildAssignedGroupsDto(final SystemUser systemUser) {
        final Set<Group> groups = systemUser.getGroups();
        if (groups == null || groups.isEmpty()) {
            return new ArrayList<>();
        }

        final Map<Long, AccountGroupDto> deduped = new LinkedHashMap<>();
        for (final Group group : groups) {
            if (group.isEnabled()) {
                final Long parentId = group.getParent() != null ? group.getParent().getId() : null;
                deduped.putIfAbsent(group.getId(),
                        new AccountGroupDto(group.getId(), group.getName(), parentId));
            }
        }

        final List<AccountGroupDto> result = new ArrayList<>(deduped.values());
        result.sort(Comparator.comparingLong(AccountGroupDto::getId));
        return result;
    }

    // ========================================================================
    // Private helpers – Product Profiles
    // ========================================================================

    /**
     * Returns all Product Profiles with their Profile Roles.
     *
     * <p>Loads ProductProfile entities with only id and name via JPQL,
     * then loads all ProfileRole DTOs grouped by productProfileId
     * and assembles them in memory. Does not load Features, Authorizations,
     * FloatingLicenseConfigs, or any other entity relationships.
     *
     * @return list sorted by profile id for deterministic ordering
     */
    private List<AccountProfileDto> findAllProfilesWithRolesAsDto() {
        final List<Object[]> profileRows = entityManager.createQuery(
                "SELECT p.id, p.name FROM ProductProfile p ORDER BY p.id ASC",
                Object[].class).getResultList();

        final List<Object[]> roleRows = entityManager.createQuery(
                "SELECT r.productProfileId, r.id, r.name, r.value "
                        + "FROM ProfileRole r "
                        + "ORDER BY r.productProfileId ASC, r.id ASC",
                Object[].class).getResultList();

        return assembleProfileDtos(profileRows, roleRows);
    }

    /**
     * Builds AccountProfileDto list from the SystemUser's directly assigned Profiles.
     *
     * <p>Uses the open transaction to safely iterate LAZY profileRoles.
     *
     * @param systemUser the authenticated SystemUser
     * @return deduplicated, sorted list; never null
     */
    private List<AccountProfileDto> buildAssignedProfilesDto(final SystemUser systemUser) {
        final Set<ProductProfile> profiles = systemUser.getProfiles();
        if (profiles == null || profiles.isEmpty()) {
            return new ArrayList<>();
        }

        final Map<Long, AccountProfileDto> deduped = new LinkedHashMap<>();
        for (final ProductProfile profile : profiles) {
            if (!deduped.containsKey(profile.getId())) {
                final List<AccountProfileRoleDto> roles = new ArrayList<>();
                for (final ProfileRole role : profile.getProfileRoles()) {
                    roles.add(new AccountProfileRoleDto(role.getId(), role.getName(), role.getValue()));
                }
                deduped.put(profile.getId(),
                        new AccountProfileDto(profile.getId(), profile.getName(), roles));
            }
        }

        final List<AccountProfileDto> result = new ArrayList<>(deduped.values());
        result.sort(Comparator.comparingLong(AccountProfileDto::getId));
        return result;
    }

    /**
     * Assembles AccountProfileDto objects from flat profile rows and role rows.
     *
     * <p>Both result sets are ordered by productProfileId so the role rows
     * for each profile are contiguous. The method advances through roleRows
     * as it matches the current profileId.
     *
     * @param profileRows [id, name] pairs from the ProductProfile query
     * @param roleRows    [productProfileId, id, name, value] from the ProfileRole query
     * @return assembled and sorted list of AccountProfileDto
     */
    private List<AccountProfileDto> assembleProfileDtos(
            final List<Object[]> profileRows,
            final List<Object[]> roleRows) {

        final List<AccountProfileDto> result = new ArrayList<>();
        int roleCursor = 0;

        for (final Object[] row : profileRows) {
            final long profileId = (Long) row[0];
            final String profileName = (String) row[1];

            final List<AccountProfileRoleDto> profileRoles = new ArrayList<>();
            while (roleCursor < roleRows.size()) {
                final Object[] roleRow = roleRows.get(roleCursor);
                final long roleProfileId = (Long) roleRow[0];
                if (roleProfileId == profileId) {
                    final long roleId = (Long) roleRow[1];
                    final String roleName = (String) roleRow[2];
                    final int roleValue = (Integer) roleRow[3];
                    profileRoles.add(new AccountProfileRoleDto(roleId, roleName, roleValue));
                    roleCursor++;
                } else {
                    break;
                }
            }

            result.add(new AccountProfileDto(profileId, profileName, profileRoles));
        }

        return result;
    }
}