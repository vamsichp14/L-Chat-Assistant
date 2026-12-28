package com.kpit.limas.service.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.PasswordResetToken;
import com.kpit.limas.dto.PasswordResetDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IpasswordService;
import com.kpit.limas.service.exception.LimasException;
import jakarta.mail.MessagingException;
import java.util.Date;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.aop.AopInvocationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

/**
 * The Class PasswordServiceImplTest.
 */
class PasswordServiceImplTest extends AbstractLimasServiceTest {

    /** The ipassword service. */
    @Autowired
    IpasswordService ipasswordService;

    /** The token. */
    String tokenString = "TestTokenString";

    /** The password reset endpoint. */
    @Value("${user.password}")
    private String password;

    /**
     * Test send password reset token for user.
     *
     * @throws LimasException     the limas exception
     * @throws MessagingException the messaging exception
     */
    @Test
    @Order(1)
    @Disabled("disabled")
    void testSendPasswordResetTokenForUser() throws LimasException, MessagingException {
        ipasswordService.sendPasswordResetToken("email@test.com1");
        assertTrue(true);
    }

    /**
     * Test send password reset token exception.
     *
     * @throws LimasException     the limas exception
     * @throws MessagingException the messaging exception
     */
    @Test
    @Order(2)
    @Disabled("disabled")
    void testSendPasswordResetTokenException() throws LimasException, MessagingException {
        try {
            ipasswordService.sendPasswordResetToken("email@tests.com1");
        } catch (AopInvocationException e) {
            assertThat(e).isInstanceOf(AopInvocationException.class).hasMessage("User not found in Limas backend");
        }
    }

    /**
     * Test update password.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
    @Disabled("disabled")
    void testUpdatePassword() throws LimasException {
        PasswordResetToken token = new PasswordResetToken();
        token.setEmail("email@test.com1");
        token.setTokenString(tokenString);
        token.setCreatedDate(new Date());
        PasswordResetDto passwordResetDto = new PasswordResetDto();
        passwordResetDto.setPassword(password);
        passwordResetDto.setEmail("email@test.com1");
        ;
        try {
            ipasswordService.updatePassword(token, passwordResetDto);
        } catch (AopInvocationException e) {
            assertThat(e).isInstanceOf(AopInvocationException.class);
        }
    }

    /**
     * Test update password exception.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
    @Disabled("disabled")
    void testUpdatePasswordException() throws LimasException {
        PasswordResetToken token = new PasswordResetToken();
        token.setEmail("email@tests.com1");
        token.setTokenString(tokenString);
        token.setCreatedDate(new Date());
        PasswordResetDto passwordResetDto = new PasswordResetDto();
        passwordResetDto.setPassword(password);
        passwordResetDto.setEmail("email@test.com1");
        ;
        try {
            ipasswordService.updatePassword(token, passwordResetDto);
        } catch (AopInvocationException e) {
            assertThat(e).isInstanceOf(AopInvocationException.class);
        }
    }
}
