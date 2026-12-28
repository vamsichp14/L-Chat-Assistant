package com.kpit.limas.service;

import com.kpit.limas.service.api.IemailNotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.actuate.jdbc.DataSourceHealthIndicator;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The Class DataSourceConnectionChecker.
 */
@Profile(value = "production")
@Component
public class DataSourceConnectionChecker {
    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(DataSourceConnectionChecker.class);

    /** The app context. */
    @Autowired
    ApplicationContext appContext;

    /** The email notification service. */
    @Autowired
    IemailNotificationService emailNotificationService;

    /** The to address. */
    @Value("${email.to}")
    private String toAddress;

    /** The from address. */
    @Value("${email.from}")
    private String fromAddress;

    /** The host name. */
    @Value("${app.host.name}")
    private String hostName;

    /** The email sent. */
    private boolean emailSent = false;

    /** The down for equality check status code. */
    private String down = "down";

    /**
     * Detect lost db connection.
     */
    @Scheduled(fixedDelay = 300000)
    public void detectLostDbConnection() {
        final DataSourceHealthIndicator dshi = appContext.getBean(DataSourceHealthIndicator.class);
        final var health = dshi.health();
        final var status = health.getStatus();
        if (!emailSent && status != null && down.equals(status.getCode())) {
            SLF4JLOGGER.error("Database connection lost");
            try {
                final JavaMailSender mailSender = emailNotificationService.mailSender();
                mailSender.send(dbConnectionLostMailMessage());
                synchronized (status) {
                    emailSent = true;
                }
            } catch (final Exception ex) {
                SLF4JLOGGER.error("'Database connection lost' email notification failed", ex);
            }
        }
    }

    /**
     * Db connection lost mail message.
     *
     * @return the simple mail message
     */
    private SimpleMailMessage dbConnectionLostMailMessage() {
        final var msg = new SimpleMailMessage();
        msg.setSubject("Database connection lost for the host '" + hostName + "'");
        msg.setTo(toAddress);
        msg.setFrom(fromAddress);
        msg.setText("Problem with database for the host '" + hostName + "'");

        return msg;
    }
}
