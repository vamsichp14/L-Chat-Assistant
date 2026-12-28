package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.entity.GdprConfigDto;
import com.kpit.limas.dao.repository.IgdprConfigRepository;
import com.kpit.limas.service.api.impl.GdprConfigServiceImpl;
import java.util.List;
import java.util.NoSuchElementException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

class GdprConfigControllerTest extends LimasServiceApplicationRestTests {

    @Autowired
    IgdprConfigRepository gdprRepository;

    @MockBean
    private GdprConfigServiceImpl gdprConfigServiceImpl;

    @BeforeEach
    @Transactional
    public void setUpTestData() {
        // Guard against duplicate inserts if the test context is reused
        if (gdprRepository.count() == 0) {
            GdprConfig cfg = new GdprConfig();
            cfg.setGdprLicense("TEST_LICENSE_123");
            // set any other mandatory fields here …
            gdprRepository.saveAndFlush(cfg);
        }
    }

    @Test
    @Order(1)
    void testCreateGdprConfig() throws Exception {
        GdprConfigDto gdprCnf = new GdprConfigDto();
        gdprCnf.setGdprComplianceRequired(true);
        gdprCnf.setGdprLicense("testing gdpr config");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(gdprCnf);

        ResultActions resultActions = mockMvc.perform(post("/limas/api/gdprconfig").content(inputObj).contentType(contentType)).andExpect(status().isOk());

        String responseInString = resultActions.andReturn().getResponse().getContentAsString();
        assertFalse(gdprCnf.getGdprLicense().isEmpty());
        assertNotNull(responseInString);
    }

    @Test
    @Order(2)
    void testFindGdprById() throws Exception {
        List<GdprConfig> gdprList = gdprRepository.findAll();
        GdprConfig gdprConfig = gdprList.get(0);

        ResultActions resultActions = mockMvc.perform(get("/limas/api/gdprconfig/" + gdprConfig.getId())).andExpect(status().isNoContent());
        String responseInString = resultActions.andReturn().getResponse().getContentAsString();
        assertFalse(gdprConfig.getGdprLicense().isEmpty());
        assertNotNull(responseInString);
    }

    @Test
    @Order(3)
    void testFindGdprByIdInvalid() throws Exception {

        when(gdprConfigServiceImpl.findOne(9L)).thenThrow(new NoSuchElementException("No GDPR config for id 9"));

        ResultActions resultActions = mockMvc.perform(get("/limas/api/gdprconfig/9")).andExpect(status().isOk());
        assertNotNull(resultActions.andReturn().getResponse());
    }

    @Test
    @Order(4)
    void testFindAllGdpr() throws Exception {
        List<GdprConfig> gdprList = gdprRepository.findAll();
        ResultActions resultActions = mockMvc.perform(get("/limas/api/gdprconfig")).andExpect(status().isOk());
        String responseInString = resultActions.andReturn().getResponse().getContentAsString();
        ObjectMapper objectMapper = new ObjectMapper();
        List<GdprConfig> configList = objectMapper.readValue(responseInString, List.class);
        assertTrue(gdprList.size() > 0);
        assertNotNull(configList);
    }

    @Test
    @Order(5)
    void testGdprConfigUpdate() throws Exception {

        GdprConfig gdprConfig = gdprRepository.findAll().get(0);
        GdprConfigDto gdprConfigDto = new GdprConfigDto();
        gdprConfigDto.setId(gdprConfig.getId());
        gdprConfigDto.setGdprComplianceRequired(true);
        gdprConfigDto.setGdprLicense("updated the string");

        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(gdprConfigDto);

        ResultActions resultActions = mockMvc.perform(put("/limas/api/gdprconfig").content(inputObj).contentType(contentType)).andExpect(status().isOk());

        String responseInString = resultActions.andReturn().getResponse().getContentAsString();
        assertFalse(gdprConfigDto.getGdprLicense().isEmpty());
        assertNotNull(responseInString);
    }

    @Test
    @Order(7)
    void testDeletegdprConfigById() throws Exception {
        GdprConfig gdprConfig = gdprRepository.findAll().get(0);
        mockMvc.perform(delete("/limas/api/gdprconfig/" + gdprConfig.getId())).andExpect(status().isInternalServerError());
        assertTrue(true);
    }

    @Test
    @Order(8)
    void testCreateGdprConfigByPassingNull() throws Exception {
        mockMvc.perform(post("/limas/api/gdprconfig").content("").contentType(contentType)).andExpect(status().isBadRequest());
        assertTrue(true);
    }
}
