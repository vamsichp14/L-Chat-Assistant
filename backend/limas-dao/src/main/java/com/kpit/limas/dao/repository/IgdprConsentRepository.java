package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IGdprConsentRepository.
 */
public interface IgdprConsentRepository extends JpaRepository<GdprConsent, Long> {

    /**
     * Find by user id.
     *
     * @param userid the userid
     * @return the gdpr consent
     */
    GdprConsent findByUserId(final long userid);

    /**
     * Find by user.
     *
     * @param user the user
     * @return the gdpr consent
     */
    GdprConsent findByUser(final User user);
}
