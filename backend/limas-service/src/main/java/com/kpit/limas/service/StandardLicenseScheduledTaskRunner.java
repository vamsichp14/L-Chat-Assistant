package com.kpit.limas.service;

import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import java.util.Date;
import java.util.List;
import org.apache.commons.lang3.time.DateUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The Class StandardLicenseScheduledTaskRunner.
 *
 * @author vankadarit
 */
@Profile(value = "!license")
@Component
public class StandardLicenseScheduledTaskRunner {

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;

    /** The standard license config repository. */
    @Autowired
    IstandardLicenseConfigRepository standardLicenseConfigRepository;

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /**
     * Check expired standard licenses.
     */
    @Scheduled(cron = "1 0 0 * * ? ")
    public void checkExpiredStandardLicenses() {
        final List<License> licenses = licenseService.findByExpiry(DateUtils.addDays(new Date(), -1), new Date());
        for (License license : licenses) {
            StandardLicenseConfig standardLicenseConfig = standardLicenseConfigService
                    .findByProductProfile(license.getProductProfile().getId());
            if (standardLicenseConfig != null) {
                standardLicenseConfig
                        .setNumberOfOccupiedLicenses(standardLicenseConfig.getNumberOfOccupiedLicenses() - 1);
                standardLicenseConfigRepository.save(standardLicenseConfig);
            }
        }
    }
}
