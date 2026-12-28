package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.repository.IaccessLevelRepository;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.dto.ProfileAuthorizationDto;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.impl.ProfileAuthorizationServiceImpl;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

class ProfileAuthorizationControllerTest extends LimasServiceApplicationRestTests {

    @Autowired
    IproductProfileService productProfService;

    @Autowired
    ProfileAuthorizationServiceImpl profileAuthService;

    @Autowired
    IaccessLevelRepository accessLevelRepository;

    @Autowired
    IfeatureVersionRepository featureVersionRepository;

    @Autowired
    IfeatureVersionService featureVersionService;

    @Test
    @Order(1)
    void testCreateProfileAuthrozation() throws Exception {

        ProductProfile productProfile = new ProductProfile("Profile-ProfileAuthorizationTest-second", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        ProfileRole profileRole = new ProfileRole("Role-ProfileAuthorizationTest-second", 1, productProfile.getId());
        profileRole = profileRolesRepository.save(profileRole);
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRole);
        productProfile.setProfileRoles(profileRoles);

        Feature feature = new Feature("Feature-ProfileAuthorizationTest", "Feature-Parent-ProfileAuthorizationTest", null, null, null,
            null);
        feature = featureService.save(feature);

        Set<Feature> features = new HashSet<>();
        features.add(feature);
        productProfile.setFeatures(features);

        productProfile = productProfService.update(productProfile);

        FeatureVersion featureVersion1 = new FeatureVersion("1.1.1", feature.getId());
        featureVersion1 = featureVersionRepository.save(featureVersion1);
        FeatureVersion featureVersion2 = new FeatureVersion("1.1.2", feature.getId());
        Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion1);
        featureVersions.add(featureVersion2);
        feature.setFeatureVersion(featureVersions);
        featureVersionService.save(featureVersion1);
        featureVersionService.save(featureVersion2);
        AccessLevel accessLevel = new AccessLevel();
        accessLevel.setAccessLevelName("accessLevelName");
        accessLevel.setAccessLevelId(0);
        accessLevel.setFeatureId(feature.getId());
        accessLevel = accessLevelRepository.save(accessLevel);
        Set<AccessLevel> accessLevels = new HashSet<>();
        accessLevels.add(accessLevel);
        feature.setAccessLevel(accessLevels);
        feature = featureService.update(feature);

        ProfileAuthorizationDto profileAuthorizationDto = new ProfileAuthorizationDto();
        profileAuthorizationDto.setAccessLevelId(accessLevel.getId());
        profileAuthorizationDto.setFeatureId(feature.getId());
        profileAuthorizationDto.setFeatureVersionId(featureVersion1.getId());
        profileAuthorizationDto.setProductProfileId(productProfile.getId());
        profileAuthorizationDto.setProfileRoleId(profileRole.getId());

        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(profileAuthorizationDto);

        ResultActions resultActions = mockMvc.perform(post("/limas/api/pauth").content(inputObj).contentType(contentType))
            .andExpect(status().isCreated());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ProfileAuthorizationDto savedProfileAuthorizationDto = new ObjectMapper().readValue(responseInStirng, ProfileAuthorizationDto.class);
        assertEquals(accessLevel.getId(), savedProfileAuthorizationDto.getAccessLevelId());
        assertEquals(feature.getId(), savedProfileAuthorizationDto.getFeatureId());

    }

    @Test
    @Order(2)
    void testUpdateProfileAuthrozation() throws Exception {

        ProfileAuthorization authorization1 = profileAuthService.findAll().get(0);
        ProfileAuthorizationDto profileAuthorizationDto = new ProfileAuthorizationDto();
        profileAuthorizationDto.setAccessLevelId(authorization1.getAccessLevelId());
        profileAuthorizationDto.setFeatureId(authorization1.getFeatureId());
        profileAuthorizationDto.setFeatureVersionId(authorization1.getFeatureVersionId());
        profileAuthorizationDto.setProductProfileId(authorization1.getProductProfileId());
        profileAuthorizationDto.setProfileRoleId(authorization1.getProfileRoleId());
        profileAuthorizationDto.setId(authorization1.getId());
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(profileAuthorizationDto);

        ResultActions resultActions = mockMvc.perform(put("/limas/api/pauth").content(inputObj).contentType(contentType))
            .andExpect(status().isOk());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ProfileAuthorizationDto savedProfileAuthorizationDto = new ObjectMapper().readValue(responseInStirng, ProfileAuthorizationDto.class);
        assertEquals(profileAuthorizationDto.getAccessLevelId(), savedProfileAuthorizationDto.getAccessLevelId());
        assertEquals(profileAuthorizationDto.getFeatureId(), savedProfileAuthorizationDto.getFeatureId());
    }

    @Test
    @Order(3)
    void testUpdateProfileInvalid() throws Exception {

        ProfileUpdateDto updateDto = new ProfileUpdateDto();
        updateDto.setProfile("Profile-ProfileAuthorizationTest-new");
        updateDto.setProfileRole("Role-ProfileAuthorizationTest-new");
        updateDto.setFeatureId("Feature-Parent-ProfileAuthorizationTest-new");
        updateDto.setFeatureVersion("1.1.1");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(updateDto);
        mockMvc.perform(put("/limas/api/pauth/profile/role").content(inputObj).contentType(contentType)).andExpect(status().isBadRequest());
        assertTrue(true);

    }

    @Test
    @Order(4)
    void testUpdateProfile() throws Exception {
        ProfileUpdateDto updateDto = new ProfileUpdateDto();
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(updateDto);
        mockMvc.perform(put("/limas/api/pauth/profile/role").content(inputObj).contentType(contentType)).andExpect(status().isBadRequest());
        assertTrue(true);

    }

    @Test
    @Order(5)
    void testDeleteProfileAuth() throws Exception {
        mockMvc.perform(delete("/limas/api/pauth/1").contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

}
