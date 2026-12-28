package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class SystemUserServiceTest.
 */
class SystemUserServiceTest extends AbstractLimasServiceTest {

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The system user role service. */
    @Autowired
    private IsystemUserRoleService systemUserRoleService;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The system user. */
    private SystemUser systemUser;

    /** The system user role. */
    private String userRole = "ADMIN_USER";


    /**
     * Test save system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSaveSystemUser() throws LimasException {
        Set<Group> groups = new HashSet<>(groupService.findAll());
        SystemUserRole sysrole = systemUserRoleService.save(new SystemUserRole("SUPER_USER"));
        Set<ProductProfile> profiles = new HashSet<>(Collections.singletonList(createProfile()));
        systemUserService.save(new SystemUser("Test-userName1", "firstName-1", "lastName-1", "email-1@email.com",
                "company-1", "contact-1", "local-1", "password-1", groups, profiles, sysrole, true));
        systemUserService.save(new SystemUser("Test-userName2", "firstName-2", "lastName-2", "email-2@email.com",
                "company-2", "contact-2", "local-2", "password-2", groups, profiles, sysrole, true));
        systemUserService.save(new SystemUser("Test-userName3", "firstName-3", "lastName-3", "email-3@email.com",
                "company-3", "contact-3", "local-3", "password-3", groups, profiles, sysrole, true));
        systemUserService.save(new SystemUser("Test-userName4", "firstName-4", "lastName-4", "email-4@email.com",
                "company-4", "contact-4", "local-4", "password-4", groups, profiles, sysrole, true));
        systemUserService.save(new SystemUser("Test-userName5", "firstName-5", "lastName-5", "email-5@email.com",
                "company-5", "contact-5", "local-5", "password-5", groups, profiles, sysrole, true));
        SystemUserRole role = systemUserRoleService.save(new SystemUserRole("Admin"));
        systemUserService.save(new SystemUser("Test-userName6", "firstName-6", "lastName-6", "email-6@email.com",
                "company-6", "contact-6", "local-6", "password-6", groups, profiles, role, true));
        assertTrue(role.getId() > 0);
    }


    /**
     * Test find system user by name.
     */
    @Test
    @Order(2)
        void testFindSystemUserByName() {
        systemUser = systemUserService.findByUserName("Test-userName1");
        assertNotNull(systemUser);
    }

    /**
     * Test find all super users.
     */
    @Test
    @Order(3)
        void testFindAllSuperUsers() {
        List<SystemUser> systemUsers = systemUserService.findAllSuperUsers();
        assertTrue(!systemUsers.isEmpty());
    }



    /**
     * Test valid system user.
     */
    @Test
    @Order(4)
        void testValidSystemUser() {
        boolean isValid = systemUserService.valid(systemUser);
        assertTrue(isValid);
    }


    /**
     * Test update system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
        void testUpdateSystemUser() throws LimasException {
        systemUser.setSystemUserRole(systemUserRoleService.save(new SystemUserRole("ADMIN_USER")));
        systemUser.setEnabled(false);
        systemUser = systemUserService.update(systemUser);
        assertTrue(!systemUser.isEnabled());
        assertEquals(userRole, systemUser.getSystemUserRole().getName());
    }


    /**
     * Test find system user by groups.
     */
    @Test
    @Order(6)
        void testFindSystemUserByGroups() {
        Set<Group> groups = groupService.findAll().stream().collect(Collectors.toSet());
        Set<SystemUser> systemUsers = systemUserService.findByGroups(groups);
        assertTrue(!systemUsers.isEmpty());
    }
    
    /**
     * Test find all system user.
     */
    @Test
    @Order(7)
    void testFindAllSystemUser() {
        List<SystemUser> systemUsers = systemUserService.findAll();
        assertEquals(15, systemUsers.size());
    }

    /**
     * Test count system user.
     */
    @Test
    @Order(8)
    void testCountSystemUser() {
        long systemUserCount = systemUserService.count();
        assertEquals(15, systemUserCount);
    }
    
    /**
     * Test find one system user.
     */
    @Test
    @Order(9)
    void testFindOneSystemUser() {
        SystemUser systemUserObject = systemUserService.findOne(systemUser.getId());
        assertEquals(systemUser.getEmail(), systemUserObject.getEmail());
    }
    
    /**
     * Test find system user by is default.
     */
    @Test
    @Order(10)
    void testFindSystemUserByIsDefault() {
        SystemUser systemUserObject =  systemUserService.findByIsDefault(true);
        assertNotNull(systemUserObject);
    }
    
    /**
     * Test find system user by email.
     */
    @Test
    @Order(11)
    void testFindSystemUserByEmail() {
        SystemUser systemUserObject = systemUserService.findByEmail(systemUser.getEmail());
        assertEquals(systemUser.getId(), systemUserObject.getId());
    }
    

    /**
     * Test delete system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(12)
        void testDeleteSystemUser() throws LimasException {
        boolean isDeleted = systemUserService.delete(systemUser);
        assertTrue(isDeleted);
    }

    /**
     * Creates the profile.
     *
     * @return the product profile
     * @throws LimasException the limas exception
     */
    private ProductProfile createProfile() throws LimasException {
        ProductProfile productProfile = new ProductProfile("profile_name", null, null, null);
        productProfile = productProfileService.save(productProfile);

        // Create feature
        Feature feature = new Feature("test.feature.profile", "test.feature.profile", null, null, null, null);
        feature = featureService.save(feature);
        FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);

        // Create roles
        ProfileRole profileRoleAdmin = new ProfileRole("Admin1", 111, productProfile.getId());
        ProfileRole profileRoleUser = new ProfileRole("User", 11, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);

        Set<Feature> features = new HashSet<Feature>();
        features.add(feature);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileService.update(productProfile);
        assertEquals(productProfile.getId(), productProfile.getId());

        ProfileAuthorization authorization = new ProfileAuthorization(productProfile.getId(),
                productProfile.getProfileRoles().iterator().next().getId(), feature.getId(), featureVersion.getId(), 1);
        Set<ProfileAuthorization> authorizations = new HashSet<>();
        authorizations.add(authorization);
        productProfile.setProfileAuthorizations(authorizations);
        productProfile = productProfileService.update(productProfile);
        return productProfile;
    }

}
