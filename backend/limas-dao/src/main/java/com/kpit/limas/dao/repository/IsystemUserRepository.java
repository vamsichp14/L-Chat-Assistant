package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.SystemUser;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface ISystemUserRepository.
 */
public interface IsystemUserRepository extends JpaRepository<SystemUser, Long> {
    
    /**
     * Find by user name.
     *
     * @param userName the user name
     * @return the system user
     */
    SystemUser findByUserName(final String userName);

    /**
     * Find by profiles.
     *
     * @param productProfiles the product profiles
     * @return the sets the
     */
    Set<SystemUser> findByProfilesIn(@SuppressWarnings("rawtypes") Set productProfiles);

    /**
     * Find by groups.
     *
     * @param groups the groups
     * @return the sets the
     */
    Set<SystemUser> findByGroupsIn(@SuppressWarnings("rawtypes") Set groups);

    /**
     * Find by is default.
     *
     * @param flag the flag
     * @return the system user
     */
    SystemUser findByIsDefault(final boolean flag);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the system user
     */
    SystemUser findByEmail(final String email);
    
    /**
     * Find by hash value.
     *
     * @param hashValue the hash value
     * @return System user
     */
    SystemUser findByHashValue(final String hashValue);
    
    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return the system user
     */
    SystemUser findByUuid(final String uuid);
}
