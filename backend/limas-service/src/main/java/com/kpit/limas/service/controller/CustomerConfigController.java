package com.kpit.limas.service.controller;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dto.CustomerConfigDto;
import com.kpit.limas.service.api.IcustomerConfigService;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class CustomerConfigController.
 */
@RestController
@RequestMapping("/limas/api/cust")
@OpenAPIDefinition(tags = {
    @Tag(name = "CustomerConfig", description = "Operations pertaining to server configuration for customers on LIMAS") })
@PreAuthorize("hasRole('ADMIN')")
@SuppressFBWarnings(
        value = {"ENTITY_LEAK", "ENTITY_MASS_ASSIGNMENT"},
        justification = "This controller preserves the existing customer configuration request and response contract")
public class CustomerConfigController {

    /** The Constant API_CRITERIA_ID. */
    private static final String API_CRITERIA_ID = "id"; 

    /** The customer config service. */
    @Autowired
    IcustomerConfigService customerConfigService;
    
    @Value("${limas.entities.select.criteria}")
    private String apiCriteria;

    /**
     * Creates the license.
     *
     * @param custDto the cust
     * @return CustomerConfig tyoe config
     * @throws LimasException the limas exception
     */

    @PostMapping
    @Operation(summary = "Create customer config for the serve license")
    public ResponseEntity<CustomerConfigDto> create(@RequestBody CustomerConfigDto custDto) throws LimasException {
        // create email config
        CustomerConfig custConfig = generateCustomerConfig(custDto);
        CustomerConfig customer = customerConfigService.save(custConfig);
        CustomerConfigDto configDto = generateConfigDto(customer);
        return new ResponseEntity<>(configDto, HttpStatus.CREATED);
    }

    /**
     * Customer config dto generator.
     *
     * @param customer object
     * @return dto.
     */
    private CustomerConfigDto generateConfigDto(CustomerConfig customer) {
        CustomerConfigDto configDto = new CustomerConfigDto();
        configDto.setId(customer.getId());
        configDto.setName(customer.getName());
        configDto.setServerHardwareId(customer.getServerHardwareId());
        configDto.setUserGroups(customer.getUserGroups());
        configDto.setStandardLicenseConfigs(customer.getStandardLicenseConfigs());
        configDto.setSystemUserId(customer.getSystemUserId());
        configDto.setStandard(customer.getIsStandard());
        configDto.setHybrid(customer.getIsHybrid());
        configDto.setFullLicense(customer.getIsFullLicense());
        configDto.setCustomerLicense(customer.getCustomerLicense());
        return configDto;
    }

    /**
     * Creates the license.
     *
     * @param custDto the cust
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping(value = "/c")
    @Operation(summary = "Create serve license")
    public ResponseEntity<CustomerConfigDto> createLicense(@RequestBody CustomerConfigDto custDto)
            throws LimasException {
        // create email config
        CustomerConfig custConfig = generateCustomerConfig(custDto);
        custConfig.setCustomerLicense(custDto.getCustomerLicense());
        customerConfigService.saveLicensedCustomer(custConfig);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all customer configurations")
    public ResponseEntity<List<CustomerConfig>> findAll() {
        List<CustomerConfig> customers = customerConfigService.findAll();
        return new ResponseEntity<>(customers, HttpStatus.OK);
    }

    /**
     * Find.
     *
     * @param idString the id
     * @return the response entity
     */
    @GetMapping(value = "{id}")
    @Operation(summary = "Find customer configuration by id")
    public ResponseEntity<CustomerConfigDto> find(@PathVariable("id") String idString) {
        CustomerConfig customerConfig = resolveCustomerConfig(idString);
        CustomerConfigDto configDto = generateConfigDto(customerConfig);
        return new ResponseEntity<>(configDto, HttpStatus.OK);
    }

    /**
     * Export license.
     *
     * @param idString the id
     * @return the response entity
     */
    @GetMapping(value = "/c/{id}")
    @Operation(summary = "Export server license using identifier (id)")
    public ResponseEntity<CustomerConfigDto> exportLicense(@PathVariable("id") String idString) {
        CustomerConfig customerConfig = resolveCustomerConfig(idString);
        CustomerConfigDto configDto = null;
        if (customerConfig != null) {
            configDto = generateConfigDto(customerConfig);
        }
        return new ResponseEntity<>(configDto, HttpStatus.OK);
    }

    private CustomerConfig resolveCustomerConfig(String idString) {
        CustomerConfig customerConfig;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            long id = Long.parseLong(idString);
            customerConfig = customerConfigService.findOne(id);
        } else {
            customerConfig = customerConfigService.findByUuid(idString);
        }
        return customerConfig;
    }

    /**
     * Update.
     *
     * @param cust the cust
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update customer configuration")
    public ResponseEntity<CustomerConfig> update(@RequestBody CustomerConfig cust) throws LimasException {
        CustomerConfig customer = customerConfigService.update(cust);
        return new ResponseEntity<>(customer, HttpStatus.OK);
    }

    /**
     * Delete.
     *
     * @param idString the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a customer config using the provided identity (id)")
    public ResponseEntity<CustomerConfig> delete(@PathVariable("id") String idString) throws LimasException {
        long customerId = Long.parseLong(idString);
        CustomerConfig customer = customerConfigService.findOne(customerId);
        if (customerConfigService.delete(customer)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Generate customer config.
     *
     * @param custDto the cust dto
     * @return the customer config
     */
    private CustomerConfig generateCustomerConfig(CustomerConfigDto custDto) {
        CustomerConfig custConfig = new CustomerConfig();
        custConfig.setCustomerLicense(custDto.getCustomerLicense());
        custConfig.setId(custDto.getId());
        custConfig.setIsFullLicense(custDto.isFullLicense());
        custConfig.setIsHybrid(custDto.isHybrid());
        custConfig.setIsStandard(custDto.isStandard());
        custConfig.setName(custDto.getName());
        custConfig.setServerHardwareId(custDto.getServerHardwareId());
        custConfig.setStandardLicenseConfigs(custDto.getStandardLicenseConfigs());
        custConfig.setSystemUserId(custDto.getSystemUserId());
        custConfig.setUserGroup(custDto.getUserGroups());
        return custConfig;
    }

}
