package com.kpit.limas.service.helper;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.FloatingLicenseCheckoutConfig;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.enc.AesEcnProvider;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.UnsupportedEncodingException;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import javax.crypto.BadPaddingException;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class CustomerLicenseGenerator.
 *
 *
 * @author amodm1 This class generate licenses data for the server from the
 *         CustomerConfig
 */
@Component
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyMethods" })
@SuppressFBWarnings("USFW_UNSYNCHRONIZED_SINGLETON_FIELD_WRITES")
public class CustomerLicenseGenerator {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(CustomerLicenseGenerator.class);

    private static final String USER_GROUP_REPLACE_STRING = "userGroup\":";
    private static final String USER_GROUPS_REPLACE_STRING = "userGroups\":";
    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The group service. */
    @Autowired
    IgroupService groupService;

    /** The user role service. */
    @Autowired
    IsystemUserRoleService userRoleService;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The enc provider. */
    @Autowired
    AesEcnProvider encProvider;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /** The is customer config. */
    @Value("${isCustomerConfig}")
    private Boolean isCustomerConfig;

    /** The old feature ids. */
    Map<Long, String> oldFeatureIds = new HashMap<>();

    /** The old profile role ids. */
    Map<Long, String> oldProfileRoleIds = new HashMap<>();

    /** The old feature version ids. */
    Map<Long, String> oldFeatureVersionIds = new HashMap<>();

    /** The old access level ids. */
    Map<Long, String> oldAccessLevelIds = new HashMap<>();

    /** The feature not to be proccessed. */
    Set<Feature> featureNotToBeProccessed = new HashSet<>();

    /** The profiles. */
    // To store profiles after each groups floating configs processed
    Set<ProductProfile> profiles = new HashSet<>();

    /**
     * Creates and inserts licenses into a fresh DB.
     *
     * @param customer the customer
     * @throws LimasException the limas exception
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public void generateLicenseData(final Customer customer) throws LimasException {

  
        final Set<Group> grps = customer.getUserGroups();
        if (!grps.isEmpty()) {
            final Set<Group> groups = new HashSet<>(grps.size());
            for (Group grp : grps) {
                grp.resetId();
                grp.setFloatingLicenseConfigs(new HashSet<>());
                grp.setIsCustomerConfig(true);
                grp = groupService.save(grp);
                Set<FloatingLicenseConfig> floatingLicenseConfigs = new HashSet<>(grp.getFloatingLicenseConfigs());
                processFloatingConfigs(floatingLicenseConfigs);
                for (FloatingLicenseConfig floatingLicenseConfig : floatingLicenseConfigs) {
                    floatingLicenseConfig.resetId();
                }
                grp.setFloatingLicenseConfigs(floatingLicenseConfigs);
                grp = groupService.update(grp);
                groups.add(grp);
            }
            final Set<StandardLicenseConfig> standardLicenseConfigs = processStandardConfigs(customer);
            customer.setStandardLicenseConfigs(standardLicenseConfigs);
            SystemUser systemUser = customer.getSystemUser();
            if (systemUser != null) {
                systemUser.resetId();
                final Set<Group> setGrp = new HashSet<>();
                setGrp.addAll(groups);
                systemUser.setGroups(setGrp);
                final Set<ProductProfile> superUserProfiles = processSystemUserProfiles(profiles,
                        systemUser.getProfiles());
                systemUser.setProfiles(superUserProfiles);
                systemUser.setCustomerConfig(false);
                // Map the imported role to the target database role before saving the system user.
                final String roleName = systemUser.getSystemUserRole().getName();
                SystemUserRole targetRole = userRoleService.findAll().stream()
                        .filter(r -> roleName.equals(r.getName()))
                        .findFirst().orElse(null);
                if (targetRole == null) {
                    throw new LimasException("Imported role '" + roleName + "' not found in the target database.");
                }
                systemUser.setSystemUserRole(targetRole);
                systemUser = systemUserService.save(systemUser);
                // update the customerConfig object
                customer.setSystemUser(systemUser);

            }
            customer.setUserGroups(grps);
        }
    }

    /**
     * Process floating configs.
     *
     * @param floatingLicenseConfigs the floating license configs
     * @throws LimasException the limas exception
     */
    private void processFloatingConfigs(Set<FloatingLicenseConfig> floatingLicenseConfigs) throws LimasException {
        if (!profiles.isEmpty()) {
            validateAndCreateFloatingConfigs(floatingLicenseConfigs);
        } else {
            for (final FloatingLicenseConfig floatingLicenseConfig : floatingLicenseConfigs) {
                createFloatingConfig(floatingLicenseConfig);
            }
        }
    }

