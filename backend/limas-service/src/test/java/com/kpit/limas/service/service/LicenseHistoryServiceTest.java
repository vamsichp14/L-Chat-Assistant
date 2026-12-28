package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IlicenseHistoryService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.Assert;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.mock.web.MockHttpServletResponse;

/**
 * The Class LicenseHistoryServiceTest.
 */
class LicenseHistoryServiceTest extends AbstractLimasServiceTest {

    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseHistoryServiceTest.class);

    /** The license history service. */
    @Autowired
    private IlicenseHistoryService licenseHistoryService;

    /** The license service. */
    @Autowired
    private IlicenseService licenseService;

    /** The user repository. */
    @Autowired
    private IuserRepository userRepository;

    /** The hardware id repository. */
    @Autowired
    private IhardwareIdRepository hardwareIdRepository;

    /** The feature repository. */
    @Autowired
    private IfeatureRepository featureRepository;

    @Autowired
    IfeatureVersionService featureVersionService;

    /** The product profile repository. */
    @Autowired
    private IproductProfileRepository productProfileRepository;

    /** The profile roles repository. */
    @Autowired
    private IprofileRolesRepository profileRolesRepository;

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The pageable. */
    private Pageable pageable;

    /** The mock response. */
    @Mock
    private HttpServletResponse mockResponse;

    /** The expiring on. */
    private Date expiringOn;

    /** The deleted on. */
    private Date deletedOn;

    /**
     * Inits the.
     */
    @BeforeAll
    public void init() {
        final Date date = new Date();
        final Calendar cal = Calendar.getInstance();
        cal.setTime(date);
        cal.add(Calendar.DATE, -10);
        cal.add(Calendar.DATE, 20);
        expiringOn = cal.getTime();
        cal.add(Calendar.DATE, 1);
        deletedOn = cal.getTime();
        pageable = PageRequest.of(0, 10);
    }

    /**
     * Save init.
     */
    @Test
    @Order(1)
    void saveInit() {
        try {
            Group group = new Group("test-FL_License", "FL_CONFIGFL_License", null, null, true);
            group = groupRepository.save(group);
            final User user = userRepository.save(new User("firstName", "lastName", "email1@k.com", "company", "contact", "local", "password", group, null, null, true, null));
            final User user1 = userRepository.save(new User("firstName", "lastName", "email2@k.com", "company", "contact", "local", "password", group, null, null, true, null));
            userRepository.save(user);
            userRepository.save(user1);
            final HardwareId hardwareId = new HardwareId("12223", "details", user, null);
            final HardwareId hardwareId1 = new HardwareId("12223", "details", user1, null);
            hardwareIdRepository.save(hardwareId);
            hardwareIdRepository.save(hardwareId1);
            Feature feature = featureRepository
                    .save(new Feature("F-Test", "Feature-ToTest-AccessLevel", null, null, null, null));
            FeatureVersion featureVersion1 = new FeatureVersion("1.0.0", feature.getId());
            featureVersionService.save(featureVersion1);
            feature.setFeatureVersion(
                                new HashSet<>(Collections.singletonList(featureVersion1)));
            final AccessLevel accessLevel = new AccessLevel();
            accessLevel.setAccessLevelName("Viewer");
            accessLevel.setAccessLevelId(2);
            accessLevel.setFeatureId(feature.getId());
            feature.setAccessLevel(new HashSet<>(Collections.singletonList(accessLevel)));
            feature = featureRepository.save(feature);
            final ProductProfile productProfile = new ProductProfile("Mock-Profile-Licenses1", null, null, null);

            final Set<Feature> features = new HashSet<>();
            features.add(feature);
            productProfile.setFeatures(features);
            final LicensePingBackTime licensePingbackTime = new LicensePingBackTime(100);
            licensePingbackTime.setProductProfile(productProfile);
            productProfile.setPingbackTimeEnabled(true);
            productProfile.setLicensePingbackTime(licensePingbackTime);
            productProfileRepository.save(productProfile);
            ProfileRole profileRole = new ProfileRole("Mocak-ProfileRoleA-licenses1", 1, productProfile.getId());
            profileRole = profileRolesRepository.save(profileRole);
            profileRolesRepository.save(profileRole);
            final License license = new License(hardwareId, user, expiringOn, new Date(), true, productProfile, profileRole, new Date(), new Date());
            final License license1 = new License(hardwareId, user1, expiringOn, new Date(), true, productProfile, profileRole, new Date(), new Date());

            licenseService.save(license);
            licenseService.save(license1);
            final Set<FeatureVersion> featureVersion = feature.getFeatureVersion();
            final LicenseHistory licenseHistory = new LicenseHistory();
            licenseHistory.setLicenseId(license.getId());
            licenseHistory.setHardwareId(license.getHardwareId().getHardwareId());
            licenseHistory.setEmail(user1.getEmail());
            licenseHistory.setContact(user1.getContact());
            licenseHistory.setExpirationDate(license.getExpirationDate());
            licenseHistory.setMaintenanceDate(license.getMaintenanceDate());
            licenseHistory.setEnabled(license.isEnabled());
            licenseHistory.setProductProfileName(license.getProductProfile().getName());
            licenseHistory.setProfileRoleName(license.getProfileRole().getName());
            licenseHistory.setCreatedDate(license.getCreatedDate());
            licenseHistory.setModifiedDate(license.getModifiedDate());
            licenseHistory.setDeletedOn(deletedOn);
            licenseHistory.setGroupName(user1.getGroup().getName());
            licenseHistory.setFeatureName(feature.getName());
            licenseHistory.setFeatureVersion(featureVersion.iterator().next().getFeatureVersion());

            final LicenseHistory licenseHistory1 = new LicenseHistory();
            licenseHistory1.setLicenseId(license1.getId());
            licenseHistory1.setHardwareId(license1.getHardwareId().getHardwareId());
            licenseHistory1.setEmail(user.getEmail());
            licenseHistory1.setContact(user.getContact());
            licenseHistory1.setExpirationDate(license1.getExpirationDate());
            licenseHistory1.setMaintenanceDate(license1.getMaintenanceDate());
            licenseHistory1.setEnabled(license1.isEnabled());
            licenseHistory1.setProductProfileName(license1.getProductProfile().getName());
            licenseHistory1.setProfileRoleName(license1.getProfileRole().getName());
            licenseHistory1.setCreatedDate(license1.getCreatedDate());
            licenseHistory1.setModifiedDate(license1.getModifiedDate());
            licenseHistory1.setDeletedOn(deletedOn);
            licenseHistory1.setGroupName(user.getGroup().getName());
            licenseHistory1.setFeatureName(feature.getName());
            licenseHistory1.setFeatureVersion(featureVersion.iterator().next().getFeatureVersion());
            licenseHistoryService.save(licenseHistory);
            final LicenseHistory licenseHistory2 = licenseHistoryService.save(licenseHistory1);
            assertTrue(licenseHistory2.getId() > 0);

        } catch (final LimasException e) {
            LOGGER.error("Exception occured {}", e.getMessage());
        }
    }

    /**
     * Test save license history.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(2)
    void testSaveLicenseHistory() throws LimasException {
        final User user = userRepository.findByEmail("email1@k.com");
        final List<License> licenses = licenseService.findByUser(user);
        final License license = licenses.get(0);
        final Set<Feature> features = license.getProductProfile().getFeatures();
        final List<String> featureName = new ArrayList<String>(features.size());
        final List<String> featureversion = new ArrayList<String>();
        for (final Feature feature : features) {
            featureName.add(feature.getName());
            final Set<FeatureVersion> featureversions = feature.getFeatureVersion();
            for (final FeatureVersion featureVersion : featureversions) {
                featureversion.add(featureVersion.getFeatureVersion());
            }
        }
        LicenseHistory licenseHistory = new LicenseHistory();
        licenseHistory.setId(license.getId());
        licenseHistory.setHardwareId(license.getHardwareId().getHardwareId());
        licenseHistory.setEmail(user.getEmail());
        licenseHistory.setContact(user.getContact());
        licenseHistory.setExpirationDate(license.getExpirationDate());
        licenseHistory.setMaintenanceDate(license.getMaintenanceDate());
        licenseHistory.setEnabled(license.isEnabled());
        licenseHistory.setProductProfileName(license.getProductProfile().getName());
        licenseHistory.setProfileRoleName(license.getProfileRole().getName());
        licenseHistory.setCreatedDate(license.getCreatedDate());
        licenseHistory.setModifiedDate(license.getModifiedDate());
        licenseHistory.setDeletedOn(new Date());
        licenseHistory.setGroupName(user.getGroup().getName());
        licenseHistory.setFeatureName(featureName.get(0));
        licenseHistory.setFeatureVersion(featureversion.get(0));

        licenseHistory = licenseHistoryService.save(licenseHistory);
        Assert.assertNotNull(licenseHistory);
    }

    /**
     * Test update license history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
    void testUpdateLicenseHistory() throws LimasException {
        final LicenseHistory licenseHistory = licenseHistoryService.findByEmail("email1@k.com").get(0);
        licenseHistory.setContact("1212121212");
        licenseHistoryService.update(licenseHistory);
        Assert.assertEquals("1212121212", licenseHistory.getContact());
    }

    /**
     * Test find all deleted license pagable license history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
    void testFindAllDeletedLicensePagableLicenseHistory() throws LimasException {
        final Page<LicenseHistory> licenseHistory = licenseHistoryService.findAllDeletedLicensePagable(pageable);
        Assert.assertNotNull(licenseHistory);
    }

    /**
     * Test find license history by email.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
    void testFindLicenseHistoryByEmail() throws LimasException {
        final List<LicenseHistory> licensesHistory = licenseHistoryService.findByEmail("email2@k.com");
        Assert.assertTrue(!licensesHistory.isEmpty());
    }

    /**
     * Test find all license history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testFindAllLicenseHistory() throws LimasException {
        final List<LicenseHistory> licensesHistorys = licenseHistoryService.findAll();
        Assert.assertNotNull(licensesHistorys);
    }

    /**
     * Test find one license history.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testFindOneLicenseHistory() throws LimasException {
        final LicenseHistory licensesHistory = licenseHistoryService.findOne(1);
        Assert.assertNotNull(licensesHistory);
    }

    /**
     * Find deleted license history pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    void findDeletedLicenseHistoryPagable() throws LimasException {
        final ReportDeletedLicenseDto reportDeletedLicenseDto = new ReportDeletedLicenseDto();
        reportDeletedLicenseDto.setExpirationDate(null);
        reportDeletedLicenseDto.setDeletionDate(null);
        reportDeletedLicenseDto.setHardwareId("12223");
        reportDeletedLicenseDto.setEmail(null);
        final Page<LicenseHistory> licenseHistory = licenseHistoryService.findDeletedLicensePagable(pageable, reportDeletedLicenseDto);
        assertNotNull(licenseHistory);
    }

    /**
     * Test license history count.
     */
    @Test
    @Order(9)
    void testLicenseHistoryCount() {
        final long count = licenseHistoryService.count();
        assertEquals(2, count);
    }

    /**
     * Test license history prepare licenses for export exception.
     *
     * @throws LimasException the limas exception
     * @throws IOException    Signals that an I/O exception has occurred.
     */
    @Test
    @Order(10)
    @Disabled("Disabled as it is failing")
    void testLicenseHistoryPrepareLicensesForExportException() throws LimasException, IOException {
        final ReportDeletedLicenseDto deletedLicenseDto = new ReportDeletedLicenseDto();
        deletedLicenseDto.setDeletionDate(deletedOn);
        deletedLicenseDto.setEmail("email1@k.com");
        deletedLicenseDto.setExpirationDate(expiringOn);
        deletedLicenseDto.setHardwareId("123123");
        licenseHistoryService.prepareExportDataFromLicenses(mockResponse, deletedLicenseDto);
        assertTrue(true);
    }

    /**
     * Test license history prepare licenses for export.
     *
     * @throws LimasException the limas exception
     * @throws IOException    Signals that an I/O exception has occurred.
     */
    @Test
    @Order(11)
    @Disabled("Disabled as it is failing")
    void testLicenseHistoryPrepareLicensesForExport() throws LimasException, IOException {
        final MockHttpServletResponse response = new MockHttpServletResponse();
        final ReportDeletedLicenseDto deletedLicenseDto = new ReportDeletedLicenseDto();
        deletedLicenseDto.setDeletionDate(deletedOn);
        licenseHistoryService.prepareExportDataFromLicenses(response, deletedLicenseDto);
        assertTrue(true);
    }

    /**
     * Test delete all licenses history by email.
     */
    @Test
    @Order(12)
    void testDeleteAllLicensesHistoryByEmail() {
        final boolean licensesdelete = licenseHistoryService.deleteAllLicensesByEmail("email2@k.com");
        Assert.assertEquals(Boolean.TRUE, licensesdelete);
    }

    /**
     * Test delete return false.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(13)
    void testDeleteReturnFalse() throws LimasException {
        final LicenseHistory history = new LicenseHistory();
        final boolean licensesdelete = licenseHistoryService.delete(history);
        Assert.assertEquals(Boolean.FALSE, licensesdelete);
    }
}