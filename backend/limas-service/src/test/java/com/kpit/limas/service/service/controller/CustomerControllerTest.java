package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.CustomerConfigDto;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.impl.CustomerServiceImpl;
import com.kpit.limas.service.controller.CustomerController;
import com.kpit.limas.service.dto.CustomerDto;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class CustomerControllerTest.
 */
class CustomerControllerTest extends LimasServiceApplicationRestTests {

    /** The customer service impl. */
    @Autowired
    CustomerServiceImpl customerServiceImpl;

    /** The customer controller. */
    @InjectMocks
    private CustomerController customerController;

    /** The mock customer service. */
    @Mock
    IcustomerService mockCustomerService;

    /** The mock model mapper. */
    @Mock
    private ModelMapper mockModelMapper;

    /**
     * Test find all customer config.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(1)
        void testFindAllCustomerConfig() throws Exception {
        SystemUser sysUser = systemUserRepository.findByUserName("admin");
        Customer customer = new Customer("KPIT-test", "12345", new HashSet<>(), new HashSet<>(), sysUser);
        customer = customerServiceImpl.save(customer);
        List<Customer> customers = customerServiceImpl.findAll();
        ResultActions resultActions = mockMvc.perform(get("/limas/api/customer"))
                .andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        ObjectMapper objectMapper = new ObjectMapper();
        List<CustomerConfig> configList = objectMapper.readValue(responseInStirng,
                List.class);
        assertEquals(customers.size(), configList.size());

    }

    /**
     * Test find customer config by id.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(2)
        void testFindCustomerConfigById() throws Exception {
        List<Customer> customers = customerServiceImpl.findAll();
        Customer customer = customers.get(0);
        ResultActions resultActions = mockMvc.perform(get("/limas/api/customer/" + customer.getId()))
                .andExpect(status().isOk());
        String responseInStirng = resultActions.andReturn().getResponse().getContentAsString();
        assertTrue(responseInStirng.contains(customer.getName()));
    }

    /**
     * Test delete customer by id.
     *
     * @throws Exception the exception
     */
    @Test
    @Order(3)
    void testDeleteCustomerById() throws Exception {
        List<Customer> customer = customerServiceImpl.findAll();
        mockMvc.perform(delete("/limas/api/customer/" + customer.get(0).getId()))
                .andExpect(status().isOk());
        assertNotNull(customer);
    }

    /**
     * Test update server config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUpdateServerConfig() throws LimasException {
        CustomerDto customerDto = Mockito.mock(CustomerDto.class);
        Customer customer = Mockito.mock(Customer.class);
        when(mockModelMapper.map(customerDto, Customer.class)).thenReturn(customer);
        when(mockCustomerService.update(customer)).thenReturn(customer);
        when(mockModelMapper.map(customer, CustomerDto.class)).thenReturn(customerDto);
        ResponseEntity<?> responseEntity = customerController.update(customerDto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test update server license for given customer.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUpdateServerLicenseForGivenCustomer() throws LimasException {
        CustomerConfigDto customerConfigDto = Mockito.mock(CustomerConfigDto.class);
        CustomerConfig customerConfig = Mockito.mock(CustomerConfig.class);
        doNothing().when(mockCustomerService).updateServerLicense(customerConfig);
        ResponseEntity<?> responseEntity = customerController.updateServerLicense(customerConfigDto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test delete server license for given customer.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testDeleteServerLicenseForGivenCustomer() throws LimasException {
        Customer customer = Mockito.mock(Customer.class);
        when(mockCustomerService.findOne(1)).thenReturn(customer);
        when(mockCustomerService.delete(customer)).thenReturn(false);
        ResponseEntity<?> responseEntity = customerController.delete(1);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }
}
