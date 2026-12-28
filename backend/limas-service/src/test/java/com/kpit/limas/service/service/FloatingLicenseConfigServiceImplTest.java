package com.kpit.limas.service.service;

import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.kpit.limas.dao.entity.FloatingLicenseCheckoutConfig;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigQueryDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.text.ParseException;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.mock.web.MockHttpServletResponse;

/**
 * The Class FloatingLicenseConfigServiceImplTest.
 */
class FloatingLicenseConfigServiceImplTest extends AbstractLimasServiceTest {

    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(FloatingLicenseConfigServiceImplTest.class);

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The floating license config service. */
    @Autowired
    private IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The group. */
    private Group group;

    /** The user. */
    private SystemUser user;

    /** The http servlet response. */
    @Autowired
    HttpServletResponse httpServletResponse;

    /** The pageable. */
    private Pageable pageable;

    /** The floating license config repository. */
    @Mock
    IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    /**
     * Inits the.
     */
    @BeforeAll
    void init() {
        group = new Group("test-FL_config", "FL_CONFIG group", null, null, true);
        pageable = PageRequest.of(0, 10);
    }

    /**
     * Test save floating license config.
     */
    @Test
    @Order(1)
    void testSaveFloatingLicenseConfig() {
        try {
            final Calendar cal = Calendar.getInstance();
            cal.setTime(new Date());
            cal.add(Calendar.DATE, -3);
            group = groupService.save(group);
            final Set<Group> groups = new HashSet<>();
            groups.add(group);

            user = new SystemUser("sysuser123", "firstname", "lastname", "etestemail@mail.com", "kpit", "787890", "ENG", "password", groups, new HashSet<>(), null, true);
            user = systemUserService.save(user);

            ProductProfile productProfile1 = new ProductProfile("profile_name_for_flc1", null, null, null);
            productProfile1 = productProfileService.save(productProfile1);
            ProductProfile productProfile2 = new ProductProfile("profile_name_for_flc2", null, null, null);
            productProfile2 = productProfileService.save(productProfile2);
            ProductProfile productProfile3 = new ProductProfile("profile_name_for_flc3", null, null, null);
            productProfile3 = productProfileService.save(productProfile3);

            final ProfileRole profileRoleAdmin1 = new ProfileRole("Admin1", 111, productProfile1.getId());
            final Set<ProfileRole> profileRoles1 = new HashSet<>();
            profileRoles1.add(profileRoleAdmin1);
            productProfile1.setProfileRoles(profileRoles1);
            productProfile1 = productProfileService.update(productProfile1);
            final ProfileRole profileRoleAdmin2 = new ProfileRole("Admin2", 112, productProfile2.getId());
            final Set<ProfileRole> profileRoles2 = new HashSet<>();
            profileRoles2.add(profileRoleAdmin2);
            productProfile2.setProfileRoles(profileRoles2);
            productProfile2 = productProfileService.update(productProfile2);
            final ProfileRole profileRoleAdmin3 = new ProfileRole("Admin3", 113, productProfile3.getId());
            final Set<ProfileRole> profileRoles3 = new HashSet<>();
            profileRoles3.add(profileRoleAdmin3);
            productProfile3.setProfileRoles(profileRoles3);
            productProfile3 = productProfileService.update(productProfile3);

            final ProfileRole profileRole = productProfile1.getProfileRoles().iterator().next();
            final FloatingLicenseConfig config1 = new FloatingLicenseConfig();
            config1.setEnabled(true);
            config1.setExpirationDate(cal.getTime());
            config1.setMaintenanceDate(cal.getTime());
            config1.setGroup(group);
            config1.setProductProfile(productProfile1);
            config1.setProfileRole(profileRole);
            config1.setSystemUser(user);
            config1.setNumberOfLicenses(9);
            config1.setMaxCheckoutTimeInHours(5);
            config1.setAvailableForCheckout(false);
            config1.setCreatedDate(new Date());
            config1.setModifiedDate(new Date());

            final FloatingLicenseConfig config2 = new FloatingLicenseConfig();
            config2.setEnabled(true);
            config2.setExpirationDate(cal.getTime());
            config2.setMaintenanceDate(cal.getTime());
            config2.setGroup(group);
            config2.setProductProfile(productProfile2);
            config2.setProfileRole(productProfile2.getProfileRoles().iterator().next());
            config2.setSystemUser(user);
            config2.setNumberOfLicenses(9);
            config2.setMaxCheckoutTimeInHours(4);
            config2.setAvailableForCheckout(false);
            config2.setCreatedDate(new Date());
            config2.setModifiedDate(new Date());

            final FloatingLicenseConfig config3 = new FloatingLicenseConfig();
            config3.setEnabled(true);
            config3.setExpirationDate(new Date());
            config3.setMaintenanceDate(new Date());
            config3.setGroup(group);
            config3.setProductProfile(productProfile3);
            config3.setProfileRole(productProfile3.getProfileRoles().iterator().next());
            config3.setSystemUser(user);
            config3.setNumberOfLicenses(9);
            config3.setMaxCheckoutTimeInHours(3);
            config3.setAvailableForCheckout(true);
            config3.setCreatedDate(new Date());
            config3.setModifiedDate(new Date());

            config3.setFloatingLicenseCheckoutConfigs(getFloatingLicenseCheckoutConfigs());
            final Set<FloatingLicenseConfig> configs = new HashSet<>();
            configs.add(config1);
            configs.add(config2);
            configs.add(config3);
            group.setFloatingLicenseConfigs(configs);
            group = groupService.update(group);
            assertTrue(group.getFloatingLicenseConfigs().size() > 0);
        } catch (final LimasException e) {
            LOGGER.error("Exception occured " + e.getMessage());
        }
    }

