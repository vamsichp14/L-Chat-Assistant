package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.mock.web.MockHttpServletResponse;


/**
 * The Class FloatingLicenseHistoryServiceTest.
 */
class FloatingLicenseHistoryServiceTest extends AbstractLimasServiceTest {

    /** The floating license history service. */
    @Autowired
    private IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The product profile. */
    private ProductProfile productProfile;

    /** The created on. */
    private Date createdOn;

    /** The expiring on. */
    private Date expiringOn;

    /** The deleted on. */
    private Date deletedOn;

    /** The user. */
    private User user;



    /** The user. */

    private User user2;

    /** The mock response. */
    @Mock
    private HttpServletResponse mockResponse;

    /** The floating license history. */
    private FloatingLicenseHistory floatingLicenseHistory;

    /**
     * Inits the.
     */
    @BeforeAll
    void init() {
        final Date date = new Date();
        final Calendar cal = Calendar.getInstance();
        cal.setTime(date);
        cal.add(Calendar.DATE, -10);
        createdOn = cal.getTime();
        cal.add(Calendar.DATE, 20);
        expiringOn = cal.getTime();
        cal.add(Calendar.DATE, 1);
        deletedOn = cal.getTime();
        productProfile = new ProductProfile("profile_name_for_flc1", null, null, null);
    }

    /**
     * Test user save.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testUserSave() throws LimasException {
        Group group = new Group("test-Group", "test-Group", null, null, true);
        group = groupRepository.save(group);
        final User localUser = new User("user", "user", "user@kpit.com", "kpit", "0000000000", "en", "1111", group, null, null, true, "123");
        localUser.setClientId("136424");
        userService.save(localUser);
        final User localUser2 = new User("user", "user", "user1@kpit.com", "kpit", "0000000000", "en", "1111", group, null, null, true, "123");
        localUser.setClientId("1364241");
        userService.save(localUser2);
        user = localUser;
        user2 = localUser2;
        assertEquals("user@kpit.com", user.getEmail());
    }

    /**
     * Test save floating license history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testSaveFloatingLicenseHistory() throws LimasException {
        productProfile = productProfileService.save(productProfile);
        final ProfileRole profileRole = new ProfileRole("Admin", 111, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRole);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileService.update(productProfile);
        FloatingLicense floatingLicense = new FloatingLicense(1, "123123", user.getId(), createdOn, expiringOn, true, productProfile,
                productProfile.getProfileRoles().iterator().next());
        final List<FloatingLicense> flicenses = new ArrayList<>();
        flicenses.add(floatingLicense);
        floatingLicense = new FloatingLicense(1, "123123", user2.getId(), createdOn, expiringOn, true, productProfile,
                productProfile.getProfileRoles().iterator().next());
        flicenses.add(floatingLicense);
        floatingLicenseHistory = new FloatingLicenseHistory(1, "123123", "user@kpit.com", "0000000000", user.getId(), createdOn, expiringOn, deletedOn, true,
                productProfile.getName(), profileRole.getName(), "feature1", "1.1.0");
        floatingLicenseHistoryService.save(floatingLicenseHistory);
        floatingLicenseHistoryService.saveFloatingLicenseHistory(flicenses, deletedOn);
        final List<FloatingLicenseHistory> floatingLicenseHistoryList = floatingLicenseHistoryService.findAll();
        assertTrue(floatingLicenseHistoryList.size() > 0);
    }

    /**
     * Test find all deleted floating license pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
    void testFindAllDeletedFloatingLicensePagable() throws LimasException {
        final Page<FloatingLicenseHistory> floatingLicenseHistory = floatingLicenseHistoryService
                .findAllDeletedFloatingLicensePagable(PageRequest.of(0, 10));
        assertTrue(floatingLicenseHistory.getNumberOfElements() > 0);
    }

    /**
     * Test find by email.
     */
    @Test
    @Order(4)
     void testFindLicenseHistoryByEmail() {
        final List<FloatingLicenseHistory> floatingLicenseHistories = floatingLicenseHistoryService
                .findByEmail(user.getEmail());
        assertTrue(floatingLicenseHistories.size() > 0);
    }


