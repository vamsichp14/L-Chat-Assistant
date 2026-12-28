package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface ITokenRepository.
 */
public interface ItokenRepository extends JpaRepository<PasswordResetToken, Long> {

    /**
     * Find by token string.
     *
     * @param token the token
     * @return the password reset token
     */
    PasswordResetToken findByTokenString(final String token);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the password reset token
     */
    PasswordResetToken findByEmail(final String email);
}