    /**
     * Creates the floating config.
     *
     * @param floatingLicenseConfig the floating license config
     * @throws LimasException the limas exception
     */
    private void createFloatingConfig(FloatingLicenseConfig floatingLicenseConfig) throws LimasException {
        final String roleNameStr = floatingLicenseConfig.getProfileRole().getName();
        floatingLicenseConfig.setProfileRole(null);
        final Set<FloatingLicenseCheckoutConfig> floatingLicenseCheckoutConfigs = floatingLicenseConfig
                .getFloatingLicenseCheckoutConfigs();
        for (final FloatingLicenseCheckoutConfig floatingLicenseCheckoutConfig : floatingLicenseCheckoutConfigs) {
            floatingLicenseCheckoutConfig.resetId();
        }
        floatingLicenseConfig.resetId();
        final ProductProfile productProfile = processProfile(floatingLicenseConfig.getProductProfile());
        final Set<ProfileRole> profileRoles = new HashSet<>(productProfile.getProfileRoles());
        for (final ProfileRole profileRole : profileRoles) {
            if (profileRole.getName().equals(roleNameStr)) {
                floatingLicenseConfig.setProfileRole(profileRole);
            }
        }
        profiles.add(productProfile);
    }

    /**
     * Process standard configs.
     *
     * @param customer the customer
     * @return the sets the
     * @throws LimasException the limas exception
     */
    private Set<StandardLicenseConfig> processStandardConfigs(final Customer customer) throws LimasException {
        final Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>(customer.getStandardLicenseConfigs());
        if (!profiles.isEmpty()) {
            validateAndCreateStandardConfigs(standardLicenseConfigs);
        } else {
            for (final StandardLicenseConfig standardLicenseConfig : standardLicenseConfigs) {
                createStandardConfig(standardLicenseConfig);
            }
        }
        return standardLicenseConfigs;
    }

    /**
     * Creates the standard config.
     *
     * @param standardLicenseConfig the standard license config
     * @throws LimasException the limas exception
     */
    private void createStandardConfig(final StandardLicenseConfig standardLicenseConfig) throws LimasException {
        final ProductProfile productProfile = processProfile(standardLicenseConfig.getProductProfile());
        final Set<ProfileRole> profileRoles = new HashSet<>(productProfile.getProfileRoles());
        setStdConfigProfileRole(standardLicenseConfig, profileRoles);
        profiles.add(productProfile);
    }

    /**
     * Validate and create standard configs.
     *
     * @param standardLicenseConfigs the standard license configs
     * @throws LimasException the limas exception
     */
    private void validateAndCreateStandardConfigs(final Set<StandardLicenseConfig> standardLicenseConfigs) {

        standardLicenseConfigs.stream().forEach(p -> {

            final Set<String> profileNames = new HashSet<>(profiles.size());
            final Set<String> profileRolesNames = new HashSet<>();

            for (final ProductProfile profile : profiles) {
                profileNames.add(profile.getName());
                for (final ProfileRole profileRole : profile.getProfileRoles()) {
                    profileRolesNames.add(profileRole.getName());
                }
            }
            final String newProfileRoleName = p.getProfileRole().getName();
            if (!(profileNames.contains(p.getProductProfile().getName())
                    && profileRolesNames.contains(newProfileRoleName))) {
                try {
                    createStandardConfig(p);
                } catch (final LimasException e) {
                    LOGGER.info("Exception while creating standard config : {}", e.getMessage());
                }
            } else {
                updateProductProfiles(p);
            }

        });
    }

    /**
     * Update product profiles.
     *
     * @param p the p
     */
    private void updateProductProfiles(StandardLicenseConfig p) {
        for (final ProductProfile profile : profiles) {
            if (profile.getName().equals(p.getProductProfile().getName())) {
                p.setProductProfile(profile);
                final Set<ProfileRole> profileRoles = profile.getProfileRoles();
                try {
                    setStdConfigProfileRole(p, profileRoles);
                } catch (final LimasException e) {
                    LOGGER.info("Exception while saving standard config : {}", e.getMessage());
                }
            }
        }
    }

