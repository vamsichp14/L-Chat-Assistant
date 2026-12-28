package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.service.api.IhardwareIdService;
import com.kpit.limas.service.exception.LimasException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class HardwareIdControllerTest.
 */
class HardwareIdControllerTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(HardwareIdControllerTest.class);

    /** The hardware id service. */
    @Autowired
    IhardwareIdService hardwareIdService;

    /**
     * Testfind search hardware ids list.
     */
    @Test
     void testfindSearchHardwareIdsList() {
        ResultActions actions;
        try {
            actions = mockMvc.perform(get("/limas/api/hardwareId/search?searchHardwareIdString=12345")
                    .contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("12345"));
        } catch (Exception e) {
            LOGGER.error("Exception in HardwareIdControllerTest:testfindSearchHardwareIdsList(): {}", e.getMessage());
        }

    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        try {
            User user1 = userService.save(new User("firstName", "lastName", "email1@kpit.com", "company", "contact",
                    "local", "password", groupRepository.findAll().get(0), null, null, true, null));
            HardwareId hardwareId1 = new HardwareId("12345", "details", user1, null);
            hardwareIdService.save(hardwareId1);
        } catch (LimasException e) {
            LOGGER.error("Exception in HardwareIdControllerTest:init(): {}", e.getMessage());
        }
    }

}
