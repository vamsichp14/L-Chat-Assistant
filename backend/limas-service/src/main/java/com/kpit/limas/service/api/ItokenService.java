package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.PasswordResetToken;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.service.exception.LimasException;

/**
 * The Interface ITokenService.
 *
 * @author ankushk2
 */
public interface ItokenService {

    /**
     * Find by token.
     *
     * @param token the token
     * @return the password reset token
     */
    public PasswordResetToken findByToken(final String token);

    /**
     * Delete token.
     *
     * @param token the token
     * @throws LimasException the limas exception
     */
    public void deleteToken(final PasswordResetToken token) throws LimasException;

    /**
     * Save password reset token.
     *
     * @param mappingUser the mapping user
     * @return the string
     */
    public String savePasswordResetToken(final User mappingUser);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the password reset token
     */
    public PasswordResetToken findByEmail(final String email);
}
