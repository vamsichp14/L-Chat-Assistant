package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IFloatingLicenseHistoryRepository.
 */
public interface IfloatingLicenseHistoryRepository extends JpaRepository<FloatingLicenseHistory, Long> {

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    List<FloatingLicenseHistory> findByUserEmail(final String email);

}
