package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.SystemUser;
import java.util.List;
import java.util.Set;


/**
 * The Interface ISystemUserService.
 */
public interface IsystemUserService extends IgenericService<SystemUser, Long> {

    /**
     * Find by user name.
     *
     * @param userName the user name
     * @return the system user
     */
    SystemUser findByUserName(final String userName);

    /**
     * Find by groups.
     *
     * @param groups the groups
     * @return the sets the
     */
    Set<SystemUser> findByGroups(@SuppressWarnings("rawtypes") Set groups);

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
     * Find all super users.
     *
     * @return the list
     */
    List<SystemUser> findAllSuperUsers();

    /**
     * Valid.
     *
     * @param systemUser the system user
     * @return true, if successful
     */
    boolean valid(final SystemUser systemUser);

    /**
     * Validates an existing System User for update operations.
     *
     * @param systemUser the System User to validate
     * @return true if the System User is valid for update
     */
    boolean validForUpdate(SystemUser systemUser);

    /**
     * Find by hash value.
     *
     * @param hashValue the hash value
     * @return System user
     */
    public SystemUser findByHashValue(final String hashValue);
    
    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return the system user
     */
    public SystemUser findByUuid(final String uuid);
}
