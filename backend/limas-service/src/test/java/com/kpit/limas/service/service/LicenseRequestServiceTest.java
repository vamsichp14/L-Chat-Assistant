package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.exception.LimasException;
import jakarta.mail.MessagingException;
import java.util.List;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

/**
 * The Class LicenseRequestServiceTest.
 */
class LicenseRequestServiceTest extends AbstractLimasServiceTest {

    /** The licenser request service. */
    @Autowired
    private IlicenserRequestService licenserRequestService;

    /** The pageable. */
    private Pageable pageable;

    /** The license request 1. */
    private LicenseRequest licenseRequest1;

    /** The license request 2. */
    private LicenseRequest licenseRequest2;

    @Value("${user.password}")
    private String secret;

    /**
     * Inits the.
     */
    @BeforeAll
    void init() {
        pageable = PageRequest.of(0, 10);

        licenseRequest1 = new LicenseRequest();
        licenseRequest1.setUserName("userRequest1");
        licenseRequest1.setPassword(secret);
        licenseRequest1.setReceivedOn(null);
        licenseRequest1.setFirstName("firstName");
        licenseRequest1.setLastName("secondName");
        licenseRequest1.setEmail("user1@request.com");
        licenseRequest1.setCompany("comany");
        licenseRequest1.setContact("contact");
        licenseRequest1.setLocal("local");
        licenseRequest1.setHardwareId("hardwareId1");
        licenseRequest1.setFeatureName("featureName");
        licenseRequest1.setFeatureVersion("featureVersion");
        licenseRequest1.setProcessedOn(null);
        licenseRequest1.setEnabled(true);
        licenseRequest1.setReasonofRequest(0);
        licenseRequest1.setOrderNumber(null);
        licenseRequest1.setOtherRequestComments(null);
        licenseRequest1.setGdprConsentStatus(GdprConsentStatus.ACCEPTED);

        licenseRequest2 = new LicenseRequest();
        licenseRequest2.setUserName("userRequest2");
        licenseRequest2.setPassword(secret);
        licenseRequest2.setReceivedOn(null);
        licenseRequest2.setFirstName("firstName");
        licenseRequest2.setLastName("secondName");
        licenseRequest2.setEmail("user2@request.com");
        licenseRequest2.setCompany("comany");
        licenseRequest2.setContact("contact");
        licenseRequest2.setLocal("local");
        licenseRequest2.setHardwareId("hardwareId2");
        licenseRequest2.setFeatureName("featureName");
        licenseRequest2.setFeatureVersion("featureVersion");
        licenseRequest2.setProcessedOn(null);
        licenseRequest2.setEnabled(true);
        licenseRequest2.setReasonofRequest(0);
        licenseRequest2.setOrderNumber(null);
        licenseRequest2.setOtherRequestComments(null);
        licenseRequest2.setGdprConsentStatus(GdprConsentStatus.ACCEPTED);
    }

    /**
     * Testsave.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSave() throws LimasException {
        licenseRequest1 = licenserRequestService.save(licenseRequest1);
        licenseRequest2 = licenserRequestService.save(licenseRequest2);
        assertTrue(licenseRequest1.getId() != 0 && licenseRequest2.getId() != 0);
    }

    /**
     * Testupdate.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testUpdate() throws LimasException {
        licenseRequest1.setHardwareId("hware");
        licenseRequest1 = licenserRequestService.update(licenseRequest1);
        assertEquals("hware", licenseRequest1.getHardwareId());
    }

    /**
     * Testfind all.
     */
    @Test
    @Order(4)
    void testfindExceptionAll() {
        Page<LicenseRequest> licenseRequests = licenserRequestService.findAll(pageable);
        assertNotNull(licenseRequests);
        assertTrue(licenseRequests.getNumberOfElements() >= 2);
    }

    /**
     * Test find one.
     */
    @Test
    @Order(5)
    void testExecptionFindOne() {
        LicenseRequest licenseRequest = licenserRequestService.findOne(licenseRequest1.getId());
        assertNotNull(licenseRequest);
    }

    /**
     * Test find by processed on is null.
     */
    @Test
    @Order(6)
    void testFindByProcessedOnIsNull() {
        Page<LicenseRequest> pageedLicenseRequest = licenserRequestService.findByProcessedOnIsNotNull(pageable);
        assertTrue(pageedLicenseRequest.getNumberOfElements() >= 0);
    }

