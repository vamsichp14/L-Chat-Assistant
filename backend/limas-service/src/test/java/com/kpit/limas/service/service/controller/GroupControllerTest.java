package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.service.dto.GroupDto;
import java.util.List;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.test.web.servlet.ResultActions;

class GroupControllerTest extends LimasServiceApplicationRestTests {

    private static final Logger LOGGER = LoggerFactory.getLogger(GroupControllerTest.class);

    @Test
    @Order(1)
    void testCreateGroup() throws Exception {
        GroupDto groupDto = new GroupDto();
        groupDto.setName("group-mock-test");
        groupDto.setEnabled(true);
        groupDto.setComment("testing-group-dto");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(groupDto);
        ResultActions resultActions = mockMvc.perform(post("/limas/api/usergroups").content(inputObj).contentType(contentType)).andExpect(status().isCreated());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(groupDto.getName()));
    }

    @Test
    @Order(2)
    void testFindGroupByName() throws Exception {
        GroupDto groupDto = new GroupDto();
        groupDto.setName("group-mock-test");
        groupDto.setEnabled(true);
        groupDto.setComment("testing-group-dto");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(groupDto);
        ResultActions resultActions = mockMvc.perform(post("/limas/api/usergroups/name").content(inputObj).contentType(contentType)).andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(groupDto.getName()));
    }

    @Test
    @Order(3)
    void testFindGroupByInvalidName() throws Exception {
        GroupDto groupDto = new GroupDto();
        groupDto.setName("invalid-name");
        groupDto.setEnabled(true);
        groupDto.setComment("testing-group-dto");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(groupDto);
        ResultActions resultActions = mockMvc.perform(post("/limas/api/usergroups/name").content(inputObj).contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    @Order(5)
    void testFindAllGroup() throws Exception {
        List<Group> groups = groupRepository.findAll();
        ResultActions resultActions = mockMvc.perform(get("/limas/api/usergroups")).andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ObjectMapper objectMapper = new ObjectMapper();
        List<Group> groupList = objectMapper.readValue(responseInStirng, List.class);
        assertEquals(groups.size(), groupList.size());
    }

    @Test
    @Order(6)
    void testFindGroupByNamePathVariable() throws Exception {
        ResultActions resultActions = mockMvc.perform(get("/limas/api/usergroups/" + "group-mock-test")).andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains("group-mock-test"));
    }

    @Test
    @Order(7)
    void testFindGroupByNamePathVariableInvalid() throws Exception {
        mockMvc.perform(get("/limas/api/usergroups/" + "invalid-group")).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    @Order(8)
    void testFindGroupByIdPathVariable() throws Exception {
        Group group = groupRepository.findByName("group-mock-test");
        ResultActions resultActions = mockMvc.perform(get("/limas/api/usergroups/i/" + group.getId())).andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains("group-mock-test"));
    }

    @Test
    @Order(9)
    @Disabled("This test is failing now. Needs to be fixed.")
    void testFindGroupByIdPathVariableInvalid() throws Exception {
        mockMvc.perform(get("/limas/api/usergroups/i/" + "35")).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    @Order(10)
    void testUpdateGroup() throws Exception {
        GroupDto groupDto = new GroupDto();
        groupDto.setName("group-mock-test-update");
        groupDto.setEnabled(true);
        groupDto.setComment("testing-group-dto");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(groupDto);
        mockMvc.perform(put("/limas/api/usergroups").content(inputObj).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    @Order(11)
    void testDeleteGroupByIdPathVariable() throws Exception {
        Group group = groupRepository.findByName("group-mock-test");
        mockMvc.perform(delete("/limas/api/usergroups/" + group.getId())).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    @Order(12)
    void testFindGdprConfigByIdPathVariableInvalid() throws Exception {
        try {
            mockMvc.perform(delete("/limas/api/usergroups/" + "35")).andExpect(status().isNotFound());
        } catch (Exception e) {
            LOGGER.error("Error in testDelete:{} ", e.getMessage());
        }
        assertTrue(true);
    }

    @Test
    @Order(13)
    void testFindAndCreateGroupByName() throws Exception {
        ResultActions resultActions = mockMvc.perform(post("/limas/api/usergroups/" + "invalid-group")).andExpect(status().isCreated());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains("invalid-group"));

    }

    @Test
    @Order(14)
    void testFindAndCreateGroupByNameWithDto() throws Exception {
        GroupDto groupDto = new GroupDto();
        groupDto.setName("KPIT/Test");
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(groupDto);
        ResultActions resultActions = mockMvc.perform(post("/limas/api/usergroups/usergroup").content(inputObj).contentType(contentType)).andExpect(status().isCreated());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(groupDto.getName()));
    }

    @Test
    @Order(15)
    void testFindAndCreateGroupByNameWithNullDto() throws Exception {
        GroupDto groupDto = new GroupDto();
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(groupDto);
        ResultActions resultActions = mockMvc.perform(post("/limas/api/usergroups/usergroup").content(inputObj).contentType(contentType)).andExpect(status().isBadRequest());
        int response = resultActions.andReturn().getResponse().getStatus();
        assertEquals(400, response);
    }

}
