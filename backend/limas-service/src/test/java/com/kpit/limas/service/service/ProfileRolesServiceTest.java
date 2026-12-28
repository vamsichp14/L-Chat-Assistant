package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;



/**
 * The Class ProfileRolesServiceTest.
 */
class ProfileRolesServiceTest extends AbstractLimasServiceTest {

    /** The profile roles service. */
    @Autowired
    IprofileRolesService profileRolesService;
    
    /** The product profile repository. */
    @Autowired
    IproductProfileRepository productProfileRepository;

    /** The profile role. */
    private ProfileRole profileRole;
    

    /**
     * Test save profile roles.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveProfileRoles() throws LimasException {
        ProductProfile productProfile = new ProductProfile("Mock-Profile-Licenses1", null, null, null);
        productProfileRepository.save(productProfile);
        profileRole = new ProfileRole("Mocak-ProfileRoleA-licenses1", 3, productProfile.getId());
        profileRole = profileRolesService.save(profileRole);
        assertNotNull(profileRole);
    }


    /**
     * Test update profile roles.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
        void testUpdateProfileRoles() throws LimasException {
        profileRole.setName("Mocak-ProfileRoleA-licenses4");
        profileRole = profileRolesService.update(profileRole);
        assertEquals("Mocak-ProfileRoleA-licenses4", profileRole.getName());
    }


    /**
     * Test find all profile roles.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
        void testFindAllProfileRoles() {
        List<ProfileRole> profileRole = profileRolesService.findAll();
        assertTrue(!profileRole.isEmpty());
    }
    
    /**
     * Test find one profile role.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
        void testFindOneProfileRole() {
        ProfileRole existingRole = profileRolesService.findOne(profileRole.getId());
        assertEquals(profileRole.getName(), existingRole.getName());
    }

    
    /**
     * Test count of profile role.
     */
    @Test
    @Order(5)
        void testCountOfProfileRole() {
        long count = profileRolesService.count();
        assertEquals(25, count);
    }


    /**
     * Test delete profile role.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
        void testDeleteProfileRole() throws LimasException {
        boolean profileRoleDeleted = profileRolesService.delete(profileRole);
        assertEquals(Boolean.TRUE, profileRoleDeleted);
    }
}
