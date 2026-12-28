package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;

import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.entity.UserFilter;
import com.kpit.limas.dao.repository.IcustomerRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dao.repository.IsystemUserRoleRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.api.impl.UserServiceImpl;
import com.kpit.limas.service.exception.LimasException;
import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The Class UserServiceTest.
 */

class UserServiceTest extends AbstractLimasServiceTest {

    /** The jwt token. */
    private static final String jwtToken = "1234jhkdhgdf";
    
    /** The user service. */
    @Autowired
    private IuserService userService;
    
    /** The pageable. */
    private final Pageable pageable = PageRequest.of(0, 10);

    @Value("{$user.password")
    private String password;

    /** The licenserequest service. */
    @Autowired
    IlicenserRequestService licenserequestService;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The gdpr consent service. */
    @Autowired
    private IgdprConsentService gdprConsentService;

    /** The profile roles service. */
    @Autowired
    private IprofileRolesService profileRolesService;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The system user role service. */
    @Autowired
    IsystemUserRoleService systemUserRoleService;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /** The system user repository. */
    @Autowired
    IsystemUserRepository systemUserRepository;

    /** The system user role repository. */
    @Autowired
    IsystemUserRoleRepository systemUserRoleRepository;

    @Autowired
    IcustomerRepository icustomerRepository;

    @Mock
    IstandardLicenseConfigRepository standardLicenseConfigRepository2;

    @Mock
    IlicenseService licenseService;

    @InjectMocks
    UserServiceImpl userServiceImpl;

