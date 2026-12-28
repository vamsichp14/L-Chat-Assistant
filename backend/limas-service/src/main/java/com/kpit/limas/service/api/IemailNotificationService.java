package com.kpit.limas.service.api;

import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.EmailContext;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.JavaMailSender;

/**
 * The Interface IEmailNotificationService.
 */
@SuppressWarnings("squid:S107")
public interface IemailNotificationService {

    /**
     * Mail sender.
     *
     * @return the java mail sender
     */
    public JavaMailSender mailSender();

    /**
     * Creates the mime message.
     *
     * @param emailContext the email context
     * @param mailSender the mail sender
     * @return the mime message
     * @throws MessagingException the messaging exception
     */
    public MimeMessage createMimeMessage(final EmailContext emailContext, final JavaMailSender mailSender)
            throws MessagingException;

    /**
     * Creates the mime message.
     *
     * @param emailContext the email context
     * @param mailSender the mail sender
     * @param expiryDays the expiry days
     * @return the mime message
     * @throws MessagingException the messaging exception
     */
    public MimeMessage createMimeMessage(final EmailContext emailContext, final JavaMailSender mailSender,
            int expiryDays) throws MessagingException;
    
    /**
     * Creates the mime message with attachment.
     *
     * @param emailContext the email context
     * @param mailSender the mail sender
     * @return the mime message
     * @throws LimasException the limas exception
     */
    public MimeMessage createMimeMessageWithAttachment(final EmailContext emailContext, final JavaMailSender mailSender) throws LimasException;

    /**
     * Creates the password reset verification mail message.
     *
     * @param emailContext the email context
     * @param mailSender the mail sender
     * @return the mime message
     * @throws LimasException the limas exception
     * @throws MessagingException the messaging exception
     */
    public MimeMessage createPasswordResetVerificationMailMessage(final EmailContext emailContext, final JavaMailSender mailSender)
            throws LimasException, MessagingException;

}
