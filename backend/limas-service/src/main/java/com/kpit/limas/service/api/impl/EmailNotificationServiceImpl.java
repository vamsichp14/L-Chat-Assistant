package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.service.LimasUtils;
import com.kpit.limas.service.api.IemailConfigService;
import com.kpit.limas.service.api.IemailNotificationService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.EmailContext;
import jakarta.mail.Message;
import jakarta.mail.MessagingException;
import jakarta.mail.Multipart;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeBodyPart;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.text.MessageFormat;
import java.util.List;
import java.util.Properties;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * The Class EmailNotificationServiceImpl.
 *
 * @author swathip1
 */
@Service
@SuppressWarnings("findsecbugs:SMTP_HEADER_INJECTION")
public class EmailNotificationServiceImpl implements IemailNotificationService {

    /** The Constant PROPERTY_FILE. */
    private static final String PROPERTY_FILE = "MailTemplate.properties";

    /** The Constant Mail CONTENT. */
    private static final String CONTENT = ".content";

    /** The Constant Mail SUBJECT. */
    private static final String SUBJECT = ".subject";

    /** The Constant Mail ALTERNATIVE. */
    private static final String ALTERNATIVE = "alternative";

    /** The Constant Mail CONTENT_TYPE. */
    private static final String CONTENT_TYPE = "text/html";

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(EmailNotificationServiceImpl.class);

    /** The email username. */
    @Value("${email.username}")
    private String emailUsername;

    /** The email password. */
    @Value("${email.password}")
    private String emailPassword;

    /** The from address. */
    @Value("${email.from}")
    private String fromAddress;

    /** The smtp host. */
    @Value("${email.smtp.host}")
    private String smtpHost;

    /** The smtp port. */
    @Value("${email.smtp.port}")
    private String smtpPort;

    /** The host name. */
    @Value("${app.host.name}")
    private String hostName;

    /** The support email address. */
    @Value("${limas.support.email.address}")
    private String supportEmailAddress;

    /** The email config service. */
    @Autowired
    private IemailConfigService emailConfigService;

    /** The limas utils. */
    @Autowired
    private LimasUtils limasUtils;

    /**
     * Mail sender.
     *
     * @return the java mail sender
     */
    @Override
    public JavaMailSender mailSender() {
        final var mailSender = new JavaMailSenderImpl();

        var port = 0;
        var isSmtpServerSslTls = true;
        final List<EmailConfig> emailConfigs = emailConfigService.findAll();
        for (final EmailConfig emailConfig : emailConfigs) {
            synchronized (emailConfigs) {
                port = (int) emailConfig.getSmtpServerPort();
                isSmtpServerSslTls = emailConfig.isSmtpServerSslTls();
            }
        }

        mailSender.setHost(smtpHost);

        if (port == 0) {
            try {
                port = Integer.parseInt(smtpPort);
            } catch (final NumberFormatException ne) {
                SLF4JLOGGER.error("Failed to parse string to integer", ne);
            }
        }
        mailSender.setPort(port);
        mailSender.setUsername(emailUsername);
        mailSender.setPassword(emailPassword);

        final var props = new Properties();
        props.setProperty("mail.smtp.starttls.enable", Boolean.toString(isSmtpServerSslTls));
        mailSender.setJavaMailProperties(props);
        return mailSender;
    }

    /**
     * Creates the mime message.
     *
     * @param emailContext the email context
     * @param mailSender  the mail sender
     * @return the mime message
     * @throws MessagingException the messaging exception
     */
    @Override
    public MimeMessage createMimeMessage(final EmailContext emailContext, final JavaMailSender mailSender)
            throws MessagingException {
        final var props = limasUtils.getProperties(PROPERTY_FILE);
        final String content = props.getProperty(emailContext.getMessageKey().concat(CONTENT));
        String formattedString = null;
        if (!emailContext.isProcessed()) {
            formattedString = content != null ? MessageFormat.format(content, emailContext.getFirstName(), emailContext.getLastName(), hostName) : null;
        } else {
            formattedString = content != null ? MessageFormat.format(content, emailContext.getFirstName(), emailContext.getLastName()) : null;
        }

        final String subject = props.getProperty(emailContext.getMessageKey().concat(SUBJECT));
        final String formattedSubject = subject != null ? MessageFormat.format(subject, emailContext.getFirstName(), emailContext.getLastName(), emailContext.getFromEmail())
                : null;
        final Multipart alternativePart = new MimeMultipart(ALTERNATIVE);
        final var mimeMsg = mailSender.createMimeMessage();
        final var html = new MimeBodyPart();
        html.setContent(formattedString, CONTENT_TYPE);
        alternativePart.addBodyPart(html);
        mimeMsg.setSubject(!emailContext.isProcessed() ? formattedSubject : subject);
        mimeMsg.setContent(alternativePart);
        mimeMsg.setFrom(new InternetAddress(fromAddress));
        mimeMsg.setRecipient(Message.RecipientType.TO, new InternetAddress(emailContext.getToEmail()));
        mimeMsg.setRecipient(Message.RecipientType.BCC, new InternetAddress(supportEmailAddress));
        return mimeMsg;
    }