    /**
     * Sets the std config profile role.
     *
     * @param standardLicenseConfig the standard license config
     * @param profileRoles          the profile roles
     * @throws LimasException the limas exception
     */
    private void setStdConfigProfileRole(final StandardLicenseConfig standardLicenseConfig,
            Set<ProfileRole> profileRoles) throws LimasException {
        for (final ProfileRole profileRole : profileRoles) {
            if (profileRole.getName().equals(standardLicenseConfig.getProfileRole().getName())) {
                standardLicenseConfig.setProfileRole(profileRole);
                standardLicenseConfig.setCustomerConfig(null);
                standardLicenseConfig.setCustomer(null);
                standardLicenseConfig.resetId();
                standardLicenseConfig.setIsCustomerConfig(true);
                standardLicenseConfigService.save(standardLicenseConfig);
            }
        }
    }

    /**
     * Validate and create floating configs.
     *
     * @param floatingLicenseConfigs the floating license configs
     * @throws LimasException the limas exception
     */
    private void validateAndCreateFloatingConfigs(final Set<FloatingLicenseConfig> floatingLicenseConfigs)
            throws LimasException {
        for (final FloatingLicenseConfig floatingLicenseConfig : floatingLicenseConfigs) {
            final Set<String> profileNames = new HashSet<>(profiles.size());
            final Set<String> profileRolesNames = new HashSet<>(profiles.size() * 10);
            for (final ProductProfile profile : profiles) {
                profileNames.add(profile.getName());
                for (final ProfileRole profileRole : profile.getProfileRoles()) {
                    profileRolesNames.add(profileRole.getName());
                }
            }
            final String newProfileRoleName = floatingLicenseConfig.getProfileRole().getName();
            if (!(profileNames.contains(floatingLicenseConfig.getProductProfile().getName())
                    && profileRolesNames.contains(newProfileRoleName))) {
                createFloatingConfig(floatingLicenseConfig);
            } else {
                profiles.stream().filter(
                        profile -> profile.getName().equals(floatingLicenseConfig.getProductProfile().getName()))
                        .forEach(profile -> {
                            floatingLicenseConfig.setProductProfile(profile);
                            final Set<ProfileRole> profileRoles = profile.getProfileRoles();

                            profileRoles.stream()
                                    .filter(profileRole -> profileRole.getName()
                                            .equals(floatingLicenseConfig.getProfileRole().getName()))
                                    .forEach(floatingLicenseConfig::setProfileRole);
                        });
            }
        }
    }

    /**
     * Process system user profiles.
     *
     * @param profiles           the profiles
     * @param systemUserProfiles the system user profiles
     * @return the sets the
     * @throws LimasException the limas exception
     */
    public Set<ProductProfile> processSystemUserProfiles(final Set<ProductProfile> profiles,
            final Set<ProductProfile> systemUserProfiles) throws LimasException {
        
        // create profiles which are assigned to the super user:
        final Set<ProductProfile> superUserProfiles = new HashSet<>();
        for (final ProductProfile systemUserProfile : systemUserProfiles) {
            final ProductProfile pprofile = productProfileService.findByName(systemUserProfile.getName());

            featureNotToBeProccessed = new HashSet<>();
            // check if the profile was already created while processing the
            // floating licenses:
            // (theoretically this should not happen)
            ProductProfile existingProfile = null;
            for (final ProductProfile pp : profiles) {
                if (pp.getName().equals(systemUserProfile.getName())) {
                    existingProfile = pp;
                    break;
                }
            }
            if (pprofile == null && existingProfile == null) {
                final ProductProfile productProfile = processNonExistingSystemUserProfiles(systemUserProfile, profiles);
                superUserProfiles.add(productProfile);
            } else if (pprofile != null) {
                superUserProfiles.add(pprofile);
            } else {
                superUserProfiles.add(existingProfile);
            }
        }
        return superUserProfiles;
    }

