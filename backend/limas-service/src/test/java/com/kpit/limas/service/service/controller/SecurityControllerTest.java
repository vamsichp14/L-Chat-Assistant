package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;



/**
 * The Class SecurityControllerTest.
 */
class SecurityControllerTest extends LimasServiceApplicationRestTests {
    
    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SecurityControllerTest.class);

    /** The feature repository. */
    @Autowired
    IfeatureRepository featureRepository;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /** The hardware id repository. */
    @Autowired
    IhardwareIdRepository hardwareIdRepository;

    /** The feature version repository. */
    @Autowired
    IfeatureVersionRepository featureVersionRepository;

    /**
     * Test JWT authenticated resource.
     *
     * @throws Exception the exception
     */
    @Test
    void testJwtAuthenticatedResource() throws Exception {
        final RequestPostProcessor bearerToken = addBearerToken("test@email.com", "ROLE_USER");
        mockMvc.perform(get("/secure/limas/api/features").with(bearerToken)).andExpect(status().isOk());
        assertTrue(true);
    }

    /**
     * Test find user api.
     *
     * @throws Exception the exception
     */
    @Test
    void testFindUserApi() throws Exception {
        final RequestPostProcessor bearerToken = addBearerToken("test@email.com", "ROLE_USER");

        final ResultActions actions = mockMvc
                .perform(get("/secure/limas/api/users/email2@some.thing55").contentType(contentType).with(bearerToken))
                .andExpect(status().isOk());
        final String result = actions.andReturn().getResponse().getContentAsString();
        assertTrue(result.contains("email2@some.thing55"));
    }

    /**
     * Test find all features.
     *
     * @throws Exception the exception
     */
    @Test
    @Disabled("No action taken as test case is already disabled")
    void testFindAllFeatures() throws Exception {
        final RequestPostProcessor bearerToken = addBearerToken("test@email.com", "ROLE_USER");
        final ResultActions actions = mockMvc
                .perform(get("/secure/limas/api/features").contentType(contentType).with(bearerToken))
                .andExpect(status().isOk());

        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("Mock-feature0"));
    }

    /**
     * Adds the bearer token.
     *
     * @param username the username
     * @param authorities the authorities
     * @return the request post processor
     */
    @SuppressWarnings("all")
    private RequestPostProcessor addBearerToken(final String username, String... authorities) {
        return mockRequest -> {
            MockHttpServletRequest copy = new MockHttpServletRequest(mockRequest.getServletContext(), mockRequest.getMethod(), mockRequest.getRequestURI());
            copy.addHeader("Authorization", "Bearer dGVzdGF1dGg=");
            LOGGER.info("username is {} and authorities is {}", username, authorities);
            return copy;
        };
    }
    
    /**
     * Test feature authorization validation.
     *
     * @throws Exception the exception
     */
    @Test
    @Disabled("this test case has been disabled")
    void testFeatureAuthorizationValidation() throws Exception {
        final RequestPostProcessor bearerToken = addBearerToken("test@email.com", "ROLE_USER");
        FeatureAuthorizationRequestDto frequestDto = new FeatureAuthorizationRequestDto("email@test.com1", "1234",
                "mock.feature.5", "5.011.011");
        String contextJson = json(frequestDto);
        ResultActions actions = mockMvc.perform(post("/secure/limas/api/license/featureauthorization")
                .content(contextJson).contentType(contentType).with(bearerToken)).andExpect(status().isOk());
        assertTrue(actions.andReturn().getResponse().getContentAsString().contains("mock.feature.5"));
    }
}
