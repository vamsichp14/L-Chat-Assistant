package com.kpit.limas.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.service.api.IcustomerConfigService;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.enc.AesEcnProvider;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The Class LicenseChecker.
 *
 * @author amodm1
 * 
 *         This class check in there is any inconsistency between the license
 *         that is generated for the customer versus the license that has been
 *         issued to the customer
 */
@Component
@Profile(value = "!license")
public class LicenseChecker {

    /** The Constant LICENSE_CHECKER. */
    private static final String LICENSE_CHECKER = "LicenseChecker: ";

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(LicenseChecker.class);

    /** The value for size. */
    private int value = 1;

    /** The enc provider. */
    @Autowired
    AesEcnProvider encProvider;

    /** The customer config service. */
    @Autowired
    IcustomerConfigService customerConfigService;

    /** The customer service. */
    @Autowired
    IcustomerService customerService;

    /** The floating licenseconfig service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseconfigService;

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    private boolean isFloatingLicenseTampered(FloatingLicenseConfig storedFlConfig, FloatingLicenseConfig floatingLicenseConfig) {
        if (storedFlConfig.getNumberOfLicenses() != floatingLicenseConfig.getNumberOfLicenses()
            || !storedFlConfig.getExpirationDate().toInstant().equals(floatingLicenseConfig.getExpirationDate().toInstant())
            || !storedFlConfig.getMaintenanceDate().toInstant().equals(floatingLicenseConfig.getMaintenanceDate().toInstant())) {
            SLF4JLOGGER.warn("LICENSE TAMPERED!");
            return true;
        }
        return false;
    }
    
    private boolean isFloatingLicensesTampered(Set<FloatingLicenseConfig> floatingLicenseConfigs,
            List<FloatingLicenseConfig> storedFlConfigs) {

        final Comparator<FloatingLicenseConfig> floatingLicenseConfigComparator = (FloatingLicenseConfig flConfig1,
                FloatingLicenseConfig flConfig2) -> flConfig1.getProductProfile().getName()
                        .compareTo(flConfig1.getProductProfile().getName());

        storedFlConfigs.sort(floatingLicenseConfigComparator);
        final List<FloatingLicenseConfig> floatingLicenseConfigList = floatingLicenseConfigs.stream()
                .collect(Collectors.toList());
        floatingLicenseConfigList.sort(floatingLicenseConfigComparator);
        if (floatingLicenseConfigList.size() != storedFlConfigs.size()) {
            return true;
        }

        for (var i = 0; i < floatingLicenseConfigList.size(); i++) {
            if (isFloatingLicenseTampered(floatingLicenseConfigList.get(i), storedFlConfigs.get(i))) {
                return true;
            }
        }

        return false;

    }

    private boolean isStandardLicenseTampered(StandardLicenseConfig slConfigStored, StandardLicenseConfig standardLicenseConfig) {
        if (slConfigStored.getNumberOfLicenses() != standardLicenseConfig.getNumberOfLicenses()
            || !slConfigStored.getExpirationDate().toInstant().equals(standardLicenseConfig.getExpirationDate().toInstant())
            || !slConfigStored.getMaintenanceDate().toInstant().equals(standardLicenseConfig.getMaintenanceDate().toInstant())) {
            SLF4JLOGGER.warn("LICENSE TAMPERED!");
            return true;
        }
        return false;
    }

    private boolean isStandardLicensesTampered(Set<StandardLicenseConfig> standardLicenseConfigs,
            List<StandardLicenseConfig> storedSlConfigs) {

        final Comparator<StandardLicenseConfig> standardLicenseConfigComparator = (StandardLicenseConfig slConfig1,
                StandardLicenseConfig slConfig2) -> slConfig1.getProductProfile().getName()
                        .compareTo(slConfig1.getProductProfile().getName());

        storedSlConfigs.sort(standardLicenseConfigComparator);
        final List<StandardLicenseConfig> standardLicenseConfigList = standardLicenseConfigs.stream()
                .collect(Collectors.toList());
        standardLicenseConfigList.sort(standardLicenseConfigComparator);

        if (standardLicenseConfigList.size() != storedSlConfigs.size()) {
            return true;
        }

        for (var i = 0; i < standardLicenseConfigList.size(); i++) {
            if (isStandardLicenseTampered(standardLicenseConfigList.get(i), storedSlConfigs.get(i))) {
                return true;
            }
        }

        return false;

    }

    /**
     * Verify license.
     */
    @Scheduled(fixedRate = 600000)
    public void verifyLicense() {
        SLF4JLOGGER.debug("Licenses verification started");
        // get the stored licenses string from customer config.
        final List<CustomerConfig> configs = customerConfigService.findAll();
        // multiple configs not allowed
        if (configs.isEmpty() || configs.size() > value) {
            SLF4JLOGGER.warn(
                    "INVALID LICENSE MODIFICATION, SERVER CONFIG DESTROYED. RECONFIGURING SERVER. - Database cleanup required");
            // Remove configs. This will cause the web UI to ask for license
            // again. Do we need to disable the server?
            dumpConfig();
            return;
        }
        String custDecJson;
        var floatingTampered = false;
        var stdTampered = false;

        List<StandardLicenseConfig> storedSlConfigs = new ArrayList<>();

        List<FloatingLicenseConfig> storedFlConfigs = new ArrayList<>();

        try {
            custDecJson = encProvider.decrypt(configs.get(0).getCustomerLicense());
            final var mapper = new ObjectMapper();
            final Customer customer = mapper.readValue(custDecJson, Customer.class);
            final Set<StandardLicenseConfig> standardLicenseConfigs = customer.getStandardLicenseConfigs();
            storedSlConfigs = standardLicenseConfigService.findAll();

            stdTampered = isStandardLicensesTampered(standardLicenseConfigs, storedSlConfigs);

            final Set<Group> groups = customer.getUserGroups();
            storedFlConfigs = floatingLicenseconfigService.findAll();

            for (final Group group : groups) {
                final Set<FloatingLicenseConfig> floatingLicenseConfigs = group.getFloatingLicenseConfigs();
                if (isFloatingLicensesTampered(floatingLicenseConfigs, storedFlConfigs)) {
                    floatingTampered = true;
                    break;
                }
            }

        } catch (final RuntimeException ex) {
            SLF4JLOGGER.error(LICENSE_CHECKER, ex);
        } catch (Exception ex) {
            updateCustomerDetails();
            floatingTampered = true;
            stdTampered = true;
            SLF4JLOGGER.error(LICENSE_CHECKER, ex);
        } finally {
            if (floatingTampered) {
                floatingConfigReset(storedFlConfigs);
            }
            if (stdTampered) {
                standardConfigReset(storedSlConfigs);
            }
        }
    }

