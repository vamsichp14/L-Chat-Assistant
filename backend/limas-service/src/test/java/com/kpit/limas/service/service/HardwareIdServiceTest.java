package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IhardwareIdService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class HardwareIdServiceTest.
 */
class HardwareIdServiceTest extends AbstractLimasServiceTest {

    /** The hardware id service. */
    @Autowired
    IhardwareIdService hardwareIdService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The group repository. */
    @Autowired
    IgroupRepository groupRepository;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    private HardwareId newHardwareId(String hwId, String details, User user) {
        Set<License> emptyLicenses = new HashSet<>();
        return new HardwareId(hwId, details, user, emptyLicenses);
    }

    /**
     * Test save hardware id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSaveHardwareId() throws LimasException {
        User user = new User("firstName", "lastName", "email1@kpit.com", "company", "contact", "local", "password", null, null, null, true, null);
        Group group = new Group("Mock-Group-19808", "comment", null, null, true);
        group = groupService.save(group);
        user.setGroup(group);
        User localUser = new User();
        localUser = user;
        user = userService.save(user);
        HardwareId hardwareId = newHardwareId("12345", "details", user);
        HardwareId hardwareId2 = newHardwareId("12355", "details", user);
        HardwareId hardwareId3 = newHardwareId("12344", "details", user);
        Set<HardwareId> hwIds = new HashSet<>();
        hwIds.add(hardwareId);
        hwIds.add(hardwareId2);
        hwIds.add(hardwareId3);
        localUser.setHardwareIds(hwIds);
        hardwareId = hardwareIdService.save(hardwareId);
        user.setHardwareIds(new HashSet<>(hwIds));
        user = userService.update(localUser);
        HardwareId savedHardwareId = hardwareIdService.findOne(hardwareId.getId());
        assertEquals(hardwareId.getHardwareId(), savedHardwareId.getHardwareId());
    }

    /**
     * Testfind all hardware id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testFindAllHardwareId() {
        List<HardwareId> hardwareIds = hardwareIdService.findAll();
        assertEquals(127, hardwareIds.size());
    }

    /**
     * Test search invalid hardware id.
     */
    @Test
    @Order(3)
    void testSearchInvalidHardwareId() {
        Set<HardwareId> hardwareIds = hardwareIdService.findSearchHardwareIdsList("112233");
        assertEquals(0, hardwareIds.size());
    }

    /**
     * Test hardware count.
     */
    @Test
    @Order(4)
    void testHardwareCount() {
        long count = hardwareIdService.count();
        assertEquals(127, count);
    }

    /**
     * Test find search hardware ids list for valid.
     */
    @Test
    @Order(5)
    void testFindSearchHardwareIdsListForValid() {
        Set<HardwareId> hardwareIds = hardwareIdService.findSearchHardwareIdsList("12345");
        assertEquals(3, hardwareIds.size());
    }

    /**
     * Testupdate hardware id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testupdateHardwareId() throws LimasException {
        Set<HardwareId> hardwareIds = hardwareIdService.findSearchHardwareIdsList("12355");
        for (HardwareId hardwareId : hardwareIds) {
            hardwareId.setHardwareId("0001");
            hardwareIdService.update(hardwareId);
            assertEquals("0001", hardwareId.getHardwareId());
        }
    }

    /**
     * Testdelete hardware id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testdeleteHardwareId() throws LimasException {
        Set<HardwareId> hardwareIds = hardwareIdService.findSearchHardwareIdsList("12344");
        for (HardwareId hardwareId : hardwareIds) {
            boolean hardwareIdExist = hardwareIdService.delete(hardwareId);
            assertEquals(true, hardwareIdExist);
        }
    }
}
