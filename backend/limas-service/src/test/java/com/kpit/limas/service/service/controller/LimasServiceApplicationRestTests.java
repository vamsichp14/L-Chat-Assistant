package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertNotNull;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dao.repository.IsystemUserRoleRepository;
import com.kpit.limas.service.PermitAllSecurityConfig;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IuserService;
import java.io.IOException;
import java.nio.charset.Charset;
import java.util.Arrays;
import org.junit.jupiter.api.MethodOrderer.OrderAnnotation;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.mock.http.MockHttpOutputMessage;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.WebApplicationContext;

/**
 * The Class LimasServiceApplicationRestTests.
 */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@ActiveProfiles({ "testing" })
@TestMethodOrder(OrderAnnotation.class)
@Import(PermitAllSecurityConfig.class)
@AutoConfigureMockMvc
public abstract class LimasServiceApplicationRestTests {

    /** The group service. */
    @Autowired
    protected IgroupService groupService;

    /** The group repository. */
    @Autowired
    IgroupRepository groupRepository;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The system user repository. */
    @Autowired
    protected IsystemUserRepository systemUserRepository;

    /** The system user role repository. */
    @Autowired
    IsystemUserRoleRepository systemUserRoleRepository;

    /** The user service. */
    @Autowired
    protected IuserService userService;

    /** The product profile repository. */
    @Autowired
    IproductProfileRepository productProfileRepository;

    /** The profile roles repository. */
    @Autowired
    IprofileRolesRepository profileRolesRepository;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    @Autowired
    protected MockMvc mockMvc;

    /** The mapping jackson 2 http message converter. */
    @SuppressWarnings("rawtypes")
    protected HttpMessageConverter mappingJackson2HttpMessageConverter;

    /** The content type. */
    protected MediaType contentType = new MediaType(MediaType.APPLICATION_JSON.getType(), MediaType.APPLICATION_JSON.getSubtype(), Charset.forName("utf8"));

    /** The web application context. */
    @Autowired
    protected WebApplicationContext webApplicationContext;

    /**
     * Sets the converters.
     *
     * @param converters the new converters
     */
    @Autowired
    void setConverters(HttpMessageConverter<?>... converters) {
        this.mappingJackson2HttpMessageConverter = Arrays.asList(converters).stream().filter(hmc -> hmc instanceof MappingJackson2HttpMessageConverter).findAny().get();

        assertNotNull("the JSON message converter must not be null", this.mappingJackson2HttpMessageConverter);
    }

    /**
     * Json.
     *
     * @param o the o
     * @return the string
     * @throws IOException Signals that an I/O exception has occurred.
     */
    protected String json(Object o) throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        return mapper.writeValueAsString(o);
    }

    /**
     * Json mock api.
     *
     * @param o the o
     * @return the string
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @SuppressWarnings("unchecked")
    protected String jsonMockApi(Object o) throws IOException {

        MockHttpOutputMessage mockHttpOutputMessage = new MockHttpOutputMessage();
        this.mappingJackson2HttpMessageConverter.write(o, MediaType.APPLICATION_JSON_UTF8, mockHttpOutputMessage);
        return mockHttpOutputMessage.getBodyAsString();
    }

}
