package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import java.util.Date;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * The Interface ILicenseRepository.
 */
@SuppressWarnings("PMD.TooManyMethods")
public interface IlicenseRepository extends JpaRepository<License, Long> {

    /**
     * Find by product profile.
     *
     * @param productProfile the product profile
     * @return the sets the
     */
    Set<License> findByProductProfile(final ProductProfile productProfile);

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the sets the
     */
    Set<License> findByProfileRole(final ProfileRole profileRole);
    
    /**
     * Find by user.
     *
     * @param user the user
     * @return the sets the
     */
    Set<License> findByUser(User user);

    /**
     * Count licenses by profile.
     *
     * @param productProfile the product profile
     * @return the integer
     */
    @Query("select count(*) from License l where l.productProfile = :productProfile")
    Integer countLicensesByProfile(final @Param("productProfile") ProductProfile productProfile);

    /**
     * Find by expiration date.
     *
     * @param date the date
     * @return the sets the
     */
    @Query("select l from License l where l.expirationDate <= :date")
    Set<License> findByExpirationDate(final @Param("date") Date date);

    /**
     * Find by expiration date.
     *
     * @param date the date
     * @param users the users
     * @return the list
     */
    @Query("select l FROM License l WHERE l.expirationDate < :date AND l.user IN :users")
    List<License> findByExpirationDate(final @Param("date") Date date, final @Param("users") Set<User> users);

    /**
     * Find by expiration date pagable.
     *
     * @param pageable the pageable
     * @param date the date
     * @return the page
     */
    @Query("select l from License l where l.expirationDate <= :date")
    Page<License> findByExpirationDatePagable(final Pageable pageable, @Param("date") final Date date);

    /**
     * Find by expiration date pagable.
     *
     * @param pageable the pageable
     * @param date the date
     * @param users the users
     * @return the page
     */
    @Query("select l FROM License l WHERE l.expirationDate < :date AND l.user IN :users")
    Page<License> findByExpirationDatePagable(final Pageable pageable, final @Param("date") Date date,
            final @Param("users") Set<User> users);

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @return the sets the
     */
    @Query("select l from License l where l.maintenanceDate <= :date")
    Set<License> findByMaintenanceDate(final @Param("date") Date date);

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @param users the users
     * @return the list
     */
    @Query("select l FROM License l WHERE l.maintenanceDate < :date AND l.user IN :users")
    List<License> findByMaintenanceDate(final @Param("date") Date date, final @Param("users") Set<User> users);

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable the pageable
     * @param date the date
     * @return the page
     */
    @Query("select l from License l where l.maintenanceDate <= :date")
    Page<License> findByMaintenanceDatePagable(final Pageable pageable, final @Param("date") Date date);

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable the pageable
     * @param date the date
     * @param users the users
     * @return the page
     */
    @Query("select l FROM License l WHERE l.maintenanceDate < :date AND l.user IN :users")
    Page<License> findByMaintenanceDatePagable(final Pageable pageable, final @Param("date") Date date,
            final @Param("users") Set<User> users);

    /**
     * Find by user and product profile and hardware id.
     *
     * @param user the user
     * @param productProfile the product profile
     * @param hardwareId the hardware id
     * @return the license
     */
    @Query("select l FROM License l WHERE l.user = :user AND l.productProfile = :productProfile AND l.hardwareId =:hardwareId")
    License findByUserAndProductProfileAndHardwareId(final @Param("user") User user,
            final @Param("productProfile") ProductProfile productProfile,
            final @Param("hardwareId") HardwareId hardwareId);

    /**
     * Find by expiry.
     *
     * @param yesterday the yesterday
     * @param today the today
     * @return the list
     */
    @Query("select l from License l where l.expirationDate >= :yesterday AND l.expirationDate <= :today")
    List<License> findByExpiry(final @Param("yesterday") Date yesterday, final @Param("today") Date today);

    }
