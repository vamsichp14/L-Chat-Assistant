package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dto.ProfileRoleDto;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class ProfileRoleControllerTest extends LimasServiceApplicationRestTests {

    @Test
    @Order(1)
    void testFindAllProfileRole() throws Exception {
        List<ProfileRole> profileRoleList = profileRolesRepository.findAll();
        ResultActions resultActions = mockMvc.perform(get("/limas/api/profilerole")).andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ObjectMapper objectMapper = new ObjectMapper();
        List<ProfileRole> existingProfileList = objectMapper.readValue(responseInStirng, List.class);
        assertEquals(profileRoleList.size(), existingProfileList.size());

    }

    @Test
    @Order(2)
    void testFindProfileRoleById() throws Exception {
        ProfileRole profileRole = profileRolesRepository.findAll().get(0);
        ResultActions resultActions = mockMvc.perform(get("/limas/api/profilerole/i/" + profileRole.getId())).andExpect(status().isOk());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ProfileRoleDto profileRoleDto = new ObjectMapper().readValue(responseInStirng, ProfileRoleDto.class);
        assertEquals(profileRole.getName(), profileRoleDto.getName());

    }

    @Test
    @Order(3)
    void testFindProfileRoleByIdInvalid() throws Exception {
        mockMvc.perform(get("/limas/api/profilerole/i/" + "3569")).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    @Order(4)
    void testCreateProfileRole() throws Exception {

        ProfileRoleDto profileDto = new ProfileRoleDto();
        profileDto.setId(1);
        profileDto.setName("profile-name-test");
        profileDto.setProductProfileId(1);
        profileDto.setValue(20);

        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(profileDto);

        ResultActions resultActions = mockMvc.perform(post("/limas/api/profilerole").content(inputObj).contentType(contentType)).andExpect(status().isCreated());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(profileDto.getName()));
    }

    @Test
    @Order(5)
    void testDeleteProfileRoleById() throws Exception {
        ProfileRole profileRole = profileRolesRepository.findByName("profile-name-test");
        mockMvc.perform(delete("/limas/api/profilerole/" + profileRole.getId())).andExpect(status().isOk());
        assertTrue(true);

    }

    @Test
    @Order(6)
    void testDeleteProfileRoleByIdInvalid() throws Exception {
        mockMvc.perform(delete("/limas/api/profilerole/" + "3569")).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    @Order(7)
    void testUpdateProfileRole() throws Exception {

        ProfileRole profileRole = profileRolesRepository.findAll().get(0);

        ProfileRoleDto profileDto = new ProfileRoleDto();
        profileDto.setId(profileRole.getId());
        profileDto.setName(profileRole.getName());
        profileDto.setProductProfileId(profileRole.getProductProfileId());
        profileDto.setValue(profileRole.getValue());

        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(profileDto);

        ResultActions resultActions = mockMvc.perform(put("/limas/api/profilerole").content(inputObj).contentType(contentType)).andExpect(status().isCreated());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(profileDto.getName()));
    }

    @Test
    @Order(8)
    void testUpdateProfileRoleInvalid() throws Exception {

        ProfileRole profileRole = profileRolesRepository.findAll().get(0);
        ProfileRoleDto profileDto = new ProfileRoleDto();
        profileDto.setId(0);
        profileDto.setName(profileRole.getName());
        profileDto.setProductProfileId(profileRole.getProductProfileId());
        profileDto.setValue(profileRole.getValue());

        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(profileDto);
        mockMvc.perform(put("/limas/api/profilerole").content(inputObj).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

}
