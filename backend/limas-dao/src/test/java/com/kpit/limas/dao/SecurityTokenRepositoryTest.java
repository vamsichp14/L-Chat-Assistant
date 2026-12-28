package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SecurityToken;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import java.util.Date;
import org.junit.Assert;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

/**
 * The Class SecurityTokenRepositoryTest.
 */
@DataJpaTest
 class SecurityTokenRepositoryTest {

    /** The product profile repository. */
    private final IproductProfileRepository productProfileRepository;

    /** The user repository. */
    private final IuserRepository userRepository;

    /** The profile roles repository. */
    private final IprofileRolesRepository profileRolesRepository;

    /** The group repository. */
    private final IgroupRepository groupRepository;

    /**
     * Instantiates a new security token repository test.
     *
     * @param productProfileRepository the product profile repository
     * @param userRepository the user repository
     * @param profileRolesRepository the profile roles repository
     * @param groupRepository the group repository
     */
    @Autowired
    SecurityTokenRepositoryTest(final IproductProfileRepository productProfileRepository,
            final IuserRepository userRepository, final IprofileRolesRepository profileRolesRepository,
            final IgroupRepository groupRepository) {
        this.groupRepository = groupRepository;
        this.userRepository = userRepository;
        this.profileRolesRepository = profileRolesRepository;
        this.productProfileRepository = productProfileRepository;
    }

    /**
     * Creates the security token.
     */
    @Test
     void createSecurityToken() {

        // user cannot be saved without a group. So persist it
        Group group = new Group("user-test111", "test group data", null, null, true);
        Group grpTest = groupRepository.save(group);

        // Create profiles

        ProductProfile productProfile = new ProductProfile("Mock-Profile-User-Create111", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        ProfileRole profileRole = new ProfileRole("Mocak-ProfileRoleA-User-Create111", 2, productProfile.getId());
        profileRole = profileRolesRepository.save(profileRole);

        // Create a user object
        User u = new User("firstname", "lastName", "email12345", "company", "contact", "local", "password", grpTest,
                null, null, true, null);

        // Hardware ID is mandatory for a user and license
        HardwareId hardwareId = new HardwareId("222222222222222", "details", u, null);

        License license1 = new License(hardwareId, u, new Date(), new Date(), true, productProfile, profileRole,
                new Date(), new Date());

        u.setLicense(license1);
        u.setHardwareId(hardwareId);
        final String jwtToken = "1234jhkdhgdf";
        SecurityToken token = new SecurityToken(jwtToken);
        u.setSecurityToken(token);
        u = userRepository.save(u);

        Assert.assertNotEquals(u.getId(), 0);

        Assert.assertNotEquals(u.getSecurityToken().getId(), 0);
        Assert.assertEquals(jwtToken, u.getSecurityToken().getToken());
    }
}
