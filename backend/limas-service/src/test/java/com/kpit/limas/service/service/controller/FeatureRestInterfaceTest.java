package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.Feature;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class FeatureRestInterfaceTest.
 */
class FeatureRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The feature. */
    static Feature feature;

    /**
     * Before all.
     */
    @BeforeAll
    public static void beforeAll() {
        feature = new Feature("TestFeature", "TestFeature", null, null, null, null);
    }

    /**
     * Test create api.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(1)
     void testCreateApi() throws Exception {
        String contextJson = json(feature);
        ResultActions actions = mockMvc
                .perform(post("/limas/api/features").content(contextJson).contentType(contentType))
                .andExpect(status().isCreated());
        String string = actions.andReturn().getResponse().getContentAsString();
        assertTrue(string.contains("TestFeature"));
    }

    /**
     * Test find all.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(2)
     void testFindAll() throws Exception {
        ResultActions actions = mockMvc.perform(get("/limas/api/features").contentType(contentType))
                .andExpect(status().isOk());

        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("TestFeature"));
    }

}
