package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;



/**
 * The Class FLConfigRestInterfaceTest.
 */
class FlConfigRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The floating license config service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /**
     * Test delete.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(4)
    // TODO: This test case needs to be reviewed. Currently failing due to not null constraint on column FL_CONFIG_ID in floating_license
    @Disabled("this test case has been disabled")
     void testDelete() throws Exception {
        final FloatingLicenseConfig config = floatingLicenseConfigService.findAll().get(0);
        mockMvc.perform(
                delete("/limas/api/flconfig/sysuser/" + config.getId()).contentType(contentType))
                .andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test find licenses by expiry.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(1)
     void testFindLicensesByExpiry() throws Exception {
        final String string = "January 2, 2099";
        final ResultActions actions = mockMvc
                .perform(get("/limas/api/flconfig/e/" + string).contentType(contentType))
                .andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("profile_name_for_flcFL_License"));
    }

    /**
     * Test find licenses by maintenance.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(2)
     void testFindLicensesByMaintenance() throws Exception {
        final String string = "January 2, 2099";
        final ResultActions actions = mockMvc
                .perform(get("/limas/api/flconfig/m/" + string).contentType(contentType))
                .andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("profile_name_for_flcFL_License"));
    }

    /**
     * Test find by user id.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(3)
     void testFindByUserId() throws Exception {
        final ResultActions actions = mockMvc
                .perform(get("/limas/api/flconfig/u/" + userRepository.findByEmail("email_fl@test.com").getId())
                        .contentType(contentType))
                .andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("profile_name_for_flcFL_License"));
    }
}
