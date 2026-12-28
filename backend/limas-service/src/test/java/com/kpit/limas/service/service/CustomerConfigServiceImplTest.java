package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.repository.IcustomerRepository;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IsystemUserRoleRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IcustomerConfigService;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.CustomerLicenseGenerator;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.NoSuchAlgorithmException;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.runner.RunWith;
import org.mockito.Mock;
import org.mockito.junit.MockitoJUnitRunner;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class CustomerConfigServiceImplTest.
 */
@RunWith(MockitoJUnitRunner.class)
class CustomerConfigServiceImplTest extends AbstractLimasServiceTest {

    /** The customer config service. */
    @Autowired
    private IcustomerConfigService customerConfigService;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;
    
    @Autowired
    IfeatureVersionService featureVersionService;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    @Autowired
    private IproductProfileRepository productProfileRepo;

    /** The system user role service. */
    @Autowired
    private IsystemUserRoleService systemUserRoleService;

    /** The customer config. */

    private CustomerConfig customerConfig;

    @Mock
    CustomerLicenseGenerator custLicenseGenerator;

    @Autowired
    IcustomerService customerService;

    @Mock
    IcustomerRepository customerRepository;

    @Autowired
    IgroupRepository groupRepository;

    @Autowired
    IfeatureRepository featureRepository;

    @Autowired
    IsystemUserRoleRepository systemUserRoleRepository;

    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /**
     * Test save customer config.
     *
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws NoSuchPaddingException   the no such padding exception
     * @throws Exception                the exception
     */
    @Test
    @Order(1)
    void testSaveCustomerConfig() throws NoSuchAlgorithmException, NoSuchPaddingException, Exception {
        final CustomerConfig entiConfig2 = new CustomerConfig();
        // entiConfig2.setId(123);
        entiConfig2.setName("test_config");
        entiConfig2.setServerHardwareId("test_hardwareid");
        customerConfigService.save(entiConfig2);
        assertNotNull(entiConfig2);

        final CustomerConfig entity = new CustomerConfig();
        entity.setName("test_config2");
        entity.setServerHardwareId("test_hardwareid2");
        customerConfigService.save(entity);
        assertNotNull(entity);

        final Set<Group> groups = new HashSet<>();
        final Group group = new Group("Mock-Group-11131", "comment", null, null, true);
        groups.add(groupService.save(group));
        ProductProfile productProfile = new ProductProfile("profile_name", null, null, null);
        productProfile = productProfileService.save(productProfile);
        // Create feature
        Feature feature = new Feature("test.feature.profile", "test.feature.profile", null, null, null, null);
        feature = featureService.save(feature);
        final FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        final Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);

        // Create roles
        final ProfileRole profileRoleAdmin = new ProfileRole("Admin1", 111, productProfile.getId());
        final ProfileRole profileRoleUser = new ProfileRole("User", 11, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);

