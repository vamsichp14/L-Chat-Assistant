package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.repository.IcustomerConfigRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.impl.CustomerServiceImpl;
import com.kpit.limas.service.enc.AesEcnProvider;
import com.kpit.limas.service.exception.LimasException;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.GeneralSecurityException;
import java.util.HashSet;
import java.util.List;
import org.junit.Assert;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;


/**
 * The Class CustomerServiceImplTest.
 */
class CustomerServiceImplTest extends AbstractLimasServiceTest {

    /** The customer service. */
    @Autowired
    private IcustomerService customerService;

    /** The customer. */
    private Customer customer;
    
    @Autowired
    CustomerServiceImpl customerServiceImpl;
    
    @Autowired
    IproductProfileRepository productProfileRepository; 
    
    @Autowired
    IsystemUserRepository systemUserRepository;
    
    @Autowired
    IgroupRepository groupRepository;
    
    @Autowired
    IcustomerConfigRepository customerConfigRepository;
    
    @Autowired
    AesEcnProvider encProvider;
  
    /**
     * Test save customer.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSaveCustomer() throws LimasException {
        customer = new Customer("CLAAS_Germany", "12345", new HashSet<>(), new HashSet<>(), null);
        customer = customerService.save(customer);
        assertTrue(customer.getId() > 0);
    }

    private String encryptLicense(String plainLicense) throws GeneralSecurityException, UnsupportedEncodingException {
        // Assuming encProvider is already autowired in the test class
        return encProvider.encrypt(plainLicense);   // returns Base64 string <IV><ciphertext+tag>
    }

    /**
     * Test save updated license.
     *
     * @throws LimasException the limas exception
     * @throws FileNotFoundException the file not found exception
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws GeneralSecurityException Exception
     */
    @Test
    @Order(2)
    @Disabled("temparoriliy disabled for scb release")
     void testSaveUpdatedLicenseOfCustomer() throws IOException, LimasException, GeneralSecurityException {
        Path root = Path.of("").toAbsolutePath();
        Path licenseFile = Paths.get(root.toString(),
                                     "src", "test", "resources",
                                     "CLAAS_Germany_server_license_New.txt");
        String plainLicense = Files.readString(licenseFile, StandardCharsets.UTF_8);

        // **Encrypt** the license with the same provider used by the service
        String encryptedLicense = encryptLicense(plainLicense);

        CustomerConfig customerConfig = new CustomerConfig();
        customerConfig.setCustomerLicense(encryptedLicense);   // <-- Base64 payload
        // (rest of the setup – persisting user, product, etc.)

        customerService.updateServerLicense(customerConfig);

        List<Customer> cust = customerService.findAll();
        Assert.assertEquals("12345", cust.get(0).getServerHardwareId());
        
    }
    
 
    /**
     * Test find one by customer id.
     */
    @Test
    @Order(3)
        void testFindOneByCustomerId() {
        Customer customerValue = customerService.findOne(customer.getId());
        assertEquals(customerValue.getId(), customer.getId());
    }
    
 
    /**
     * Test count of customer.
     */
    @Test
    @Order(4)
        void testCountOfCustomer() {
        long customerValue = customerService.count();
        assertEquals(1, customerValue);
    }

    
    /**
     * Test update customer.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
        void testUpdateCustomer() throws LimasException {
        customer.setName("test-customer");
        customer.setServerHardwareId("12345");
        Customer updatedCustomer = customerService.update(customer);
        assertEquals("12345", updatedCustomer.getServerHardwareId());
    }
    

    /**
     * Test verify customer name.
     */
    @Test
    @Order(6)
        void testVerifyCustomerName() {
        Customer updatedCustomer = customerService.findByName("test-customer");
        assertEquals("test-customer", updatedCustomer.getName());
    }
    

    
    /**
     * Test delete customer.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
        void testDeleteCustomer() throws LimasException {
        Customer newCustomer = new Customer("KPIT-Test", "14536", new HashSet<>(), new HashSet<>(), null);
        newCustomer = customerService.save(newCustomer);
        assertTrue(customerService.delete(newCustomer));
    }
}