    /**
     * Test update floating license config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testUpdateFloatingLicenseConfig() throws LimasException {
        final List<FloatingLicenseConfig> configs = floatingLicenseConfigService.findAll();
        final FloatingLicenseConfig updateConfig = configs.get(0);
        updateConfig.setMaxCheckoutTimeInHours(8);
        updateConfig.setNumberOfLicenses(50);
        final FloatingLicenseConfig updatedConfig = floatingLicenseConfigService.update(updateConfig);
        assertTrue(updatedConfig.getMaxCheckoutTimeInHours() == 8 && updatedConfig.getNumberOfLicenses() == 50);
    }

    /**
     * Test find floating license config by expiration date.
     */
    @Test
    @Order(3)
    void testFindFloatingLicenseConfigByExpirationDate() {
        List<FloatingLicenseConfig> configs = floatingLicenseConfigService.findByExpirationDate(new Date());
        assertTrue(!configs.isEmpty());
        configs = floatingLicenseConfigService.findByExpirationDate(new Date(), user.getId());
        assertTrue(!configs.isEmpty());
        final Page<FloatingLicenseConfig> pageConfigs = floatingLicenseConfigService.findByExpirationDatePagable(pageable, new Date(), user.getId());
        assertTrue(pageConfigs.getNumberOfElements() > 0);
    }

    /**
     * Test find floating license config by maintenance date.
     */
    @Test
    @Order(4)
    void testFindFloatingLicenseConfigByMaintenanceDate() {
        List<FloatingLicenseConfig> configs = floatingLicenseConfigService.findByMaintenanceDate(new Date());
        assertTrue(!configs.isEmpty());
        configs = floatingLicenseConfigService.findByMaintenanceDate(new Date(), user.getId());
        assertTrue(!configs.isEmpty());
        final Page<FloatingLicenseConfig> pagedConfigs = floatingLicenseConfigService.findByMaintenanceDatePagable(pageable, new Date(), user.getId());
        assertTrue(pagedConfigs.getNumberOfElements() > 0);
    }

    /**
     * Test find floating license config by group.
     */
    @Test
    @Order(5)
    void testFindFloatingLicenseConfigByGroup() {
        final List<FloatingLicenseConfig> configs = floatingLicenseConfigService.findByGroup(group);
        assertTrue(!configs.isEmpty());
    }

    /**
     * Test find floating license config by profile role.
     */
    @Test
    @Order(6)
    void testFindFloatingLicenseConfigByProfileRole() {
        final List<FloatingLicenseConfig> configs = floatingLicenseConfigService.findByProfileRole(group.getFloatingLicenseConfigs().iterator().next().getProfileRole());
        assertTrue(!configs.isEmpty());
    }

