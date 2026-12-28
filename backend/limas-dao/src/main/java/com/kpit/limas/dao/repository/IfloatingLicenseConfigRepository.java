package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import java.util.Date;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * The Interface IFloatingLicenseConfigRepository.
 */
public interface IfloatingLicenseConfigRepository extends JpaRepository<FloatingLicenseConfig, Long> {

    /**
     * Find by expiration date.
     *
     * @param date the date
     * @return the list
     */
    @Query("select l from FloatingLicenseConfig l where l.expirationDate < :date")
    List<FloatingLicenseConfig> findByExpirationDate(final @Param("date") Date date);

    /**
     * Find by expiration date.
     *
     * @param date the date
     * @param groups the groups
     * @return the list
     */
    @Query("select l FROM FloatingLicenseConfig l WHERE l.expirationDate < :date AND l.group IN :groups")
    List<FloatingLicenseConfig> findByExpirationDate(final @Param("date") Date date,
            final @Param("groups") Set<Group> groups);

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @return the list
     */
    @Query("select l from FloatingLicenseConfig l where l.maintenanceDate < :date")
    List<FloatingLicenseConfig> findByMaintenanceDate(final @Param("date") Date date);

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @param groups the groups
     * @return the list
     */
    @Query("select l FROM FloatingLicenseConfig l WHERE l.maintenanceDate < :date AND l.group IN :groups")
    List<FloatingLicenseConfig> findByMaintenanceDate(final @Param("date") Date date,
            final @Param("groups") Set<Group> groups);

    /**
     * Find by group.
     *
     * @param group the group
     * @return the list
     */
    List<FloatingLicenseConfig> findByGroup(final Group group);

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the list
     */
    List<FloatingLicenseConfig> findByProfileRole(final ProfileRole profileRole);

    /**
     * Find by expiration date pagable.
     *
     * @param pageable the pageable
     * @param date the date
     * @param groups the groups
     * @return the page
     */
    @Query("select l FROM FloatingLicenseConfig l WHERE l.expirationDate < :date AND l.group IN :groups")
    Page<FloatingLicenseConfig> findByExpirationDatePagable(final Pageable pageable, final @Param("date") Date date,
            final @Param("groups") Set<Group> groups);

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable the pageable
     * @param date the date
     * @param groups the groups
     * @return the page
     */
    @Query("select l FROM FloatingLicenseConfig l WHERE l.maintenanceDate < :date AND l.group IN :groups")
    Page<FloatingLicenseConfig> findByMaintenanceDatePagable(final Pageable pageable, final @Param("date") Date date,
            final @Param("groups") Set<Group> groups);

    /**
     * Find by profile and group.
     *
     * @param profile the profile
     * @param group the group
     * @return the floating license config
     */
    @Query("select l FROM FloatingLicenseConfig l WHERE l.productProfile = :profile AND l.group = :group")
    FloatingLicenseConfig findByProfileAndGroup(final @Param("profile") ProductProfile profile,
            final @Param("group") Group group);
}