    /**
     * Process non existing system user profiles.
     *
     * @param systemUserProfile the system user profile
     * @param profiles          the profiles
     * @return the product profile
     * @throws LimasException the limas exception
     */
    /*
     * this method is used to create system User profiles
     */
    private ProductProfile processNonExistingSystemUserProfiles(final ProductProfile systemUserProfile,
            final Set<ProductProfile> profiles) throws LimasException {
        final Set<Feature> featureToBeProccessed = new HashSet<>();
        final Set<Feature> features = systemUserProfile.getFeatures();
        final Set<Feature> existingFeatures = new HashSet<>();
        for (final ProductProfile existingpp : profiles) {
            existingFeatures.addAll(existingpp.getFeatures());
        }
        final List<Feature> oldFeatures = existingFeatures.stream()
                .filter(existingFeature -> features.stream()
                        .anyMatch(newFeature -> existingFeature.getName().equalsIgnoreCase(newFeature.getName())))
                .collect(Collectors.toList());
        final List<Feature> newFeatures = features.stream()
                .filter(existingFeature -> existingFeatures.stream()
                        .noneMatch(newFeature -> existingFeature.getName().equalsIgnoreCase(newFeature.getName())))
                .collect(Collectors.toList());

        if (oldFeatures.isEmpty()) {
            featureToBeProccessed.addAll(features);
        } else {
            featureNotToBeProccessed.addAll(oldFeatures);
            featureToBeProccessed.addAll(newFeatures);
        }
        systemUserProfile.setFeatures(new HashSet<>());
        // add feature to profile which need to be processed
        systemUserProfile.setFeatures(featureToBeProccessed);
        ProductProfile productProfile = processProfile(systemUserProfile);
        final Set<Feature> processedFeatures = productProfile.getFeatures();
        final Set<Feature> allFeatures = new HashSet<>();
        allFeatures.addAll(processedFeatures);
        allFeatures.addAll(featureNotToBeProccessed);
        productProfile.setFeatures(new HashSet<>());
        productProfile.setFeatures(allFeatures);
        for (final Feature feature : featureNotToBeProccessed) {
            final ProfileFeatureContext context = new ProfileFeatureContext();
            context.setProfileId(productProfile.getId());
            context.setFeatureId(feature.getId());
            productProfileService.addFeatureToProfile(context);
        }
        return productProfile;
    }

    /**
     * Process profile of config.
     *
     * @param profiles the profiles
     * @return the product profile
     * @throws LimasException the limas exception
     */
    /*
     * this method is used to create profiles of Configs of updated license file
     */
    public ProductProfile processProfileOfConfig(final ProductProfile profiles) throws LimasException {
        featureNotToBeProccessed = new HashSet<>();
        return processProfile(profiles);
    }

    /**
     * Process profile.
     *
     * @param profiles the profiles
     * @return the product profile
     * @throws LimasException the limas exception
     */
    private ProductProfile processProfile(ProductProfile profiles) throws LimasException {
        ProductProfile productProfile = profiles;
        final Set<Feature> features = new HashSet<>(productProfile.getFeatures());
        final Set<ProfileAuthorization> profileAuthorizations = new HashSet<>(
                productProfile.getProfileAuthorizations());
        final Set<ProfileRole> profileRoles = new HashSet<>(productProfile.getProfileRoles());
        final ProductProfile productProfileExistence = productProfileService.findByName(productProfile.getName());
        if (productProfileExistence == null) {
            final LicensePingBackTime licensePingBackTime = productProfile.getLicensePingbackTime();
            productProfile.resetId();
            productProfile.setIsCustomerConfig(isCustomerConfig); // Kept this to false because incase server license
            // import the product profile gets lock but customer(koel) wants to be editable
            // to set
            // new version
            // profiles can be added without features but as features are
            // already present so we need to deal with them
            productProfile.setLicensePingbackTime(null);
            productProfile.setFeatures(new HashSet<>());
            productProfile.setProfileAuthorizations(new HashSet<>());
            productProfile.setProfileRoles(new HashSet<>());
            productProfile.setFloatingLicenseConfig(new HashSet<>());
            // creating licensepingBack object
            productProfile = productProfileService.save(productProfile);
            if (licensePingBackTime != null) {
                licensePingBackTime.resetId();
                licensePingBackTime.setProductProfile(productProfile);
                productProfile.setLicensePingbackTime(licensePingBackTime);
                productProfileService.update(productProfile);
            }
            return processProfileAuth(features, profileAuthorizations, profileRoles, productProfile);
        } else {
            return processProfileAuth(features, profileAuthorizations, profileRoles, productProfile);
        }
    }