    /**
     * Creates the mime message.
     *
     * @param emailContext the email context
     * @param mailSender     the mail sender
     * @param expiryDays     the expiry days
     * @return the mime message
     * @throws MessagingException the messaging exception
     */
    @Override
    public MimeMessage createMimeMessage(final EmailContext emailContext, JavaMailSender mailSender, int expiryDays)
            throws MessagingException {
        final var props = limasUtils.getProperties(PROPERTY_FILE);
        final String content = props.getProperty(emailContext.getMessageKey().concat(CONTENT));

        String formattedString = content != null
                ? MessageFormat.format(content, emailContext.getFirstName(), emailContext.getLastName(), emailContext.getLicenseProfile(), expiryDays)
                : null;

        final String subject = props.getProperty(emailContext.getMessageKey().concat(SUBJECT));
        final String formattedSubject = subject != null ? MessageFormat.format(subject, expiryDays) : null;
        final Multipart alternativePart = new MimeMultipart(ALTERNATIVE);
        final var mimeMsg = mailSender.createMimeMessage();
        final var html = new MimeBodyPart();
        html.setContent(formattedString, CONTENT_TYPE);
        alternativePart.addBodyPart(html);
        mimeMsg.setSubject(formattedSubject);
        mimeMsg.setContent(alternativePart);
        mimeMsg.setFrom(new InternetAddress(fromAddress));
        mimeMsg.setRecipient(Message.RecipientType.TO, new InternetAddress(emailContext.getToEmail()));
        mimeMsg.setRecipient(Message.RecipientType.BCC, new InternetAddress(supportEmailAddress));
        return mimeMsg;
    }

    /**
     * Creates the mime message with attachment.
     *
     * @param emailContext the email context
     * @param mailSender        the mail sender
     * @return the mime message
     * @throws LimasException the limas exception
     */
    @Override
    public MimeMessage createMimeMessageWithAttachment(final EmailContext emailContext, final JavaMailSender mailSender) throws LimasException {
        final var props = limasUtils.getProperties(PROPERTY_FILE);
        final String content = props.getProperty(emailContext.getMessageKey().concat(CONTENT));
        final String formattedString = content != null ? MessageFormat.format(content, emailContext.getFirstName(), emailContext.getLastName())
                : StringUtils.EMPTY;
        final String subject = props.getProperty(emailContext.getMessageKey().concat(SUBJECT));

        final var mimeMsg = mailSender.createMimeMessage();

        try {
            final var helper = new MimeMessageHelper(mimeMsg, true, "utf-8");
            helper.setText(formattedString, true);
            helper.setTo(emailContext.getToEmail());
            helper.setBcc(supportEmailAddress);
            helper.setSubject(subject);
            helper.setFrom(new InternetAddress(fromAddress));
            helper.addAttachment(emailContext.getFileName(), () -> new ByteArrayInputStream(emailContext.getAttachmentMessage().getBytes(StandardCharsets.UTF_8)));
            return mimeMsg;
        } catch (final MessagingException me) {
            throw new LimasException(me);
        }
    }

    /**
     * Creates the password reset verification mail message.
     * 
     *
     * @param emailContext the email context
     * @param mailSender  the mail sender
     * @return the mime message
     * @throws LimasException     the limas exception
     * @throws MessagingException the messaging exception
     */
    @Override
    public MimeMessage createPasswordResetVerificationMailMessage(final EmailContext emailContext, JavaMailSender mailSender)
            throws LimasException, MessagingException {
        final var props = limasUtils.getProperties(PROPERTY_FILE);
        final String content = props.getProperty(emailContext.getMessageKey().concat(CONTENT));
        String formattedString = null;
        if (!emailContext.getOneTimeLink().isEmpty()) {
            formattedString = content != null ? MessageFormat.format(content, emailContext.getFirstName(), emailContext.getLastName(), emailContext.getOneTimeLink()) : null;
        } else {
            formattedString = content != null ? MessageFormat.format(content, emailContext.getFirstName(), emailContext.getLastName()) : null;
        }

        final String subject = props.getProperty(emailContext.getMessageKey().concat(SUBJECT));
        final Multipart alternativePart = new MimeMultipart(ALTERNATIVE);
        final var mimeMsg = mailSender.createMimeMessage();
        final var html = new MimeBodyPart();
        html.setContent(formattedString, CONTENT_TYPE);
        alternativePart.addBodyPart(html);
        mimeMsg.setSubject(subject);
        mimeMsg.setContent(alternativePart);
        mimeMsg.setFrom(new InternetAddress(fromAddress));
        mimeMsg.setRecipient(Message.RecipientType.TO, new InternetAddress(emailContext.getToEmail()));
        return mimeMsg;
    }

}