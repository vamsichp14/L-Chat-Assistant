package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.controller.SystemUserController;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class SystemUserRestTest.
 */

class SystemUserRestTest extends LimasServiceApplicationRestTests {

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The mock model mapper. */
    @Mock
    private ModelMapper mockModelMapper;

    /** The system user controller. */
    @InjectMocks
    private SystemUserController systemUserController;

    /** The mock user service. */
    @Mock
    private IsystemUserService mockSystemUserService;

    /** The system user role service. */
    @Autowired
    IsystemUserRoleService systemUserRoleService;

    /** The user password. */
    @Value("${user.password}")
    private String userPass;

    /**
     * Test find all system users.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindAllSystemUsers() throws Exception {
        final ResultActions resultActions = mockMvc.perform(get("/limas/api/sysusers")).andExpect(status().isOk());
        assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
    }

    /**
     * Test create system user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testCreateSystemUserApi() throws Exception {
        final SystemUserRole systemUserRole = systemUserRoleService.findAll().get(0);
        final SystemUser systemUser = new SystemUser("TestuserName", "firstName", "lastName", "email1212@kpit.com", "company", "contact", "local", "password", null, null,
                systemUserRole, true);
        final com.kpit.limas.service.dto.SystemUserDto dtoEntity = modelMapper.map(systemUser, com.kpit.limas.service.dto.SystemUserDto.class);
        SystemUser mockSystemUser = new SystemUser();
        mockSystemUser.setId(1);
        mockSystemUser.setUserName("TestuserName");
        mockSystemUser.setFirstName("test");
        mockSystemUser.setLastName("test2");
        mockSystemUser.setEmail("email1212@kpit.com");
        mockSystemUser.setCompany("company");
        mockSystemUser.setContact("contact");
        mockSystemUser.setLocal("local");
        mockSystemUser.setPassword(userPass);
        mockSystemUser.setSystemUserRole(systemUserRole);
        mockSystemUser.setGroups(null);
        mockSystemUser.setEnabled(true);
        mockSystemUser.setProfiles(null);
        when(mockModelMapper.map(dtoEntity, SystemUser.class)).thenReturn(mockSystemUser);
        when(mockSystemUserService.findByUserName(systemUser.getUserName())).thenReturn(null);
        when(mockSystemUserService.valid(mockSystemUser)).thenReturn(true);
        when(mockSystemUserService.save(mockSystemUser)).thenReturn(mockSystemUser);
        ResponseEntity<?> responseEntity = systemUserController.create(dtoEntity);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test delete system user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testDeleteSystemUserApi() throws Exception {

        final SystemUserRole systemUserRole = systemUserRoleService.findAll().get(0);
        SystemUser systemUser = new SystemUser("TestuserNamea", "firstName", "lastName", "email11212@kpit.com", "company", "contact", "local", "password", null, null,
                systemUserRole, true);
        systemUser = systemUserService.save(systemUser);
        mockMvc.perform(delete("/limas/api/sysusers/" + systemUser.getId()).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test find api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindApi() throws Exception {
        final ResultActions actions = mockMvc.perform(get("/limas/api/sysusers/superuser").contentType(contentType)).andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("superuser"));
    }

    /**
     * Test find by id.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindById() throws Exception {

        final ResultActions actions = mockMvc.perform(get("/limas/api/sysusers/i/1").contentType(contentType)).andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("id"));
    }

    /**
     * Test update api.
     *
     * @throws Exception the exception
     */
    @Test
    void testUpdateApi() throws Exception {
        final SystemUser systemUser = systemUserService.findByEmail("superuserTest@mail.com");
        systemUser.setEmail("changed.email@kpit.com");
        final com.kpit.limas.service.dto.SystemUserDto dtoEntity = modelMapper.map(systemUser, com.kpit.limas.service.dto.SystemUserDto.class);
        final String sysUser = json(dtoEntity);
        final ResultActions actions = mockMvc.perform(put("/limas/api/sysusers").content(sysUser).contentType(contentType)).andExpect(status().isCreated());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("changed.email@kpit.com"));
    }

    /**
     * Test find all super users.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindAllSuperUsers() throws Exception {
        final ResultActions resultActions = mockMvc.perform(get("/limas/api/sysusers/all")).andExpect(status().isOk());
        assertNotNull(resultActions.andReturn().getResponse().getContentAsString());
    }

}
