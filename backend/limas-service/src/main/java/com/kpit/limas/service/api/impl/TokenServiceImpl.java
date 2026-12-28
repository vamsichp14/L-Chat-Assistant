package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.PasswordResetToken;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.ItokenRepository;
import com.kpit.limas.service.api.ItokenService;
import com.kpit.limas.service.exception.LimasException;
import java.util.Date;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * The Class TokenServiceImpl.
 */
@Service
public class TokenServiceImpl implements ItokenService {

    /** The token repository. */
    @Autowired
    ItokenRepository tokenRepository;

    /**
     * Find by token.
     *
     * @param token the token
     * @return the password reset token
     */
    @Override
    public PasswordResetToken findByToken(String token) {
        return tokenRepository.findByTokenString(token);
    }

    /**
     * Delete token.
     *
     * @param token the token
     * @throws LimasException the limas exception
     */
    @Override
    public void deleteToken(PasswordResetToken token) throws LimasException {
        try {
            tokenRepository.delete(token);
        } catch (Exception e2) {
            
            throw new LimasException("Exception in limas licence  {} " + token.getId(), e2);
        }
    }

    /**
     * Save password reset token.
     *
     * @param mapping the mapping
     * @return the string
     */
    @Override
    public String savePasswordResetToken(User mapping) {
        PasswordResetToken resetPasswordToken = tokenRepository.findByEmail(mapping.getEmail());
        if (resetPasswordToken == null) {
            resetPasswordToken = new PasswordResetToken();
            resetPasswordToken.setTokenString(UUID.randomUUID().toString());
            resetPasswordToken.setEmail(mapping.getEmail());
            resetPasswordToken.setCreatedDate(new Date());
            resetPasswordToken = tokenRepository.save(resetPasswordToken);
        }
        return resetPasswordToken.getTokenString();
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the password reset token
     */
    @Override
    public PasswordResetToken findByEmail(String email) {
        return tokenRepository.findByEmail(email);
    }
}