    /**
     * Process profile auth.
     *
     * @param features              the features
     * @param profileAuthorizations the profile authorizations
     * @param profileRoles          the profile roles
     * @param productProfile        the product profile
     * @return the product profile
     * @throws LimasException the limas exception
     */
    private ProductProfile processProfileAuth(final Set<Feature> features,
            final Set<ProfileAuthorization> profileAuthorizations, final Set<ProfileRole> profileRoles,
            final ProductProfile productProfile) throws LimasException {
        for (final ProfileRole profileRole : profileRoles) {
            oldProfileRoleIds.put(profileRole.getId(), profileRole.getName());
            profileRole.resetId();
            profileRole.setProductProfileId(productProfile.getId());
        }
        productProfile.setProfileRoles(profileRoles);
        final ProductProfile profile = productProfileService.update(productProfile);
        final Set<ProfileRole> roles = profile.getProfileRoles();
        final Set<Feature> featureToBeProcessed = new HashSet<>();
        final Set<Feature> featureNotToBeProcessed = new HashSet<>();
        for (final Feature feature : features) {
            // it should be findbystringaId to unique
            final Feature existingFeature = featureService.findByName(feature.getName());
            if (existingFeature == null) {
                featureToBeProcessed.add(feature);
            } else {
                featureNotToBeProcessed.add(existingFeature);
            }
        }
        for (Feature f : features) {
            System.out.println(
                "Feature before processing : "
                + f.getName()
                + " , id = "
                + f.getId());
        }
        final Set<Feature> featrs = processFeatures(featureToBeProcessed, featureNotToBeProcessed,
                profileAuthorizations);
        // associate new profile role, feature and feature version ids with
        // the profiles authorization.
        for (final ProfileAuthorization authorization : profileAuthorizations) {
            authorization.resetId();
            authorization.setProductProfileId(profile.getId());
            final String roleStr = oldProfileRoleIds.get(authorization.getProfileRoleId());
            for (final ProfileRole profileRole : roles) {
                if (profileRole.getName().equals(roleStr)) {
                    authorization.setProfileRoleId(profileRole.getId());
                }
            }
        }
        profile.setProfileAuthorizations(profileAuthorizations);
        final Set<Feature> featuresToBeAdded = new HashSet<>();
        featuresToBeAdded.addAll(featrs);
        featuresToBeAdded.addAll(featureNotToBeProcessed);
        profile.setFeatures(featuresToBeAdded);
        
        return productProfileService.update(profile);
    }

    /**
     * Process features.
     *
     * @param features                the features
     * @param featureNotToBeProcessed the feature not to be processed
     * @param profileAuthorizations   the profile authorizations
     * @return the sets the
     * @throws LimasException the limas exception
     */
    private Set<Feature> processFeatures(final Set<Feature> features, Set<Feature> featureNotToBeProcessed,
            final Set<ProfileAuthorization> profileAuthorizations) throws LimasException {
        final Set<Feature> savedFeatures = new HashSet<>();
        if (features.isEmpty()) {
            processExistingFeatures(featureNotToBeProcessed, profileAuthorizations, savedFeatures);
        } else {
            processNewlyAddedFeatures(features, profileAuthorizations, savedFeatures);
        }
        
        updateProfileAuthorizations(profileAuthorizations, savedFeatures);
        return savedFeatures;
    }

    private void updateProfileAuthorizations(Set<ProfileAuthorization> profileAuthorizations, Set<Feature> savedFeatures) {
        profileAuthorizations.stream().forEach(authorization -> {
            final String featureStr = oldFeatureIds.get(authorization.getFeatureId());
            final String versionStr = oldFeatureVersionIds.get(authorization.getFeatureVersionId());
            final String accessLevlStr = oldAccessLevelIds.get(authorization.getAccessLevelId());
            savedFeatures.stream().forEach(feature2 -> {
                if (feature2.getName().equals(featureStr)) {
                    authorization.setFeatureId(feature2.getId());
                    final Set<FeatureVersion> featureVersions = new HashSet<>(feature2.getFeatureVersion());
                    featureVersions.stream().forEach(featureVersion -> {
                        if ((featureVersion.getFeatureVersion() + feature2.getName()).equals(versionStr)) {
                            authorization.setFeatureVersionId(featureVersion.getId());
                        }
                    });
                    final Set<AccessLevel> accessLevels = new HashSet<>(feature2.getAccessLevel());
                    accessLevels.stream().forEach(accessLevel -> {
                        if ((accessLevel.getAccessLevelId() + accessLevel.getAccessLevelName()).equals(accessLevlStr)) {
                            authorization.setAccessLevelId(accessLevel.getId());
                        }
                    });
                }

            });
        });
    }

