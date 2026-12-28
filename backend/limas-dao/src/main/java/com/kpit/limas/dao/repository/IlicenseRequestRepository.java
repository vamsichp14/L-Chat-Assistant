package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.LicenseRequest;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;



/**
 * The Interface ILicenseRequestRepository.
 */
public interface IlicenseRequestRepository extends JpaRepository<LicenseRequest, Long> {

    /**
     * Find by processed on is null.
     *
     * @param pageable the pageable
     * @return the page
     */
    Page<LicenseRequest> findByProcessedOnIsNull(final Pageable pageable);

    /**
     * Find by processed on is not null.
     *
     * @param pageable the pageable
     * @return the page
     */
    Page<LicenseRequest> findByProcessedOnIsNotNull(final Pageable pageable);

    /**
     * Find by email and processed on is null.
     *
     * @param emaidId the emaid id
     * @return the license request
     */
    LicenseRequest findByEmailAndProcessedOnIsNull(final String emaidId);

    /**
     * Find top by email order by received on.
     *
     * @param emaidId the emaid id
     * @return the license request
     */
    LicenseRequest findTopByEmailOrderByReceivedOn(final String emaidId);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    List<LicenseRequest> findByEmail(final String email);
}
