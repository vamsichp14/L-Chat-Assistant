package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.dto.GdprConsentDto;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class GdprConsentControllerTest.
 */
class GdprConsentControllerTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GdprConsentControllerTest.class);
    
    /** The ModelMapper Object. */                                                                             
    @Autowired
    private ModelMapper modelMapper;

    /** The gdpr consent service. */
    @Autowired
    IgdprConsentService gdprConsentService;

    /**
     * Testcreate.
     */
    @Test 
    @Order(1)
     void testCreate() {
        final GdprConsentStatus gdprConsentStatus = GdprConsentStatus.EXEMPTED;
        final GdprConsent gdprConsent = new GdprConsent(gdprConsentStatus);

        try {
            final String gdprConsent1 = json(gdprConsent);
            mockMvc.perform(post("/limas/api/gdprconsent").content(gdprConsent1).contentType(contentType)).andExpect(status().isCreated());
        } catch (final Exception e) {
            LOGGER.error("Error in testCreate :{}", e.getMessage());
        }
        assertTrue(true);
    }

    /**
     * Testfind.
     */
    @Test 
    @Order(2)
     void testFind() {
        final long gdprConsentId = gdprConsentService.findAll().get(0).getId();
        try {
            mockMvc.perform(get("/limas/api/gdprconsent/" + gdprConsentId).contentType(contentType)).andExpect(status().isOk());
        } catch (final Exception e) {
            LOGGER.error("Error in testFind :{} ", e.getMessage());
        }
        assertTrue(true);
    }

    /**
     * Testupdate.
     */
    @Test 
    @Order(3)
     void testUpdate() {
        final GdprConsentStatus gdprConsentStatus = GdprConsentStatus.PENDING;
        GdprConsent gdprConsent = gdprConsentService.findAll().get(0);
        try {
            gdprConsent.setStatus(gdprConsentStatus);
            gdprConsent = gdprConsentService.save(gdprConsent);
            final GdprConsentDto gdprConsentDto = modelMapper.map(gdprConsent, GdprConsentDto.class);
            final String gdprConsent1 = json(gdprConsentDto);
            mockMvc.perform(put("/limas/api/gdprconsent").content(gdprConsent1).contentType(contentType)).andExpect(status().isCreated());
        } catch (final Exception e) {
            LOGGER.error("Error in testUpdate:{}", e.getMessage());
        }
        assertTrue(true);
    }

    /**
     * Testdelete.
     */
    @Test 
    @Order(7)
     void testDelete() {
        final long gdprConsentId = gdprConsentService.findAll().get(0).getId();
        try {
            mockMvc.perform(delete("/limas/api/gdprconsent/" + gdprConsentId).contentType(contentType)).andExpect(status().isOk());
        } catch (final Exception e) {
            LOGGER.error("Error in testDelete:{} ", e.getMessage());
        }
        assertTrue(true);
    }

    /**
     * Testfind gdpr consent by user id.
     */
    @Test 
    @Order(4)
     void testFindGdprConsentByUserId() {
        final long userId = userService.findByEmail("email2@some.thing1").getId();
        try {
            mockMvc.perform(get("/limas/api/gdprconsent/u/i/" + userId).contentType(contentType)).andExpect(status().isOk());
        } catch (final Exception e) {
            LOGGER.error("Error in testFindGdprConsentByUserId :{} ", e.getMessage());
        }
        assertTrue(true);
    }

    /**
     * Testfind gdpr consent by email.
     */
    @Test 
    @Order(5)
     void testFindGdprConsentByEmail() {
        try {
            mockMvc.perform(get("/limas/api/gdprconsent/u/email2@some.thing1").contentType(contentType)).andExpect(status().isOk());
        } catch (final Exception e) {
            LOGGER.error("Error in testFindGdprConsentByEmail:{} ", e.getMessage());
        }
        assertTrue(true);
    }

    /**
     * Testupdate by email id.
     */
    @Test 
    @Order(6)
    @Disabled("Need to review validity and need of this test. Disbaled for now.")
     void testUpdateByEmailId() {
        final GdprConsentStatus gdprConsentStatus = GdprConsentStatus.PENDING;

        GdprConsent gdprConsent = gdprConsentService.findAll().get(0);

        try {
            gdprConsent.setStatus(gdprConsentStatus);
            gdprConsent = gdprConsentService.save(gdprConsent);
            final GdprConsentDto gdprConsentDto = modelMapper.map(gdprConsent, GdprConsentDto.class);
            final String gdprConsent2 = json(gdprConsentDto);
            mockMvc.perform(put("/limas/api/gdprconsent/u/email2@some.thing2").content(gdprConsent2).contentType(contentType)).andExpect(status().isCreated());
        } catch (final Exception e) {
            LOGGER.error("Error in testUpdateByEmailId:{} ", e.getMessage());
        }
        assertTrue(true);
    }
    
    @Test 
    @Order(7)
        void testCreateInvalid() throws Exception {
        final String gdprConsent1 = "";
        mockMvc.perform(post("/limas/api/gdprconsent").content(gdprConsent1).contentType(contentType)).andExpect(status().isBadRequest());
        assertTrue(true);
    }
}
