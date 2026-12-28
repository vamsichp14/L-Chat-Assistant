package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class GdprConsentServiceTest.
 */
class GdprConsentServiceTest extends AbstractLimasServiceTest {

    /** The gdpr consent service. */
    @Autowired
    private IgdprConsentService gdprConsentService;

    /** The user service. */
    @Autowired
    private IuserRepository userService;

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The gdpr consent. */
    private GdprConsent gdprConsent;

    /** The user. */
    private User user;

 
    /**
     * Testsave gdpr consent.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testsaveGdprConsent() throws LimasException {
        user = new User("firstName", "lastName", "email2@some.test", "company", "contact", "local", "password", null,
                null, null, true, null);
        Group group = new Group("test-group", "FL_CONFIGFL_License", null, null, true);
        group = groupRepository.save(group);
        user.setGroup(group);
        user = userService.save(user);
        gdprConsent = new GdprConsent(GdprConsentStatus.PENDING);
        gdprConsent.setUser(user);
        gdprConsentService.save(gdprConsent);
        assertNotNull(gdprConsent);
    }


    /**
     * Test find all gdpr consent.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
        void testFindAllGdprConsent() throws LimasException {
        List<GdprConsent> gdprConsentz = gdprConsentService.findAll();
        assertEquals(true, !gdprConsentz.isEmpty());
    }


    /**
     * Test find one gdpr consent.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
        void testFindOneGdprConsent() throws LimasException {
        GdprConsent gdprConsentz = gdprConsentService.findOne(gdprConsent.getId());
        assertNotNull(gdprConsentz);
    }

    /**
     * Test update gdpr consent.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
        void testUpdateGdprConsent() throws LimasException {
        gdprConsent.setStatus(GdprConsentStatus.PENDING);
        gdprConsent = gdprConsentService.update(gdprConsent);
        assertEquals(GdprConsentStatus.PENDING, gdprConsent.getStatus());
    }


    /**
     * Test find gdpr consent by user id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
        void testFindGdprConsentByUserId() throws LimasException {
        GdprConsent gdprConsentz = gdprConsentService.findByUserId(user.getId());
        assertNotNull(gdprConsentz);
    }


    /**
     * Test find gdpr consent by user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
        void testFindGdprConsentByUser() throws LimasException {
        GdprConsent gdprConsent = gdprConsentService.findByUser(user);
        assertNotNull(gdprConsent);
    }

    @Test
    @Order(7)
        void testCountGdprConsent() throws LimasException {
        long gdprConsent = gdprConsentService.count();
        assertEquals(124, gdprConsent);
    }
 

    /**
     * Test delete gdpr consent.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
        void testDeleteGdprConsent() throws LimasException {
        boolean gdprConsentexist = gdprConsentService.delete(gdprConsent);
        assertEquals(Boolean.TRUE, gdprConsentexist);
    }
}
