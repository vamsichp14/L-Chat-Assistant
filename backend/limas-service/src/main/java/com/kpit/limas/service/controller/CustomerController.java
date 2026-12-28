package com.kpit.limas.service.controller;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dto.CustomerConfigDto;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.dto.CustomerDto;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class CustomerController.
 *
 * @author amodm1
 */
@RestController
@RequestMapping("/limas/api/customer")
@OpenAPIDefinition(tags = {
    @Tag(name = "Customer", description = "Operations pertaining to server configuration for LIMAS on customer environment") })
@PreAuthorize("hasRole('ADMIN')")
@SuppressFBWarnings(value = "ENTITY_LEAK", justification = "This controller preserves the existing customer response contract")
public class CustomerController {

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The customer service. */
    @Autowired
    IcustomerService customerService;

    /**
     * Find all.
     *
     * @return the response entity
     */
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @GetMapping
    @Operation(summary = "List all server configurations")
    public ResponseEntity<List<Customer>> findAll() {
        List<Customer> customers = customerService.findAll();
        return new ResponseEntity<>(customers, HttpStatus.OK);
    }

    /**
     * Find.
     *
     * @param id the id
     * @return the response entity
     */
    @GetMapping(value = "{id}")
    @Operation(summary = "Find a server configuration using identity (id)")
    public ResponseEntity<CustomerDto> find(@PathVariable("id") long id) {
        Customer customer = customerService.findOne(id);
        CustomerDto custdto = modelMapper.map(customer, CustomerDto.class);
        return new ResponseEntity<>(custdto, HttpStatus.OK);
    }

    /**
     * Update.
     *
     * @param cust the cust
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update a server configuration")
    public ResponseEntity<CustomerDto> update(@RequestBody CustomerDto cust) throws LimasException {
        Customer updateRequest = modelMapper.map(cust, Customer.class);
        Customer customer = customerService.update(updateRequest);
        CustomerDto custdto = modelMapper.map(customer, CustomerDto.class);
        return new ResponseEntity<>(custdto, HttpStatus.OK);
    }

    /**
     * Update server license.
     *
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/s")
    @Operation(summary = "update server license")
    public ResponseEntity<CustomerDto> updateServerLicense(@RequestBody CustomerConfigDto config)
            throws LimasException {
        CustomerConfig configure = modelMapper.map(config, CustomerConfig.class);
        customerService.updateServerLicense(configure);
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * Delete.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a server configuration")
    public ResponseEntity<HttpStatus> delete(@PathVariable("id") long id) throws LimasException {
        Customer customer = customerService.findOne(id);
        if (customerService.delete(customer)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
