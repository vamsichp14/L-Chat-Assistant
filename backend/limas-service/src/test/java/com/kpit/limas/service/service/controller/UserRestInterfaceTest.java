package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.entity.UserFilter;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.controller.UserController;
import com.kpit.limas.service.dto.UserDto;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class UserRestInterfaceTest.
 */

class UserRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(UserRestInterfaceTest.class);

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    IhardwareIdRepository ihardwareIdRepository;

    /** The user service. */
    @Mock
    private IuserService userService2;

    /** The User Controller. */
    @InjectMocks
    private UserController userController;

    /**
     * Test find all.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindAll() throws Exception {
        mockMvc.perform(get("/limas/api/users")).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test create user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testCreateUserApi() throws Exception {

        final User user = new User("firstName", "lastName", "email@email.co", "company", "contact", "local", "password", groupRepository.findByName("Mock-Group-7"), null, null,
                true, null);
        final HardwareId hardwareId3 = new HardwareId("111", "details", user, null);
        user.setHardwareId(hardwareId3);
        final String sysUser = json(user);
        mockMvc.perform(post("/limas/api/users").content(sysUser).contentType(contentType)).andExpect(status().isCreated());
        assertTrue(true);
    }

    /**
     * Test find user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindUserApi() throws Exception {
        final User user = userService.findAll().get(0);
        final Map<String, Object> map = new HashMap<String, Object>();
        map.put("username", "userNameTest");
        mockMvc.perform(get("/limas/api/users/i/" + user.getId()).content(json(map)).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test delete user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testDeleteUserApi() throws Exception {
        final User user = userService.findByEmail("email2@some.thing139");
        mockMvc.perform(delete("/limas/api/users/" + 1).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test delete User by ClientId.
     */
    @Test
    void testUserByClientId() {
        try {
            String clientId = "abc123";
            User user = new User();
            user.setClientId(clientId);
            when(userService2.findByClientId(clientId)).thenReturn(user);
            ResponseEntity<?> responseEntity = userController.deleteByClient(clientId);
            assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
        } catch (Exception e) {
            LOGGER.error("Exception in UserRestInterfaceTest : testUserByClientIdWhenMethodThrowsError(): {}", e.getMessage());
        }
    }

    /**
     * Test delete User by ClientId when user does not exist.
     */
    @Test
    void testUserByClientIdWhenUserDoesNotExist() {
        try {
            String clientId = "abc123";
            when(userService2.findByClientId(clientId)).thenReturn(null);
            /* when(gdprConsentService.delete(gdprConsent)).thenReturn(true); */
            ResponseEntity<?> responseEntity = userController.deleteByClient(clientId);
            assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
        } catch (Exception e) {
            LOGGER.error("Exception in UserRestInterfaceTest : testUserByClientIdWhenMethodThrowsError(): {}", e.getMessage());
        }
    }

    /**
     * Test delete User by ClientId when throws internal server error..
     */
    @Test
    void testUserByClientIdWhenMethodThrowsError() {
        try {
            String clientId = "abc123";
            when(userService2.findByClientId(clientId)).thenThrow(new RuntimeException());
            ResponseEntity<?> responseEntity = userController.deleteByClient(clientId);
            assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
        } catch (Exception e) {
            LOGGER.error("Exception in UserRestInterfaceTest : testUserByClientIdWhenMethodThrowsError(): {}", e.getMessage());
        }
    }

    /**
     * Test find by grp ids user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindByGrpIdsUserApi() throws Exception {
        mockMvc.perform(get("/limas/api/users/g?page=0&size=10&groupids=1").contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test filter by group ids user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFilterByGroupIdsUserApi() throws Exception {
        mockMvc.perform(get("/limas/api/users/f?page=0&size=5&groupids=1&groupids=2&company=&contact=&eMail=&expirationDate=&firstName="
                + "&lastName=&locale=&maintenanceDate=&productProfileIds=1&userState=0&hardwareIds=1&deliveryNote=").contentType(contentType))
                .andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test find by email id user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindByEmailIdUserApi() throws Exception {
        final ResultActions actions = mockMvc.perform(get("/limas/api/users/email2@some.thing18").contentType(contentType)).andExpect(status().isOk());
        final String result = actions.andReturn().getResponse().getContentAsString();
        assertTrue(result.contains("email2@some.thing18"));
    }

    /**
     * Test upadte api.
     *
     * @throws Exception the exception
     */
    @Test
    void testUpadteApi() throws Exception {
        final User user = userService.findByEmail("email2@some.thing1000");
        user.setFirstName("chngedName");
        final UserDto userDto = modelMapper.map(user, UserDto.class);
        final String sysUser = json(userDto);
        mockMvc.perform(put("/limas/api/users").content(sysUser).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test find user by email and client id api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindUserByEmailAndClientIdApi() throws Exception {
        final ResultActions actions = mockMvc.perform(get("/limas/api/users/d/email2@some.thing1000/1000").contentType(contentType)).andExpect(status().isOk());
        final String result = actions.andReturn().getResponse().getContentAsString();
        assertTrue(result.contains("email2@some.thing1000"));
    }

    @Test
    void testFindByInvalidEmailIdUserApi() throws Exception {
        mockMvc.perform(get("/limas/api/users/emailInvalid@some.thing18").contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    void testFindByIdUserApi() throws Exception {
        final User user = userService.findAll().get(0);
        final ResultActions actions = mockMvc.perform(get("/limas/api/users/i/" + user.getId()).contentType(contentType)).andExpect(status().isOk());
        final String result = actions.andReturn().getResponse().getContentAsString();
        assertTrue(result.contains(user.getEmail()));
    }

    @Test
    void testFindByIdInvalidUserApi() throws Exception {
        mockMvc.perform(get("/limas/api/users/i/" + "3569").contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    void testFindAllPagable() throws Exception {
        mockMvc.perform(get("/limas/api/users?" + "page=0&size=3").contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    void testDeleteUserByUserInvalidIdApi() throws Exception {
        final User user = userService.findByEmail("email2@some.thing139");
        mockMvc.perform(delete("/limas/api/users/email/" + "3569").contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    void testDeleteUserByUserIdApi() throws Exception {

        User savedUser = new User("firstName", "lastName", "rutuja.k@email.co", "company", "contact", "local", "password", groupRepository.findByName("Mock-Group-7"), null, null,
                true, null);
        savedUser = userService.save(savedUser);

        mockMvc.perform(delete("/limas/api/users/email/" + savedUser.getEmail()).contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    void testDeleteUserByUserIdAndProfileInvalidApi() throws Exception {
        mockMvc.perform(delete("/limas/api/users/email/rutuja.k@email.co/testingProfile").contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    void testDeleteUserByUserIdAndProfileApi() throws Exception {
        User savedUser = new User("firstName", "lastName", "rutuja.k@email.co", "company", "contact", "local", "password", groupRepository.findByName("Mock-Group-7"), null, null,
                true, null);
        savedUser = userService.save(savedUser);

        HardwareId hwId = new HardwareId();
        hwId.setUser(savedUser);
        hwId.setHardwareId("356996997");
        hwId = ihardwareIdRepository.save(hwId);
        ProductProfile productProfile = new ProductProfile("newProfile_name", null, null, null);
        productProfile = productProfileRepository.save(productProfile);
        ProfileRole profileRole = new ProfileRole("new-Mocak-ProfileRoleA-license-profile", 2, productProfile.getId());
        profileRole = profileRolesRepository.save(profileRole);

        License license1 = new License(hwId, savedUser, new Date(), new Date(), true, productProfile, profileRole, new Date(), new Date());
        license1 = licenseService.save(license1);
        final Set<License> licenses = new HashSet();
        licenses.add(license1);
        hwId.setLicenses(licenses);
        hwId = ihardwareIdRepository.save(hwId);
        savedUser.setHardwareId(hwId);
        savedUser.setLicenses(licenses);
        savedUser = userService.update(savedUser);
        mockMvc.perform(delete("/limas/api/users/email/rutuja.k@email.co/newProfile_name").contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    @Test
    void testFindUserByEmailAndClientIdInvalidApi() throws Exception {
        mockMvc.perform(get("/limas/api/users/d/email35@some.thing1000/35").contentType(contentType)).andExpect(status().isNotFound());
        assertTrue(true);
    }

    @Test
    void testFilterByGroupIdWithHardwareIdsFiltering() throws LimasException {
        long[] groupIds = { 1L };
        UserFilter userFilter = new UserFilter();
        userFilter.setHardwareIds(Arrays.asList("hw1", "hw2"));
        List<User> usersWithLicenses = createUsersWithLicenses();
        PageRequest pageRequest = PageRequest.of(0, 10);
        when(userService2.findByGroupAndFilterPageable(pageRequest, groupIds, userFilter))
            .thenReturn(new PageImpl<>(usersWithLicenses, PageRequest.of(0, 10), usersWithLicenses.size()));
        ResponseEntity<?> response = userController.filterByGroupId(0, 10, groupIds, userFilter);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        userFilter.setHardwareIds(new ArrayList<>());
        ResponseEntity<?> res = userController.filterByGroupId(0, 10, groupIds, userFilter);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
    }

    private List<User> createUsersWithLicenses() {
        User user1 = new User();
        user1.setId(1L);
        user1.setFirstName("User1");
        License license1 = new License();
        HardwareId h1 = new HardwareId();
        h1.setHardwareId("hw1");
        license1.setHardwareId(h1);
        License license2 = new License();
        HardwareId h2 = new HardwareId();
        h2.setHardwareId("hw2");
        license2.setHardwareId(h2);
        user1.setLicenses(new HashSet<>(Arrays.asList(license1, license2)));
        List<User> users = new ArrayList<>();
        users.add(user1);
        return users;
    }
}
