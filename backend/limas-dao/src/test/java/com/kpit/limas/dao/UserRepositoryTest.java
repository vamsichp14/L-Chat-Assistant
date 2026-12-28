package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import java.util.Date;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;
import org.junit.Assert;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

/**
 * The Class UserRepositoryTest.
 */
@DataJpaTest
 class UserRepositoryTest {

    /** The group repository. */
    private final IgroupRepository groupRepository;
    
    /** The product profile repository. */
    private final IproductProfileRepository productProfileRepository;
    
    /** The profile roles repository. */
    private final IprofileRolesRepository profileRolesRepository;
    
    /** The user repository. */
    private final IuserRepository userRepository;

    /**
     * Instantiates a new user repository test.
     *
     * @param groupRepository the group repository
     * @param productProfileRepository the product profile repository
     * @param profileRolesRepository the profile roles repository
     * @param userRepository the user repository
     */
    @Autowired
    UserRepositoryTest(final IgroupRepository groupRepository, final IproductProfileRepository productProfileRepository,
            final IprofileRolesRepository profileRolesRepository, final IuserRepository userRepository) {
        this.groupRepository = groupRepository;
        this.productProfileRepository = productProfileRepository;
        this.profileRolesRepository = profileRolesRepository;
        this.userRepository = userRepository;
    }

    /**
     * Creates the user.
     */
    @Test
     void createUser() {
        // user cannot be saved without a group. So persist it
        final Group group = new Group("user-test1", "test group data", null, null, true);
        final Group grpTest = groupRepository.save(group);

        // Create profiles

        ProductProfile productProfile = new ProductProfile("Mock-Profile-User-Create1", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        ProfileRole profileRole = new ProfileRole("Mocak-ProfileRoleA-User-Create1", 2, productProfile.getId());
        profileRole = profileRolesRepository.save(profileRole);

        // Create a user object
        User u = new User("firstname", "lastName", "email1", "company", "contact", "local", "password", grpTest, null,
                null, true, null);

        // Hardware ID is mandatory for a user and license
        final HardwareId hardwareId = new HardwareId("1111111", "details", u, null);

        final License license1 = new License(hardwareId, u, new Date(), new Date(), true, productProfile, profileRole,
                new Date(), new Date());

        u.setLicense(license1);
        u.setHardwareId(hardwareId);
        u = userRepository.save(u);
        Assert.assertNotEquals(u.getId(), 0);
        Assert.assertNotEquals(u.getHardwareIds().iterator().next().getId(), 0);
        Assert.assertNotEquals(u.getLicenses().iterator().next().getId(), 0);

    }

    /**
     * Update user.
     */
    @Test
     void updateUser() {
        // user cannot be saved without a group. So persist it
        final Group group = new Group("user-test-group2", "test group data", null, null, true);
        final Group grpTest = groupRepository.save(group);

        // Create a user object
        User u = new User("firstname", "lastName", "email2", "company", "contact", "local", "password", grpTest, null,
                null, true, null);

        // Hardware ID is mandatory for a user
        final HardwareId hardwareId = new HardwareId("22222", "details", u, null);
        u.setHardwareId(hardwareId);

        // Create License

        ProductProfile productProfile = new ProductProfile("Mock-Profile-User-Create", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        ProfileRole profileRole = new ProfileRole("Mocak-ProfileRoleA-User-Create", 3, productProfile.getId());
        profileRole = profileRolesRepository.save(profileRole);

        final License license1 = new License(hardwareId, u, new Date(), new Date(), true, productProfile, profileRole,
                new Date(), new Date());

        final Set<License> licenses = new HashSet<>();
        licenses.add(license1);
        hardwareId.setLicenses(licenses);
        u.setLicenses(licenses);

        // save user
        u = userRepository.save(u);
        Assert.assertEquals(1, u.getHardwareIds().size());
        Assert.assertEquals(1, u.getLicenses().size());

        // edit user
        final HardwareId hardwareId2 = new HardwareId("33333", "details", u, null);

        final License license2 = new License(hardwareId2, u, new Date(), new Date(), true, productProfile, profileRole,
                new Date(), new Date());
        Set<License> licenses2s = new HashSet<>(u.getLicenses());
        licenses2s.add(license2);
        hardwareId2.setLicenses(licenses2s);
        u.setLicenses(licenses2s);
        final Group group2 = new Group("user-test-group3", "test group data", null, null, true);
        final Group grpTest2 = groupRepository.save(group2);
        Set<HardwareId> hardwareIds = new HashSet<>(u.getHardwareIds());
        hardwareIds.add(hardwareId2);
        u.setHardwareIds(hardwareIds);
        u.setGroup(grpTest2);

        // Update user
        u = userRepository.save(u);
        Assert.assertNotEquals(u.getId(), 0);
        Assert.assertEquals(u.getGroup().getId(), grpTest2.getId());
        Assert.assertEquals(2, u.getHardwareIds().size());
        Assert.assertEquals(2, u.getLicenses().size());

        // edit with deletion
        licenses2s = new HashSet<>(u.getLicenses());
        final Iterator<License> iterator = licenses2s.iterator();
        iterator.next();
        iterator.remove();

        hardwareIds = u.getHardwareIds();
        final Iterator<HardwareId> iteratorHd = hardwareIds.iterator();
        iteratorHd.next();
        iteratorHd.remove();

        u.setHardwareIds(hardwareIds);
        u.setLicenses(licenses2s);
        u = userRepository.save(u);
        Assert.assertEquals(1, u.getHardwareIds().size());
        Assert.assertEquals(1, u.getLicenses().size());

        Assert.assertNotNull(u.getClientId());
        u.setClientId("distinctkey");
        u = userRepository.save(u);
        Assert.assertNotNull(u.getClientId());
    }
    
    @Test
     void getUserByEmailAndClientId() {
        final String clientId1 = "abc1234$";
        final String clientId2 = "xyz1234$";
        final String email = "test.user@company.com";

        // user cannot be saved without a group. So persist it
        final Group group = new Group("user-test4", "test group data", null, null, true);
        final Group grpTest = groupRepository.save(group);

        // Create profiles

        ProductProfile productProfile = new ProductProfile("Mock-Profile-User-Create-2", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        profileRolesRepository.save(new ProfileRole("Mock-ProfileRoleA-User-Create2", 2, productProfile.getId()));

        // Create a first user object
        User u1 = new User("test1", "user1", email, "company", "contact", "local", "password", grpTest, null, null,
                true, null);
        u1.setClientId(clientId1);
        u1 = userRepository.save(u1);
        Assert.assertNotNull(u1);

        // Create a second user object
        User u2 = new User("test2", "user2", email, "company", "contact", "local", "password", grpTest, null, null,
                true, null);
        u2.setClientId(clientId2);
        u2 = userRepository.save(u2);
        Assert.assertNotNull(u2);

        User u = userRepository.findByEmailAndClientId(email, clientId2);
        Assert.assertEquals(u, u2);

        u = userRepository.findByEmailAndClientId(email, clientId1);
        Assert.assertEquals(u, u1);
    }

}
