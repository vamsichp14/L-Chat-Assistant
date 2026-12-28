package com.kpit.limas.service;

import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.service.api.IemailNotificationService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.EmailContext;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.Date;
import java.util.List;
import org.apache.commons.lang3.time.DateUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The Class ExpiredStandardLicenseScheduledTaskRunner.
 *
 * @author ankushk2
 */
@Profile(value = { "license", "production" })
@Component
public class ExpiredStandardLicenseScheduledTaskRunner {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(ExpiredStandardLicenseScheduledTaskRunner.class);

    /** The Constant LICENSE_EXPIRY_NOTIFICATION_KEY. */
    private static final String LICENSE_EXPIRY_NOTIFICATION_KEY = "mail.licenseExpiry.notification";

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /** The is expiry email enabled. */
    @Value("${limas.send.expiry.email.enabled}")
    private String isExpiryEmailEnabled;

    /** The expiry days. */
    @Value("#{'${limas.expiry.email.days}'.split(',')}")
    private List<String> expiryDays;

    /** The from address. */
    @Value("${email.from}")
    private String fromAddress;

    /** The email notification service. */
    @Autowired
    IemailNotificationService emailNotificationService;

    /** The expiryStatus is used for expiry days status. */
    private String expiryStatus = "true";

    /**
     * Check standard license expiry.
     */
    @Scheduled(cron = "5 0 0 * * ? ")
    public void checkStandardLicenseExpiry() {
        if (expiryStatus.equals(isExpiryEmailEnabled) && !expiryDays.isEmpty()) {
            expiryDays.forEach(day -> {
                try {
                    notifyStandardLicenseExpiry(Integer.parseInt(day));
                } catch (NumberFormatException | LimasException e) {
                    logger.error("Error while calling the notifyStandardLicenseExpiry", e);
                }
            });
        }
    }

    /**
     * Notify standard license expiry.
     *
     * @param days the days
     * @throws LimasException the limas exception
     */
    private void notifyStandardLicenseExpiry(int days) throws LimasException {
        List<License> licenses = licenseService.findByExpiry(DateUtils.addDays(new Date(), days),
                DateUtils.addDays(new Date(), days + 1));
        JavaMailSender mailSender = null;
        MimeMessage msg = null;
        User user = null;
        ProductProfile profile = null;
        for (License license : licenses) {
            user = license.getUser();
            profile = license.getProductProfile();
            mailSender = emailNotificationService.mailSender();
            try {
                EmailContext emailContext = new EmailContext();
                emailContext.setToEmail(user.getEmail());
                emailContext.setFirstName(user.getFirstName());
                emailContext.setLastName(user.getLastName());
                emailContext.setLicenseProfile(profile.getName());
                emailContext.setMessageKey(LICENSE_EXPIRY_NOTIFICATION_KEY);
                emailContext.setFromEmail(fromAddress);
                msg = emailNotificationService.createMimeMessage(emailContext, mailSender, days);
                mailSender.send(msg);
            } catch (MessagingException e) {
                throw new LimasException("Exception while sending the user license expiry email {} " + e.getMessage(),
                        e);
            }
        }

    }
}
