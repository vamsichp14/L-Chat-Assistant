package com.kpit.limas.service.controller;

import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SecurityToken;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IaccessLevelRepository;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IkeyPairRepository;
import com.kpit.limas.dao.repository.IprofileAuthorizationRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.limas1to2migrator.AuthLevelDto;
import com.kpit.limas.service.limas1to2migrator.FeatureDto;
import com.kpit.limas.service.limas1to2migrator.FeatureVersionDto;
import com.kpit.limas.service.limas1to2migrator.GroupDto;
import com.kpit.limas.service.limas1to2migrator.KeyPairDto;
import com.kpit.limas.service.limas1to2migrator.LicenseRequestDto;
import com.kpit.limas.service.limas1to2migrator.ProfileAndAuthDto;
import com.kpit.limas.service.limas1to2migrator.ProfileAuthDao;
import com.kpit.limas.service.limas1to2migrator.ProfileAuthDto;
import com.kpit.limas.service.limas1to2migrator.ProfileSysUserMapDto;
import com.kpit.limas.service.limas1to2migrator.SystemUserGroupDto;
import com.kpit.limas.service.limas1to2migrator.SystemUserRolesDto;
import com.kpit.limas.service.limas1to2migrator.SystemUsersDto;
import com.kpit.limas.service.limas1to2migrator.UserDto;
import com.kpit.limas.service.limas1to2migrator.UserLicenseDto;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.apache.commons.collections4.map.HashedMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class LimasMigratorController.
 *
 */
@RestController
@RequestMapping("/limas/api/migrator")
@SuppressWarnings({ "PMD.TooManyFields", "PMD.TooManyMethods" })
public class LimasMigratorController {

    /** The Constant logger. */
    private static final Logger logger = LoggerFactory.getLogger(LimasMigratorController.class);

    /** The system user role service. */
    @Autowired
    private IsystemUserRoleService systemUserRoleService;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The system user repository. */
    @Autowired
    IsystemUserRepository systemUserRepository;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The feature repository. */
    @Autowired
    private IfeatureRepository featureRepository;

    /** The feature version repository. */
    @Autowired
    private IfeatureVersionRepository featureVersionRepository;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The profile roles service. */
    @Autowired
    private IprofileRolesService profileRolesService;

    /** The access level repository. */
    @Autowired
    private IaccessLevelRepository accessLevelRepository;

    /** The profile authorization repository. */
    @Autowired
    private IprofileAuthorizationRepository profileAuthorizationRepository;

    /** The key pair repository. */
    @Autowired
    private IkeyPairRepository keyPairRepository;

    /** The user repository. */
    @Autowired
    private IuserRepository userRepository;

    /** The hardware id repository. */
    @Autowired
    private IhardwareIdRepository hardwareIdRepository;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The licenser request service. */
    @Autowired
    private IlicenserRequestService licenserRequestService;

    /** The template. */
    @Autowired
    JdbcTemplate template;

    /** The count. */
    int count = 0;
    
    /** The prof sys count. */
    int profSysCount = 0;

