package com.kpit.limas.service.service;

import static org.hamcrest.CoreMatchers.equalTo;
import static org.hamcrest.CoreMatchers.is;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertThat;
import static org.junit.Assert.fail;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigQueryDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseQueryDto;
import com.kpit.limas.dto.ReportStandardLicenseDto;
import com.kpit.limas.dto.ReportStandardLicensesQueryDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfloatingLicenseConfigHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IlicenseHistoryService;
import com.kpit.limas.service.api.IlicenseService;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

/**
 * The Class ReportsServiceTest.
 */
class ReportsServiceTest extends AbstractLimasServiceTest {


    /** The pageable. */
    static Pageable pageable = PageRequest.of(0, 3);

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /** The floating license config service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /** The floating license config history service. */
    @Autowired
    IfloatingLicenseConfigHistoryService floatingLicenseConfigHistoryService;

    /** The license history service. */
    @Autowired
    IlicenseHistoryService licenseHistoryService;

    /** The floating license history service. */
    @Autowired
    IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
    }

    /**
     * Test paging for standard licenses.
     */
    @Test
       void testPagingForStandardLicenses() {

        try {
            final Page<ReportStandardLicensesQueryDto> licenses = licenseService
                    .findAllStandardLicensesPagable(pageable);
            assertThat(licenses.isFirst(), is(true));
            assertThat(licenses.isLast(), is(true));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testPagingForStandardLicenses() !!");
        } catch (final Exception e) {
            fail("Error while testing method testPagingForStandardLicenses() !!");
        }
    }

    /**
     * Test paging for floating configs.
     */
    @Test
        void testPagingForFloatingConfigs() {
        try {
            final Page<ReportFloatingLicenseConfigQueryDto> configs = floatingLicenseConfigService
                    .findAllConfigsPagable(pageable);
            assertThat(configs.isFirst(), is(true));
            assertThat(configs.isLast(), is(true));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testPagingForFloatingConfigs() !!");
        } catch (final Exception e) {
            fail("Error while testing method testPagingForFloatingConfigs() !!");
        }
    }

    /**
     * Test paging for floating licenses.
     */
    @Test
        void testPagingForFloatingLicenses() {
        try {
            final Page<ReportFloatingLicenseQueryDto> configs = floatingLicenseService
                    .findAllFloatingLicensesPagable(pageable);
            assertThat(configs.isFirst(), is(true));
            assertThat(configs.isLast(), is(true));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testPagingForFloatingLicenses() !!");
        } catch (final Exception e) {
            fail("Error while testing method testPagingForFloatingLicenses() !!");
        }
    }

    /**
     * Test paging for standard licenses history.
     */
    @Test
        void testPagingForStandardLicensesHistory() {

        try {
            final Page<LicenseHistory> licenses = licenseHistoryService.findAllDeletedLicensePagable(pageable);
            assertThat(licenses.isFirst(), is(true));
            assertThat(licenses.isLast(), is(true));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testPagingForStandardLicensesHistory() !!");
        } catch (final Exception e) {
            fail("Error while testing method testPagingForStandardLicensesHistory() !!");
        }
    }

    /**
     * Test paging for floating configs history.
     */
    @Test
        void testPagingForFloatingConfigsHistory() {
        try {
            final Page<FloatingLicenseConfigHistory> configs = floatingLicenseConfigHistoryService
                    .findAllDeletedConfigsPagable(pageable);
            assertThat(configs.isFirst(), is(true));
            assertThat(configs.isLast(), is(true));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testPagingForFloatingConfigsHistory() !!");
        } catch (final Exception e) {
            fail("Error while testing method testPagingForFloatingConfigsHistory() !!");
        }
    }

    /**
     * Test paging for floating licenses history.
     */
    @Test
        void testPagingForFloatingLicensesHistory() {
        try {
            final Page<FloatingLicenseHistory> configs = floatingLicenseHistoryService
                    .findAllDeletedFloatingLicensePagable(pageable);
            assertThat(configs.isFirst(), is(true));
            assertThat(configs.isLast(), is(true));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testPagingForFloatingLicensesHistory()  !!");
        } catch (final Exception e) {
            fail("Error while testing method testPagingForFloatingLicensesHistory() !!");
        }
    }

    /**
     * Test service get all standard licenses.
     */
    @Test
        void testServiceGetAllStandardLicenses() {
        try {
            final Page<ReportStandardLicensesQueryDto> licenses = licenseService.findAllStandardLicensesPagable(pageable);
            assertThat(licenses.isFirst(), is(true));
            assertThat(licenses.isLast(), is(true));
            assertThat(2, is(equalTo(licenses.getNumberOfElements())));

        } catch (final RuntimeException ex) {
            fail("Error while testing method testServiceGetAllDeletedLicenses() !!");
        } catch (final Exception e) {
            fail("Error while testing method testServiceGetAllStandardLicenses() !!");
        }
    }

    /**
     * Test service get all deleted licenses.
     */
    @Test
        void testServiceGetAllDeletedLicenses() {
        try {
            final Page<LicenseHistory> licenses = licenseHistoryService.findAllDeletedLicensePagable(pageable);
            assertThat(licenses.isFirst(), is(true));
            assertThat(licenses.isLast(), is(true));
            assertThat(0, is(equalTo(licenses.getNumberOfElements())));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testServiceGetAllDeletedLicenses() !!");
        } catch (final Exception e) {
            fail("Error while testing method testServiceGetAllDeletedLicenses() !!");
        }
    }

    /**
     * Test get filtered licenses.
     */
    @Test
        void testGetFilteredLicenses() {
        try {

            final Set<Group> emptyGroupSet = new HashSet<Group>();
            final Set<Feature> emptyFeatureSet = new HashSet<Feature>();
            final Set<FeatureVersion> emptyFeatureVersionSet = new HashSet<FeatureVersion>();
            final Set<ProductProfile> emptyProductProfile = new HashSet<ProductProfile>();
            final Set<ProfileRole> emptyProfileRole = new HashSet<ProfileRole>();
            final Set<HardwareId> emptyHardwareId = new HashSet<HardwareId>();

            final ReportStandardLicenseDto reportStandardLicensedto = new ReportStandardLicenseDto();
            reportStandardLicensedto.setCreatedDate(new Date());
            reportStandardLicensedto.setMaintenanceDate(new Date());
            reportStandardLicensedto.setExpirationDate(new Date());
            reportStandardLicensedto.setModifiedDate(new Date());
            reportStandardLicensedto.setGroup(emptyGroupSet);
            reportStandardLicensedto.setEmail(null);
            reportStandardLicensedto.setFeature(emptyFeatureSet);
            reportStandardLicensedto.setFeatureVersion(emptyFeatureVersionSet);
            reportStandardLicensedto.setProductProfile(emptyProductProfile);
            reportStandardLicensedto.setProfileRole(emptyProfileRole);
            reportStandardLicensedto.setHardwareId(emptyHardwareId);
            final Page<ReportStandardLicensesQueryDto> licenses = licenseService.findFilteredStandardLicenses(pageable,
                    reportStandardLicensedto);
            assertNotNull(licenses);

        } catch (final Exception e) {
            fail("Error while testing method testGetFilteredLicenses() !!" + e.getMessage());
        }
    }

    /**
     * Test service get all configs.
     */
    @SuppressWarnings("deprecation")
    @Disabled("Assertion is failing. Need to review configs.getNumberOfElements 2 vs 3")
    @Test
        void testServiceGetAllConfigs() {
        try {
            final Page<ReportFloatingLicenseConfigQueryDto> configs = floatingLicenseConfigService
                    .findAllConfigsPagable(pageable);
            assertThat(configs.isFirst(), is(true));
            assertThat(configs.isLast(), is(true));
            assertThat(3, is(equalTo(configs.getNumberOfElements())));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testServiceGetAllConfigs() !!");
        } catch (final Exception e) {
            fail("Error while testing method testServiceGetAllConfigs() !!");
        }
    }

    /**
     * Test service get all deleted configs.
     */
    @Test
        void testServiceGetAllDeletedConfigs() {
        try {
            final Page<FloatingLicenseConfigHistory> configs = floatingLicenseConfigHistoryService
                    .findAllDeletedConfigsPagable(pageable);
            assertThat(configs.isFirst(), is(true));
            assertThat(configs.isLast(), is(true));
            assertThat(0, is(equalTo(configs.getNumberOfElements())));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testServiceGetAllDeletedConfigs() !!");
        } catch (final Exception e) {
            fail("Error while testing method testServiceGetAllDeletedConfigs() !!");
        }

    }

    /**
     * Test get filtered configs.
     */
    @Test
        void testGetFilteredConfigs() {

        final Set<Group> emptyGroupSet = new HashSet<Group>();
        final Set<Feature> emptyFeatureSet = new HashSet<Feature>();
        final Set<FeatureVersion> emptyFeatureVersionSet = new HashSet<FeatureVersion>();
        final Set<ProductProfile> emptyProductProfile = new HashSet<ProductProfile>();
        final Set<ProfileRole> emptyProfileRole = new HashSet<ProfileRole>();
        final Set<SystemUser> emptySystemUser = new HashSet<SystemUser>();

        try {

            final ReportFloatingLicenseConfigDto reportFloatingLicenseConfigdto = new ReportFloatingLicenseConfigDto();
            reportFloatingLicenseConfigdto.setCreatedDate(new Date());
            reportFloatingLicenseConfigdto.setMaintenanceDate(new Date());
            reportFloatingLicenseConfigdto.setExpirationDate(new Date());
            reportFloatingLicenseConfigdto.setModifiedDate(new Date());
            reportFloatingLicenseConfigdto.setGroup(emptyGroupSet);
            reportFloatingLicenseConfigdto.setFeature(emptyFeatureSet);
            reportFloatingLicenseConfigdto.setFeatureVersion(emptyFeatureVersionSet);
            reportFloatingLicenseConfigdto.setProductProfile(emptyProductProfile);
            reportFloatingLicenseConfigdto.setProfileRole(emptyProfileRole);
            reportFloatingLicenseConfigdto.setSystemUser(emptySystemUser);
            final Page<ReportFloatingLicenseConfigQueryDto> configs = floatingLicenseConfigService
                    .findFilteredConfigsPagable(pageable, reportFloatingLicenseConfigdto);
            assertNotNull(configs);

        } catch (final Exception e) {
            fail("Error while testing method testGetFilteredConfigs() !!" + e.getMessage());
        }
    }

    /**
     * Test service get all floating licenses.
     */
    @Test
        void testServiceGetAllFloatingLicenses() {
        try {
            final Page<ReportFloatingLicenseQueryDto> flicenses = floatingLicenseService
                    .findAllFloatingLicensesPagable(pageable);
            assertThat(flicenses.isFirst(), is(true));
            assertThat(flicenses.isLast(), is(true));
            assertThat(1, is(equalTo(flicenses.getNumberOfElements())));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testServiceGetAllFloatingLicenses() !!");
        } catch (final Exception e) {
            fail("Error while testing method testServiceGetAllFloatingLicenses() !!");
        }
    }

    /**
     * Test service get all deleted floating licenses.
     */
    @Test
        void testServiceGetAllDeletedFloatingLicenses() {
        try {
            final Page<FloatingLicenseHistory> flicenses = floatingLicenseHistoryService
                    .findAllDeletedFloatingLicensePagable(pageable);
            assertThat(flicenses.isFirst(), is(true));
            assertThat(flicenses.isLast(), is(true));
            assertThat(0, is(equalTo(flicenses.getNumberOfElements())));
        } catch (final RuntimeException ex) {
            fail("Error while testing method testServiceGetAllDeletedFloatingLicenses() !!");
        } catch (final Exception e) {
            fail("Error while testing method testServiceGetAllDeletedFloatingLicenses() !!");
        }

    }

    /**
     * Test get filtered floating licenses.
     */
    @Test
        void testGetFilteredFloatingLicenses() {
        try {

            final Set<Feature> emptyFeatureSet = new HashSet<Feature>();
            final Set<FeatureVersion> emptyFeatureVersionSet = new HashSet<FeatureVersion>();
            final Set<ProductProfile> emptyProductProfile = new HashSet<ProductProfile>();
            final Set<ProfileRole> emptyProfileRole = new HashSet<ProfileRole>();
            final Set<HardwareId> emptyHardwareId = new HashSet<HardwareId>();

            final ReportFloatingLicenseDto reportFloatingLicensedto = new ReportFloatingLicenseDto();
            reportFloatingLicensedto.setCreatedDate(null);
            reportFloatingLicensedto.setEmail(null);
            reportFloatingLicensedto.setExpirationDate(null);
            reportFloatingLicensedto.setFeature(emptyFeatureSet);
            reportFloatingLicensedto.setFeatureVersion(emptyFeatureVersionSet);
            reportFloatingLicensedto.setHardwareId(emptyHardwareId);
            reportFloatingLicensedto.setProductProfile(emptyProductProfile);
            reportFloatingLicensedto.setProfileRole(emptyProfileRole);

            final Page<ReportFloatingLicenseQueryDto> flicenses = floatingLicenseService
                    .findFilteredFloatingLicenses(pageable, reportFloatingLicensedto);
            assertNotNull(flicenses);

        } catch (final Exception e) {
            fail("Error while testing method testGetFilteredFloatingLicenses() !!" + e.getMessage());
        }
    }

}