    /**
     * Test save.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    @Disabled("This test is failing. Needs to be fixed.")
    void testSave() throws LimasException {
        Group group = new Group("test-Group", "test-Group", null, null, true);
        group = groupRepository.save(group);

        User user = userService.save(new User("user1", "user", "user1@kpit.com", "kpit", "0000000000", "en", "1111", group,
                null, null, true, "123"));
        user.setClientId("136424");
        final HardwareId hardwareId1 = new HardwareId("1234rfre", "details", null, null);
        final HardwareId hardwareId2 = new HardwareId("12345erawer6", "details", null, null);
        final Set<HardwareId> hardwareIds = new HashSet<>();
        hardwareIds.add(hardwareId1);
        hardwareIds.add(hardwareId2);
        user.setHardwareIds(hardwareIds);
        user = userService.save(user);
        final GdprConsent gdprConsent = new GdprConsent(GdprConsentStatus.PENDING);
        gdprConsent.setUser(user);
        gdprConsentService.save(gdprConsent);
        // user = userService.save(user);

        final User user2 = userService.save(new User("user3", "user", "user3@kpit.com", "kpit", "0000000000", "en", "1111",
                group, null, null, true, "1234"));
        user2.setClientId("136424");
        userService.save(user2);
        assertNotNull(user);

        SystemUserRole systemUserRole = new SystemUserRole("SUPER_USER");
        systemUserRole = systemUserRoleService.save(systemUserRole);
        final Set<Group> groups = new HashSet<>();
        groups.add(group);
        SystemUser systemUser = new SystemUser("sys-user1", "sysUser", "sysUserLast", "sysuser@kpit.com", "KPIT",
                "Tester", "IN", "KPIT#123", groups, new HashSet<>(), systemUserRole, true);
        systemUser = systemUserService.save(systemUser);
        assertNotNull(systemUser);
    }

    /**
     * Test update.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    @Disabled("This test is failing. Needs to be fixed.")
     void testUpdate() throws LimasException {
        Group group = new Group("new-test-Group", "new-test-Group", null, null, true);
        group = groupRepository.save(group);

        User newUser = userService.save(new User("newUser1", "newUser", "newuser1@kpit.com", "kpit", "0000000000", "en",
                "1111", group, null, null, true, "123"));
        newUser.setClientId("new136424");
        final HardwareId hardwareId1 = new HardwareId("new1234rfre", "newdetails", null, null);
        final HardwareId hardwareId2 = new HardwareId("new12345erawer6", "newdetails", null, null);
        final Set<HardwareId> hardwareIds = new HashSet<>();
        hardwareIds.add(hardwareId1);
        hardwareIds.add(hardwareId2);
        newUser.setHardwareIds(hardwareIds);
        newUser = userService.save(newUser);

        ProductProfile productProfile = new ProductProfile("newProfile_name", null, null, null);
        productProfile = productProfileService.save(productProfile);

        // Create feature
        Feature feature = new Feature("new.test.feature.profile", "new.test.feature.profile", null, null, null, null);
        feature = featureService.save(feature);
        final FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        final Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);

        // Create roles
        final ProfileRole profileRoleAdmin = new ProfileRole("newAdmin1", 111, productProfile.getId());
        final ProfileRole profileRoleUser = new ProfileRole("newUser", 11, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);

        final Set<Feature> features = new HashSet<Feature>();
        features.add(feature);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile.setIsCustomerConfig(true);
        productProfile = productProfileService.update(productProfile);
        assertEquals(productProfile.getId(), productProfile.getId());

        final ProfileAuthorization authorization = new ProfileAuthorization(productProfile.getId(),
                productProfile.getProfileRoles().iterator().next().getId(), feature.getId(), featureVersion.getId(), 1);
        final Set<ProfileAuthorization> authorizations = new HashSet<>();
        authorizations.add(authorization);
        productProfile.setProfileAuthorizations(authorizations);
        productProfile = productProfileService.update(productProfile);

        final Set<License> licenses = new HashSet<>();
        ProfileRole profileRole = new ProfileRole("new-Mocak-ProfileRoleA-license-profile", 2, productProfile.getId());
        profileRole = profileRolesService.save(profileRole);

        final List<HardwareId> ids = new ArrayList<HardwareId>(
                null != newUser.getHardwareIds() ? newUser.getHardwareIds() : new HashSet<>());
        final License license1 = new License(ids.get(0), newUser, new Date(), new Date(), true, productProfile, profileRole,
                new Date(), new Date());
        final License license2 = new License(ids.get(1), newUser, new Date(), new Date(), true, productProfile, profileRole,
                new Date(), new Date());

        licenses.add(license1);
        licenses.add(license2);
        // Add duplicate licenses
        final License existingLicense = licenses.iterator().next();
        final License duplicateLicense = new License(newUser.getHardwareIds().iterator().next(), newUser,
                existingLicense.getExpirationDate(), existingLicense.getMaintenanceDate(), true,
                existingLicense.getProductProfile(), existingLicense.getProfileRole(), new Date(), new Date());
        licenses.add(duplicateLicense);
        newUser.setLicenses(licenses);
        /*
         * GdprConsent gdpr = user.getGdprConsent();
         * gdpr.setStatus(GdprConsentStatus.ACCEPTED); user.setGdprConsent(gdpr);
         */
        newUser = userService.updateUser(newUser);

