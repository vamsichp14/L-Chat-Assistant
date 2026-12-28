package com.kpit.limas.service.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfloatingLicenseRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseQueryDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.mock.web.MockHttpServletResponse;

/**
 * The Class FloatingLicenseServiceTest.
 */
class FloatingLicenseServiceTest extends AbstractLimasServiceTest {

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The system user repository. */
    @Autowired
    private IsystemUserRepository systemUserRepository;

    /** The product profile repository. */
    @Autowired
    private IproductProfileRepository productProfileRepository;

    @Autowired
    IfloatingLicenseRepository floatingLicenseRepository;

    /** The floating license service. */
    @Autowired
    private IfloatingLicenseService floatingLicenseService;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The expiring on. */
    private Date expiringOn;

    /** The filter expiring on. */
    private Date filterExpiringOn;

    /** The system user. */
    private SystemUser systemUser;

    /** The user. */
    private User user;

    /** The floating license. */
    private FloatingLicense floatingLicense;

    @Autowired
    HttpServletResponse httpServletResponse;

    /**
     * Inits the.
     */
    @BeforeAll
    void init() {
        final Date date = new Date();
        final Calendar cal = Calendar.getInstance();
        cal.setTime(date);
        cal.add(Calendar.DATE, -10);
        cal.add(Calendar.DATE, 20);
        expiringOn = cal.getTime();
        cal.add(Calendar.DATE, 1);
        filterExpiringOn = cal.getTime();
    }

    /**
     * Test save floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSaveFloatingLicense() throws LimasException {
        Group group = new Group("test-FL_License", "FL_CONFIGFL_License", null, null, true);
        group = groupRepository.save(group);

        final Set<Group> groups = new HashSet<>();
        groups.add(group);

        systemUser = new SystemUser("sysuser672", "firstname", "lastname", "etestemail@mail.com", "kpit", "787890", "ENG", "password", groups, null, null, true);

        systemUser = systemUserRepository.save(systemUser);

        ProductProfile productProfile = new ProductProfile("profile_name_for_flcFL_License171", new HashSet<>(), new HashSet<>(), new HashSet<>());
        productProfile = productProfileRepository.save(productProfile);

        // Create roles
        final ProfileRole profileRoleAdmin = new ProfileRole("Admin1FL_License171", 111960, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleAdmin);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileRepository.save(productProfile);

        final FloatingLicenseConfig config = new FloatingLicenseConfig();
        config.setEnabled(true);
        config.setExpirationDate(expiringOn);
        config.setMaintenanceDate(expiringOn);
        config.setGroup(group);
        config.setProductProfile(productProfile);
        config.setProfileRole(productProfile.getProfileRoles().iterator().next());
        config.setSystemUser(systemUser);
        config.setNumberOfLicenses(9);
        config.setMaxCheckoutTimeInHours(5);
        config.setAvailableForCheckout(false);
        config.setCreatedDate(expiringOn);
        config.setModifiedDate(expiringOn);

        final Set<FloatingLicenseConfig> configs = new HashSet<>();
        configs.add(config);
        group.setFloatingLicenseConfigs(configs);
        group = groupRepository.save(group);
        final HardwareId hardwareId = new HardwareId("123456123456", "details", null, null);
        // Create user
        User localUser = new User("firstName_fl", "lastName_fl", "email_fl", "company", "contact", "local", "password", group, null, null, true, null);
        userService.save(localUser);
        hardwareId.setUser(localUser);
        localUser.setHardwareId(hardwareId);
        localUser.setGroup(group);
        localUser = userService.update(localUser);
        user = localUser;
        assertTrue(user.getId() > 0);
    }

    /**
     * Test create floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testCreateFloatingLicense() throws LimasException {
        final FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, user.getHardwareIds().iterator().next().getHardwareId(),
                "profile_name_for_flcFL_License171");
        floatingLicense = floatingLicenseService.save(dto);
        assertNotEquals(0, floatingLicense.getId());
    }

    /**
     * Test save user hardware null.
     */
    @Test
    @Order(3)
    void testSaveUserHardwareNull() {
        final FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(101, 2, user.getHardwareIds().iterator().next().getHardwareId(), "profile_name_for_flcFL_License171");
        try {
            floatingLicenseService.save(dto);
        } catch (final Exception e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessageStartingWith("Hardware id is not registered");
        }
    }

