package com.kpit.limas.service.service;

import static org.junit.Assert.assertNotNull;

import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IemailNotificationService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.EmailContext;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;

/**
 * The Class EmailNotificationServiceImplTest.
 */
class EmailNotificationServiceImplTest extends AbstractLimasServiceTest {

    /** The email notification service. */
    @Autowired
    private IemailNotificationService emailNotificationService;

    /**
     * Test create message.
     *
     * @throws MessagingException the messaging exception
     */
    @Test
    void testCreateMessage() throws MessagingException {
        final JavaMailSender mailSender = emailNotificationService.mailSender();
        final EmailContext emailContext = new EmailContext();
        emailContext.setToEmail("test@email.com");
        emailContext.setFirstName("Test");
        emailContext.setLastName("User");
        emailContext.setProcessed(true);
        emailContext.setMessageKey("mail.request.process.notification");
        emailContext.setFromEmail("user@email.com");

        final MimeMessage msg = emailNotificationService.createMimeMessage(emailContext, mailSender);
        assertNotNull(msg.getSubject());
    }
  
    /**
     * Test create mime message with attachment for email.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateMimeMessageWithAttachmentForEmail() throws LimasException {
        String mailPropKey = "mail.request.process.notification";
        final EmailContext emailContext = new EmailContext();
        emailContext.setToEmail("test@email.com");
        emailContext.setFirstName("TestUser");
        emailContext.setLastName("Testing");
        emailContext.setMessageKey(mailPropKey);
        emailContext.setFromEmail("testMail@kpit.com");
        emailContext.setAttachmentMessage("Testing email notification");
        emailContext.setFileName("license.xml.bin");
        MimeMessage mimeMessage = emailNotificationService.createMimeMessageWithAttachment(emailContext,
            emailNotificationService.mailSender());
        assertNotNull(mimeMessage);
    }
    
  
    /**
     * Test create message by passing false.
     *
     * @throws MessagingException the messaging exception
     */
    
    @Test
    void testCreateMessageByPassingFalse() throws MessagingException {
        final JavaMailSender mailSender = emailNotificationService.mailSender();
        final EmailContext emailContext = new EmailContext();
        emailContext.setToEmail("test@email.com");
        emailContext.setFirstName("Test");
        emailContext.setLastName("User");
        emailContext.setProcessed(false);
        emailContext.setMessageKey("mail.request.process.notification");
        emailContext.setFromEmail("user@email.com");

        final MimeMessage msg = emailNotificationService.createMimeMessage(emailContext, mailSender);
        assertNotNull(msg.getSubject());
    }

    /**
     * Creates the message for email test.
     *
     * @throws MessagingException the messaging exception
     */
    @Test
    void createMessageForEmailTest() throws MessagingException {
        final JavaMailSender mailSender = emailNotificationService.mailSender();
        final EmailContext emailContext = new EmailContext();
        emailContext.setToEmail("test@email.com");
        emailContext.setFirstName("Test");
        emailContext.setLastName("User");
        emailContext.setLicenseProfile("service_tester");
        emailContext.setMessageKey("mail.request.process.notification");
        emailContext.setFromEmail("user@email.com");
        final MimeMessage msg = emailNotificationService.createMimeMessage(emailContext, mailSender, 20);
        assertNotNull(msg.getSubject());
    }
    
    

    /**
     * Test create password reset verification mail message for email.
     *
     * @throws MessagingException the messaging exception
     * @throws LimasException the limas exception
     */
    @Test
    void testCreatePasswordResetVerificationMailMessageForEmail() throws MessagingException, LimasException {
        final JavaMailSender mailSender = emailNotificationService.mailSender();
        final EmailContext emailContext = new EmailContext();
        emailContext.setToEmail("test@email.com");
        emailContext.setFirstName("Test");
        emailContext.setLastName("User");
        emailContext.setMessageKey("mail.request.process.notification");
        emailContext.setOneTimeLink("test_link");
        emailNotificationService.createPasswordResetVerificationMailMessage(emailContext, mailSender);
        
        final EmailContext emailContext1 = new EmailContext();
        emailContext1.setToEmail("test@email.com");
        emailContext1.setFirstName("Test");
        emailContext1.setLastName("User");
        emailContext1.setLicenseProfile("service_tester");
        emailContext1.setMessageKey("mail.request.process.notification");
        emailContext1.setFromEmail("user@email.com");
        final MimeMessage msg = emailNotificationService.createMimeMessage(emailContext1, mailSender, 20);
        assertNotNull(msg.getSubject());
    }
}
