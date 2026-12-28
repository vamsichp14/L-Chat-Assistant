package com.kpit.limas.service.api.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.repository.IcustomerConfigRepository;
import com.kpit.limas.dao.repository.IcustomerRepository;
import com.kpit.limas.service.api.IcustomerConfigService;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.enc.AesEcnProvider;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.CustomerLicenseGenerator;
import java.io.IOException;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.List;
import java.util.Optional;
import javax.crypto.BadPaddingException;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class CustomerConfigServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings("PMD.CyclomaticComplexity")
public class CustomerConfigServiceImpl implements IcustomerConfigService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(CustomerConfigServiceImpl.class);
    private static final String USER_GROUP_REPLACE_STRING = "userGroup\":";
    private static final String USER_GROUPS_REPLACE_STRING = "userGroups\":";
    /** The customer config repository. */
    @Autowired
    IcustomerConfigRepository customerConfigRepository;

    /** The customer service. */
    @Autowired
    IcustomerService customerService;

    /** The cust license generator. */
    @Autowired
    CustomerLicenseGenerator custLicenseGenerator;

    /** The enc provider. */
    @Autowired
    AesEcnProvider encProvider;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The group service. */
    @Autowired
    IgroupService groupService;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /** The customer repository. */
    @Autowired
    IcustomerRepository customerRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findAll()
     */
    @Override
    public List<CustomerConfig> findAll() {
        return customerConfigRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the customer config
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findOne(long)
     */
    @Override
    public CustomerConfig findOne(final long id) {
        Optional<CustomerConfig> value = customerConfigRepository.findById(id);
        CustomerConfig config = value.orElseThrow();

        String bs = null;
        try {
            bs = custLicenseGenerator.generateLicenseBytes(config);
        } catch (final Exception e) {
            LOGGER.error("Exception while generating license in bytes", e);
        }
        config.setCustomerLicense(bs);
        return config;
    }

    /**
     * Count.
     *
     * @return the long
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#count()
     */
    @Override
    public long count() {
        return customerConfigRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the customer config
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#save(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public CustomerConfig save(final CustomerConfig e) throws LimasException {

        validateCustomerConfigData(e);
        try {
            String bs = custLicenseGenerator.generateLicenseBytes(e);
            e.setCustomerLicense(bs);
        } catch (final Exception ex) {
            throw new LimasException("Exception while generating license in bytes {} " + e.getCustomerLicense(), ex);

        }
        e.setUuid();
        return customerConfigRepository.save(e);
    }

    private void validateCustomerConfigData(CustomerConfig e) throws LimasException {
        if (null == e || e.getId() != 0) {
            throw new LimasException("Invalid CustomerConfig entity passed to save" + e);
        }

        /*
         * name and hardwareId empty check should be done in limas instance but not in
         * customer instance because in customer instance customerConfig entity always
         * has name and hardwareId value empty. In limas instance customercount will be
         * 0, to differenciate between customer and limas instance we used customercount
         * validation
         */
        long customerCount = customerRepository.count();
        if (customerCount == 0) {
            if (e.getName().isEmpty()) {
                throw new LimasException("customer name cannot be empty" + e.getName());
            }
            if (e.getServerHardwareId().isEmpty()) {
                throw new LimasException("customer hardwareId cannot be empty" + e.getServerHardwareId());
            }
        }
        try {
            String bs = custLicenseGenerator.generateLicenseBytes(e);
            e.setCustomerLicense(bs);
        } catch (final IOException | InvalidKeyException | NoSuchAlgorithmException | NoSuchPaddingException | InvalidAlgorithmParameterException | IllegalBlockSizeException
                | BadPaddingException ex) {
            throw new LimasException("Exception while generating license in bytes {}" + ex.getMessage(), ex);
        }

    }

    /**
     * This method is called when the license is to be applied to the server
     * installation.
     *
     * @param config the config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public void saveLicensedCustomer(final CustomerConfig config) throws LimasException {
        // decrypt the license string and create a CustomerConfig object
        try {
            String custDecJson = encProvider.decrypt(config.getCustomerLicense());
            custDecJson = custDecJson.replace(USER_GROUP_REPLACE_STRING, USER_GROUPS_REPLACE_STRING); //This need to be reverted once all customers
            //gets migrated to and above 2.12.4 limas version
            var mapper = new ObjectMapper();
            Customer customer = mapper.readValue(custDecJson, Customer.class);
            LOGGER.info("CREATING LICENSE ENTRY FOR {}", customer.getName());
            custLicenseGenerator.generateLicenseData(customer);
            // Also need to save the CustomerConfig for cross verification
            config.setUuid();
            config.setIsFullLicense(customer.isFullLicense());
            config.setIsHybrid(customer.isHybrid());
            config.setIsStandard(customer.isStandard());
            config.setName(customer.getName());
            config.setServerHardwareId(customer.getServerHardwareId());
            config.setSystemUserId(customer.getSystemUser().getId());
            customerConfigRepository.save(config);
            customer = customerService.save(customer);
            for (StandardLicenseConfig standardLicenseConfig : customer.getStandardLicenseConfigs()) {
                standardLicenseConfig.setCustomer(customer);
                standardLicenseConfigService.save(standardLicenseConfig);
            }
        } catch (RuntimeException ex) {
            throw new LimasException("Exception in Limas license" + ex.getMessage(), ex);
        } catch (final Exception ex) {
            throw new LimasException("Exception in Limas license " + ex.getMessage(), ex);
        }
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#delete(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public boolean delete(final CustomerConfig e) throws LimasException {
        var result = false;
        if (null != e) {
            try {
                if (!e.getStandardLicenseConfigs().isEmpty()) {
                    for (StandardLicenseConfig standardLicenseConfig : e.getStandardLicenseConfigs()) {
                        standardLicenseConfigService.delete(standardLicenseConfig);
                    }
                }
                customerConfigRepository.delete(e);
                result = true;
            } catch (final Exception ex) {
                LOGGER.error("Exception while deleting customer config", ex);
            }
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the customer config
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#update(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public CustomerConfig update(final CustomerConfig e) throws LimasException {

        if (null == e || e.getId() == 0) {
            throw new LimasException("Invalid CustomerConfig entity passed for update" + e);
        }
        Optional<CustomerConfig> value = customerConfigRepository.findById(e.getId());
        CustomerConfig customerConfig = new CustomerConfig();
        if (value.isPresent()) {
            customerConfig = value.get();
        }

        if (null == customerConfig) {
            throw new LimasException("Could not find customer to update " + e);
        }

        customerConfig.setName(e.getName());
        customerConfig.setServerHardwareId(e.getServerHardwareId());
        customerConfig.setStandardLicenseConfigs(e.getStandardLicenseConfigs());
        customerConfig.setSystemUserId(e.getSystemUserId());
        customerConfig.setUserGroup(e.getUserGroups());
        customerConfig.setIsFullLicense(e.getIsFullLicense());
        customerConfig.setIsStandard(e.getIsStandard());
        customerConfig.setIsHybrid(e.getIsHybrid());
        try {
            String bs = custLicenseGenerator.generateLicenseBytes(e);
            customerConfig.setCustomerLicense(bs);
        } catch (final Exception ex) {
            throw new LimasException("Exception while updating customer config {} " + customerConfig.getName(), ex);
        }
        return customerConfigRepository.save(customerConfig);
    }

    @Override
    public CustomerConfig findByUuid(String uuid) {
        return customerConfigRepository.findByUuid(uuid);
    }

}
