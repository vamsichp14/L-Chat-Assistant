package com.kpit.limas.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;

import com.icegreen.greenmail.util.GreenMail;
import com.icegreen.greenmail.util.GreenMailUtil;
import com.icegreen.greenmail.util.ServerSetupTest;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.Status;
import org.springframework.boot.actuate.jdbc.DataSourceHealthIndicator;
import org.springframework.boot.jdbc.EmbeddedDatabaseConnection;
import org.springframework.jdbc.datasource.SingleConnectionDataSource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSenderImpl;

/**
 * The Class DataSourceConnectionCheckerTest.
 */
class DataSourceConnectionCheckerTest extends AbstractLimasServiceTest {

    /** The data source. */
    private static SingleConnectionDataSource dataSource;

    /** The indicator. */
    private final DataSourceHealthIndicator indicator = new DataSourceHealthIndicator();

    /** The test smtp. */
    GreenMail testSmtp;

    /** The email sender. */
    JavaMailSenderImpl emailSender = new JavaMailSenderImpl();

    /**
     * Test data source connection checker test.
     */
    @Test
     void testDataSourceConnectionCheckerTest() {
        this.indicator.setDataSource(dataSource);
        final Health health = this.indicator.health();
        assertNotNull(health.getDetails().get("database"));
        // assertNotNull(health.getDetails().get("hello"));
    }

    /**
     * Before class setup.
     */
    @BeforeAll
    public static void beforeClassSetup() {
        final EmbeddedDatabaseConnection db = EmbeddedDatabaseConnection.H2;
        dataSource = new SingleConnectionDataSource(db.getUrl("testdb"), "sa", "", false);
        dataSource.setDriverClassName(db.getDriverClassName());
    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        testSmtp = new GreenMail(ServerSetupTest.SMTP);
        testSmtp.start();
        // set the test port
        emailSender.setPort(3025);
        emailSender.setHost("localhost");
    }


    /**
     * Error.
     *
     * @throws MessagingException the messaging exception
     */
    @Test
     void error() throws MessagingException {
        indicator.setDataSource(dataSource);
        // this.indicator.setQuery("SELECT COUNT(*) from EMPLOYEE");
        final Health health = this.indicator.health();

        assertNotNull(health.getDetails().get("database"));
        assertEquals(Status.UP, health.getStatus());

        final SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom("test@sender.com");
        message.setTo("test@receiver.com");
        message.setSubject("test");
        message.setText("test");

        emailSender.send(message);

        final MimeMessage[] messages = testSmtp.getReceivedMessages();
        assertEquals(1, messages.length);
        assertEquals("test", messages[0].getSubject());
        final String body = GreenMailUtil.getBody(messages[0]).replaceAll("=\r?\n", "");
        assertEquals("test", body);

    }

    /**
     * After class setup.
     */
    @AfterAll
    public void afterClassSetup() {
        if (dataSource != null) {
            dataSource.destroy();
        }
    }

    /**
     * After.
     */
    @AfterEach
    public void after() {
        testSmtp.stop();
    }

}
