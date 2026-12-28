package com.kpit.limas.service.api.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.FloatingLicenseCheckoutConfig;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IcustomerConfigRepository;
import com.kpit.limas.dao.repository.IcustomerRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.service.api.IcustomerConfigService;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.enc.AesEcnProvider;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.CustomerLicenseGenerator;
import java.io.IOException;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class CustomerServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods" })
public class CustomerServiceImpl implements IcustomerService {

    /** The Constant USER_GROUP_REPLACE_STRING. */
    private static final String USER_GROUP_REPLACE_STRING = "userGroup\":";

    /** The Constant USER_GROUPS_REPLACE_STRING. */
    private static final String USER_GROUPS_REPLACE_STRING = "userGroups\":";
    /** The customer repository. */
    @Autowired
    IcustomerRepository customerRepository;

    /** The enc provider. */
    @Autowired
    AesEcnProvider encProvider;

    /** The cust license generator. */
    @Autowired
    CustomerLicenseGenerator custLicenseGenerator;

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The group service. */
    @Autowired
    IgroupService groupService;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /** The standard license config repository. */
    @Autowired
    IstandardLicenseConfigRepository standardLicenseConfigRepository;

    /** The customer service. */
    @Autowired
    IcustomerService customerService;

    /** The floating license config repository. */
    @Autowired
    IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    /** The customer config repository. */
    @Autowired
    IcustomerConfigRepository customerConfigRepository;

    /** The customer config service. */
    @Autowired
    IcustomerConfigService customerConfigService;

    /** The profiles set. */
    private final Set<ProductProfile> profilesSet = new HashSet<>();

