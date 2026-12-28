package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import org.junit.Assert;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

/**
 * The Class FloatingLicensesConfigTest.
 */

@DataJpaTest
@TestPropertySource(properties = { "spring.datasource.url=jdbc:h2:mem;NON_KEYWORDS=value" })
class FloatingLicensesConfigTest {

    /** The system user repository. */
    private final IsystemUserRepository systemUserRepository;

    /** The group repository. */
    private final IgroupRepository groupRepository;

    /** The product profile repository. */
    private final IproductProfileRepository productProfileRepository;

    /** The floating license config repository. */
    private final IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    /**
     * Instantiates a new floating licenses config test.
     *
     * @param systemUserRepository            the system user repository
     * @param groupRepository                 the group repository
     * @param productProfileRepository        the product profile repository
     * @param floatingLicenseConfigRepository the floating license config repository
     */
    @Autowired
    FloatingLicensesConfigTest(final IsystemUserRepository systemUserRepository, final IgroupRepository groupRepository,
            final IproductProfileRepository productProfileRepository,
            final IfloatingLicenseConfigRepository floatingLicenseConfigRepository) {
        this.systemUserRepository = systemUserRepository;
        this.groupRepository = groupRepository;
        this.productProfileRepository = productProfileRepository;
        this.floatingLicenseConfigRepository = floatingLicenseConfigRepository;
    }

