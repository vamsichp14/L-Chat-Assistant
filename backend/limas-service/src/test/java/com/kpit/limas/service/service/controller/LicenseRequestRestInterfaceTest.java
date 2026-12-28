package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.exception.LimasException;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class LicenseRequestRestInterfaceTest.
 */
class LicenseRequestRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseRequestRestInterfaceTest.class);

    /** The secret. */
    @Value("${user.password}")
    private String secret;

    /** The licenserequest service. */
    @Autowired
    IlicenserRequestService licenserequestService;

    LicenseRequest licenseRequestPending = new LicenseRequest();

    /** The path. */
    String path = "/limas/api/request";

    /**
     * Test find all.
     */
    @Test
    void testFindAll() {
        ResultActions resultActions;
        try {
            resultActions = mockMvc.perform(get(path)).andExpect(status().isOk());
            assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains("userName-request11"));
        } catch (Exception e) {
            LOGGER.error("Exception in testFindAll: {}", e.getMessage());
        }
    }

    /**
     * Test find all paged.
     */
    @Test
    void testFindAllPaged() {

        try {
            ResultActions resultActions = mockMvc.perform(get(path + "?page=0&size=10")).andExpect(status().isOk());
            assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains("userNameRequest1"));
            assertFalse(resultActions.andReturn().getResponse().getContentAsString().contains("userName-Request11"));

        } catch (Exception e) {
            LOGGER.error("Exception in testFindAllPaged :{}", e.getMessage());
        }
    }

    /**
     * Test create.
     */
    @Test
    @Disabled("No action taken as test case is already disabled")
    void testCreate() {

        LicenseRequest licenseRequest = new LicenseRequest();
        licenseRequest.setUserName("userName-request12");
        licenseRequest.setPassword(secret);
        licenseRequest.setReceivedOn(null);
        licenseRequest.setFirstName("firstName");
        licenseRequest.setLastName("secondName");
        licenseRequest.setEmail("email-request12@kpit.com");
        licenseRequest.setCompany("comany");
        licenseRequest.setContact("contact");
        licenseRequest.setLocal("local");
        licenseRequest.setHardwareId("hardwareId");
        licenseRequest.setFeatureName("featureName");
        licenseRequest.setFeatureVersion("featureVersion");
        licenseRequest.setProcessedOn(null);
        licenseRequest.setEnabled(true);
        licenseRequest.setReasonofRequest(0);
        licenseRequest.setOrderNumber(null);
        licenseRequest.setOtherRequestComments(null);
        licenseRequest.setGdprConsentStatus(GdprConsentStatus.ACCEPTED);
        try {
            String request = json(licenseRequest);
            ResultActions resultActions = mockMvc.perform(post(path).content(request).contentType(contentType)).andExpect(status().isCreated());
            assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains("userName-request12"));
            assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains("email-request12@kpit.com"));
        } catch (Exception e) {
            LOGGER.error("Exception in testFindAllPaged :{} ", e.getMessage());
        }
    }

    @Test
    void testFindLicenseRequestById() throws Exception {

        LicenseRequest lrq = licenserequestService.findAll().get(0);
        ResultActions resultActions = mockMvc.perform(get(path + "/" + lrq.getId()).contentType(contentType)).andExpect(status().isOk());
        assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains(lrq.getEmail()));
    }

    @ParameterizedTest
    @MethodSource("statusOnlyEndpoints")
    void testStatusOnlyEndpoints(String endpoint, org.springframework.http.HttpStatus expectedStatus) throws Exception {
        mockMvc.perform(get(endpoint).contentType(contentType)).andExpect(status().is(expectedStatus.value()));
    }

    @Test
    void testFindPendingLicenseRequestByEmail() throws Exception {
        licenseRequestPending.setUserName("userName-rutuja");
        licenseRequestPending.setPassword(secret);
        licenseRequestPending.setReceivedOn(null);
        licenseRequestPending.setFirstName("rutuja");
        licenseRequestPending.setLastName("kayat");
        licenseRequestPending.setEmail("rutuja.kayat3569@kpit.com");
        licenseRequestPending.setCompany("comany");
        licenseRequestPending.setContact("contact");
        licenseRequestPending.setLocal("local");
        licenseRequestPending.setHardwareId("hardwareId");
        licenseRequestPending.setFeatureName("featureName");
        licenseRequestPending.setFeatureVersion("featureVersion");
        licenseRequestPending.setProcessedOn(null);
        licenseRequestPending.setEnabled(true);
        licenseRequestPending.setReasonofRequest(0);
        licenseRequestPending.setOrderNumber(null);
        licenseRequestPending.setOtherRequestComments(null);
        licenseRequestPending.setGdprConsentStatus(GdprConsentStatus.ACCEPTED);
        licenseRequestPending = licenserequestService.save(licenseRequestPending);
        ResultActions resultActions = mockMvc.perform(get(path + "/pending/" + licenseRequestPending.getEmail()).contentType(contentType)).andExpect(status().isOk());
        assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains(licenseRequestPending.getEmail()));
    }

    @Test
    void testFindPendingLicenseRequestByEmailInvalid() throws Exception {

        mockMvc.perform(get(path + "/pending/" + "testing@gmail.comin").contentType(contentType)).andExpect(status().isNoContent());
        assertTrue(true);
    }

    /**
     * Test update api.
     */
    @Test
    void testUpdateApi() {

        LicenseRequest licenseRequest = licenserequestService.findByEmail("email-request1@kpit.com").get(0);
        licenseRequest.setEnabled(true);
        SystemUser systemUser = systemUserService.findByEmail("superuser@mail.com");
        licenseRequest.setSystemUser(systemUser);
        try {
            String sysUser = json(licenseRequest);
            ResultActions resultActions;
            resultActions = mockMvc.perform(put(path).content(sysUser).contentType(contentType)).andExpect(status().isCreated());
            assertTrue(resultActions.andReturn().getResponse().getContentAsString().contains(systemUser.getEmail()));
        } catch (Exception e) {
            LOGGER.error("Exception in testUpdateApi :{} ", e.getMessage());
        }

    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        try {
            licenserequestService.save(createLicense("userName-request1", "email-request1@kpit.com"));
            licenserequestService.save(createLicense("userName-request2", "email-request2@kpit.com"));
            licenserequestService.save(createLicense("userName-request3", "email-request3@kpit.com"));
            licenserequestService.save(createLicense("userName-request4", "email-request4@kpit.com"));
            licenserequestService.save(createLicense("userName-request5", "email-request5@kpit.com"));
            licenserequestService.save(createLicense("userName-request6", "email-request6@kpit.com"));
            licenserequestService.save(createLicense("userName-request7", "email-request7@kpit.com"));
            licenserequestService.save(createLicense("userName-request8", "email-request8@kpit.com"));
            licenserequestService.save(createLicense("userName-request9", "email-request9@kpit.com"));
            licenserequestService.save(createLicense("userName-request10", "email-reques10@kpit.com"));
            licenserequestService.save(createLicense("userName-request11", "email-request11@kpit.com"));

        } catch (LimasException ex) {
            LOGGER.error("Exception in LicenseRequestRestInterfaceTest() :{}", ex.getMessage());
        }
    }

    /**
     * Creates the license.
     *
     * @param userName the user name
     * @param email    the email
     * @return the license request
     */
    private LicenseRequest createLicense(String userName, String email) {
        LicenseRequest licenseRequest = new LicenseRequest();
        licenseRequest.setUserName(userName);
        licenseRequest.setPassword(secret);
        licenseRequest.setReceivedOn(null);
        licenseRequest.setFirstName("firstName");
        licenseRequest.setLastName("secondName");
        licenseRequest.setEmail(email);
        licenseRequest.setCompany("comany");
        licenseRequest.setContact("contact");
        licenseRequest.setLocal("local");
        licenseRequest.setHardwareId("hardwareId");
        licenseRequest.setFeatureName("featureName");
        licenseRequest.setFeatureVersion("featureVersion");
        licenseRequest.setProcessedOn(null);
        licenseRequest.setEnabled(true);
        licenseRequest.setReasonofRequest(0);
        licenseRequest.setOrderNumber(null);
        licenseRequest.setOtherRequestComments(null);
        licenseRequest.setGdprConsentStatus(GdprConsentStatus.ACCEPTED);
        return licenseRequest;
    }

    private static Stream<Arguments> statusOnlyEndpoints() {
        return Stream.of(
                Arguments.of("/limas/api/request/3569", org.springframework.http.HttpStatus.OK),
                Arguments.of("/limas/api/request/processed?page=0&size=10", org.springframework.http.HttpStatus.OK),
                Arguments.of("/limas/api/request/pending?page=0&size=10", org.springframework.http.HttpStatus.OK));
    }

}
