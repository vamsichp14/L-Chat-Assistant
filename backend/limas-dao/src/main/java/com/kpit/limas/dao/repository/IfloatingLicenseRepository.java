package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import java.util.Date;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * The Interface IFloatingLicenseRepository.
 */
public interface IfloatingLicenseRepository extends JpaRepository<FloatingLicense, Long> {

    /**
     * Find by product profile.
     *
     * @param floatingLicense the floating license
     * @return the list
     */
    List<FloatingLicense> findByProductProfile(ProductProfile floatingLicense);

    /**
     * Find by expiring on.
     *
     * @param date the date
     * @return the list
     */
    @Query("select l from FloatingLicense l where l.expiringOn < :date")
    List<FloatingLicense> findByExpiringOn(@Param("date") Date date);

    /**
     * Find by expiring on.
     *
     * @param date the date
     * @param systemUserId the system user id
     * @return the list
     */
    @Query("select l from FloatingLicense l where l.expiringOn < :date and l.userId IN (select u.id from User u where u.group "
            + "IN (select s.groups from SystemUser s where s.id = :systemUserId ))")
    List<FloatingLicense> findByExpiringOn(@Param("date") Date date, @Param("systemUserId") long systemUserId);

    /**
     * Find by user id.
     *
     * @param userId the user id
     * @return the list
     */
    List<FloatingLicense> findByUserId(long userId);

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the list
     */
    List<FloatingLicense> findByProfileRole(ProfileRole profileRole);

    /**
     * Find by expiring on pageable.
     *
     * @param pageable the pageable
     * @param date the date
     * @param userIds the user ids
     * @return the page
     */
    @Query("select l FROM FloatingLicense l WHERE l.expiringOn < :date AND l.userId IN :userIds")
    Page<FloatingLicense> findByExpiringOnPageable(final Pageable pageable, final @Param("date") Date date,
            final @Param("userIds") List<Long> userIds);
}
