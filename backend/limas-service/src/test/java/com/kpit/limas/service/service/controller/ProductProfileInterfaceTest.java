package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.dto.ProductProfileDto;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class ProductProfileInterfaceTest.
 */
class ProductProfileInterfaceTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ProductProfileInterfaceTest.class);

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The service. */
    @Autowired
    IproductProfileService service;

    /**
     * Test create api.
     */
    @Test
    @Order(1)
    void testCreateApi() {

        ProductProfile productProfile = new ProductProfile("Testcase Profile", null, null, null);

        try {
            String contextJson = json(productProfile);
            ResultActions actions;
            actions = mockMvc.perform(post("/limas/api/profiles").content(contextJson).contentType(contentType)).andExpect(status().isCreated());
            String string = actions.andReturn().getResponse().getContentAsString();
            assertTrue(string.contains("Testcase Profile"));
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testCreateApi(): {}", e.getMessage());
        }

    }

    /**
     * Test find all.
     */
    @Test
    @Order(2)
    void testFindAll() {
        ResultActions actions;
        try {
            actions = mockMvc.perform(get("/limas/api/profiles").contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Mock-Profile"));
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testFindAll(): {}", e.getMessage());
        }

    }

    /**
     * Test find by id.
     */
    @Test
    @Order(3)
    void testFindById() {
        ResultActions actions;
        try {
            actions = mockMvc.perform(get("/limas/api/profiles/1").contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Mock-Profile"));
            assertFalse(actions.andReturn().getResponse().getContentAsString().contains("Mock-Profile1"));
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testFindById(): {}", e.getMessage());
        }

    }

    /**
     * Test update.
     */
    @Test
    @Order(4)
    void testUpdate() {
        ProductProfile productProfile = service.findByName("Mock-Profile-7");
        productProfile.setName("Update check");

        try {
            ProductProfileDto productProfileDto = modelMapper.map(productProfile, ProductProfileDto.class);
            String contextJson = json(productProfileDto);
            ResultActions actions;
            actions = mockMvc.perform(put("/limas/api/profiles").content(contextJson).contentType(contentType)).andExpect(status().isOk());
            String string = actions.andReturn().getResponse().getContentAsString();
            assertTrue(string.contains("Update check"));
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testUpdate(): {}", e.getMessage());
        }

    }

    @Test
    @Order(5)
    void testAddfeatureToProfile() {
        ProfileFeatureContext profileFeatureContext = new ProfileFeatureContext();
        ProductProfile productProfile = service.findByName("Update check");
        Feature feature = featureService.findAll().get(0);

        profileFeatureContext.setFeatureId(feature.getId());
        profileFeatureContext.setProfileId(productProfile.getId());

        try {
            String contextJson = json(profileFeatureContext);
            mockMvc.perform(put("/limas/api/profiles/f/a").content(contextJson).contentType(contentType)).andExpect(status().isOk());
            assertTrue(true);
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testUpdate(): {}", e.getMessage());
        }

    }

    @Test
    @Order(6)
    void testUpdateLightInvalid() {
        ProductProfile productProfile = service.findByName("Update check");
        productProfile.setId(0);
        try {
            ProductProfileDto productProfileDto = modelMapper.map(productProfile, ProductProfileDto.class);
            String contextJson = json(productProfileDto);
            mockMvc.perform(put("/limas/api/profiles/l").content(contextJson).contentType(contentType)).andExpect(status().isNoContent());
            assertTrue(true);
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testUpdate(): {}", e.getMessage());
        }

    }

    @Test
    @Order(7)
    void testUpdateLight() {
        ProductProfile productProfile = service.findByName("Update check");
        productProfile.setName("update name again");
        productProfile.setIsCustomerConfig(true);
        try {
            ProductProfileDto productProfileDto = modelMapper.map(productProfile, ProductProfileDto.class);
            String contextJson = json(productProfileDto);
            ResultActions actions = mockMvc.perform(put("/limas/api/profiles/l").content(contextJson).contentType(contentType)).andExpect(status().isOk());
            String responseString = actions.andReturn().getResponse().getContentAsString();

            assertTrue(responseString.contains(productProfile.getName()));
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testUpdate(): {}", e.getMessage());
        }

    }

    @Test
    @Order(8)
    void testFindByIdInvalid() throws Exception {
        mockMvc.perform(get("/limas/api/profiles/3569").contentType(contentType)).andExpect(status().isNoContent());
        assertTrue(true);
    }

    @Test
    @Order(9)
    void testRemovefeatureToProfile() throws JsonProcessingException {
        ProfileFeatureContext profileFeatureContext = new ProfileFeatureContext();
        ProductProfile productProfile = service.findByName("update name again");
        Feature feature = featureService.findAll().get(0);
        profileFeatureContext.setFeatureId(feature.getId());
        profileFeatureContext.setProfileId(productProfile.getId());
        ObjectMapper mapper = new ObjectMapper();
        String contextJson = mapper.writeValueAsString(profileFeatureContext);
        try {
            mockMvc.perform(put("/limas/api/profiles/f/r").content(contextJson).contentType(contentType)).andExpect(status().isOk());
            assertTrue(true);
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testUpdate(): {}", e.getMessage());
        }

    }

    @Test
    @Order(10)
    void testDeleteByIdInvalid() throws Exception {
        mockMvc.perform(delete("/limas/api/profiles/3569").contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    /**
     * Test delete.
     */
    @Test
    @Order(11)
    void testDelete() {

        try {
            // 4 is mocked profile
            mockMvc.perform(delete("/limas/api/profiles/4").contentType(contentType)).andExpect(status().isOk());

            ResultActions actions;
            actions = mockMvc.perform(get("/limas/api/profiles").contentType(contentType)).andExpect(status().isOk());
            assertFalse(actions.andReturn().getResponse().getContentAsString().contains("Mock-Profile3"));
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Mock-Profile-2"));
        } catch (Exception e) {
            LOGGER.error("Exception in ProductProfileInterfaceTest:testDelete(): {}", e.getMessage());

        }

    }

    @Test
    @Order(12)
    void testCreateApiInvalid() throws Exception {
        ProductProfile productProfile = new ProductProfile("Testcase Profile", null, null, null);
        productProfile.setId(1);
        String contextJson = json(productProfile);
        mockMvc.perform(post("/limas/api/profiles").content(contextJson).contentType(contentType)).andExpect(status().isConflict());
        assertTrue(true);
    }
}