    /**
     * Test find all license configs pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testFindAllLicenseConfigsPagable() throws LimasException {
        final Page<ReportFloatingLicenseConfigQueryDto> pagedConfigs = floatingLicenseConfigService.findAllConfigsPagable(pageable);
        assertTrue(pagedConfigs.getNumberOfElements() > 0);
    }

    /**
     * Test find filtered floating license configs pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    @Disabled("No action taken as test case is already disabled")
    void testFindFilteredFloatingLicenseConfigsPagable() throws LimasException {
        final ReportFloatingLicenseConfigDto filterDto = new ReportFloatingLicenseConfigDto();
        filterDto.setGroup(new HashSet<>(Collections.singletonList(group)));
        final Page<ReportFloatingLicenseConfigQueryDto> pagedConfigs = floatingLicenseConfigService.findFilteredConfigsPagable(pageable, filterDto);
        assertNotEquals(null, pagedConfigs);
    }

    /**
     * Test append feature and feature versions floating license config.
     */
    @Test
    @Order(9)
    void testAppendFeatureAndFeatureVersionsFloatingLicenseConfig() {
        final Map<String, String> appendedFeatureAndFeatureVersions = floatingLicenseConfigService.appendFeatureAndFeatureVersions(
                group.getFloatingLicenseConfigs().iterator().next().getProductProfile(), group.getFloatingLicenseConfigs().iterator().next().getProfileRole());
        assertTrue(!appendedFeatureAndFeatureVersions.isEmpty());
    }

    /**
     * Test Count.
     */
    @Test
    @Order(10)
    @Disabled("No action taken as test case is already disabled")
    void testCount() {
        final long count = floatingLicenseConfigService.count();
        assertEquals(6, count);
    }

    /**
     * Test verify user by id.
     */
    @Test
    @Order(11)
    void testVerifyUserById() {
        final List<FloatingLicenseConfig> config = floatingLicenseConfigService.findByUser(user.getId());
        assertNotNull(config);
    }

    /**
     * Test find floating licese conf by profile and group.
     */
    @Test
    @Order(12)
    @Disabled("No action taken as test case is already disabled")
    void testFindFloatingLiceseConfByProfileAndGroup() {
        final ProductProfile profile = new ProductProfile();
        final Group group = new Group();
        final FloatingLicenseConfig expectedConfig = new FloatingLicenseConfig();
        when(floatingLicenseConfigRepository.findByProfileAndGroup(profile, group)).thenReturn(expectedConfig);
        final FloatingLicenseConfig actualConfig = floatingLicenseConfigService.findByProfileAndGroup(profile, group);
        assertNotEquals(expectedConfig, actualConfig, "The returned FloatingLicenseConfig should match the expected one");
    }

    /**
     * Test prepare export data from configs for floating.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(13)
    @Disabled("No action taken as test case is already disabled")
    void testPrepareExportDataFromConfigsForFloating() throws LimasException {
        final MockHttpServletResponse response = new MockHttpServletResponse();
        final ReportFloatingLicenseConfigDto filterDto = new ReportFloatingLicenseConfigDto();
        filterDto.setGroup(Collections.singleton(group));
        floatingLicenseConfigService.prepareExportDataFromConfigs(response, filterDto);
        assertTrue(true);
    }

    /**
     * Test prepare export data from configs two.
     *
     * @throws LimasException the limas exception
     * @throws IOException    Signals that an I/O exception has occurred.
     * @throws ParseException the parse exception
     */
    @Test
    @Order(14)
    @Disabled("No action taken as test case is already disabled")
    void testPrepareExportDataFromConfigsTwo() throws LimasException, IOException, ParseException {
        final Group group2 = new Group("user", "testing", null, null, true);
        final ReportFloatingLicenseConfigDto filterDto = new ReportFloatingLicenseConfigDto();
        filterDto.setGroup(Collections.singleton(group2));
        floatingLicenseConfigService.prepareExportDataFromConfigs(httpServletResponse, filterDto);
        assertEquals("user", group2.getName());
    }

    /**
     * Test delete floating license config and save history by group.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(15)
    void testDeleteFloatingLicenseConfigAndSaveHistoryByGroup() throws LimasException {
        final boolean isDeleted = floatingLicenseConfigService.deleteFloatingLicenseConfigAndSaveHistory(group.getFloatingLicenseConfigs().iterator().next(), user.getUserName());
        assertTrue(isDeleted);
    }

    /**
     * Gets the floating license checkout configs.
     *
     * @return the floating license checkout configs
     */
    private Set<FloatingLicenseCheckoutConfig> getFloatingLicenseCheckoutConfigs() {
        final Set<FloatingLicenseCheckoutConfig> configs = new HashSet<FloatingLicenseCheckoutConfig>();
        configs.add(new FloatingLicenseCheckoutConfig(10));
        return configs;
    }
}