    /**
     * Sets the up DB.
     */
    @BeforeEach
    public void setUpDb() {
        Group group = new Group("test-FL_config1", "FL_CONFIG group1", null, null, true);
        group = groupRepository.save(group);

        Set<Group> groups = new HashSet<>();
        groups.add(group);

        SystemUser u = new SystemUser("sysuserFL", "firstname", "lastname", "e@mail.com", "kpit", "787890", "ENG",
                "password", groups, null, null, true);

        u = systemUserRepository.save(u);

        ProductProfile productProfile = new ProductProfile("profile_name1", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        // Create roles
        ProfileRole profileRoleAdmin = new ProfileRole("Admin11", 1111, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleAdmin);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileRepository.save(productProfile);

        FloatingLicenseConfig config = new FloatingLicenseConfig();
        config.setEnabled(true);
        config.setExpirationDate(new Date());
        config.setMaintenanceDate(new Date());
        config.setGroup(group);
        config.setProductProfile(productProfile);
        config.setProfileRole(productProfile.getProfileRoles().iterator().next());
        config.setSystemUser(u);
        config.setNumberOfLicenses(2);
        config.setMaxCheckoutTimeInHours(1);
        config.setAvailableForCheckout(false);
        config.setCreatedDate(new Date());
        config.setModifiedDate(new Date());
        Set<FloatingLicenseConfig> configs = new HashSet<>();
        configs.add(config);
        group.setFloatingLicenseConfigs(configs);
        groupRepository.save(group);

    }

    /**
     * Test create.
     */
    @Test
    void testCreate() {
        Group group = new Group("test-FL_config", "FL_CONFIG group", null, null, true);
        group = groupRepository.save(group);

        Set<Group> groups = new HashSet<>();
        groups.add(group);

        SystemUser u = new SystemUser("sysuser1", "firstname", "lastname", "e@mail.com", "kpit", "787890", "ENG",
                "password", groups, null, null, true);

        u = systemUserRepository.save(u);

        ProductProfile productProfile = new ProductProfile("profile_name_fl", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        // Create roles
        ProfileRole profileRoleAdmin = new ProfileRole("Admin1", 111, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleAdmin);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileRepository.save(productProfile);

        FloatingLicenseConfig config = new FloatingLicenseConfig();
        config.setEnabled(true);
        config.setExpirationDate(new Date());
        config.setMaintenanceDate(new Date());
        config.setGroup(group);
        config.setProductProfile(productProfile);
        config.setProfileRole(productProfile.getProfileRoles().iterator().next());
        config.setSystemUser(u);
        config.setNumberOfLicenses(9);
        config.setMaxCheckoutTimeInHours(5);
        config.setAvailableForCheckout(false);
        config.setCreatedDate(new Date());
        config.setModifiedDate(new Date());

        Set<FloatingLicenseConfig> configs = new HashSet<>();
        configs.add(config);
        group.setFloatingLicenseConfigs(configs);
        group = groupRepository.save(group);

        Assert.assertFalse(group.getFloatingLicenseConfigs().isEmpty());
        Assert.assertNotEquals(group.getFloatingLicenseConfigs().iterator().next().getId(), 0);
    }

    /**
     * Test update.
     */
    @Test
    void testUpdate() {
        Group group = new Group("test-FL_config2", "FL_CONFIG group2", null, null, true);
        group = groupRepository.save(group);

        Set<Group> groups = new HashSet<>();
        groups.add(group);

        SystemUser u = new SystemUser("sysuser2", "firstname", "lastname", "e@mail.com", "kpit", "787890", "ENG",
                "password", groups, null, null, true);

        u = systemUserRepository.save(u);

        ProductProfile productProfile = new ProductProfile("profile_name2", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        // Create roles
        ProfileRole profileRoleAdmin = new ProfileRole("Admin12", 111, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleAdmin);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileRepository.save(productProfile);

        FloatingLicenseConfig config = new FloatingLicenseConfig();
        config.setEnabled(true);
        config.setExpirationDate(new Date());
        config.setMaintenanceDate(new Date());
        config.setGroup(group);
        config.setProductProfile(productProfile);
        config.setProfileRole(productProfile.getProfileRoles().iterator().next());
        config.setSystemUser(u);
        config.setNumberOfLicenses(9);
        config.setMaxCheckoutTimeInHours(5);
        config.setAvailableForCheckout(false);
        config.setCreatedDate(new Date());
        config.setModifiedDate(new Date());

        Set<FloatingLicenseConfig> configs = new HashSet<>();
        configs.add(config);
        group.setFloatingLicenseConfigs(configs);
        group = groupRepository.save(group);

        Assert.assertFalse(group.getFloatingLicenseConfigs().isEmpty());
        Assert.assertEquals(5, group.getFloatingLicenseConfigs().iterator().next().getMaxCheckoutTimeInHours());

        group.getFloatingLicenseConfigs().iterator().next().setMaxCheckoutTimeInHours(15);
        group = groupRepository.save(group);

        Assert.assertEquals(15, group.getFloatingLicenseConfigs().iterator().next().getMaxCheckoutTimeInHours());
    }

    /**
     * Test delete 1.
     */
    @Test
    void testDelete1() {
        Group group = new Group("test-FL_config3", "FL_CONFIG group3", null, null, true);
        group = groupRepository.save(group);

        Set<Group> groups = new HashSet<>();
        groups.add(group);

        SystemUser u = new SystemUser("sysuser3", "firstname", "lastname", "e@mail.com", "kpit", "787890", "ENG",
                "password", groups, null, null, true);

        u = systemUserRepository.save(u);

        ProductProfile productProfile = new ProductProfile("profile_name3", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        // Create roles
        ProfileRole profileRoleAdmin = new ProfileRole("Admin13", 111, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleAdmin);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileRepository.save(productProfile);

        FloatingLicenseConfig config = new FloatingLicenseConfig();
        config.setEnabled(true);
        config.setExpirationDate(new Date());
        config.setMaintenanceDate(new Date());
        config.setGroup(group);
        config.setProductProfile(productProfile);
        config.setProfileRole(productProfile.getProfileRoles().iterator().next());
        config.setSystemUser(u);
        config.setNumberOfLicenses(9);
        config.setMaxCheckoutTimeInHours(5);
        config.setAvailableForCheckout(false);
        config.setCreatedDate(new Date());
        config.setModifiedDate(new Date());
        Set<FloatingLicenseConfig> configs = new HashSet<>();
        configs.add(config);
        group.setFloatingLicenseConfigs(configs);
        group = groupRepository.save(group);

        Assert.assertFalse(group.getFloatingLicenseConfigs().isEmpty());
        Assert.assertEquals(5, group.getFloatingLicenseConfigs().iterator().next().getMaxCheckoutTimeInHours());

        group.getFloatingLicenseConfigs().iterator().next().setMaxCheckoutTimeInHours(15);
        group = groupRepository.save(group);

        Assert.assertEquals(15, group.getFloatingLicenseConfigs().iterator().next().getMaxCheckoutTimeInHours());

        systemUserRepository.delete(u);
        groupRepository.delete(group);

        Assert.assertEquals(1, floatingLicenseConfigRepository.findAll().size());
    }
}
