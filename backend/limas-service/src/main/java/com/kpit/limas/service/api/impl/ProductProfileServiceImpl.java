package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseRepository;
import com.kpit.limas.dao.repository.IlicensePingBackRepository;
import com.kpit.limas.dao.repository.IlicenseRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileAuthorizationRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.ProductProfileContext;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.hibernate.Hibernate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class ProductProfileServiceImpl.
 */
@Service
@SuppressWarnings("PMD.TooManyMethods")
public class ProductProfileServiceImpl implements IproductProfileService {

    /** The Constant EXCEPTION_MGS. */
    private static final String ROLES_DEL_MSG = "Role cannot be deleted as ";

    /** The product profile repository. */
    @Autowired
    IproductProfileRepository productProfileRepository;

    /** The profile roles repository. */
    @Autowired
    IprofileRolesRepository profileRolesRepository;

    /** The profile authorization repository. */
    @Autowired
    IprofileAuthorizationRepository profileAuthorizationRepository;

    /** The feature repository. */
    @Autowired
    IfeatureRepository featureRepository;

    /** The license repository. */
    @Autowired
    IlicenseRepository licenseRepository;

    /** The system user repository. */
    @Autowired
    IsystemUserRepository systemUserRepository;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /** The floating license repository. */
    @Autowired
    IfloatingLicenseRepository floatingLicenseRepository;

