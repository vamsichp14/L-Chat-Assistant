package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IFloatingLicenseConfigHistoryRepository.
 */
public interface IfloatingLicenseConfigHistoryRepository extends JpaRepository<FloatingLicenseConfigHistory, Long> {

    /**
     * Find all.
     *
     * @param pageable the pageable
     * @return the page
     */
    Page<FloatingLicenseConfigHistory> findAll(Pageable pageable);
}
