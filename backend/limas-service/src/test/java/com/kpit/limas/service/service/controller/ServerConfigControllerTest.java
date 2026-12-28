package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.ServerConfigDto;
import java.util.HashSet;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class ServerConfigControllerTest.
 */
class ServerConfigControllerTest extends LimasServiceApplicationRestTests {

    /** The secret. */
    @Value("${user.password}")
    private String secret;

    /**
     * Test find all.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindAll() throws Exception {
        ResultActions resultActions = mockMvc.perform(get("/limas/api/config")).andExpect(status().isOk());
        assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
    }

    /**
     * Test create.
     *
     * @throws Exception the exception
     */
    @Test
    void testCreateAndUpdate() throws Exception {

        ServerConfigDto configDto = new ServerConfigDto();
        SystemUser systemUser = systemUserService.findByIsDefault(true);
        systemUser.setPassword(secret);
        configDto.setDefaultLoginConfig(systemUser);
        EmailConfig emailConfig = new EmailConfig(220, true, true);
        configDto.setEmailConfig(emailConfig);
        configDto.setKeyPair(new KeyPair("nqm3", "ublicKey", "privateKey", false, "dbvjdbj"));
        configDto.setKeyPair(new KeyPair("45rtert", "ubli-565566545-cKey", "privadrzgertzertertzr=teKey3", false, "bjadbfjba"));
        configDto.setUpdateConfig(new UpdateConfig("finalDirectory", "finalDataSubDirectory", "finalApplicationSubDirectory", false, ""));
        GdprConfig gdprConfig = new GdprConfig();
        gdprConfig.setGdprComplianceRequired(true);
        gdprConfig.setGdprLicense("gdpr license content");
        configDto.setGdprConfig(gdprConfig);
        ObjectMapper objectMapper = new ObjectMapper();
        String config = objectMapper.writeValueAsString(configDto);
        // String config = json(configDto);
        ResultActions resultActions = mockMvc.perform(post("/limas/api/config").content(config).contentType(contentType)).andExpect(status().isCreated());

        String result = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(result.contains("1"));
        assertTrue(result.contains("smtpServerAuthentication"));

        configDto.setKeyPair(new KeyPair("rgrgthtrt", "565566545-565566545-cKey", "4543tertzr=teKey3", false, result));

        config = objectMapper.writeValueAsString(configDto);
        resultActions = mockMvc.perform(put("/limas/api/config").content(config).contentType(contentType)).andExpect(status().isOk());

        result = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(result.contains("privadrzgertzertertzr=teKey3"));

        configDto.setKeyPairs(new HashSet<>());

        config = objectMapper.writeValueAsString(configDto);
        resultActions = mockMvc.perform(put("/limas/api/config").content(config).contentType(contentType)).andExpect(status().isOk());

        result = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(!result.contains("privateKey"));

    }

}