        final Set<Feature> features = new HashSet<Feature>();
        features.add(feature);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileService.update(productProfile);
        SystemUserRole systemUserRole = new SystemUserRole("Developer");
        systemUserRole = systemUserRoleService.save(systemUserRole);
        final SystemUser systemUser = systemUserService.save(new SystemUser("Test-userName1", "firstName-1", "lastName-1", "email-1@email.com", "company-1", "contact-1", "local-1",
                "password-1", groups, new HashSet<>(Collections.singleton(productProfile)), systemUserRole, true));
        final Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();
        customerConfig = new CustomerConfig("Test-Customer", "213123", groups, standardLicenseConfigs, systemUser.getId());
        customerConfig.setIsStandard(true);
        customerConfig.setCustomerLicense(custLicenseGenerator.generateLicenseBytes(customerConfig));
        customerConfig = customerConfigService.save(customerConfig);
        assertNotNull(customerConfig);
    }

    /**
     * Test find one from customer config.
     */
    @Test
    @Order(2)
    void testFindOneFromCustomerConfig() {
        final CustomerConfig savedCustomerConfig = customerConfigService.findOne(customerConfig.getId());
        assertNotNull(savedCustomerConfig);
    }

    /**
     * Test count from customer config.
     */
    @Test
    @Order(3)
    void testCountOfCustomerConfig() {
        final long count = customerConfigService.count();
        assertEquals(3, count);
    }

    /**
     * Test update.
     */
    @Test
    @Order(4)
    void testUpdateOfCustomerConfig() throws NoSuchAlgorithmException, NoSuchPaddingException, Exception {
        final CustomerConfig entiConfig2 = new CustomerConfig();
        entiConfig2.setName("Updates-test-customer_1");
        entiConfig2.setServerHardwareId("97898374897234_1");
        entiConfig2.setId(1);
        customerConfigService.update(entiConfig2);
        assertNotNull(entiConfig2);
        entiConfig2.setName("Updates-test-customer");
        entiConfig2.setServerHardwareId("97898374897234");
        final CustomerConfig updatedCustomerConfig = customerConfigService.update(entiConfig2);
        assertNotNull(updatedCustomerConfig);
        assertNotEquals(updatedCustomerConfig.getCustomerLicense(), entiConfig2.getCustomerLicense());
    }

    /**
     * Test save licensed customer config.
     *
     * @throws NoSuchAlgorithmException  the no such algorithm exception
     * @throws NoSuchPaddingException    the no such padding exception
     * @throws IllegalBlockSizeException the illegal block size exception
     * @throws Exception                 the exception
     */
    @Test
    @Order(5)
    void testSaveLicensedCustomerConfig() throws NoSuchAlgorithmException, NoSuchPaddingException, IllegalBlockSizeException, Exception {
        final Set<Group> groups = new HashSet<>();
        final Group group = new Group("Mock-Group-111320" + UUID.randomUUID().toString(), "comment", null, null, true);
        groupService.save(group);
        final Group groupSaved = groupRepository.save(group);
        groups.add(groupSaved);
        ProductProfile productProfile = new ProductProfile("profile" + UUID.randomUUID().toString(), null, null, null);
        productProfile = productProfileRepo.save(productProfile);
        Feature feature = new Feature("test.feature.protest", "feature.profiles.test", null, null, null, null);
        feature = featureRepository.save(feature);
        FeatureVersion featureVersion = new FeatureVersion("1.1.2", feature.getId());
        featureVersion = featureVersionService.save(featureVersion);
        final Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);
        final Feature featureSaved = featureRepository.save(feature);
        final ProfileRole profileRoleAdmin = new ProfileRole("Admin1" + UUID.randomUUID().toString(), 111, productProfile.getId());
        final ProfileRole profileRoleUser = new ProfileRole("User" + UUID.randomUUID().toString(), 11, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);
        final Set<Feature> features = new HashSet<Feature>();
        features.add(featureSaved);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileService.update(productProfile);
        SystemUserRole systemUserRole = new SystemUserRole("Tester");
        systemUserRole = systemUserRoleRepository.save(systemUserRole);
        final SystemUser systemUser = systemUserService.save(new SystemUser("Test-userName" + UUID.randomUUID().toString(), "firstName-1", "lastName-1", "email1@email.com",
                "company-1", "contact-1", "local-1", "password-1", groups, new HashSet<>(Collections.singleton(productProfile)), systemUserRole, true));
        final Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();

        Customer customer = new Customer("Dummy Customer", "213123" + UUID.randomUUID().toString(), groups, standardLicenseConfigs, systemUser);
        customer = customerRepository.save(customer);

        final StandardLicenseConfig newStandardLicenseConfig = new StandardLicenseConfig(true, new Date(), new Date(), customerConfig, customer, productProfile, profileRoleUser,
                systemUser, 10, new Date(), new Date());
        standardLicenseConfigs.add(newStandardLicenseConfig);
        customerConfig.setIsStandard(true);

        final Path filename = Path.of("src/test/resources/customerLicenseEncryptedString.txt");
        final String custString = Files.readString(filename);
        customerConfig.setCustomerLicense(custString);
        customerConfigService.saveLicensedCustomer(customerConfig);
        final CustomerConfig existingConfig = customerConfigService.findOne(customerConfig.getId());
        assertEquals(customerConfig.getName(), existingConfig.getName());
    }

    /**
     * Test delete customer config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testDeleteCustomerConfig() throws LimasException {
        final boolean isDeleted = customerConfigService.delete(customerConfig);
        assertEquals(true, isDeleted);
    }

    /**
     * Test delete standard config null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testDeleteStandardConfigNull() throws LimasException {
        customerConfig.setStandardLicenseConfigs(null);
        final boolean result = customerConfigService.delete(customerConfig);
        assertEquals(false, result);
    }

    /**
     * Test delete cust config null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    void testDeleteCustConfigNull() throws LimasException {
        final CustomerConfig custConfig = new CustomerConfig();
        final boolean result = customerConfigService.delete(custConfig);
        assertEquals(true, result);
    }

    /**
     * Test delete cust config empty.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
    void testDeleteCustConfigEmpty() throws LimasException {
        final CustomerConfig custConfig = new CustomerConfig();
        custConfig.setId(0);
        final boolean result = customerConfigService.delete(custConfig);
        assertEquals(true, result);
    }

}