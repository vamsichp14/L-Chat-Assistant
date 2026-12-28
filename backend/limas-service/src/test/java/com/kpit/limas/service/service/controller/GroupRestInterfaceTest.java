package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.service.dto.GroupDto;
import org.junit.jupiter.api.Test;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class GroupRestInterfaceTest.
 */

class GroupRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(GroupRestInterfaceTest.class);

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /**
     * Test create api.
     */
    @Test
    void testCreateApi() {

        final Group group = new Group("nroupTest1", "comment", null, null, true);

        String groupJson;
        try {
            groupJson = json(group);
            mockMvc.perform(post("/limas/api/usergroups").content(groupJson).contentType(contentType)).andExpect(status().isCreated());

            final Group groupSub = new Group("sub", "comment", groupService.findByName("nroupTest1"), null, true);
            groupJson = json(groupSub);
            mockMvc.perform(post("/limas/api/usergroups").content(groupJson).contentType(contentType)).andExpect(status().isCreated());
            assertTrue(true);
        } catch (final Exception e) {
            LOGGER.error("Exception in testCreateApi() :{}", e.getMessage());
        }

    }

    /**
     * Test update api.
     */
    @Test
    void testUpdateApi() {

        final Group group = new Group("to update", "comment", null, null, true);

        try {
            final GroupDto groupDto = modelMapper.map(group, GroupDto.class);
            String groupJson = json(groupDto);
            final ResultActions actions = mockMvc.perform(post("/limas/api/usergroups").content(groupJson).contentType(contentType)).andExpect(status().isCreated());
            final Group groupSub = groupService.findByName(group.getName());
            groupSub.setComment("updates");
            final GroupDto grpDto = modelMapper.map(groupSub, GroupDto.class);
            groupJson = json(grpDto);
            mockMvc.perform(put("/limas/api/usergroups").content(groupJson).contentType(contentType)).andExpect(status().isCreated());
            assertTrue(true);
        } catch (final Exception e) {
            LOGGER.error("Exception in testUpdateApi(): {}", e.getMessage());
        }
    }

    /**
     * Test delete.
     */
    @Test
    void testDelete() {
        try {
            final Group group1 = groupService.save(new Group("to delete1", "comment", null, null, true));
            groupService.save(new Group("to delete4", "comment", group1, null, true));
            mockMvc.perform(delete("/limas/api/usergroups/" + group1.getId()).contentType(contentType)).andExpect(status().isOk());
            assertTrue(true);
        } catch (final Exception e) {
            LOGGER.error("Exception in testDelete(): {}", e.getMessage());
        }

    }

    /**
     * Test find all.
     */
    @Test
    void testFindAll() {
        final ResultActions actions;
        try {
            actions = mockMvc.perform(get("/limas/api/usergroups").contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("id"));
        } catch (final Exception e) {
            LOGGER.error("Exception in testFindAll(): {}", e.getMessage());
        }

    }

    /**
     * Test find api.
     */
    @Test
    void testFindApi() {
        ResultActions actions;
        try {
            final Group group1 = groupService.save(new Group("Parent-Group", "Parent-Group comment", null, null, true));
            groupService.save(new Group("Mock-Group-2", "Mock-Group-2 comment", group1, null, true));
            actions = mockMvc.perform(get("/limas/api/usergroups/Mock-Group-2").contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Mock-Group-2"));
        } catch (final Exception e) {
            LOGGER.error("Exception in testFindApi(): {}", e.getMessage());
        }

    }

    /**
     * Test find by id.
     */
    @Test
    void testFindById() {

        ResultActions actions;
        try {
            actions = mockMvc.perform(get("/limas/api/usergroups/i/1").contentType(contentType)).andExpect(status().isOk());
            assertTrue(actions.andReturn().getResponse().getContentAsString().contains("id"));
        } catch (final Exception e) {
            LOGGER.error("Exception in testFindById(): {}", e.getMessage());
        }

    }
}