    /**
     * Find all.
     *
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findAll()
     */
    @Override
    public List<Customer> findAll() {
        return customerRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the customer
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findOne(long)
     */
    @Override
    public Customer findOne(long id) {
        final Optional<Customer> value = customerRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#count()
     */
    @Override
    public long count() {
        return customerRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the customer
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#save(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public Customer save(Customer e) throws LimasException {
        return customerRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#delete(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(Customer e) throws LimasException {
        try {
            customerRepository.delete(e);
        } catch (final Exception ex) {

            throw new LimasException("Limas Exception {}" + e.getName(), ex);
        }

        return true;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the customer
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#update(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public Customer update(Customer e) throws LimasException {
        if (null == e || e.getId() == 0) {
            throw new LimasException("Invalid Customer entity passed for update" + e);
        }
        final Optional<Customer> value = customerRepository.findById(e.getId());
        final Customer customer = value.orElseThrow();
        customer.setName(e.getName());
        customer.setServerHardwareId(e.getServerHardwareId());
        customer.setSystemUser(e.getSystemUser());
        customer.setUserGroups(e.getUserGroups());
        customer.setIsFullLicense(e.isFullLicense());
        customer.setIsStandard(e.isStandard());
        customer.setIsHybrid(e.isHybrid());
        customer.setStandardLicenseConfigs(e.getStandardLicenseConfigs());
        return customerRepository.save(customer);
    }

    /**
     * Update licensed customer.
     *
     * @param updatedCustomer the updated customer
     * @return the customer
     * @throws LimasException the limas exception
     */
    private Customer updateLicensedCustomer(final Customer updatedCustomer) throws LimasException {
        final Customer customer = customerService.findAll().get(0);
        if (updatedCustomer.getName().equalsIgnoreCase(customer.getName()) && updatedCustomer.getUserGroups() != null) {
            // Add all groups to this variable and assign it to customer

            final Set<Group> groups = new HashSet<>(updatedCustomer.getUserGroups().size());
            for (final Group group : updatedCustomer.getUserGroups()) {

                final Group existingGroup = groupService.findByName(group.getName());
                if (existingGroup != null) {
                    final Set<FloatingLicenseConfig> updatedFloatingConfigs = processFloatingConfigs(
                            group.getFloatingLicenseConfigs(), existingGroup);
                    existingGroup.setFloatingLicenseConfigs(updatedFloatingConfigs);
                    groups.add(existingGroup);
                } else {
                    // Creating new groups given in the updated license file
                    group.resetId();
                    group.setFloatingLicenseConfigs(new HashSet<>());
                    group.setIsCustomerConfig(true);
                    groupService.save(group);
                    final Set<FloatingLicenseConfig> floatingLicenseConfigs = group.getFloatingLicenseConfigs();
                    final Set<FloatingLicenseConfig> updatedFloatingConfigs = processFloatingConfigs(floatingLicenseConfigs,
                            group);
                    group.setFloatingLicenseConfigs(new HashSet<>());
                    group.setFloatingLicenseConfigs(updatedFloatingConfigs);
                    groups.add(group);
                }

                // Adding profiles to profilesSet after
                // floatingLicenseConfig processed so that same profile
                // should not be created again
                group.getFloatingLicenseConfigs().forEach(flc -> profilesSet.add(flc.getProductProfile()));
            }
            final Set<StandardLicenseConfig> standardConfigs = processStandardConfigs(
                    updatedCustomer.getStandardLicenseConfigs());

            // Same profileSet is used to store profiles of standard and floating
            standardConfigs.forEach(slc -> profilesSet.add(slc.getProductProfile()));
            // Update existing systemUser with systemUser of
            // updated license file
            SystemUser systemUser = null;
            if (updatedCustomer.getSystemUser() != null) {
                systemUser = systemUserService.findByEmail(updatedCustomer.getSystemUser().getEmail());
                if (systemUser != null && !updatedCustomer.getSystemUser().getProfiles().isEmpty()) {
                    final Set<ProductProfile> updatedProfiles = custLicenseGenerator.processSystemUserProfiles(profilesSet,
                            updatedCustomer.getSystemUser().getProfiles());
                    systemUser.setProfiles(updatedProfiles);
                    systemUser.setGroups(groups);
                }
            }
            // Updating the customer
            customer.setSystemUser(systemUser);
            customer.setStandardLicenseConfigs(standardConfigs);
            customer.setUserGroups(groups);
            customer.setIsManipulated(false);
        }
        return customer;
    }

    /**
     * Process standard configs.
     *
     * @param standardLicenseConfigs the standard license configs
     * @return the sets the
     * @throws LimasException the limas exception
     */
    private Set<StandardLicenseConfig> processStandardConfigs(final Set<StandardLicenseConfig> standardLicenseConfigs)
        throws LimasException {
        Set<StandardLicenseConfig> standardConfigs = new HashSet<>();
        for (final StandardLicenseConfig standardLicenseConfig : standardLicenseConfigs) {
            final String profilename = standardLicenseConfig.getProductProfile().getName();
            final ProductProfile productProfileExistence = productProfileService.findByName(profilename);
            // Check weather same profile is created during floting configs
            // creation
            ProductProfile productProfile = null;
            for (final ProductProfile standardProfile : profilesSet) {
                if (standardProfile.getName().equals(profilename)) {
                    productProfile = standardProfile;
                    break;
                }
            }
            getStandardConfigs(productProfileExistence, productProfile, standardConfigs, standardLicenseConfig);
        }
        return standardConfigs;
    }

    /**
     * Gets the standard configs.
     *
     * @param productProfileExistence the product profile existence
     * @param productProfile the product profile
     * @param standardConfigs the standard configs
     * @param standardLicenseConfig the standard license config
     * @return the standard configs
     * @throws LimasException the limas exception
     */
    private Set<StandardLicenseConfig> getStandardConfigs(ProductProfile productProfileExistence, ProductProfile productProfile,
        Set<StandardLicenseConfig> standardConfigs, StandardLicenseConfig standardLicenseConfig) throws LimasException {
        if (productProfileExistence != null || productProfile != null) {
            if (productProfileExistence != null) {
                standardConfigs.add(validateAndCreateStandardConfigs(productProfileExistence, standardLicenseConfig));
            } else {
                standardConfigs.add(validateAndCreateStandardConfigs(productProfile, standardLicenseConfig));
            }
        } else {
            StandardLicenseConfig stdConfig = createStdConfig(null, standardLicenseConfig);
            if (stdConfig != null) {
                standardConfigs.add(stdConfig);
            }
        }
        return standardConfigs;
    }

    /**
     * Validate and create standard configs.
     *
     * @param productProfileExistence the product profile existence
     * @param standardLicenseConfig   the standard license config
     * @return the standard license config
     * @throws LimasException the limas exception
     */
    private StandardLicenseConfig validateAndCreateStandardConfigs(final ProductProfile productProfileExistence,
            final StandardLicenseConfig standardLicenseConfig) throws LimasException {
        final StandardLicenseConfig existingStandardConfig = standardLicenseConfigService
                .findByProductProfile(productProfileExistence.getId());
        if (existingStandardConfig != null) {
            return validateAndUpdateStdConfig(existingStandardConfig, standardLicenseConfig, productProfileExistence);
        } else {
            return createStdConfig(productProfileExistence, standardLicenseConfig);
        }
    }

    /**
     * Validate and update std config.
     *
     * @param existingStandardConfig  the existing standard config
     * @param standardLicenseConfig   the standard license config
     * @param productProfileExistence the product profile existence
     * @return the standard license config
     * @throws LimasException the limas exception
     */
    private StandardLicenseConfig validateAndUpdateStdConfig(final StandardLicenseConfig existingStandardConfig,
            final StandardLicenseConfig standardLicenseConfig, final ProductProfile productProfileExistence)
            throws LimasException {
        if (!(existingStandardConfig.getExpirationDate().equals(standardLicenseConfig.getExpirationDate())
                && existingStandardConfig.getMaintenanceDate().equals(standardLicenseConfig.getMaintenanceDate())
                && (existingStandardConfig.getNumberOfLicenses()) == (standardLicenseConfig.getNumberOfLicenses()))) {
            return updateStdConfig(standardLicenseConfig, productProfileExistence);
        }
        return existingStandardConfig;
    }

    /**
     * Creates the std config.
     *
     * @param profile               the profile
     * @param standardLicenseConfig the standard license config
     * @return the standard license config
     * @throws LimasException the limas exception
     */
    private StandardLicenseConfig createStdConfig(final ProductProfile profile,
            final StandardLicenseConfig standardLicenseConfig) throws LimasException {
        final String profileRoleName = standardLicenseConfig.getProfileRole().getName();
        standardLicenseConfig.setProfileRole(null);
        ProductProfile productProfile = null;
        if (profile == null) {
            productProfile = custLicenseGenerator.processProfileOfConfig(standardLicenseConfig.getProductProfile());
        } else {
            productProfile = profile;
        }
        standardLicenseConfig.setProductProfile(productProfile);
        final Set<ProfileRole> profileRoles = new HashSet<>(productProfile.getProfileRoles());
        for (final ProfileRole profileRole : profileRoles) {
            if (profileRole.getName().equals(profileRoleName)) {
                standardLicenseConfig.setProfileRole(profileRole);
            }
        }
        standardLicenseConfig.setCustomerConfig(null);
        standardLicenseConfig.resetId();
        standardLicenseConfig.setCustomer(null);
        standardLicenseConfig.setIsCustomerConfig(true);
        return standardLicenseConfigService.save(standardLicenseConfig);
    }

    /**
     * Update std config.
     *
     * @param standardLicenseConfig   the standard license config
     * @param productProfileExistence the product profile existence
     * @return the standard license config
     * @throws LimasEx ception the limas exception
     */
    private StandardLicenseConfig updateStdConfig(final StandardLicenseConfig standardLicenseConfig,
            final ProductProfile productProfileExistence) throws LimasException {
        final StandardLicenseConfig existingStandardConfig = standardLicenseConfigService
                .findByProductProfile(productProfileExistence.getId());

        standardLicenseConfig.setCreatedDate(existingStandardConfig.getCreatedDate());
        standardLicenseConfig.setCustomer(existingStandardConfig.getCustomer());
        standardLicenseConfig.setCustomerConfig(existingStandardConfig.getCustomerConfig());
        standardLicenseConfig.setEnabled(existingStandardConfig.isEnabled());
        standardLicenseConfig.setProductProfile(existingStandardConfig.getProductProfile());
        standardLicenseConfig.setProfileRole(existingStandardConfig.getProfileRole());
        standardLicenseConfig.setNumberOfOccupiedLicenses(existingStandardConfig.getNumberOfOccupiedLicenses());
        standardLicenseConfig.setSystemUser(existingStandardConfig.getSystemUser());
        standardLicenseConfig.resetId();
        standardLicenseConfigService.delete(existingStandardConfig);
        return standardLicenseConfigService.save(standardLicenseConfig);
    }

    /**
     * Process floating configs.
     *
     * @param floatingLicenseConfigs the floating license configs
     * @param existingGroup          the existing group
     * @return the sets the
     * @throws LimasException the limas exception
     */
    private Set<FloatingLicenseConfig> processFloatingConfigs(final Set<FloatingLicenseConfig> floatingLicenseConfigs,
        final Group existingGroup) throws LimasException {
        final Set<FloatingLicenseConfig> floatingConfigs = new HashSet<>();
        for (final FloatingLicenseConfig floatingLicenseConfig : floatingLicenseConfigs) {
            final ProductProfile productProfileExistence = productProfileService
                .findByName(floatingLicenseConfig.getProductProfile().getName());

            // Check weather same profile of floating config is created during
            // previous groups
            // floating configs processed
            ProductProfile productProfile = null;
            for (final ProductProfile profile : profilesSet) {
                if (profile.getName().equals(floatingLicenseConfig.getProductProfile().getName())) {
                    productProfile = profile;
                    break;
                }
            }
            // If profile of floating config already created
            if (productProfileExistence != null || productProfile != null) {
                if (productProfileExistence != null) {
                    floatingConfigs.add(validateAndCreateFloatingConfigs(productProfileExistence, floatingLicenseConfig, existingGroup));
                } else {
                    floatingConfigs.add(validateAndCreateFloatingConfigs(productProfile, floatingLicenseConfig, existingGroup));
                }
            } else {
                createConfig(floatingLicenseConfig, existingGroup, null);
                floatingConfigs.add(floatingLicenseConfig);
            }
        }
        return floatingConfigs;
    }

    /**
     * Validate and create floating configs.
     *
     * @param productProfileExistence the product profile existence
     * @param floatingLicenseConfig   the floating license config
     * @param existingGroup           the existing group
     * @return the floating license config
     * @throws LimasException the limas exception
     */
    private FloatingLicenseConfig validateAndCreateFloatingConfigs(final ProductProfile productProfileExistence,
            final FloatingLicenseConfig floatingLicenseConfig, final Group existingGroup) throws LimasException {
        final FloatingLicenseConfig existingFloatingConfig = floatingLicenseConfigRepository
                .findByProfileAndGroup(productProfileExistence, existingGroup);
        if (existingFloatingConfig != null) {
            updateConfig(floatingLicenseConfig, existingFloatingConfig, existingGroup);
            return existingFloatingConfig;
        } else {
            createConfig(floatingLicenseConfig, existingGroup, productProfileExistence);
            return floatingLicenseConfig;
        }
    }

    /**
     * Creates the config.
     *
     * @param floatingLicenseConfig the floating license config
     * @param group                 the group
     * @param profile               the profile
     * @return the floating license config
     * @throws LimasException the limas exception
     */
    /*
     * this method is used to create profiles(which doesn't exist in old license
     * file) assigned in floating configs of updated license file
     */
    private void createConfig(final FloatingLicenseConfig floatingLicenseConfig, final Group group,
            final ProductProfile profile) throws LimasException {
        final String profileRoleName = floatingLicenseConfig.getProfileRole().getName();
        floatingLicenseConfig.setProfileRole(null);
        final Set<FloatingLicenseCheckoutConfig> floatingLicenseCheckoutConfigs = floatingLicenseConfig
                .getFloatingLicenseCheckoutConfigs();
        for (final FloatingLicenseCheckoutConfig floatingLicenseCheckoutConfig : floatingLicenseCheckoutConfigs) {
            floatingLicenseCheckoutConfig.resetId();
        }
        ProductProfile productProfile = null;
        if (profile == null) {
            productProfile = custLicenseGenerator.processProfileOfConfig(floatingLicenseConfig.getProductProfile());
        } else {
            productProfile = profile;
        }
        floatingLicenseConfig.setProductProfile(productProfile);
        final Set<ProfileRole> profileRoles = new HashSet<>(productProfile.getProfileRoles());
        for (final ProfileRole profileRole : profileRoles) {
            if (profileRole.getName().equals(profileRoleName)) {
                floatingLicenseConfig.setProfileRole(profileRole);
            }
        }
        floatingLicenseConfig.resetId();
        floatingLicenseConfig.setGroup(group);
    }

    /**
     * Update config.
     *
     * @param floatingLicenseConfig  the floating license config
     * @param existingFloatingConfig the existing floating config
     * @param group                  the group
     * @return the floating license config
     */
    /*
     * this method is used to update profiles(which are created using old license
     * file) with the profiles assigned in floating configs of updated license file
     */
    private void updateConfig(final FloatingLicenseConfig floatingLicenseConfig,
            FloatingLicenseConfig existingFloatingConfig, final Group group) {
        floatingLicenseConfig.setGroup(group);
        existingFloatingConfig.setExpirationDate(floatingLicenseConfig.getExpirationDate());
        existingFloatingConfig.setMaintenanceDate(floatingLicenseConfig.getMaintenanceDate());
        existingFloatingConfig.setMaxCheckoutTimeInHours(floatingLicenseConfig.getMaxCheckoutTimeInHours());
        existingFloatingConfig.setNumberOfLicenses(floatingLicenseConfig.getNumberOfLicenses());
    }

    /**
     * Update server license.
     *
     * @param config the config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public void updateServerLicense(final CustomerConfig config) throws LimasException {

        try {
            String custDecryptJson = encProvider.decrypt(config.getCustomerLicense());
            custDecryptJson = custDecryptJson.replace(USER_GROUP_REPLACE_STRING, USER_GROUPS_REPLACE_STRING); // This need to be reverted once all customers gets migrated to and
            // above 2.12.4 limas version
            var mapper = new ObjectMapper();
            Customer updatedCustomer = mapper.readValue(custDecryptJson, Customer.class);
            Customer customer = updateLicensedCustomer(updatedCustomer);
            // deleting old config and creating updated config
            final List<CustomerConfig> customerConfigs = customerConfigService.findAll();
            for (final CustomerConfig customerConfig : customerConfigs) {
                customerConfigService.delete(customerConfig);
                customerConfigRepository.save(config);
            }
            customerService.save(customer);
            for (final StandardLicenseConfig standardLicenseConfig : customer.getStandardLicenseConfigs()) {
                standardLicenseConfig.setCustomer(customer);
                standardLicenseConfigService.save(standardLicenseConfig);
            }
        } catch (final IOException ex) {
            throw new LimasException(String.format("Exception while generating license data: %s", ex.getMessage()), ex);
        }
    }

    /**
     * Find by name.
     *
     * @param name the name
     * @return the customer
     */
    @Override
    public Customer findByName(String name) {
        return customerRepository.findByName(name);
    }

}
