package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.repository.IcustomerConfigRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;



/**
 * The Class GroupServiceTest.
 */
class GroupServiceTest extends AbstractLimasServiceTest {

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The group. */
    private Group group;

    private FloatingLicenseConfig floatingLicenseConfig = new FloatingLicenseConfig();

    @Autowired
    IsystemUserRepository systemUserRepository;

    @Autowired
    IcustomerConfigRepository customerConfigRepository;

    @Autowired
    IproductProfileService productProfileService;

    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    @Autowired
    IprofileRolesService profileRoleService;


    /**
     * Test save group.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveGroup() throws LimasException {
        group = new Group("Mock-Group-11111", "comment", null, null, true);
        group.setIsCustomerConfig(true);
        group = groupService.save(group);
        ProductProfile productProfile1 = new ProductProfile("profile_name_for_flc1", null, null, null);
        productProfile1 = productProfileService.save(productProfile1);
        ProfileRole profileRoleAdmin1 = new ProfileRole("Admin1", 111, productProfile1.getId());
        profileRoleAdmin1 = profileRoleService.save(profileRoleAdmin1);
        Group childGroup = new Group("child-group", "comment", group, null, true);
        childGroup = groupService.save(childGroup);
        floatingLicenseConfig.setGroup(group);
        floatingLicenseConfig.setNumberOfLicenses(10);
        floatingLicenseConfig.setAvailableForCheckout(false);
        floatingLicenseConfig.setProductProfile(productProfile1);
        floatingLicenseConfig.setProfileRole(profileRoleAdmin1);
        floatingLicenseConfig = floatingLicenseConfigService.save(floatingLicenseConfig);
        Set<FloatingLicenseConfig> floatingConfigSet = new HashSet<>();
        floatingConfigSet.add(floatingLicenseConfig);
        group.setFloatingLicenseConfigs(floatingConfigSet);
        Set<Group> childGroups = new HashSet<>();
        group.setChildren(childGroups);
        assertNotNull(group);
    }

    /**
     * Test group find by name.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
        void testGroupFindByName() throws LimasException {
        Group group = groupService.findByName("Mock-Group-1");
        assertNotNull(group);
    }

    /**
     * Testget parent and child group list.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
        void testGetParentAndChildGroupList() throws LimasException {
        Set<Group> groups = groupService.getParentAndChildGroupList(group);
        assertTrue(!groups.isEmpty());
    }


    /**
     * Test update group.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
        void testUpdateGroup() throws LimasException {
        group.setName("Mock-Group-123232");
        group = groupService.update(group);
        assertEquals("Mock-Group-123232", group.getName());
    }


    /**
     * Test count group.
     */
    @Test
    @Order(5)
        void testCountGroup() {
        long count = groupService.count();
        assertTrue(count > 0);
    }


    /**
     * Testfind all group.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
        void testFindAll() {
        List<Group> groups = groupService.findAll();
        assertTrue(!groups.isEmpty());
    }

    /**
     * Test fine one by id.
     */
    @Test
    @Order(7)
        void testFineOneById() {
        Group existingGroup = groupService.findOne(group.getId());
        assertEquals(existingGroup.getName(), group.getName());
    }

    /**
     * Testdelete group.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
        void testdeleteGroup() throws LimasException {
        floatingLicenseConfigService.delete(floatingLicenseConfig);
        group = groupService.findOne(group.getId());
        boolean result = groupService.delete(group);
        assertEquals(true, result);
    }
}
