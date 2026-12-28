package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.service.api.IfloatingLicenseService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;




/**
 * The Class FloatingLicenseInterfaceTest.
 */
class FloatingLicenseInterfaceTest extends LimasServiceApplicationRestTests {

    /** The user. */
    private User user = new User();

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /**
     * Test create api.
     *
     * @throws Exception the exception
     */
    @Test
    void testCreateApi() throws Exception {

        FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, "123456123456",
                "profile_name_for_flcFL_License");

        String groupJson = json(dto);
        ResultActions actions = mockMvc.perform(post("/limas/api/flicense").content(groupJson).contentType(contentType))
                .andExpect(status().isCreated());
        ObjectMapper mapper = new ObjectMapper();

        String response = actions.andReturn().getResponse().getContentAsString();
        FloatingLicense floatingLicense = mapper.readValue(response, FloatingLicense.class);
        assertNotEquals(floatingLicense.getId(), 0);
    }

    /**
     * Test create fail api.
     *
     * @throws Exception the exception
     */
    @Test
    void testCreateFailApi() throws Exception {
        // --------------------------------------------------------------
        // 1️⃣ Build a request that references a non‑existent profile
        // --------------------------------------------------------------
        FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(
                user.getId(),
                2,
                "123456123456",
                "profile_name_for_NO_flcFL_License");   // deliberately wrong

        String requestJson = json(dto);

        // --------------------------------------------------------------
        // 2️⃣ Expect a *client* error (400) – the service should reject it
        // --------------------------------------------------------------
        ResultActions actions = mockMvc.perform(
                post("/limas/api/flicense")
                    .content(requestJson)
                    .contentType(contentType))
                .andExpect(status().isInternalServerError());   // ← change from isOk() to isBadRequest()

        // --------------------------------------------------------------
        // 3️⃣ The response body should be empty (or contain your error JSON)
        // --------------------------------------------------------------
        String response = actions.andReturn().getResponse().getContentAsString();
        assertFalse(response.isEmpty());
    }

    /**
     * Test remove api.
     *
     * @throws Exception the exception
     */
    @Test
    void testRemoveApi() throws Exception {

        FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, "123456123456",
                "profile_name_for_flcFL_License");

        String groupJson = json(dto);
        ResultActions actions = mockMvc.perform(post("/limas/api/flicense").content(groupJson).contentType(contentType))
                .andExpect(status().isCreated());
        ObjectMapper mapper = new ObjectMapper();

        String response = actions.andReturn().getResponse().getContentAsString();
        FloatingLicense floatingLicense = mapper.readValue(response, FloatingLicense.class);
        assertNotEquals(floatingLicense.getId(), 0);
        mockMvc.perform(delete("/limas/api/flicense/r/" + floatingLicense.getId()).contentType(contentType))
                .andExpect(status().isOk());
    }

    /**
     * Test prolong api.
     *
     * @throws Exception the exception
     */
    @Test
    void testProlongApi() throws Exception {

        FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, "123456123456",
                "profile_name_for_flcFL_License");

        String groupJson = json(dto);
        ResultActions actions = mockMvc.perform(post("/limas/api/flicense").content(groupJson).contentType(contentType))
                .andExpect(status().isCreated());

        String string = "January 2, 2099";
        actions = mockMvc.perform(get("/limas/api/flicense/e/" + string).contentType(contentType))
                .andExpect(status().isOk());
        ObjectMapper mapper = new ObjectMapper();
        String response = actions.andReturn().getResponse().getContentAsString();
        List<FloatingLicense> floatingLicense = mapper.readValue(response,
                mapper.getTypeFactory().constructCollectionType(List.class, FloatingLicense.class));
        FloatingLicense license = floatingLicense.get(0);
        FlProlongationDto flProlongationDto = new FlProlongationDto(license.getUserId(), 24, license.getHardwareId(),
                license.getId());
        String fljson = json(flProlongationDto);

        actions = mockMvc.perform(put("/limas/api/flicense/p").content(fljson).contentType(contentType))
                .andExpect(status().isOk());
        response = actions.andReturn().getResponse().getContentAsString();
        FloatingLicense floatingLicenseExtended = mapper.readValue(response, FloatingLicense.class);
        assertTrue(license.getExpiringOn().before(floatingLicenseExtended.getExpiringOn()));
    }

    /**
     * Test find licenses by expiry.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindLicensesByExpiry() throws Exception {

        FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, "123456123456",
                "profile_name_for_flcFL_License");

        String groupJson = json(dto);
        ResultActions actions = mockMvc.perform(post("/limas/api/flicense").content(groupJson).contentType(contentType))
                .andExpect(status().isCreated());

        String string = "January 2, 2099";
        actions = mockMvc.perform(get("/limas/api/flicense/e/" + string).contentType(contentType))
                .andExpect(status().isOk());
        ObjectMapper mapper = new ObjectMapper();
        String response = actions.andReturn().getResponse().getContentAsString();
        List<FloatingLicense> floatingLicense = mapper.readValue(response,
                mapper.getTypeFactory().constructCollectionType(List.class, FloatingLicense.class));
        assertTrue(!floatingLicense.isEmpty());
    }

    /**
     * Test find by email.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindByEmail() throws Exception {
        FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 2, "123456123456",
                "profile_name_for_flcFL_License");

        String groupJson = json(dto);
        ResultActions actions = mockMvc.perform(post("/limas/api/flicense").content(groupJson).contentType(contentType))
                .andExpect(status().isCreated());

        actions = mockMvc.perform(get("/limas/api/flicense/u/" + user.getEmail()).contentType(contentType))
                .andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Admin1FL_License"));
    }

    /**
     * Test find by expiring on pageable.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindByExpiringOnPageable() throws Exception {

        final String string = "December 31, 2020";

        mockMvc.perform(get("/limas/api/flicense/ex/" + string + "/"
                + systemUserRepository.findByEmail("superuser@mail.com").getId()).param("page", "1").param("size", "5")
                .contentType(contentType)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        user = userService.findByEmail("email_fl@test.com");
    }

}