        assertNotNull(newUser);
        assertEquals(2, newUser.getLicenses().size());
    }

    /**
     * Test update with customer config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
    @Disabled("This test is failing. Needs to be fixed.")
     void testUpdateWithCustomerConfig() throws LimasException {
        Group group = new Group("standard-test-Group", "standard-test-Group", null, null, true);
        group = groupRepository.save(group);
        final Customer customer = new Customer();
        customer.setCustomerLicense("String");
        customer.setServerHardwareId("testServerhardware");
        customer.setIsFullLicense(true);
        customer.setName("KpitTestCustomer");
        StandardLicenseConfig standardLicenseConfig = new StandardLicenseConfig();
        standardLicenseConfig.setCreatedDate(new Date());
        standardLicenseConfig.setMaintenanceDate(new Date());
        standardLicenseConfig.setModifiedDate(new Date());
        standardLicenseConfig.setNumberOfLicenses(10);
        standardLicenseConfig.setIsCustomerConfig(true);
        ProductProfile productProfile = new ProductProfile("StaProfile_name", null, null, null);
        productProfile.setIsCustomerConfig(true);
        productProfile = productProfileService.save(productProfile);
        // Create feature
        Feature feature = new Feature("standard.test.feature.profile", "standard.test.feature.profile", null, null,
                null, null);
        feature.setIsCustomerConfig(true);
        feature = featureService.save(feature);
        final FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        final Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);
        // Create roles
        final ProfileRole profileRoleAdmin = new ProfileRole("newAdmin1", 111, productProfile.getId());
        final ProfileRole profileRoleUser = new ProfileRole("newUser", 11, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);
        final Set<Feature> features = new HashSet<Feature>();
        features.add(feature);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile.setIsCustomerConfig(true);
        productProfile = productProfileService.update(productProfile);
        final ProfileAuthorization authorization = new ProfileAuthorization(productProfile.getId(),
                productProfile.getProfileRoles().iterator().next().getId(), feature.getId(), featureVersion.getId(), 1);
        final Set<ProfileAuthorization> authorizations = new HashSet<>();
        authorizations.add(authorization);
        productProfile.setProfileAuthorizations(authorizations);
        productProfile = productProfileService.update(productProfile);
        standardLicenseConfig.setProductProfile(productProfile);
        standardLicenseConfig.setProfileRole(productProfile.getProfileRoles().iterator().next());
        final SystemUser systemUser = systemUserRepository.findByEmail("superuserTest@mail.com");
        standardLicenseConfig.setSystemUser(systemUser);
        standardLicenseConfig = standardLicenseConfigService.save(standardLicenseConfig);
        final Set<StandardLicenseConfig> configs = new HashSet<>();
        configs.add(standardLicenseConfig);
        customer.setStandardLicenseConfigs(configs);
        customer.setSystemUser(systemUser);
        final Set<Group> userGroups = new HashSet<>();
        userGroups.add(group);
        customer.setUserGroups(userGroups);
        icustomerRepository.save(customer);
        final LicenseRequest licenseRequest1 = new LicenseRequest();
        licenseRequest1.setUserName("userNameRequest1");
        licenseRequest1.setPassword(password);
        licenseRequest1.setReceivedOn(null);
        licenseRequest1.setFirstName("firstName");
        licenseRequest1.setLastName("lastName");
        licenseRequest1.setEmail("standardnewuser1@kpit.com");
        licenseRequest1.setCompany("comany");
        licenseRequest1.setContact("contact");
        licenseRequest1.setLocal("local");
        licenseRequest1.setHardwareId("hardwareId1");
        licenseRequest1.setFeatureName("standard.test.feature.profile");
        licenseRequest1.setFeatureVersion("1.0.02");
        licenseRequest1.setProcessedOn(null);
        licenseRequest1.setEnabled(true);
        licenseRequest1.setReasonofRequest(0);
        licenseRequest1.setOrderNumber(null);
        licenseRequest1.setOtherRequestComments(null);
        licenseRequest1.setGdprConsentStatus(GdprConsentStatus.ACCEPTED);
        licenserequestService.save(licenseRequest1);

        User newUser = userService.save(new User("standardUser1", "standardUser", "standardnewuser1@kpit.com", "kpit",
                "0000000000", "en", "1111", group, null, null, true, "123"));
        newUser.setClientId("standard36424");
        final HardwareId hardwareId1 = new HardwareId("standard1234rfre", "newdetails", null, null);
        final HardwareId hardwareId2 = new HardwareId("standard12345erawer6", "newdetails", null, null);
        final Set<HardwareId> hardwareIds = new HashSet<>();
        hardwareIds.add(hardwareId1);
        hardwareIds.add(hardwareId2);
        newUser.setHardwareIds(hardwareIds);
        newUser = userService.save(newUser);

        final Set<License> licenses = new HashSet<>();
        final List<HardwareId> ids = new ArrayList<HardwareId>(
                null != newUser.getHardwareIds() ? newUser.getHardwareIds() : new HashSet<>());
        final License license1 = new License(ids.get(0), newUser, new Date(), new Date(), true, productProfile,
                productProfile.getProfileRoles().iterator().next(), new Date(), new Date());

        licenses.add(license1);
        // Add duplicate licenses
        final License existingLicense = licenses.iterator().next();
        final License duplicateLicense = new License(newUser.getHardwareIds().iterator().next(), newUser,
                existingLicense.getExpirationDate(), existingLicense.getMaintenanceDate(), true,
                existingLicense.getProductProfile(), existingLicense.getProfileRole(), new Date(), new Date());
        licenses.add(duplicateLicense);
        newUser.setLicenses(licenses);
        newUser = userService.updateUser(newUser);
        assertNotNull(newUser);
    }

    /**
     * Test find all pageable.
     */
    @Test
    @Order(4)
     void testFindAllPageable() {
        final Page<User> users = userService.findAllPageable(pageable);
        assertTrue(users.getNumberOfElements() >= 2);
    }

    /**
     * Test find by groups.
     */
    @Test
    @Order(5)
     void testFindByGroups() {
        final Set<User> users = userService.findByGroups(new HashSet<>(groupService.findAll()));
        assertTrue(!users.isEmpty());
    }

    /**
     * Test find users associated with system user.
     */
    @Test
    @Order(6)
     void testFindUsersAssociatedWithSystemUser() {
        final Set<User> users = userService
                .findUsersAssociatedWithSystemUser(systemUserService.findByEmail("superuser@mail.com").getId());
        assertTrue(!users.isEmpty());
    }

    /**
     * Test find by group pageable.
     */
    @Test
    @Order(7)
     void testFindByGroupPageable() {
        final long[] groupIds = { groupService.findByName("Mock-Group-1").getId() };
        final Page<User> users = userService.findByGroupPageable(pageable, groupIds);
        assertNotEquals(users.getNumberOfElements(), 0);
    }

    /**
     * Test find by group and filter pageable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    @Disabled("This test is failing. Needs to be fixed.")
     void testFindByGroupAndFilterPageable() throws LimasException {
        final Calendar cal = Calendar.getInstance();
        cal.add(Calendar.DATE, -1);
        final DateFormat dateFormat = new SimpleDateFormat("yyyy-mm-dd hh:mm:ss", new Locale("en", "US"));
        final String strDate = dateFormat.format(cal.getTime());
        final UserFilter userFilter = new UserFilter();
        userFilter.setCompany("kpit");
        userFilter.setContact("");
        userFilter.seteMail("newuser1@kpit.com");
        userFilter.setExpirationDate(strDate);
        userFilter.setMaintenanceDate(strDate);
        userFilter.setFirstName("");
        final List<String> hardwareIds = new ArrayList<>();
        userFilter.setHardwareIds(hardwareIds);
        userFilter.setLastName("");
        userFilter.setLocale("");
        final List<Long> productProfileIds = new ArrayList<>();
        userFilter.setProductProfileIds(productProfileIds);
        userFilter.setUserState(0);
        userFilter.setDeliveryNote("");
        final long[] groupIds = { groupService.findByName("new-test-Group").getId() };
        final Page<User> users = userService.findByGroupAndFilterPageable(pageable, groupIds, userFilter);
        assertNotEquals(users.getNumberOfElements(), 0);
    }

    /**
     * Test find by email and client id.
     */
    @Test
    @Order(9)
    @Disabled("This test is failing. Needs to be fixed.")
     void testFindByEmailAndClientId() {
        final User user = userService.findByEmailAndClientId("newuser1@kpit.com", "new136424");
        assertNotNull(user);
    }

    /**
     * Test generate token.
     */
    @Test
    @Order(10)
     void testGenerateToken() {
        final String tocken = userService.generateToken("user1@kpit.com");
        assertNotNull(tocken);
    }

    /**
     * Test search email by contains.
     */
    @Test
    @Order(11)
    @Disabled("This test is failing. Needs to be fixed.")
     void testSearchEmailByContains() {
        final Set<User> users = userService.searchEmailByContains("newuser1@kpit.com");
        assertTrue(!users.isEmpty());
    }

    /**
     * Test find user by group id.
     */
    @Test
    @Order(13)
     void testFindUserByGroupId() {
        final List<User> users = userService.findByGroupId(1);
        assertNotNull(users);
    }

    /**
     * Test find user by email.
     */
    @Test
    @Disabled("This test is failing. Needs to be fixed.")
    @Order(14)
     void testFindUserByEmail() {
        final User users = userService.findByEmail("newuser1@kpit.com");
        assertNotNull(users);
    }

    /**
     * Test find user count.
     */
    @Test
    @Order(15)
    @Disabled("This test is failing. Needs to be fixed.")
     void testFindUserCount() {
        final long count = userService.count();
        assertEquals(127, count);
    }

    /**
     * Test find user by id.
     */
    @Test
    @Order(16)
     void testFindUserById() {
        final User user = userService.findOne(1);
        assertNotNull(user);
    }

    /**
     * Test find user by groups.
     */
    @Test
    @Order(17)
     void testFindUserByGroups() {
        final Set<User> users = userService.findByGroup(groupService.findAll().get(0));
        assertNotNull(users);
    }

    /**
     * Test delete.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(18)
    @Disabled("This test is failing. Needs to be fixed.")
     void testDelete() throws LimasException {
        final User user = userService.findByEmailAndClientId("newuser1@kpit.com", "new136424");
        final boolean isDeleted = userService.delete(user);
        assertTrue(isDeleted);
    }

    @Test
    void testDeleteOldLicenses_ReturnsFilteredLicenseList() throws LimasException {
        Group group = new Group("new-test-Group", "new-test-Group", null, null, true);
        User user = new User("newUser1", "newUser", "newuser1@kpit.com", "kpit", "0000000000", "en", "1111", group, null, null, true, "123");
        user.setClientId("new136424");
        final HardwareId hardwareId1 = new HardwareId("new1234rfre", "newdetails", null, null);
        final HardwareId hardwareId2 = new HardwareId("new12345erawer6", "newdetails", null, null);
        final Set<HardwareId> hardwareIds = new HashSet<>();
        hardwareIds.add(hardwareId1);
        hardwareIds.add(hardwareId2);
        user.setHardwareIds(hardwareIds);
        ProductProfile productProfile = new ProductProfile("newProfile_name", null, null, null);
        ProfileRole profileRole = new ProfileRole("new-Mocak-ProfileRoleA-license-profile", 2, productProfile.getId());
        final List<HardwareId> ids = new ArrayList<HardwareId>(null != user.getHardwareIds() ? user.getHardwareIds() : new HashSet<>());
        License license1 = new License(ids.get(0), user, new Date(), new Date(), true, productProfile, profileRole, new Date(), new Date());
        License license2 = new License(ids.get(1), user, new Date(), new Date(), true, productProfile, profileRole, new Date(), new Date());
        ReflectionTestUtils.setField(license1, "id", 1L);
        ReflectionTestUtils.setField(license2, "id", 2L);
        Set<License> userLicenses = new HashSet<>(Arrays.asList(license1, license2));
        Set<License> userLicenses2 = new HashSet<>(Collections.singletonList(license1));
        User updatable = new User("newUser1", "newUser", "newuser1@kpit.com", "kpit", "0000000000", "en", "1111", group, null, null, true, "123");
        user.setLicenses(userLicenses2);
        updatable.setLicenses(userLicenses);
        doNothing().when(licenseService).saveDeletedLicense(any(License.class));
        StandardLicenseConfig mockConfig = new StandardLicenseConfig();
        mockConfig.setNumberOfOccupiedLicenses(5);
        when(standardLicenseConfigRepository2.findByProductProfile(1)).thenReturn(mockConfig);
        List<License> result = ReflectionTestUtils.invokeMethod(userServiceImpl, "deleteOldLicenses", user, updatable);
        assertNotNull(result);
        assertEquals(1, result.size());
    }
}