    /**
     * Test find license history by id.
     */
    @Test
    @Order(5)
     void testFindLicenseHistoryById() {
        final FloatingLicenseHistory floatingLicenseHistory = floatingLicenseHistoryService.findOne(1);
        assertNotNull(floatingLicenseHistory);
    }

    /**
     * Test license history count.
     */
    @Test
    @Order(6)
     void testLicenseHistoryCount() {
        final long count = floatingLicenseHistoryService.count();
        assertEquals(3, count);
    }

    /**
     * Test find filtered deleted floating licenses.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    @Disabled("This test fails for now needs to be renabled after fixing the issue.")
    void testFindFilteredDeletedFloatingLicenses() throws LimasException {
        final ReportDeletedLicenseDto reportDeletedFloatingDto = new ReportDeletedLicenseDto();
        reportDeletedFloatingDto.setHardwareId("123123");
        reportDeletedFloatingDto.setEmail(user.getEmail());
        reportDeletedFloatingDto.setDeletionDate(deletedOn);
        reportDeletedFloatingDto.setExpirationDate(expiringOn);
        final Page<FloatingLicenseHistory> floatingLicenseHistories = floatingLicenseHistoryService
                .findFilteredDeletedFloatingLicenses(PageRequest.of(0, 10), reportDeletedFloatingDto);
        assertTrue(floatingLicenseHistories.getNumberOfElements() > 0);
    }

    /**
     * Test exception while prepare floating license for export License.
     *
     * @throws LimasException the limas exception.
     */
    @Test
    @Order(8)
    @Disabled("temparoriliy disabled for scb release")
     void testPrepareFloatingLicenseForExportException() throws LimasException {
        final ReportDeletedLicenseDto deletedLicenseDto = new ReportDeletedLicenseDto();
        deletedLicenseDto.setDeletionDate(deletedOn);
        deletedLicenseDto.setEmail("user@kpit.com");
        deletedLicenseDto.setExpirationDate(expiringOn);
        deletedLicenseDto.setHardwareId("123123");
        floatingLicenseHistoryService.prepareExportDataFromFloatingLicenses(mockResponse, deletedLicenseDto);
        assertEquals("123123", deletedLicenseDto.getHardwareId());
    }

    /**
     * Test prepare floating license for export.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
    @Disabled("temparoriliy disabled for scb release")
     void testPrepareFloatingLicenseForExport() throws LimasException {
        final ReportDeletedLicenseDto deletedLicenseDto = new ReportDeletedLicenseDto();
        deletedLicenseDto.setDeletionDate(deletedOn);
        deletedLicenseDto.setExpirationDate(expiringOn);
        deletedLicenseDto.setHardwareId("123123");
        final MockHttpServletResponse response = new MockHttpServletResponse();
        floatingLicenseHistoryService.prepareExportDataFromFloatingLicenses(response, deletedLicenseDto);
        assertEquals("123123", deletedLicenseDto.getHardwareId());
    }

    /**
     * Test delete all licenses by email.
     */
    @Test
    @Order(10)
    void testDeleteAllLicensesByEmail() {
        final boolean isDeleted = floatingLicenseHistoryService.deleteAllLicensesByEmail(user.getEmail());
        assertTrue(isDeleted);
    }

    /**
     * Test delete return false.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(11)
    void testDeleteReturnFalse() throws LimasException {
        final boolean isDeleted = floatingLicenseHistoryService.delete(floatingLicenseHistory);
        assertFalse(isDeleted);
    }

    /**
     * Test update return null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(12)
    void testUpdateReturnNull() throws LimasException {
        final FloatingLicenseHistory  licenseHistory = floatingLicenseHistoryService.update(floatingLicenseHistory);
        assertNull(licenseHistory);
    }
}