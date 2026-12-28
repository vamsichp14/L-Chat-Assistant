package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.service.api.IcustomerService;
import java.io.BufferedReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.ResourceUtils;

/**
 * The Class CustomerRestInterfaceTest.
 */
class CustomerRestInterfaceTest extends LimasServiceApplicationRestTests {

    /** The customer service. */
    @Autowired
    IcustomerService customerService;

    /**
     * Test.
     *
     * @throws Exception the exception
     */
    @Test
    void test() throws Exception {
        Customer customer = new Customer("String", "String", null, null, null);
        customerService.save(customer);
        CustomerConfig customerConfig = new CustomerConfig();
        try (BufferedReader bufferedReader = Files.newBufferedReader(ResourceUtils.getFile("classpath:customerUpdate_server_license.txt").toPath(), StandardCharsets.UTF_8)) {

            String data = bufferedReader.readLine();
            customerConfig.setCustomerLicense(data);
            bufferedReader.close();
            String contextJson = json(customerConfig);
            mockMvc.perform(put("/limas/api/customer/s").content(contextJson).contentType(contentType)).andExpect(status().isOk());
            assertTrue(true);
        }
    }

}