    /**
     * Restore default.
     */
    private void updateCustomerDetails() {
        List<Customer> customers = customerService.findAll();
        for (Customer customer : customers) {
            customer.setIsManipulated(true);
            try {
                customerService.save(customer);
            } catch (Exception ex1) {
                SLF4JLOGGER.error(LICENSE_CHECKER, ex1);
            }
        }
    }

    /**
     * Floating config reset.
     *
     * @param flConfigsStored the fl configs stored
     */
    private void floatingConfigReset(final List<FloatingLicenseConfig> flConfigsStored) {
        try {
            for (FloatingLicenseConfig floatingLicenseConfig : flConfigsStored) {
                floatingLicenseConfig.setNumberOfLicenses(0);
                floatingLicenseConfig.setNumberOfOccupiedLicenses(0);
                floatingLicenseConfig.setExpirationDate(new Date());
                floatingLicenseConfig.setMaxCheckoutTimeInHours(0);
                Set<FloatingLicense> licenses = floatingLicenseConfig.getFloatingLicenses();
                for (FloatingLicense floatingLicense : licenses) {
                    floatingLicenseService.delete(floatingLicense);
                    SLF4JLOGGER.info("Deleting Floating Licenses");
                }
                floatingLicenseconfigService.update(floatingLicenseConfig);
                SLF4JLOGGER.info("Resetting Floating License config");
            }
        } catch (Exception ex) {
            SLF4JLOGGER.error(LICENSE_CHECKER, ex);
        }
    }

    /**
     * Standard config reset.
     *
     * @param slConfigsStored the sl configs stored
     */
    private void standardConfigReset(final List<StandardLicenseConfig> slConfigsStored) {
        try {
            for (StandardLicenseConfig standardLicenseConfig : slConfigsStored) {
                standardLicenseConfig.setNumberOfLicenses(0);
                standardLicenseConfig.setNumberOfOccupiedLicenses(0);
                standardLicenseConfig.setExpirationDate(new Date());
                standardLicenseConfigService.update(standardLicenseConfig);
                SLF4JLOGGER.info("Resetting Standard License config");
            }
        } catch (Exception ex) {
            SLF4JLOGGER.error(LICENSE_CHECKER, ex);
        }
    }

    /**
     * Dump config.
     */
    private void dumpConfig() {
        List<CustomerConfig> configs = customerConfigService.findAll();

        for (CustomerConfig customerConfig : configs) {
            try {
                customerConfigService.delete(customerConfig);
            } catch (LimasException ex) {
                SLF4JLOGGER.error(LICENSE_CHECKER, ex);
            }
        }
        for (Customer customer : customerService.findAll()) {
            try {
                customerService.delete(customer);
            } catch (Exception ex) {
                SLF4JLOGGER.error(LICENSE_CHECKER, ex);
            }
        }
    }
}
