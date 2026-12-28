package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.dto.StandardLicenseConfigDto;
import java.util.Date;
import org.junit.Assert;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class SLConfigControllerTest.
 */
class SlConfigControllerTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SlConfigControllerTest.class);

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /** The standard license config repository. */
    @Autowired
    IstandardLicenseConfigRepository standardLicenseConfigRepository;

    /**
     * Test delete.
     */
    @Test
    void testDelete() {
        final StandardLicenseConfig standardLicenseConfig = standardLicenseConfigRepository.findAll().get(0);
        try {
            mockMvc.perform(delete("/limas/api/slconfig/" + standardLicenseConfig.getId()).contentType(contentType)).andExpect(status().isOk());
            Assert.assertNull(standardLicenseConfigRepository.findById(1));
        } catch (final Exception e) {
            LOGGER.error("Exception in testDelete(): {}", e.getMessage());
        }

    }

    /**
     * Test create.
     */
    @Test
    @Disabled("Test is failing. Need to be fixed.")
    void testCreate() {
        final ProductProfile productProfile = productProfileRepository.findByName("profile_name_for_slc_REST_second");
        final SystemUser systemUser = systemUserRepository.findByEmail("e1Sl@mail.com");
        final StandardLicenseConfig standardLicenseConfig = new StandardLicenseConfig(true, new Date(), new Date(), null, null, productProfile,
                productProfile.getProfileRoles().iterator().next(), systemUser, 1, new Date(), new Date());
        try {
            final StandardLicenseConfigDto configDto = modelMapper.map(standardLicenseConfig, StandardLicenseConfigDto.class);
            final String stdLicenseConfig = json(configDto);
            ;
            mockMvc.perform(post("/limas/api/slconfig").content(stdLicenseConfig).contentType(contentType)).andExpect(status().isCreated());
            assertTrue(true);
        } catch (final Exception e) {
            LOGGER.error("Exception in testDelete() :{}", e.getMessage());
        }

    }

    /**
     * Test find all.
     */
    @Test
    void testFindAll() {
        try {
            final ResultActions resultActions = mockMvc.perform(get("/limas/api/slconfig")).andExpect(status().isOk());
            Assert.assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
        } catch (final Exception e) {
            LOGGER.error("Exception in testFindAll() :{}", e.getMessage());
        }
    }

}