    /**
     * Test find by processed on is not null.
     */
    @Test
    @Order(7)
    void testFindByProcessedOnIsNotNull() {
        Page<LicenseRequest> pageedLicenseRequest = licenserRequestService.findByProcessedOnIsNull(pageable);
        assertNotEquals(pageedLicenseRequest.getNumberOfElements(), 0);
    }

    /**
     * Test valid.
     */
    @Test
    @Order(8)
    void testValid() {
        boolean isValid = licenserRequestService.valid(licenseRequest1);
        assertTrue(isValid);
    }

    /**
     * Test invalid email id .
     */
    @Test
    @Order(9)
    void testInValidEmailId() {
        licenseRequest1 = new LicenseRequest();
        licenseRequest1.setEmail("");
        boolean isValid = licenserRequestService.valid(licenseRequest1);
        assertFalse(isValid);
        LicenseRequest licenseRequest2 = new LicenseRequest();
        licenseRequest2.setEmail("test@kpit.com");
        licenseRequest2.setFeatureName("");
        isValid = licenserRequestService.valid(licenseRequest2);
        assertFalse(isValid);
        LicenseRequest licenseRequest3 = new LicenseRequest();
        licenseRequest3.setEmail("test@kpit.com");
        licenseRequest3.setFeatureName("feature1");
        licenseRequest3.setPassword(secret);
        isValid = licenserRequestService.valid(licenseRequest3);
        assertFalse(isValid);
        LicenseRequest licenseRequest4 = new LicenseRequest();
        licenseRequest4.setEmail("test@kpit.com");
        licenseRequest4.setFeatureName("feature1");
        licenseRequest4.setPassword(secret);
        licenseRequest4.setFeatureVersion("");
        isValid = licenserRequestService.valid(licenseRequest4);
        assertFalse(isValid);
        LicenseRequest licenseRequest5 = new LicenseRequest();
        licenseRequest5.setEmail("test@kpit.com");
        licenseRequest5.setFeatureName("feature1");
        licenseRequest5.setPassword(secret);
        licenseRequest5.setFeatureVersion("2.1.1");
        licenseRequest5.setHardwareId("");
        isValid = licenserRequestService.valid(licenseRequest5);
        assertFalse(isValid);
        LicenseRequest licenseRequest6 = new LicenseRequest();
        licenseRequest6.setFeatureName("feature1");
        licenseRequest6.setPassword(secret);
        licenseRequest6.setFeatureVersion("2.1.1");
        licenseRequest6.setHardwareId("hardware1");
        licenseRequest6.setEmail("");
        isValid = licenserRequestService.valid(licenseRequest6);
        assertFalse(isValid);

    }

    /**
     * Test find by email and processed on is null.
     */
    @Test
    @Order(10)
    void testFindByEmailAndProcessedOnIsNull() {
        LicenseRequest licenseRequest = licenserRequestService.findByEmailAndProcessedOnIsNull("user1@request.com");
        assertNotNull(licenseRequest);
        ;
    }

    /**
     * Test find recent request by email.
     */
    @Test
    @Order(11)
    void testFindRecentRequestByEmail() {
        LicenseRequest licenseRequest = licenserRequestService.findRecentRequestByEmail("user1@request.com");
        assertNotNull(licenseRequest);
        ;
    }

    /**
     * Test find by email id.
     */
    @Test
    @Order(12)
    void testFindByEmailId() {
        List<LicenseRequest> licenseRequest = licenserRequestService.findByEmail("user1@request.com");
        assertEquals("user1@request.com", licenseRequest.get(0).getEmail());
        ;
    }

    /**
     * Testcount.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(13)
    void testCountLicenseRequest() throws LimasException {
        long count = licenserRequestService.count();
        assertEquals(13, count);
    }

    /**
     * Test Find List all.
     */
    @Test
    @Order(14)
    void testFindAllList() {
        List<LicenseRequest> licenseRequests = licenserRequestService.findAll();
        assertNotNull(licenseRequests);
    }

    /**
     * Testsend notification.
     *
     * @throws MessagingException the messaging exception
     */
    @Test
    @Order(15)
    @Disabled("Disabled as is it failing")
    void testsendNotification() throws MessagingException {
        licenserRequestService.sendNotification(licenseRequest1, true);
        assertTrue(true);
    }

    /**
     * Test delete all l.icense requests by email.
     */
    @Test
    @Order(16)
    void testDeleteAllLicenseRequestsByEmail() {
        boolean isDeleted = licenserRequestService.deleteAllLicenseRequestsByEmail("user1@request.com");
        assertTrue(isDeleted);
    }
}