    /**
     * Process newly added features.
     *
     * @param features              the features
     * @param profileAuthorizations the profile authorizations
     * @param savedFeatures         the saved features
     * @throws LimasException the limas exception
     */
    private void processNewlyAddedFeatures(final Set<Feature> features,
            final Set<ProfileAuthorization> profileAuthorizations, Set<Feature> savedFeatures) throws LimasException {
        for (Feature featureFromFile  : features) {
            Feature newFeature = new Feature();

            oldFeatureIds.put(featureFromFile.getId(), featureFromFile.getName());
            newFeature.resetId();
            newFeature.setIsCustomerConfig(isCustomerConfig); // Kept this to false because incase of server license
            // import the features gets lock but customer(koel) wants to be editable to add
            // new version
            // updates
            // Is there a parent? dont care only child is assigned. make it null
            // to avoid errors
            newFeature.setParent(null);
            newFeature.getFeatureVersion().clear();
            newFeature.setChildren(new HashSet<>());
            newFeature.setAccessLevel(new HashSet<>());
//            feature.setId(0L);
            newFeature.setVersionTime(null);
            newFeature.setName(featureFromFile.getName());
            newFeature.setStringId(featureFromFile.getStringId());
            System.out.println("Feature ID = " + featureFromFile.getId());
            System.out.println("Feature Name = " + featureFromFile.getName());

            Feature savedFeature = featureService.save(newFeature);
            
            System.out.println("saved feature object id "+savedFeature.getId());
            System.out.println("saved feature object id "+savedFeature);

            // get all the feature versions and set ID = 0 for persistence
            Set<FeatureVersion> set = new HashSet<>(featureFromFile.getFeatureVersion());
            for (FeatureVersion featureVersion : set) {
                oldFeatureVersionIds.put(featureVersion.getId(),
                        featureVersion.getFeatureVersion() + savedFeature.getName());
                featureVersion.resetId();
                featureVersion.setFeatureId(savedFeature.getId());
            }
            savedFeature.setFeatureVersion(set);
            Set<AccessLevel> setOfAccessLevel = new HashSet<>(featureFromFile.getAccessLevel());
            for (AccessLevel accessLevel : setOfAccessLevel) {
                oldAccessLevelIds.put(accessLevel.getId(),
                        accessLevel.getAccessLevelId() + accessLevel.getAccessLevelName());
                accessLevel.resetId();
                accessLevel.setFeatureId(savedFeature.getId());
            }
            
            System.out.println("==== FEATURE DEBUG START ====");
            System.out.println("Feature ID = " + savedFeature.getId());

            if(savedFeature.getFeatureVersion() != null) {
                for(FeatureVersion fv : savedFeature.getFeatureVersion()) {
                    System.out.println(
                        "FeatureVersion ID = " + fv.getId()
                    );
                }
            }

            System.out.println("==== FEATURE DEBUG END ====");
            
            savedFeature.setAccessLevel(setOfAccessLevel);
            Feature  updatedFeature = featureService.update(savedFeature);
            Set<Feature> featuresChildren = new HashSet<>(featureFromFile.getChildren());
            // Are there child features?
            if (!featuresChildren.isEmpty()) {
                // Use the persisted target Feature as the parent for imported child Features.
                processfeatureChildren(featuresChildren, null, updatedFeature, profileAuthorizations);
            }
            savedFeatures.add(updatedFeature);
            savedFeatures.addAll(featureNotToBeProccessed);
        }
    }

