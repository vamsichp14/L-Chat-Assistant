package com.kpit.limas.service.service.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.config.entity.KeyPair;
import org.junit.Assert;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class KeyPairControllerTest.
 */
class KeyPairControllerTest extends LimasServiceApplicationRestTests {

    /**
     * Test save.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(1)
    void testSave() throws Exception {
        KeyPair keyPair1 = new KeyPair("Key1", "publicKey", "privateKey", false, "bjsdbfjs");
        String keyPairString = json(keyPair1);
        ResultActions actions = mockMvc.perform(post("/limas/api/key").content(keyPairString).contentType(contentType)).andExpect(status().isCreated());
        Assert.assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Key1"));
    }

    /**
     * Test find all.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(2)
    void testFindAllKeyPair() throws Exception {
        ResultActions actions = mockMvc.perform(get("/limas/api/key").contentType(contentType)).andExpect(status().isOk());
        Assert.assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Key1"));
    }

}
