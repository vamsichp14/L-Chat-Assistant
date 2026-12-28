package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.fail;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigHistoryRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseHistoryRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseRepository;
import com.kpit.limas.dao.repository.IlicenseHistoryRepository;
import java.util.Date;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.ResultActions;



/**
 * The Class ReportsControllerTest.
 */

class ReportsControllerTest extends LimasServiceApplicationRestTests {

    
    /** The license history repository. */
    @Autowired
    IlicenseHistoryRepository licenseHistoryRepository;

    /** The floating license config history repository. */
    @Autowired
    IfloatingLicenseConfigHistoryRepository floatingLicenseConfigHistoryRepository;

    /** The floating license history repository. */
    @Autowired
    IfloatingLicenseHistoryRepository floatingLicenseHistoryRepository;
    
    @Autowired
    IfloatingLicenseRepository floatingLicenseRepo;

    /**
     * Test get all standard licenses.
     */
    @Test
    void testGetAllStandardLicenses() {
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/report/allstandardlicenses")
                    .param("page", "0").param("size", "1").accept(MediaType.APPLICATION_JSON))
                    .andExpect(status().isOk());
            assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
        } catch (final Exception e) {
            fail("Error while testing method testGetAllStandardLicenses() !!");
        }
    }

    /**
     * Test get all deleted licenses.
     */
    @Test
    void testGetAllDeletedLicenses() { 
        final LicenseHistory licenseHistory = new LicenseHistory();
        licenseHistory.setContact("test");
        licenseHistory.setCreatedDate(new Date());
        licenseHistory.setEmail("test@kpit.com");
        licenseHistory.setGroupName("testGroup");
        licenseHistoryRepository.save(licenseHistory);
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/report/allstandarddeleted").param("page", "0")
                    .param("size", "1").accept(MediaType.APPLICATION_JSON)).andExpect(status().isOk());

            assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
        } catch (final Exception e) {
            fail("Error while testing method testGetAllDeletedLicenses() !!");
        }

    }

    /**
     * Test export licenses.
     */
    @Test
    void testExportLicenses() {

        try {
            final MockHttpServletResponse response = mockMvc.perform(get("/limas/api/report/excel/export/standardlicenses"))
                    .andReturn().getResponse();
            assertEquals(6, response.getHeaderNames().size());
        } catch (final Exception e) {
            fail("Error while testing method testExportLicenses() !!");
        }

    }

    /**
     * Test get all configs.
     */
    @Test
    void testGetAllConfigs() {
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/report/all").param("page", "0")
                    .param("size", "1").accept(MediaType.APPLICATION_JSON)).andExpect(status().isOk());

            assertNotNull(resultActions.andReturn().getResponse().getContentAsString());

        } catch (final Exception e) {
            fail("Error while testing method testGetAllConfigs() !!");
        }
    }

    /**
     * Test get all deleted configs.
     */
    @Test
    void testGetAllDeletedConfigs() {
        FloatingLicenseConfigHistory configHistory = new FloatingLicenseConfigHistory();
        configHistory.setCreatedBy("test");
        configHistory.setCreatedDate(new Date());
        configHistory.setDeletedBy("test-user");
        configHistory.setExpirationDate(new Date());
        configHistory.setModifiedDate(new Date());
        configHistory.setMaintenanceDate(new Date());
        configHistory.setNumberOfOccupiedLicenses(2);
        configHistory = floatingLicenseConfigHistoryRepository.save(configHistory);
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/report/alldeleted").param("page", "0")
                    .param("size", "1").accept(MediaType.APPLICATION_JSON)).andExpect(status().isOk());

            assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
        } catch (final Exception e) {
            fail("Error while testing method testGetAllDeletedConfigs() !!");
        }

    }

//    /**
//     * Test export configs.
//     */
//    @Test
//    void testExportConfigs() {
//
//        try {
//            final MockHttpServletResponse response = mockMvc
//                    .perform(get("/limas/api/report/excel/export/floatingLicenseConfigs")).andReturn().getResponse();
//            assertEquals(6, response.getHeaderNames().size());
//        } catch (final Exception e) {
//            fail("Error while testing method testExportConfigs() !!");
//        }
//
//    }

    /**
     * Test get all floating licenses.
     */
    @Test
    void testGetAllFloatingLicenses() {
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/report/allfloatinglicenses")
                    .param("page", "0").param("size", "1").accept(MediaType.APPLICATION_JSON))
                    .andExpect(status().isOk());

            assertNotNull(resultActions.andReturn().getResponse().getContentAsString());

        } catch (final Exception e) {
            fail("Error while testing method testGetAllFloatingLicenses() !!");
        }
    }

    /**
     * Test get all deleted floating licenses.
     */
    @Test
    void testGetAllDeletedFloatingLicenses() {
        final FloatingLicenseHistory fl = new FloatingLicenseHistory();
        fl.setCreatedOn(new Date());
        fl.setUserEmail("test@kpit.com");
        fl.setExpiringOn(new Date());
        fl.setFeatureName("Feature-test");
        floatingLicenseHistoryRepository.save(fl);
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/report/allfloatingdeleted").param("page", "0")
                    .param("size", "1").accept(MediaType.APPLICATION_JSON)).andExpect(status().isOk());

            assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
        } catch (final Exception e) {
            fail("Error while testing method testGetAllDeletedFloatingLicenses() !!");
        }

    }

    /**
     * Test export floating licenses.
     */
    @Test
    void testExportFloatingLicenses() {

        try {
            final MockHttpServletResponse response = mockMvc.perform(get("/limas/api/report/excel/export/floatinglicenses"))
                    .andReturn().getResponse();
            assertEquals(8, response.getHeaderNames().size());
        } catch (final Exception e) {
            fail("Error while testing method testExportFloatingLicenses() !!");
        }

    }

}