    /**
     * Process existing features.
     *
     * @param featureNotToBeProcessed the feature not to be processed
     * @param profileAuthorizations   the profile authorizations
     * @param savedFeatures           the saved features
     * @throws LimasException the limas exception
     */
    private void processExistingFeatures(Set<Feature> featureNotToBeProcessed,
            final Set<ProfileAuthorization> profileAuthorizations, Set<Feature> savedFeatures) throws LimasException {
        for (final Feature feature : featureNotToBeProcessed) {
            oldFeatureIds.put(feature.getId(), feature.getName());

            feature.getFeatureVersion().stream().forEach(featureVersion -> 
                oldFeatureVersionIds.put(featureVersion.getId(), 
                        featureVersion.getFeatureVersion() + feature.getName()));

            feature.getAccessLevel().stream().forEach(accessLevel -> 
                oldAccessLevelIds.put(accessLevel.getId(),
                        accessLevel.getAccessLevelId() + accessLevel.getAccessLevelName()));

            if (null != feature.getChildren() && !feature.getChildren().isEmpty()) {
                final Set<Feature> childFeatureToBeProcessed = new HashSet<>();
                final Set<Feature> childFeatureNotToBeProcessed = new HashSet<>();
                feature.getChildren().stream().forEach(childFeature -> {

                    Feature existingFeature = featureService.findByName(childFeature.getName());
                    boolean isAdded = (existingFeature == null) ? childFeatureToBeProcessed.add(feature)
                            : childFeatureNotToBeProcessed.add(existingFeature);
                    LOGGER.info("child feature added {}", isAdded);
                });
                processfeatureChildren(childFeatureToBeProcessed, childFeatureNotToBeProcessed, feature,
                        profileAuthorizations);
            }

        }
        savedFeatures.addAll(featureNotToBeProcessed);
    }

    /**
     * Update feature.
     *
     * @param feature          the feature
     * @param set              the set
     * @param setOfAccessLevel the set of access level
     * @return the feature
     * @throws LimasException the limas exception
     */
    private Feature updateFeature(Feature feature, Set<FeatureVersion> set, Set<AccessLevel> setOfAccessLevel)
            throws LimasException {
        feature.setFeatureVersion(set);
        feature.setAccessLevel(setOfAccessLevel);
        return featureService.update(feature);
    }

    /**
     * Processfeature children.
     *
     * @param children                     the children
     * @param childFeatureNotToBeProcessed the child feature not to be processed
     * @param parent                       the parent
     * @param profileAuthorizations        the profile authorizations
     * @throws LimasException the limas exception
     */
    private void processfeatureChildren(final Set<Feature> children, Set<Feature> childFeatureNotToBeProcessed,
            final Feature parent, final Set<ProfileAuthorization> profileAuthorizations) throws LimasException {
        if (children.isEmpty()) {
            processExistingChildFeatures(childFeatureNotToBeProcessed, profileAuthorizations);
        }
        final Set<Feature> savedChildFeatures = new HashSet<>(children.size());
        processNewChildFeatures(children, parent, profileAuthorizations, savedChildFeatures);
        
        updateProfileAuthorizations(profileAuthorizations, savedChildFeatures);
    }

    private void processNewChildFeatures(final Set<Feature> children, final Feature parent,
            final Set<ProfileAuthorization> profileAuthorizations, Set<Feature> savedChildFeatures)
            throws LimasException {
        for (Feature feature : children) {
            oldFeatureIds.put(feature.getId(), feature.getName());
            feature.resetId();
            feature.setParent(parent); // parent is already persisted
            feature.setIsCustomerConfig(isCustomerConfig); // Kept this to false because incase of server license import
            // the child features gets lock but customer(koel) wants to be editable to add
            // new
            // version updates
            feature.getFeatureVersion().clear();
            feature.setChildren(new HashSet<>());
            feature = featureService.save(feature);
            Set<FeatureVersion> set = new HashSet<>(feature.getFeatureVersion());
            for (final FeatureVersion featureVersion : set) {
                oldFeatureVersionIds.put(featureVersion.getId(),
                        featureVersion.getFeatureVersion() + feature.getName());
                featureVersion.resetId();
                featureVersion.setFeatureId(feature.getId());
            }
            Set<AccessLevel> setOfAccessLevel = new HashSet<>(feature.getAccessLevel());
            for (final AccessLevel accessLevel : setOfAccessLevel) {
                oldAccessLevelIds.put(accessLevel.getId(),
                        accessLevel.getAccessLevelId() + accessLevel.getAccessLevelName());
                accessLevel.resetId();
                accessLevel.setFeatureId(feature.getId());
            }

            feature = updateFeature(feature, set, setOfAccessLevel);
            Set<Feature> featuresChildren = new HashSet<>(feature.getChildren());
            // Are there child features?
            if (!featuresChildren.isEmpty()) {
                processfeatureChildren(featuresChildren, null, feature, profileAuthorizations);
            }
            savedChildFeatures.add(feature);
        }
    }

