package com.kpit.limas.service.api;


import com.kpit.limas.dao.entity.PasswordResetToken;
import com.kpit.limas.dto.PasswordResetDto;
import com.kpit.limas.service.exception.LimasException;
import jakarta.mail.MessagingException;


/**
 * The Interface IPasswordService.
 */
public interface IpasswordService {

    /**
     * Send password reset token.
     *
     * @param email the email
     * @throws LimasException the limas exception
     * @throws MessagingException the messaging exception
     */
    public void sendPasswordResetToken(final String email) throws LimasException, MessagingException;

    /**
     * Update password.
     *
     * @param token the token
     * @param passwordResetDto the password reset dto
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    public boolean updatePassword(final PasswordResetToken token, final PasswordResetDto passwordResetDto)
            throws LimasException;

}