    /**
     * getSysteUserRoles.
     *
     * @return the response entity
     */
    @GetMapping(value = "/sysuser/role")
    public ResponseEntity<SystemUserRolesDto> getSysteUserRoles() {
        List<SystemUserRole> systemUserRoles = systemUserRoleService.findAll();
        if (systemUserRoles.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(new SystemUserRolesDto(systemUserRoles), HttpStatus.OK);
    }

    /**
     * saveAllSystemusers.
     *
     * @param systemUsers the system users
     * @return the response entity
     */
    @PostMapping(value = "/sysuser")
    public ResponseEntity<SystemUsersDto> saveAllSystemusers(@RequestBody SystemUsersDto systemUsers) {
        Set<SystemUser> updatedSystemUsers = new HashSet<>();
        systemUsers.getSystemUsers().forEach(systemUser -> {
            if (systemUserService.findByEmail(systemUser.getEmail()) == null && systemUserService.valid(systemUser)) {
                systemUser.setEnabled(true);
                updatedSystemUsers.add(systemUser);
                logger.info("Saved system user : {}", systemUser.getEmail());
            }
        });
        if (!updatedSystemUsers.isEmpty()) {
            try {
                systemUserRepository.saveAll(updatedSystemUsers);
            } catch (Exception e) {
                logger.error("Exception while saving system users {}", e.getMessage());
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        logger.info("System user migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveAllGroups.
     *
     * @param groupDto the group dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping(value = "/groups")
    public ResponseEntity<GroupDto> saveAllGroups(@RequestBody GroupDto groupDto) throws LimasException {
        Set<Group> groups = new HashSet<>();
        groupDto.getUserGroups().forEach(group -> {
            if (groupService.findByName(group.getName()) == null) {
                groups.add(
                        new Group(group.getName(), group.getComment(), null, new HashSet<>(), group.isEnabled()));
            }
        });

        if (!groups.isEmpty()) {
            groupRepository.saveAll(groups);

            // Adding parent groups to child groups
            List<Group> updatebleGroups = new ArrayList<>();
            groupDto.getUserGroups().forEach(group -> {
                if (StringUtils.hasLength(group.getParentGroup())) {
                    Group childGroup = groupService.findByName(group.getName());
                    childGroup.setParent(groupService.findByName(group.getParentGroup()));
                    updatebleGroups.add(childGroup);
                }
            });
            if (!updatebleGroups.isEmpty()) {
                groupRepository.saveAll(updatebleGroups);
            }
        }
        logger.info("System user group migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveFeatureMapping.
     *
     * @param featureDto the feature dto
     * @return the response entity
     */
    @PostMapping(value = "/feature")
    public ResponseEntity<FeatureDto> saveFeatureMapping(@RequestBody FeatureDto featureDto) {
        List<Feature> features = new ArrayList<>();
        featureDto.getFeatures().forEach(feature -> {
            if (featureService.findByStringId(feature.getFeatureId()) == null) {
                features.add(new Feature(feature.getName(), feature.getFeatureId(), null, new HashSet<>(),
                        new HashSet<>(), new HashSet<>()));
            }
        });
        if (!features.isEmpty()) {
            featureRepository.saveAll(features);
            featureDto.getFeatures().forEach(featueDao -> {
                if (StringUtils.hasLength(featueDao.getParentFeatureName())) {
                    Feature childFeature = featureService.findByName(featueDao.getName());
                    Feature parentFeature = featureService.findByName(featueDao.getParentFeatureName());
                    childFeature.setParent(parentFeature);
                    try {
                        featureService.update(childFeature);
                    } catch (LimasException e) {
                        logger.error("Exception while saving features {} ", e.getMessage());
                    }
                }
            });
        }
        logger.info("Feature migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveFeatureVersion.
     *
     * @param featureVersionDto the feature version dto
     * @return the response entity
     */
    @PostMapping(value = "/feature/versions")
    public ResponseEntity<FeatureVersionDto> saveFeatureVersion(@RequestBody FeatureVersionDto featureVersionDto) {
        List<FeatureVersion> featureVersions = new ArrayList<>();
        featureVersionDto.getFeatureVersionDaos().forEach(featureVersionDao -> {
            Feature feature = featureService.findByName(featureVersionDao.getFeatureName());
            if (feature != null) {
                featureVersionDao.getFeatureVersions().forEach(version -> {
                    if (featureVersionRepository.findByFeatureVersionAndFeatureId(version, feature.getId()) == null) {
                        featureVersions.add(new FeatureVersion(version, feature.getId()));
                    }
                });
            }
        });
        if (!featureVersions.isEmpty()) {
            featureVersionRepository.saveAll(featureVersions);
        }
        logger.info("Feature version migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveAuthLeve.
     *
     * @param authLevelDto the auth level dto
     * @return the response entity
     */
    @PostMapping(value = "/authLevel")
    public ResponseEntity<AuthLevelDto> saveAuthLeve(@RequestBody AuthLevelDto authLevelDto) {
        Set<AccessLevel> accessLevels = new HashSet<>();
        authLevelDto.getAuthLevelDaos().forEach(authLevel -> 
            authLevel.getFeatureNames().forEach(feature -> {
                Feature savedFeature = featureService.findByName(feature);
                if (savedFeature != null) {
                    while (savedFeature.getParent() != null) {
                        savedFeature = savedFeature.getParent();  //Getting parent feature to add access level
                    }
                    if (accessLevelRepository.findByAccessLevelNameAndFeatureId(authLevel.getAuthLevelName(),
                        savedFeature.getId()) == null) {
                        AccessLevel access = new AccessLevel();
                        access.setAccessLevelName(authLevel.getAuthLevelName());
                        access.setAccessLevelId(authLevel.getValue());
                        access.setFeatureId(savedFeature.getId());
                        accessLevels.add(access);
                    }
                }
            })
        );
        for (AccessLevel single : accessLevels) {
            accessLevelRepository.save(single);
        }

        logger.info("Feature access level migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveProfileAndAutherization.
     *
     * @param profileAndAuthDto the profile and auth dto
     * @return the response entity
     */
    @PostMapping(value = "/profile/feature")
    public ResponseEntity<ProfileAndAuthDto> saveProfileAndAutherization(
            @RequestBody ProfileAndAuthDto profileAndAuthDto) {

        profileAndAuthDto.getProfileAndAutherization().forEach(profileNAuth -> {
            if (productProfileService.findByName(profileNAuth.getProfileName()) == null) {
                try {
                    ProductProfile productProfile = productProfileService.save(new ProductProfile(
                            profileNAuth.getProfileName(), new HashSet<>(), new HashSet<>(), new HashSet<>()));
                    logger.info("Saved profile {}", profileNAuth.getProfileName());
                    profileNAuth.getFeatureNames().forEach(authFeature -> {
                        Feature feature = featureService.findByName(authFeature);
                        if (feature != null) {
                            ProfileFeatureContext profileFeatureContext = new ProfileFeatureContext();
                            profileFeatureContext.setFeatureId(feature.getId());
                            profileFeatureContext.setProfileId(productProfile.getId());
                            try {
                                count++;
                                productProfileService.addFeatureToProfile(profileFeatureContext);
                            } catch (LimasException e) {
                                logger.error(
                                        "Exception while adding autherization for profile {} and feature {} and exception {}",
                                        productProfile.getName(), feature.getName(), e.getMessage());
                            }
                        }
                    });
                } catch (LimasException e) {
                    logger.error("Exception while getting profile from DB");
                }
            }
        });
        logger.info("Profile and Feature mapping migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveProfileAutherization.
     *
     * @param profileAuthDto the profile auth dto
     * @return the response entity
     */
    @PostMapping(value = "/profile/autherization")
    public ResponseEntity<ProfileAuthDto> saveProfileAutherization(@RequestBody ProfileAuthDto profileAuthDto) {
        List<ProfileAuthorization> profileAuthorizations = new ArrayList<>();
        profileAuthDto.getProfileAuthDaos().forEach(profileAuth -> {
            ProductProfile profile = productProfileService.findByName(profileAuth.getProfileName());
            if (profile != null) {
                createDefaultRoleIfNotExists(profileAuthDto, profile);
                ProfileAuthorization authorization = createProfileAuthorization(profileAuth, profile, profileAuthDto);
                if (isAuthorizationUnique(authorization)) {
                    profileAuthorizations.add(authorization);
                }
            }
        });
        if (!profileAuthorizations.isEmpty()) {
            profileAuthorizationRepository.saveAll(profileAuthorizations);
        }
        logger.info("Profile autherization migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * Creates the profile authorization.
     *
     * @param profileAuth the profile auth
     * @param profile the profile
     * @param profileAuthDto the profile auth dto
     * @return the profile authorization
     */
    private ProfileAuthorization createProfileAuthorization(ProfileAuthDao profileAuth, ProductProfile profile,
        ProfileAuthDto profileAuthDto) {

        ProfileAuthorization authorization = new ProfileAuthorization();
        Feature feature = featureService.findByName(profileAuth.getFeatureName());
        authorization.setFeatureId(feature.getId());
        authorization.setFeatureVersionId(getFeatureVersionId(profileAuth, feature));
        authorization.setProductProfileId(profile.getId());
        authorization.setProfileRoleId(profileRolesService.findByNameAndProductProfileId(profileAuthDto.getDefaultRole(), profile.getId()).getId());
        authorization.setAccessLevelId(getAccessLevelId(profileAuth, feature));
        return authorization;
    
    }

    /**
     * Creates the default role if not exists.
     *
     * @param profileAuthDto the profile auth dto
     * @param profile the profile
     */
    private void createDefaultRoleIfNotExists(ProfileAuthDto profileAuthDto, ProductProfile profile) {
        if (profileRolesService.findByNameAndProductProfileId(profileAuthDto.getDefaultRole(), profile.getId()) == null) {
            try {
                profileRolesService.save(new ProfileRole(profileAuthDto.getDefaultRole(), 0, profile.getId()));
            } catch (LimasException e) {
                logger.error("Exception while saving default", e);
            }
        }
    }


    /**
     * Gets the feature version id.
     *
     * @param profileAuth the profile auth
     * @param feature the feature
     * @return the feature version id
     */
    private Long getFeatureVersionId(ProfileAuthDao profileAuth, Feature feature) {
        for (FeatureVersion featureVersion : feature.getFeatureVersion()) {
            if (featureVersion.getFeatureVersion().equals(profileAuth.getVersion())) {
                return featureVersion.getId();
            }
        }
        return featureVersionRepository.save(new FeatureVersion(profileAuth.getVersion(), feature.getId())).getId();
    }

    /**
     * Gets the access level id.
     *
     * @param profileAuth the profile auth
     * @param feature the feature
     * @return the access level id
     */
    private Long getAccessLevelId(ProfileAuthDao profileAuth, Feature feature) {
        Feature currentFeature = feature;
        while (currentFeature.getParent() != null) {
            currentFeature = currentFeature.getParent();
        }
        return accessLevelRepository.findByAccessLevelNameAndFeatureId(profileAuth.getAuthLevel(), currentFeature.getId()).getId();
    }

    /**
     * Checks if is authorization unique.
     *
     * @param authorization the authorization
     * @return true, if is authorization unique
     */
    private boolean isAuthorizationUnique(ProfileAuthorization authorization) {
        return profileAuthorizationRepository
                .findByFeatureIdAndProductProfileIdAndProfileRoleIdAndAccessLevelIdAndFeatureVersionId(
                        authorization.getFeatureId(), authorization.getProductProfileId(),
                        authorization.getProfileRoleId(), authorization.getAccessLevelId(),
                        authorization.getFeatureVersionId()) == null;
    }

    /**
     * saveSysuSerGroupMapping.
     *
     * @param systemUserGroupDto the system user group dto
     * @return the response entity
     */
    @PostMapping(value = "/sysuser/groups")
    public ResponseEntity<SystemUserGroupDto> saveSysuSerGroupMapping(@RequestBody SystemUserGroupDto systemUserGroupDto) {

        systemUserGroupDto.getSystemUserGroupDaos().forEach(systemUserGroupDao -> {
            SystemUser systemUser = systemUserService.findByUserName(systemUserGroupDao.getSysUserName());
            if (systemUser != null) {
                systemUserGroupDao.getGroupNames().forEach(sysGroup -> {
                    Group group = groupService.findByName(sysGroup);
                    if (group != null) {
                        systemUser.getGroups().add(group);
                    }
                });
                try {
                    systemUserService.save(systemUser);
                    logger.info("Saved system user group mapping");
                } catch (LimasException e) {
                    logger.error("Exception while addind system user group map ");
                }
            }
        });
        logger.info("System user group mapping migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveSysuSerGroupMapping.
     *
     * @param profileSysyUserMapDto the profile sysy user map dto
     * @return the response entity
     */
    @PostMapping(value = "/profile/sysuser")
    public ResponseEntity<ProfileSysUserMapDto> saveProfileSysUserMaping(
            @RequestBody ProfileSysUserMapDto profileSysyUserMapDto) {
        profileSysyUserMapDto.getProfileSysUserMapDaos().forEach(profileSysyUserMapDao -> {
            ProductProfile productProfile = productProfileService.findByName(profileSysyUserMapDao.getProfileName());
            SystemUser systemUser = systemUserService.findByUserName(profileSysyUserMapDao.getSysUserName());
            if (productProfile != null && systemUser != null) {
                systemUser.getProfiles().add(productProfile);
                try {
                    profSysCount++;
                    systemUserService.update(systemUser);
                    logger.info("Saved system user profile mapping {} : {}", systemUser.getUserName(),
                            productProfile.getName());
                } catch (LimasException e) {
                    logger.error("Exception while adding Profile {} and System user {} mapping and {}",
                            profileSysyUserMapDao.getProfileName(), profileSysyUserMapDao.getSysUserName(),
                            e.getMessage());
                }
            }
        });
        logger.info("Profile and system user mapping migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveKeyPairs.
     *
     * @param keyPairDto the key pair dto
     * @return the response entity
     */
    @PostMapping(value = "/keypair")
    public ResponseEntity<KeyPairDto> saveKeyPairs(@RequestBody KeyPairDto keyPairDto) {
        List<KeyPair> keyPairs = new ArrayList<>();
        keyPairDto.getKeyPairs().forEach(keyPair -> {
            if (keyPairRepository.findByName(keyPair.getName()) == null) {
                keyPairs.add(keyPair);
            }
        });

        if (!keyPairs.isEmpty()) {
            keyPairRepository.saveAll(keyPairDto.getKeyPairs());
        }
        logger.info("Keypair migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveUsers.
     *
     * @param userDto the user dto
     * @return the response entity
     */
    @PostMapping(value = "/user")
    public ResponseEntity<UserDto> saveUsers(@RequestBody UserDto userDto) {
        Set<User> users = new HashSet<>();
        userDto.getUsers().forEach(user -> {
            if (userRepository.findByEmail(user.getEmail()) == null) {
                Group group = groupService.findByName(user.getGroup().getName());
                user.setGroup(group);
                // Set Security token for the user
                final String token = userService.generateToken(user.getEmail());
                final SecurityToken securityToken = new SecurityToken(token);
                securityToken.setUser(user);
                user.setSecurityToken(securityToken);
                users.add(user);
                logger.info("Save user {}", user.getEmail());
            }
        });
        if (!users.isEmpty()) {
            for (User user : users) {
                userRepository.save(user);

            }
        }
        logger.info("User migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveUserLicense.
     *
     * @param userLicenseDto the user license dto
     * @return the response entity
     */
    @PostMapping(value = "/user/license")
    public ResponseEntity<UserDto> saveUserLicense(@RequestBody UserLicenseDto userLicenseDto) {
        Map<String, ProductProfile> productProfiles = getProductProfiles();
        userLicenseDto.getUserLicenseDaos().stream().forEach(userLicenseDao -> {
            User user = userRepository.findByEmail(userLicenseDao.getEmail());
            if (user != null) {
                userLicenseDao.getLicenseDaos().stream().forEach(userLicense -> {
                    if (productProfiles.get(userLicense.getProfileName()) != null) {
                        final ProductProfile productProfile = productProfiles.get(userLicense.getProfileName());
                        ProfileRole role = null;
                        for (ProfileRole profileRole : productProfile.getProfileRoles()) {
                            role = profileRole;
                        }
                        License license = new License();
                        license.setUser(user);
                        license.setCreatedDate(userLicense.getCreation());
                        license.setExpirationDate(userLicense.getExpiration());
                        license.setMaintenanceDate(userLicense.getMaintenance());
                        license.setEnabled(true);
                        license.setModifiedDate(new Date());
                        license.setProductProfile(productProfile);
                        license.setProfileRole(role);
                        HardwareId hardwareId = getHardwareId(userLicense.getHardwareid(), user);
                        license.setHardwareId(hardwareId);
                        user.getLicenses().add(license);
                    }
                });
                try {
                    userService.update(user);
                } catch (Exception e) {
                    logger.error("Exception while saving user licenses {} ", e.getMessage());
                }
            }
        });
        logger.info("User license migration completed");
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * saveUserLicenseRequest.
     *
     * @param licenseRequestDto the license request dto
     * @return the response entity
     */
    @PostMapping(value = "/user/license/request")
    public ResponseEntity<LicenseRequestDto> saveUserLicenseRequest(@RequestBody LicenseRequestDto licenseRequestDto) {
        licenseRequestDto.getLicenseRequests().forEach(lrq -> {
            try {
                logger.info("User {} license request", lrq.getEmail());
                if (licenserRequestService.valid(lrq)) {
                    LicenseRequest pendingLicenseRequest = licenserRequestService
                            .findByEmailAndProcessedOnIsNull(lrq.getEmail());
                    if (pendingLicenseRequest == null) {
                        licenserRequestService.save(lrq);
                        logger.info("Saved user LRQ ");
                    }
                }
            } catch (Exception e) {
                logger.error("Exception while saving user ", e);
            }
        });
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * getProductProfiles.
     *
     * @return the response entity
     */
    private Map<String, ProductProfile> getProductProfiles() {
        List<ProductProfile> profiles = productProfileService.findAll();
        Map<String, ProductProfile> productProfiles = new HashedMap<>();
        for (ProductProfile single : profiles) {
            productProfiles.put(single.getName(), single);
        }

        return productProfiles;
    }

    /**
     * Gets the hardware id.
     *
     * @param newHardwareId the new hardware id
     * @param user the user
     * @return the hardware id
     */
    private HardwareId getHardwareId(String newHardwareId, User user) {
        HardwareId hardwareId = hardwareIdRepository.findByHardwareIdStringAndUser(newHardwareId, user);
        if (hardwareId == null) {
            hardwareId = hardwareIdRepository.save(new HardwareId(newHardwareId, null, user, new HashSet<>()));
        }

        return hardwareId;
    }

}