    private void processExistingChildFeatures(Set<Feature> childFeatureNotToBeProcessed,
            final Set<ProfileAuthorization> profileAuthorizations) throws LimasException {
        for (final Feature feature : childFeatureNotToBeProcessed) {
            oldFeatureIds.put(feature.getId(), feature.getName());
            // get all the feature versions and set ID = 0 for persistence
            feature.getFeatureVersion().stream().forEach(featureVersion -> {
                oldFeatureVersionIds.put(featureVersion.getId(),
                        featureVersion.getFeatureVersion() + feature.getName());
                featureVersion.resetId();
                featureVersion.setFeatureId(feature.getId());
            });

            feature.getAccessLevel().stream().forEach(accessLevel -> {
                oldAccessLevelIds.put(accessLevel.getId(),
                        accessLevel.getAccessLevelId() + accessLevel.getAccessLevelName());
                accessLevel.resetId();
                accessLevel.setFeatureId(feature.getId());
            });

            if (null != feature.getChildren() && !feature.getChildren().isEmpty()) {
                final Set<Feature> childFeatureToBeProcessed = new HashSet<>();
                final Set<Feature> grandChildFeatureNotToBeProcessed = new HashSet<>();
                feature.getChildren().stream().forEach(childFeature -> {
                    Feature existingFeature = featureService.findByName(childFeature.getName());
                    if (existingFeature == null) {
                        childFeatureToBeProcessed.add(feature);
                    } else {
                        grandChildFeatureNotToBeProcessed.add(existingFeature);
                    }

                });
                processfeatureChildren(childFeatureToBeProcessed, grandChildFeatureNotToBeProcessed, feature,
                        profileAuthorizations);
            }
        }
    }

    /**
     * Generate license bytes.
     *
     * @param customerConfig the customer config
     * @return the string
     * @throws NoSuchAlgorithmException           the no such algorithm exception
     * @throws NoSuchPaddingException             the no such padding exception
     * @throws InvalidKeyException                is for invalid key
     * @throws InvalidAlgorithmParameterException is for algorithm parameter
     * @throws IllegalBlockSizeException          is for illegal block size
     * @throws BadPaddingException                is for bad padding
     * @throws JsonProcessingException            is for json processing
     * @throws UnsupportedEncodingException       is for json exception
     */
    public String generateLicenseBytes(final CustomerConfig customerConfig) throws NoSuchAlgorithmException,
            NoSuchPaddingException, InvalidKeyException, InvalidAlgorithmParameterException, IllegalBlockSizeException,
            BadPaddingException, JsonProcessingException, UnsupportedEncodingException {
        // remove the id as this has to be inserted into customer table
        final Customer customer = new Customer();
        customer.setIsFullLicense(customerConfig.getIsFullLicense());
        customer.setIsHybrid(customerConfig.getIsHybrid());
        customer.setIsStandard(customerConfig.getIsStandard());
        customer.setName(customerConfig.getName());
        customer.setStandardLicenseConfigs(customerConfig.getStandardLicenseConfigs());
        customer.setServerHardwareId(customerConfig.getServerHardwareId());
        customer.setSystemUser(
                customerConfig.getSystemUserId() > 0 ? systemUserService.findOne(customerConfig.getSystemUserId())
                        : null);
        final Set<Group> userGroups = customerConfig.getUserGroups();
        final Set<Group> groups = new HashSet<>(userGroups.size());
        for (final Group group : userGroups) {
            groups.add(groupService.findOne(group.getId()));
        }
        customer.setUserGroups(groups);
        var mapper = new ObjectMapper();
        String customerAsJson = mapper.writeValueAsString(customer);
        // This needs to be reverted once all cutsomers are migrated to 2.12.4 and above
        String customerAsJsonReplace = customerAsJson.replace(USER_GROUPS_REPLACE_STRING, USER_GROUP_REPLACE_STRING);
        return encProvider.encrypt(customerAsJsonReplace);
    }

}
