package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import java.io.UnsupportedEncodingException;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class LicenseRestInterfaceTest.
 */
class LicenseRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseRestInterfaceTest.class);

    /** The feature repository. */
    @Autowired
    IfeatureRepository featureRepository;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /** The hardware id repository. */
    @Autowired
    IhardwareIdRepository hardwareIdRepository;

    /** The feature version repository. */
    @Autowired
    IfeatureVersionRepository featureVersionRepository;

    /**
     * Test find licenses by user.
     */
    @Test
    @Disabled("This api is removed")
    void testFindLicensesByUser() {
        User user = userService.findByEmail("email@test.com1");
        ResultActions actions;
        try {
            actions = mockMvc.perform(get("/limas/api/license/" + user.getId()).contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("1234"));
        } catch (Exception e) {
            LOGGER.error("Exception in LicenseRestInterfaceTest : testFindLicensesByUser(): {}", e.getMessage());
        }
    }

    /**
     * Test find licenses by expiry.
     */
    @Test
    void testFindLicensesByExpiry() {
        String string = "January 2, 2099";
        try {
            validateLicense("/limas/api/license/e/", string);
        } catch (Exception e) {
            LOGGER.error("Exception in LicenseRestInterfaceTest : testFindLicensesByExpiry(): {}", e.getMessage());
        }
    }

    private void validateLicense(String url, String parameter) throws Exception, UnsupportedEncodingException {
        ResultActions actions;
        actions = mockMvc.perform(get(url + parameter).contentType(contentType)).andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Mocak-ProfileRoleA-license"));
    }

    /**
     * Test find licenses by expiry pagable.
     */
    @Test
    @Disabled("this test case has been disabled")
    void testFindLicensesByExpiryPagable() {
        String string = "January 2, 2099";
        try {
            validateLicense("/limas/api/license/e/1/2", string);
        } catch (Exception e) {
            LOGGER.error("Exception in LicenseRestInterfaceTest : testFindLicensesByExpiryPagable(): {}", e.getMessage());
        }
    }

    /**
     * Test find licenses by maintenance.
     */
    @Test
    void testFindLicensesByMaintenance() {
        String string = "January 2, 2099";
        try {
            validateLicense("/limas/api/license/m/", string);
        } catch (Exception e) {
            LOGGER.error("Exception in LicenseRestInterfaceTest : testFindLicensesByMaintenance(): {}", e.getMessage());
        }
    }

    /**
     * Test find licenses by maintenance pagable.
     */
    @Test
    void testFindLicensesByMaintenancePagable() {
        String string = "January 2, 2099";
        try {
            validateLicense("/limas/api/license/m/", string);
        } catch (Exception e) {
            LOGGER.error("Exception in LicenseRestInterfaceTest : testFindLicensesByMaintenancePagable(): {}", e.getMessage());
        }
    }

    /**
     * Test feature authorization validation.
     */
    @Test
    @Disabled("this test case has been disabled")
    void testFeatureAuthorizationValidation() {
        FeatureAuthorizationRequestDto frequestDto = new FeatureAuthorizationRequestDto("email@test.com1", "1234", "mock.feature.5", "5.011.011");
        try {
            String contextJson = json(frequestDto);
            ResultActions actions;
            actions = mockMvc.perform(post("/limas/api/license/featureauthorization").content(contextJson).contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("mock.feature.5"));

        } catch (Exception e) {
            LOGGER.error("Exception in LicenseRestInterfaceTest : testFeatureAuthorizationValidation(): {}", e.getMessage());
        }
    }
}