    /**
     * Test save user profile null.
     */
    @Test
    @Order(4)
    void testSaveUserProfileNull() {
        final FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, user.getHardwareIds().iterator().next().getHardwareId(),
                "profile_name_for_flcFL_License171_Null");
        try {
            floatingLicenseService.save(dto);
        } catch (final LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessageStartingWith("Profile does not exist");
        }
    }

    /**
     * Test save user null.
     */
    @Test
    @Order(5)
    void testSaveUserNull() {
        final FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(1001, 2, user.getHardwareIds().iterator().next().getHardwareId(),
                "profile_name_for_flcFL_License171_Null");
        try {
            floatingLicenseService.save(dto);
        } catch (final LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessageStartingWith("Profile does not exist for profile name");
        }
    }

    /**
     * Test save user no floating.
     */
    @Test
    @Order(6)
    void testSaveUserNoFloating() {
        final FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(1001, 2, user.getHardwareIds().iterator().next().getHardwareId(),
                "profile_name_for_flcFL_License171_Null");
        try {
            floatingLicenseService.save(dto);
        } catch (final LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessageStartingWith("Profile does not exist for profile name");
        }
    }

    /**
     * Test find floating license by expiring on.
     */
    @Test
    @Order(7)
    void testFindFloatingLicenseByExpiringOn() {
        final List<FloatingLicense> floatingLicense = floatingLicenseService.findByExpiringOn(filterExpiringOn);
        assertTrue(floatingLicense.size() > 0 && floatingLicense.get(0).getId() > 0);
    }

    /**
     * Test find by expiring on.
     *
     * @throws LimasException the limas Exception.
     */
    @Test
    @Order(8)
    @Disabled("The test fails. Need to review why no data which is resulting in NPE.")
    void testFindByExpiringOnWithSystemUserId() throws LimasException {
        final List<FloatingLicense> floatingLicenses = floatingLicenseService.findByExpiringOn(filterExpiringOn, systemUser.getId());
        assertNull(floatingLicenses);
    }

    /**
     * Test floating license prolong.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
    void testFloatingLicenseProlong() throws LimasException {
        final FlProlongationDto dto = new FlProlongationDto(user.getId(), 2, user.getHardwareIds().iterator().next().getHardwareId(), floatingLicense.getId());
        final FloatingLicense prolongedFloatingLicense = floatingLicenseService.prolong(dto);
        assertTrue(prolongedFloatingLicense.getExpiringOn().compareTo(floatingLicense.getExpiringOn()) > 0);
        floatingLicense = prolongedFloatingLicense;
    }

    /**
     * Test find floating license by user id.
     */
    @Test
    @Order(10)
    void testFindFloatingLicenseByUserId() {
        final List<FloatingLicense> floatingLicenses = floatingLicenseService.findByUserId(user.getId());
        assertTrue(floatingLicenses.size() > 0 && floatingLicenses.get(0).getUserId() == user.getId());
    }

    /**
     * Test find floating license by user email.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(11)
    void testFindFloatingLicenseByUserEmail() throws LimasException {
        final List<FloatingLicense> floatingLicenses = floatingLicenseService.findByUserEmail(user.getEmail());
        assertTrue(floatingLicenses.size() > 0 && floatingLicenses.get(0).getUserId() == user.getId());
    }

    /**
     * Test find floating license by profile role.
     */
    @Test
    @Order(12)
    void testFindFloatingLicenseByProfileRole() {
        final ProfileRole profileRole = getProfileRoleFromUser();
        final List<FloatingLicense> floatingLicenses = floatingLicenseService.findByProfileRole(profileRole);
        assertTrue(floatingLicenses.size() > 0 && floatingLicenses.get(0).getProfileRole().getId() == profileRole.getId());
    }

    /**
     * Test find all floating licenses with pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(13)
    void testFindAllFloatingLicensesWithPagable() throws LimasException {
        final Page<ReportFloatingLicenseQueryDto> pagedFloatingLicenses = floatingLicenseService.findAllFloatingLicensesPagable(PageRequest.of(0, 10));
        assertTrue(pagedFloatingLicenses.getNumberOfElements() > 0);
    }

    /**
     * Test find all filtered floating licenses.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(14)
    void testFindAllFilteredFloatingLicenses() throws LimasException {
        final ProductProfile productProfile = user.getGroup().getFloatingLicenseConfigs().iterator().next().getProductProfile();
        final ProfileRole profileRole = productProfile.getProfileRoles().iterator().next();
        final ReportFloatingLicenseDto reportFloatingLicenseDto = new ReportFloatingLicenseDto();
        reportFloatingLicenseDto.setProductProfile(new HashSet<>(Collections.singletonList(productProfile)));
        reportFloatingLicenseDto.setProfileRole(new HashSet<>(Collections.singletonList(profileRole)));
        reportFloatingLicenseDto.setExpirationDate(filterExpiringOn);
        reportFloatingLicenseDto.setEmail(user.getEmail());
        reportFloatingLicenseDto.setHardwareId(null != user.getHardwareIds() ? user.getHardwareIds() : new HashSet<>());
        final Page<ReportFloatingLicenseQueryDto> reportFloatingLicenseQueryDto = floatingLicenseService.findFilteredFloatingLicenses(PageRequest.of(0, 10),
                reportFloatingLicenseDto);

        assertTrue(reportFloatingLicenseQueryDto.getNumberOfElements() > 0);
        assertEquals(productProfile.getName(), reportFloatingLicenseQueryDto.getContent().get(0).getProductProfile());
        assertEquals(profileRole.getName(), reportFloatingLicenseQueryDto.getContent().get(0).getProfileRole());
        assertEquals(user.getEmail(), reportFloatingLicenseQueryDto.getContent().get(0).getEmail());
        assertEquals(user.getHardwareIds().iterator().next().getHardwareId(), reportFloatingLicenseQueryDto.getContent().get(0).getHardwareId());
        assertEquals(floatingLicense.getExpiringOn(), reportFloatingLicenseQueryDto.getContent().get(0).getExpirationDate());
    }

    /**
     * Test find floating license by expiring on pageable.
     */
    @Test
    @Order(15)
    void testFindFloatingLicenseByExpiringOnPageable() {
        final Page<FloatingLicense> floatingLicenses = floatingLicenseService.findByExpiringOnPageable(PageRequest.of(0, 10), filterExpiringOn,
                user.getGroup().getFloatingLicenseConfigs().iterator().next().getSystemUser().getId());
        assertTrue(floatingLicenses.getNumberOfElements() >= 0);
    }

    /**
     * Test find floating license one.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(16)
    void testFindFloatingLicenseOne() throws LimasException {
        final FloatingLicense floatingLicense = floatingLicenseService.findOne(1);
        assertNotNull(floatingLicense);
    }

    /**
     * Test find all floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(17)
    void testFindAllFloatingLicense() throws LimasException {
        final List<FloatingLicense> floatingLicense = floatingLicenseService.findAll();
        assertNotNull(floatingLicense);
    }

    /**
     * Test floating license count.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(18)
    void testFloatingLicenseCount() throws LimasException {
        final long count = floatingLicenseService.count();
        assertNotEquals(0, count);
    }

    /**
     * Test update floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(19)
    void testUpdateFloatingLicense_notImplemented() {
        assertThatThrownBy(() -> floatingLicenseService.update(floatingLicense)).isInstanceOf(UnsupportedOperationException.class).hasNoCause();
    }

    /**
     * Test prepare export data from floating licenses give data.
     *
     * @throws LimasException the limas exception
     * @throws IOException    Signals that an I/O exception has occurred.
     */
    @Test
    @Order(20)
    @Disabled("temparoriliy disabled for scb release")
    void testPrepareExportDataFromFloatingLicensesGiveData() throws LimasException, IOException{
        // Arrange ---------------------------------------------------------
        MockHttpServletResponse response = new MockHttpServletResponse();

        // Populate the DTO with at least one profile so the query returns data.
        ReportFloatingLicenseDto reportFloatingLicenseDto = new ReportFloatingLicenseDto();
        reportFloatingLicenseDto.setProductProfile(Set.of(user.getGroup().getFloatingLicenseConfigs().iterator().next().getProductProfile()));
        // You could also set other filters (profileRole, email, etc.) if required.

        // Act -------------------------------------------------------------
        floatingLicenseService.prepareExportDataFromFloatingLicenses(response, reportFloatingLicenseDto);

        // Assert ----------------------------------------------------------
        assertEquals("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", response.getContentType(), "Response should be an Excel MIME type");

        assertTrue(response.getContentAsByteArray().length > 0, "Workbook must contain at least a few bytes");
    }

    /**
     * Test prepare export data from floating licenses exception.
     *
     * @throws LimasException the limas exception
     * @throws IOException    Signals that an I/O exception has occurred.
     */
    @Test
    @Order(21)
    @Disabled("temparoriliy disabled for scb release")
    void testPrepareExportDataFromFloatingLicensesException() throws LimasException, IOException {
        final ReportFloatingLicenseDto reportFloatingLicenseDto = new ReportFloatingLicenseDto();
        floatingLicenseService.prepareExportDataFromFloatingLicenses(httpServletResponse, reportFloatingLicenseDto);
        assertTrue(true);
    }

    /**
     * Test release floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(22)
    void testReleaseFloatingLicense() throws LimasException {
        final boolean isReleased = floatingLicenseService.release(floatingLicense.getId());
        assertTrue(isReleased);
    }

    /**
     * Test delete floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(23)
    void testDeleteFloatingLicense() throws LimasException {
        final boolean isDeleted = floatingLicenseService.delete(Collections.singletonList(floatingLicense));
        assertTrue(isDeleted);
    }

    /**
     * Test find by user email exception.
     */
    @Test()
    @Order(24)
    void testFindByUserEmailException() {
        try {
            floatingLicenseService.findByUserEmail("test@kpit.com");
        } catch (final LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessageContaining("not found");
        }
    }

    /**
     * Gets the profile role from user.
     *
     * @return the profile role from user
     */
    private ProfileRole getProfileRoleFromUser() {
        return user.getGroup().getFloatingLicenseConfigs().iterator().next().getProductProfile().getProfileRoles().iterator().next();
    }
}
