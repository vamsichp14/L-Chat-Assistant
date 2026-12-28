package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.PasswordResetToken;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.PasswordResetDto;
import com.kpit.limas.service.api.IemailNotificationService;
import com.kpit.limas.service.api.IpasswordService;
import com.kpit.limas.service.api.ItokenService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.enc.PasswordHash;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.EmailContext;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.nio.charset.StandardCharsets;
import org.apache.commons.codec.binary.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * The Class PasswordServiceImpl.
 */
@Service
public class PasswordServiceImpl implements IpasswordService {

    /** The Constant RESET_PASSWORD_VERIFICTION_NOTIFICATION_MAIL_KEY. */
    private static final String RESET_PASSWORD_VERIFICTION_NOTIFICATION_MAIL_KEY = "mail.password.verification.notification";

    /** The Constant PASSWORD_UPDATED_NOTIFICATION_MAIL_KEY. */
    private static final String PASSWORD_UPDATED_NOTIFICATION_MAIL_KEY = "mail.password.updated.notification";

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(PasswordServiceImpl.class);

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The token service. */
    @Autowired
    ItokenService tokenService;

    /** The email notification service. */
    @Autowired
    IemailNotificationService emailNotificationService;

    /** The password reset endpoint. */
    @Value("${limas.password.reset.api}")
    private String passwordResetEndpoint;

    /** The limas url. */
    @Value("${limas.url}")
    private String limasUrl;

    /**
     * Send password reset token.
     *
     * @param email the email
     * @throws LimasException     the limas exception
     * @throws MessagingException the messaging exception
     */
    @Override
    public void sendPasswordResetToken(String email) throws LimasException, MessagingException {
        final User user = userService.findByEmail(email);
        if (user == null) {
            throw new LimasException("User not found in Limas backend for email " + email, new LimasException("User not found"));
        }
        // get reset password token
        final String token = tokenService.savePasswordResetToken(user);
        // create onetime link
        final String oneTimeLink = createPasswordResetOneTimeLinkForUser(token);
        // send password reset verification Email
        sendPasswordResetNotification(user, oneTimeLink, RESET_PASSWORD_VERIFICTION_NOTIFICATION_MAIL_KEY);
    }

    /**
     * Creates the password reset one time link for user.
     *
     * @param token the token
     * @return the string
     */
    private String createPasswordResetOneTimeLinkForUser(final String token) {
        return limasUrl + passwordResetEndpoint + token;
    }

    /**
     * Send password reset notification.
     *
     * @param user        the user
     * @param oneTimeLink the one time link
     * @param mailKey     the mail key
     * @throws LimasException     the limas exception
     * @throws MessagingException the messaging exception
     */
    private void sendPasswordResetNotification(final User user, final String oneTimeLink, final String mailKey)
        throws LimasException, MessagingException {
        final JavaMailSender mailSender = emailNotificationService.mailSender();

        final EmailContext emailContext = new EmailContext();
        emailContext.setToEmail(user.getEmail());
        emailContext.setFirstName(user.getFirstName());
        emailContext.setLastName(user.getLastName());
        emailContext.setMessageKey(mailKey);
        emailContext.setOneTimeLink(oneTimeLink);
        final MimeMessage msg = emailNotificationService.createPasswordResetVerificationMailMessage(emailContext, mailSender);
        mailSender.send(msg);
    }

    /**
     * Update password.
     *
     * @param token            the token
     * @param passwordResetDto the password reset dto
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean updatePassword(PasswordResetToken token, PasswordResetDto passwordResetDto) throws LimasException {
        final User user = userService.findByEmail(token.getEmail());
        if (user == null) {
            throw new LimasException("User not found in Limas backend for email " + token.getEmail(), new LimasException("User not found"));
        }
        final var password = new String(Base64.decodeBase64(passwordResetDto.getPassword()), StandardCharsets.UTF_8);
        final var passwordHash = new PasswordHash();
        final String hashPassword = passwordHash.hashPassword(password);
        user.setPassword(hashPassword);
        userService.update(user);
        // delete the passwodResetToken from table
        tokenService.deleteToken(token);
        // send password updated mail to user
        try {
            sendPasswordResetNotification(user, null, PASSWORD_UPDATED_NOTIFICATION_MAIL_KEY);
        } catch (final MessagingException e) {
            SLF4JLOGGER.error("Error while calling sending update password email ", e);
        }
        return true;
    }

}
