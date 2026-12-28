package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.User;

/**
 * The Interface IGdprConsentService.
 */
public interface IgdprConsentService extends IgenericService<GdprConsent, Long> {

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