    /** The floating license config repository. */
    @Autowired
    IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    /** The license ping back repository. */
    @Autowired
    IlicensePingBackRepository licensePingBackRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<ProductProfile> findAll() {
        return productProfileRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the product profile
     */
    @Override
    public ProductProfile findOne(final long id) {
        return productProfileRepository.findById(id);
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return productProfileRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the product profile
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public ProductProfile save(final ProductProfile e) throws LimasException {
        if (null == e || e.getId() != 0) {
            throw new LimasException("Persisted Object passed to save method" + e);
        }
        e.setUuid();
        return productProfileRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(final ProductProfile e) throws LimasException {
        final Set<License> licenses = licenseRepository.findByProductProfile(e);
        // if licenses are assigned to this profile then the profile cannot be
        // deleted

        if (licenses != null && !licenses.isEmpty()) {
            throw new LimasException(
                    "Profile cannot be deleted as " + licenses.size() + " license(s) are assigned associated to it");
        }

        // else remove association with system user
        final Set<ProductProfile> productProfiles = new HashSet<>();
        productProfiles.add(e);
        final Set<SystemUser> systemUsers = systemUserRepository.findByProfilesIn(productProfiles);
        for (final SystemUser systemUser : systemUsers) {
            systemUser.getProfiles().remove(e);
            systemUserRepository.save(systemUser);
        }
        productProfileRepository.delete(e);
        return true;
    }

    /**
     * Update light.
     *
     * @param productProfile the product profile
     * @return the product profile
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public ProductProfile updateLight(ProductProfile productProfile) {
        final ProductProfile profile = productProfileRepository.findById(productProfile.getId());
        profile.setName(productProfile.getName());
        profile.setIsCustomerConfig(productProfile.getIsCustomerConfig());
        return productProfileRepository.save(profile);
    }

    /**
     * Update.
     *
     * @param updateProfile the update profile
     * @return the product profile
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Throwable.class)
    public ProductProfile update(final ProductProfile updateProfile) throws LimasException {
        final ProductProfile productProfile = productProfileRepository.findById(updateProfile.getId());

        // first check of the profile roles have changed.
        final Set<ProfileRole> profileRolesUpdate = updateProfile.getProfileRoles();
        final Set<ProfileRole> profileRolesExisting = productProfile.getProfileRoles().stream()
                .filter(p -> !profileRolesUpdate.contains(p)).collect(Collectors.toSet());

        checkLicenses(productProfile, profileRolesExisting);

        // compare features and delete authorizations of features are removed
        // from a profile
        final Set<Feature> featuresUpdate = updateProfile.getFeatures();
        final Set<Feature> featuresExisting = productProfile.getFeatures().stream().filter(p -> !featuresUpdate.contains(p))
                .collect(Collectors.toSet());
        final long id = productProfile.getId();

        featuresExisting.stream().forEach(p -> {

            final List<ProfileAuthorization> authorizations = profileAuthorizationRepository
                    .findByProfileRoleIdAndFeatureId(id, p.getId());
            if (null != authorizations) {
                profileAuthorizationRepository.deleteAll(authorizations);
            }
        });
        // if role check is fine then attach the new roles list
        productProfile.setProfileRoles(updateProfile.getProfileRoles());

        // set new features
        productProfile.setFeatures(updateProfile.getFeatures());

        // set new authorizations
        productProfile.setProfileAuthorizations(updateProfile.getProfileAuthorizations());

        productProfile.setName(updateProfile.getName());

        productProfile.setPingbackTimeEnabled(updateProfile.isPingbackTimeEnabled());

        LicensePingBackTime licensePingBackTime = productProfile.getLicensePingbackTime();
        // update license ping back time
        if (updateProfile.isPingbackTimeEnabled()) {
            // update pingback time for the profile
            if (licensePingBackTime == null) {
                licensePingBackTime = new LicensePingBackTime();
            }
            licensePingBackTime.setPingbackTime(updateProfile.getLicensePingbackTime().getPingbackTime());
            licensePingBackTime.setProductProfile(productProfile);
            productProfile.setLicensePingbackTime(licensePingBackTime);

        } else if (licensePingBackTime != null) {
            licensePingBackRepository.delete(licensePingBackTime);
            productProfile.setLicensePingbackTime(null);
            productProfile.setPingbackTimeEnabled(false);
        }
        // save the profile to generate role and profile authorization ids if
        // new roles are created
        
        for (Feature f : productProfile.getFeatures()) {
            System.out.println(
                "Feature="
                + f.getName()
                + ", id="
                + f.getId()
            );
        }
        return productProfileRepository.save(productProfile);
    }

    /**
     * Check licenses.
     *
     * @param productProfile the product profile
     * @param profileRolesExisting the profile roles existing
     * @throws LimasException the limas exception
     */
    private void checkLicenses(ProductProfile productProfile, Set<ProfileRole> profileRolesExisting)
            throws LimasException {
        for (final ProfileRole profileRole : profileRolesExisting) {
            // if profileRolesUpdate does not contain profileRole
            // check of there are any licenses that are associated with the
            // role
            final Set<License> licenses = licenseRepository.findByProfileRole(profileRole);

            if (!licenses.isEmpty()) {
                // cannot remove licenses
                throw new LimasException(ROLES_DEL_MSG + licenses.size() + " license(s) are associated to this role");
            }
            // check for floating config associations
            final List<FloatingLicenseConfig> floatingLicenseConfigs = floatingLicenseConfigRepository
                    .findByProfileRole(profileRole);
            if (!floatingLicenseConfigs.isEmpty()) {
                // cannot remove licenses
                throw new LimasException(ROLES_DEL_MSG + floatingLicenseConfigs.size()
                        + " Floating License Config(s) are associated to this role");
            }

            // check for floating licenses associated (if the above is true
            // then this check is not needed)
            final List<FloatingLicense> floatingLicenses = floatingLicenseRepository.findByProfileRole(profileRole);
            if (!floatingLicenses.isEmpty()) {
                // cannot remove licenses
                throw new LimasException(
                        ROLES_DEL_MSG + floatingLicenses.size() + " Floating License(s) are associated to this role");
            }

            // delete all authorizations for this role as there are no FL,
            // FLC's and Licenses are configured
            final List<ProfileAuthorization> authorizations = profileAuthorizationRepository
                    .findByProductProfileIdAndProfileRoleId(productProfile.getId(), profileRole.getId());
            if (null != authorizations) {
                profileAuthorizationRepository.deleteAll(authorizations);
            }
        }
    }

    /**
     * Gets the product profile context.
     *
     * @param productProfile the product profile
     * @return the product profile context
     */
    @Override
    public ProductProfileContext getProductProfileContext(final ProductProfile productProfile) {
        final ProductProfileContext context = new ProductProfileContext();
        context.setProductProfile(productProfile);

        final Integer licenseCount = licenseRepository.countLicensesByProfile(productProfile);
        context.setAssignedLicenseCount(licenseCount.longValue());

        final Integer uniqueUsers = productProfileRepository.countDisctinctUsersWithProfile(productProfile);
        context.setAssignedUserCount(uniqueUsers);

        final List<FloatingLicense> floatingLicenses = floatingLicenseRepository.findByProductProfile(productProfile);
        context.setAssignedFloatingLicenseCount(floatingLicenses.size());
        final Set<ProductProfile> profiles = new HashSet<>();
        profiles.add(productProfile);
        final Set<SystemUser> systemUsers = systemUserRepository.findByProfilesIn(profiles);
        context.setAssignedSystemUsers(systemUsers.size());
        return context;
    }

    /**
     * Find by name.
     *
     * @param name the name
     * @return the product profile
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IProductProfileService#findByName(java.lang.String)
     */
    @Override
    @Transactional(readOnly = true)
    public ProductProfile findByName(final String name) {
        ProductProfile productProfile = productProfileRepository.findByName(name);
        if (productProfile != null) {
            initializeProductProfile(productProfile);
        }
        return productProfile;
    }
    
    /**
     * Initialize product profile.
     *
     * @param productProfile the product profile
     */
    private void initializeProductProfile(ProductProfile productProfile) {
        Hibernate.initialize(productProfile.getProfileRoles());
        Hibernate.initialize(productProfile.getProfileAuthorizations());
        Hibernate.initialize(productProfile.getFeatures());
        Hibernate.initialize(productProfile.getFloatingLicenseConfig());

        productProfile.getFloatingLicenseConfig().stream().forEach(config -> {
            Hibernate.initialize(config.getFloatingLicenseCheckoutConfigs());
            Hibernate.initialize(config.getFloatingLicenses());
            Hibernate.initialize(config.getGroup());
        });
    }
    
    /**
     * Find all light weight.
     *
     * @return the list
     */
    @Override
    public List<ProductProfile> findAllLightWeight() {
        return productProfileRepository.findAllLightWeight();
    }

    /**
     * Adds the feature to profile.
     *
     * @param profileFeatureContext the profile feature context
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Throwable.class)
    public void addFeatureToProfile(ProfileFeatureContext profileFeatureContext) throws LimasException {
        if (profileFeatureContext.getProfileId() == 0 || profileFeatureContext.getFeatureId() == 0) {
            throw new LimasException("ID for profile or feature with value 0 is not valid" + profileFeatureContext);
        }
        productProfileRepository.addFeatureToProfile(profileFeatureContext.getProfileId(),
                profileFeatureContext.getFeatureId());

    }

    /**
     * Removes the feature from profile.
     *
     * @param profileFeatureContext the profile feature context
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Throwable.class)
    public void removeFeatureFromProfile(ProfileFeatureContext profileFeatureContext) throws LimasException {

        productProfileRepository.removeFeatureFromProfile(profileFeatureContext.getProfileId(),
                profileFeatureContext.getFeatureId());
        profileAuthorizationRepository.deleteByFeatureIdAndProductProfileId(profileFeatureContext.getFeatureId(),
                profileFeatureContext.getProfileId());
    }

    @Override
    public ProductProfile findByUuid(final String uuid) {
        return productProfileRepository.findByUuid(uuid);
    }
}
