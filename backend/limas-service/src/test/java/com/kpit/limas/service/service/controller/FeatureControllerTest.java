package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dto.FeatureDtoNew;
import com.kpit.limas.service.api.impl.FeatureServiceImpl;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.ResultActions;

class FeatureControllerTest extends LimasServiceApplicationRestTests {

    @Autowired
    FeatureServiceImpl featureServiceImpl;
    
    @Test
    @Order(1)
    void testCreateFeature() throws Exception {
        
        Feature feature = new Feature("F-Test-Controller", "Feature-ToTest-AccessLevel-Controller", null, null, null, null);
        FeatureDtoNew featureDtoNew = new FeatureDtoNew();
        featureDtoNew.setName(feature.getName());
        featureDtoNew.setStringId(feature.getStringId());
        featureDtoNew.setIsCustomerConfig(feature.getIsCustomerConfig());
        
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(featureDtoNew);

        ResultActions resultActions = mockMvc.perform(post("/limas/api/features").content(inputObj).contentType(contentType))
                .andExpect(status().isCreated());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(featureDtoNew.getStringId()));
    }
    
    @Test
    @Order(2)
        void testFindAllFeatures() throws Exception {

        List<Feature> features = featureService.findAll();
        ResultActions resultActions = mockMvc.perform(get("/limas/api/features"))
                .andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ObjectMapper objectMapper = new ObjectMapper();
        List<Feature> featureList = objectMapper.readValue(responseInStirng,
                List.class);
        assertEquals(features.size(), featureList.size());

    }
    
    @Test
    @Order(3)
        void testFindCustomerConfigById() throws Exception {
        List<Feature> features = featureService.findAll();
        Feature feature = features.get(0);
        ResultActions resultActions = mockMvc.perform(get("/limas/api/features/" + feature.getId()))
                .andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(feature.getName()));
    }
    
    @Test
    @Order(4)
        void testDeleteCustomerConfigById() throws Exception {
        List<Feature> features = featureService.findAll();
        Feature feature = features.get(0);
        ResultActions resultActions = mockMvc.perform(delete("/limas/api/features/" + feature.getId()))
                .andExpect(status().isOk());
        assertNotNull(feature);
    }
    
    @Test
    @Order(5)
        void testDeleteFeatureByStringId() throws Exception {
        List<Feature> features = featureService.findAll();
        Feature feature = features.get(0);
        ResultActions resultActions = mockMvc.perform(delete("/limas/api/features/featureId/" + feature.getStringId()))
                .andExpect(status().isOk());
        assertNotNull(feature);
    }

    @Test
    @Order(6)
        void testDeleteFeatureByStringIdInvalid() throws Exception {
        ResultActions resultActions = mockMvc.perform(delete("/limas/api/features/featureId/" + "112eq"))
                .andExpect(status().isNotFound());
        assertEquals(404, resultActions.andReturn().getResponse().getStatus());
    }
    
}
