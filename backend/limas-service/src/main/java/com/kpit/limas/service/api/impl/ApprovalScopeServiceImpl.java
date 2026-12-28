package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.ReportDeletedConfigDto;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.service.api.IapprovalScopeService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.dto.ApprovalScopeDto;
import com.kpit.limas.service.dto.ApprovalScopeGroupDto;
import com.kpit.limas.service.dto.ApprovalScopeProfileDto;
import com.kpit.limas.service.dto.ApprovalScopeProfileRoleDto;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Default implementation of IapprovalScopeService.
 *
 * <p>SystemUser.groups and SystemUser.profiles are EAGER so no additional query is needed
 * to access them. ProductProfile.profileRoles is LAZY; the @Transactional annotation on
 * getScopeForSuperUser ensures the session is open when those roles are accessed.
 */
@Service
public class ApprovalScopeServiceImpl implements IapprovalScopeService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ApprovalScopeServiceImpl.class);

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /**
     * {@inheritDoc}
     *
     * <p>Transaction is required to safely initialize ProductProfile.profileRoles (LAZY).
     */
    @Override
    @Transactional(readOnly = true)
    public ApprovalScopeDto getScopeForSuperUser(final String email) {
        final ApprovalScopeDto dto = new ApprovalScopeDto();
        dto.setUnrestricted(false);

        final SystemUser systemUser = systemUserService.findByUserName(email);

        if (systemUser == null) {
            LOGGER.warn("No SystemUser found for email: {}", email);
            return dto;
        }

        dto.setSystemUserId(systemUser.getId());

        final List<ApprovalScopeGroupDto> groupDtos = new ArrayList<>();
        for (final Group group : systemUser.getGroups()) {
            if (group.isEnabled()) {
                groupDtos.add(new ApprovalScopeGroupDto(group.getId(), group.getName()));
            }
        }
        dto.setGroups(groupDtos);

        final List<ApprovalScopeProfileDto> profileDtos = new ArrayList<>();
        for (final ProductProfile profile : systemUser.getProfiles()) {
            final List<ApprovalScopeProfileRoleDto> roleDtos = new ArrayList<>();
            for (final ProfileRole role : profile.getProfileRoles()) {
                roleDtos.add(new ApprovalScopeProfileRoleDto(role.getId(), role.getName(), role.getValue()));
            }
            profileDtos.add(new ApprovalScopeProfileDto(profile.getId(), profile.getName(), roleDtos));
        }
        dto.setProfiles(profileDtos);

        return dto;
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public ApprovalScopeDto getUnrestrictedScope() {
        final ApprovalScopeDto dto = new ApprovalScopeDto();
        dto.setUnrestricted(true);
        return dto;
    }

    /**
     * {@inheritDoc}
     *
     * <p>Transaction is required to safely initialize ProductProfile.profileRoles (LAZY).
     */
    @Override
    @Transactional(readOnly = true)
    public void populateFloatingLicenseScope(final ReportFloatingLicenseDto dto, final String email) {
        final SystemUser systemUser = systemUserService.findByUserName(email);

        if (systemUser == null) {
            LOGGER.warn("populateFloatingLicenseScope: no SystemUser found for email: {}", email);
            dto.setGroupIds(List.of());
            dto.setProductProfile(new HashSet<>());
            dto.setProfileRole(new HashSet<>());
            return;
        }

        final List<Long> groupIds = new ArrayList<>();
        for (final Group group : systemUser.getGroups()) {
            if (group.isEnabled()) {
                groupIds.add(group.getId());
            }
        }
        dto.setGroupIds(groupIds);

        final Set<ProductProfile> profiles = new HashSet<>();
        final Set<ProfileRole> roles = new HashSet<>();
        for (final ProductProfile profile : systemUser.getProfiles()) {
            profiles.add(profile);
            roles.addAll(profile.getProfileRoles());
        }
        dto.setProductProfile(profiles);
        dto.setProfileRole(roles);
    }

    /**
     * {@inheritDoc}
     *
     * <p>Transaction is required to safely initialize ProductProfile.profileRoles (LAZY).
     */
    @Override
    @Transactional(readOnly = true)
    public void populateScopeNames(final ReportDeletedLicenseDto dto, final String email) {
        final SystemUser systemUser = systemUserService.findByUserName(email);

        if (systemUser == null) {
            LOGGER.warn("populateScopeNames: no SystemUser found for email: {}", email);
            dto.setGroupNames(List.of());
            dto.setProductProfileNames(List.of());
            dto.setProfileRoleNames(List.of());
            return;
        }

        final List<String> groupNames = new ArrayList<>();
        for (final Group group : systemUser.getGroups()) {
            if (group.isEnabled()) {
                groupNames.add(group.getName());
            }
        }
        dto.setGroupNames(groupNames);

        final List<String> profileNames = new ArrayList<>();
        final List<String> roleNames = new ArrayList<>();
        for (final ProductProfile profile : systemUser.getProfiles()) {
            profileNames.add(profile.getName());
            for (final ProfileRole role : profile.getProfileRoles()) {
                roleNames.add(role.getName());
            }
        }
        dto.setProductProfileNames(profileNames);
        dto.setProfileRoleNames(roleNames);
    }

    /**
     * {@inheritDoc}
     *
     * <p>Transaction is required to safely initialize ProductProfile.profileRoles (LAZY).
     * Sets groupIds (stable Long IDs) for the floatingLicenseConfigId subquery,
     * plus profile and role names for the name-based IN predicates.
     */
    @Override
    @Transactional(readOnly = true)
    public void populateDeletedFloatingLicenseScope(final ReportDeletedLicenseDto dto, final String email) {
        final SystemUser systemUser = systemUserService.findByUserName(email);

        if (systemUser == null) {
            LOGGER.warn("populateDeletedFloatingLicenseScope: no SystemUser found for email: {}", email);
            dto.setGroupIds(List.of());
            dto.setProductProfileNames(List.of());
            dto.setProfileRoleNames(List.of());
            return;
        }

        final List<Long> groupIds = new ArrayList<>();
        for (final Group group : systemUser.getGroups()) {
            if (group.isEnabled()) {
                groupIds.add(group.getId());
            }
        }
        dto.setGroupIds(groupIds);

        final List<String> profileNames = new ArrayList<>();
        final List<String> roleNames = new ArrayList<>();
        for (final ProductProfile profile : systemUser.getProfiles()) {
            profileNames.add(profile.getName());
            for (final ProfileRole role : profile.getProfileRoles()) {
                roleNames.add(role.getName());
            }
        }
        dto.setProductProfileNames(profileNames);
        dto.setProfileRoleNames(roleNames);
    }

    /**
     * {@inheritDoc}
     *
     * <p>Transaction is required to safely initialize ProductProfile.profileRoles (LAZY).
     * Populates group, productProfile, and profileRole with full entity objects so the
     * existing FloatingLicenseConfigServiceUtils ID-extraction helpers work unchanged.
     */
    @Override
    @Transactional(readOnly = true)
    public void populateFloatingConfigScope(final ReportFloatingLicenseConfigDto dto, final String email) {
        final SystemUser systemUser = systemUserService.findByUserName(email);

        if (systemUser == null) {
            LOGGER.warn("populateFloatingConfigScope: no SystemUser found for email: {}", email);
            dto.setGroup(new HashSet<>());
            dto.setProductProfile(new HashSet<>());
            dto.setProfileRole(new HashSet<>());
            return;
        }

        final Set<Group> groups = new HashSet<>();
        for (final Group group : systemUser.getGroups()) {
            if (group.isEnabled()) {
                groups.add(group);
            }
        }
        dto.setGroup(groups);

        final Set<ProductProfile> profiles = new HashSet<>();
        final Set<ProfileRole> roles = new HashSet<>();
        for (final ProductProfile profile : systemUser.getProfiles()) {
            profiles.add(profile);
            roles.addAll(profile.getProfileRoles());
        }
        dto.setProductProfile(profiles);
        dto.setProfileRole(roles);
    }

    /**
     * {@inheritDoc}
     *
     * <p>Transaction is required to safely initialize ProductProfile.profileRoles (LAZY).
     * Populates groupNames, productProfileNames, and profileRoleNames as name-based IN scope
     * for Deleted Floating Configuration history, which stores name copies at deletion time.
     */
    @Override
    @Transactional(readOnly = true)
    public void populateDeletedFloatingConfigScope(final ReportDeletedConfigDto dto, final String email) {
        final SystemUser systemUser = systemUserService.findByUserName(email);

        if (systemUser == null) {
            LOGGER.warn("populateDeletedFloatingConfigScope: no SystemUser found for email: {}", email);
            dto.setGroupNames(List.of());
            dto.setProductProfileNames(List.of());
            dto.setProfileRoleNames(List.of());
            return;
        }

        final List<String> groupNames = new ArrayList<>();
        for (final Group group : systemUser.getGroups()) {
            if (group.isEnabled()) {
                groupNames.add(group.getName());
            }
        }
        dto.setGroupNames(groupNames);

        final List<String> profileNames = new ArrayList<>();
        final List<String> roleNames = new ArrayList<>();
        for (final ProductProfile profile : systemUser.getProfiles()) {
            profileNames.add(profile.getName());
            for (final ProfileRole role : profile.getProfileRoles()) {
                roleNames.add(role.getName());
            }
        }
        dto.setProductProfileNames(profileNames);
        dto.setProfileRoleNames(roleNames);
    }
}
