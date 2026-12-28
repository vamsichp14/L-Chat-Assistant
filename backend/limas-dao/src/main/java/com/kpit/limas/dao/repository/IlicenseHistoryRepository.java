package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.LicenseHistory;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface ILicenseHistoryRepository.
 */
public interface IlicenseHistoryRepository extends JpaRepository<LicenseHistory, Long> {

    /**
     * Find all.
     *
     * @param pageable the pageable
     * @return the page
     */
    Page<LicenseHistory> findAll(final Pageable pageable);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    List<LicenseHistory> findByEmail(final String email);
}
