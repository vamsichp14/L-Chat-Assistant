package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.repository.IcustomerRepository;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dto.CustomerConfigDto;
import com.kpit.limas.service.api.IcustomerConfigService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.impl.CustomerConfigServiceImpl;
import com.kpit.limas.service.controller.CustomerConfigController;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class CustomerConfigControllerTest.
 */
class CustomerConfigControllerTest extends LimasServiceApplicationRestTests {

    @Autowired
    private CustomerConfigServiceImpl customerConfigService;

    @Autowired
    IfeatureRepository featureRepository;

    @Autowired
    IproductProfileService productProfileService;

    @Autowired
    IcustomerRepository customerRepository;

    @Autowired
    IfeatureVersionService featureVersionService;

    /** The mock customer config service. */
    @Mock
    IcustomerConfigService mockCustomerConfigService;

    /** The Client Controller. */
    @InjectMocks
    private CustomerConfigController customerConfigController;

    private static String uniqueUserName() {
        return "testUser-" + UUID.randomUUID().getMostSignificantBits();
    }

    private static String randomId() {
        return UUID.randomUUID().toString();
    }

    /**
     * Test create license api.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(1)
    void testCreateLicenseApi() throws Exception {
        CustomerConfig custConfig = new CustomerConfig();
        custConfig.setIsFullLicense(true);
        custConfig.setIsHybrid(false);
        custConfig.setName("customer-config-test");
        custConfig.setId(0);
        custConfig.setServerHardwareId("9876fgh8");
        custConfig = customerConfigService.save(custConfig);
        CustomerConfigDto custDto = new CustomerConfigDto();
        custDto.setCustomerLicense("1234hgfdsae56yhtgfvc");
        custDto.setFullLicense(true);
        custDto.setHybrid(true);
        custDto.setId(0);
        custDto.setName("test-customer-config");
        custDto.setServerHardwareId("11jh790");
        custDto.setStandard(true);
        custDto.setSystemUserId(0);
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(custDto);

        ResultActions resultActions = mockMvc.perform(post("/limas/api/cust").content(inputObj).contentType(contentType)).andExpect(status().isCreated());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        CustomerConfigDto savedCustomerConfigDto = new ObjectMapper().readValue(responseInStirng, CustomerConfigDto.class);
        assertEquals(custDto.getName(), savedCustomerConfigDto.getName());

    }

    /**
     * Test create license of customer config.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(2)
    void testCreateLicenseOfCustomerConfig() throws Exception {
        Set<Group> groups = new HashSet<>();
        Group group = new Group("Mock-Group-3569", "comment", null, null, true);
        groupService.save(group);
        Group groupSaved = groupRepository.save(group);
        groups.add(groupSaved);
        ProductProfile productProfile = new ProductProfile("profile-new", null, null, null);
        productProfile = productProfileRepository.save(productProfile);
        Feature feature = new Feature("test.feature.protest.test", "feature.profiles.test.new", null, null, null, null);
        feature = featureRepository.save(feature);
        FeatureVersion featureVersion = new FeatureVersion("1.1.2", feature.getId());
        Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);
        featureVersionService.save(featureVersion);
        Feature featureSaved = featureRepository.save(feature);
        ProfileRole profileRoleAdmin = new ProfileRole("Admin1", 111, productProfile.getId());
        ProfileRole profileRoleUser = new ProfileRole("User", 11, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);
        Set<Feature> features = new HashSet<Feature>();
        features.add(featureSaved);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile = productProfileService.update(productProfile);
        SystemUserRole systemUserRole = new SystemUserRole("Tester");
        systemUserRole = systemUserRoleRepository.save(systemUserRole);
        SystemUser systemUser = systemUserService
            .save(new SystemUser(uniqueUserName(), "firstName-1", "lastName-1", "email1@email.com", "company-1", "contact-1", "local-1",
                "password-1", groups, new HashSet<>(Collections.singleton(productProfile)), systemUserRole, true));
        Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();

        Customer customer = new Customer("Dummy Customer", randomId(), groups, standardLicenseConfigs, systemUser);
        customer = customerRepository.save(customer);
        CustomerConfig customerConfig = new CustomerConfig("Customer", "213123", groups, standardLicenseConfigs, systemUser.getId());
        customerConfig.setIsStandard(true);
        StandardLicenseConfig newStandardLicenseConfig = new StandardLicenseConfig(true, new Date(), new Date(), customerConfig, customer,
            productProfile, profileRoleUser, systemUser, 10, new Date(), new Date());
        standardLicenseConfigs.add(newStandardLicenseConfig);

        Path filename = Path.of("src/test/resources/customerLicenseEncryptedString.txt");
        String custString = Files.readString(filename);
        customerConfig.setCustomerLicense(custString);
        CustomerConfigDto custDto = new CustomerConfigDto();
        custDto.setCustomerLicense(customerConfig.getCustomerLicense());
        custDto.setFullLicense(true);
        custDto.setHybrid(true);
        custDto.setId(0);
        custDto.setName(customerConfig.getName());
        custDto.setServerHardwareId(customerConfig.getServerHardwareId());
        custDto.setStandard(true);
        custDto.setSystemUserId(customerConfig.getSystemUserId());
        ObjectMapper mapper = new ObjectMapper();
        String inputObj = mapper.writeValueAsString(custDto);
        mockMvc.perform(post("/limas/api/cust/c").content(inputObj).contentType(contentType)).andExpect(status().isCreated());

        assertNotNull(custDto);

    }

    /**
     * Test find all customer config.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(3)
    void testFindAllCustomerConfig() throws Exception {
        List<CustomerConfig> customerConfigs = customerConfigService.findAll();
        ResultActions resultActions = mockMvc.perform(get("/limas/api/cust")).andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ObjectMapper objectMapper = new ObjectMapper();
        List<CustomerConfig> configList = objectMapper.readValue(responseInStirng, List.class);
        assertEquals(customerConfigs.size(), configList.size());

    }

    /**
     * Test find customer config by id.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(4)
    void testFindCustomerConfigById() throws Exception {
        CustomerConfig customerConfig = customerConfigService.findAll().get(0);
        ResultActions resultActions = mockMvc.perform(get("/limas/api/cust/" + customerConfig.getId())).andExpect(status().isOk());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        CustomerConfigDto savedCustomerConfigDto = new ObjectMapper().readValue(responseInStirng, CustomerConfigDto.class);
        assertEquals(customerConfig.getName(), savedCustomerConfigDto.getName());

    }

    /**
     * Test export customer config by id.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(5)
    void testExportCustomerConfigById() throws Exception {
        CustomerConfig customerConfig = customerConfigService.findAll().get(0);
        ResultActions resultActions = mockMvc.perform(get("/limas/api/cust/c/" + customerConfig.getId())).andExpect(status().isOk());

        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        CustomerConfigDto savedCustomerConfigDto = new ObjectMapper().readValue(responseInStirng, CustomerConfigDto.class);
        assertEquals(customerConfig.getName(), savedCustomerConfigDto.getName());

    }

    /**
     * Test delete customer config by id.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(6)
    void testDeleteCustomerConfigById() throws Exception {
        CustomerConfig customerConfig = customerConfigService.findAll().get(0);
        mockMvc.perform(delete("/limas/api/cust/" + customerConfig.getId())).andExpect(status().isOk());
        assertNotNull(customerConfig);

    }

    /**
     * Test delete customer config by id if internal server error.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(7)
    @Disabled("Disabled due to issue with internal server")
    void testDeleteCustomerConfigByIdIfInternalServerError() throws Exception {
        CustomerConfig customerConfig = Mockito.mock(CustomerConfig.class);
        when(mockCustomerConfigService.findOne(1)).thenReturn(customerConfig);
        when(mockCustomerConfigService.delete(customerConfig)).thenReturn(false);
        ResponseEntity<?> responseEntity = customerConfigController.delete(String.valueOf(1));
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());

    }
}