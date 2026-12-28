package com.kpit.limas.service;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.exception.LimasException;
import java.util.Date;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The Class FloatingLicenseScheduledTaskRunner.
 */
@Profile(value = { "production", "testing" })
@Component
public class FloatingLicenseScheduledTaskRunner {

    /** The slf 4 j logger. */
    private static final Logger slf4jLogger = LoggerFactory.getLogger(FloatingLicenseScheduledTaskRunner.class);

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /** The floating license history service. */
    @Autowired
    IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /**
     * Check expired floating licenses.
     */
    @Scheduled(fixedRate = 600000)
    public void checkExpiredFloatingLicenses() {
        slf4jLogger.debug("Floating licence check started");
        final var now = new Date();
        // always check for current date and time
        final List<FloatingLicense> floatingLicenses = floatingLicenseService.findByExpiringOn(now);
        if (null != floatingLicenses && !floatingLicenses.isEmpty()) {
            try {
                slf4jLogger.info("Expired floating licence found {}", floatingLicenses.size());
                // store floating license in the history table before deleting
                // it.
                floatingLicenseHistoryService.saveFloatingLicenseHistory(floatingLicenses, now);
                floatingLicenseService.delete(floatingLicenses);
            } catch (final LimasException e) {
                slf4jLogger.error("Exception occured while deleting floating license", e);
            }
        }
    }
}
