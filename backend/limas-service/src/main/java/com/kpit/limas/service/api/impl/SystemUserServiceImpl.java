package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.repository.IcustomerConfigRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.service.api.IsystemUserService;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class SystemUserServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings("PMD.TooManyMethods")
public class SystemUserServiceImpl implements IsystemUserService {

    /** The Constant logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SystemUserServiceImpl.class);

    /** The Constant SYSTEM_USER_EMAIL_REGEX. */
    private static final String SYSTEM_USER_EMAIL_REGEX = "^[a-zA-Z0-9äöüÄÖÜß._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";

    /** The system user repository. */
    @Autowired
    private IsystemUserRepository systemUserRepository;

    /** The customer config repository. */
    @Autowired
    private IcustomerConfigRepository customerConfigRepository;

    private String userType = "SUPER_USER";

    /**
     * Find all.
     *
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findAll()
     */
    @Override
    public List<SystemUser> findAll() {
        return systemUserRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the system user
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findById(long)
     */
    @Override
    public SystemUser findOne(long id) {
        Optional<SystemUser> value = systemUserRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#count(long)
     */
    @Override
    public long count() {
        return systemUserRepository.count();
    }

    /**
     * Save.
     *
     * @param sysUser the sys user
     * @return the system user
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#save(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public SystemUser save(final SystemUser sysUser) {
        sysUser.setHashValue(sysUser.getUserName());
        sysUser.setUuid();
        return systemUserRepository.save(sysUser);
    }

    /**
     * Find by user name.
     *
     * @param userName the user name
     * @return the system user
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.ISystemUserService#findByUserName(java.lang. String)
     */
    @Override
    public SystemUser findByUserName(final String userName) {
        return systemUserRepository.findByUserName(userName);
    }
    
    /**
     * Find all super users.
     *
     * @return the list
     */
    @Override
    public List<SystemUser> findAllSuperUsers() {
        final List<SystemUser> systemUsers = systemUserRepository.findAll();
        final List<SystemUser> superUsers = new ArrayList<>();
        for (final SystemUser sysUser : systemUsers) {
            final SystemUserRole userRole = sysUser.getSystemUserRole();
            if (null != userRole && userType.equals(userRole.getName())) {
                superUsers.add(sysUser);
            }
        }
        return superUsers;
    }

    /**
     * Valid.
     *
     * @param systemUser the system user
     * @return true, if successful
     */
    @Override
    public boolean valid(final SystemUser systemUser) {
        return (!StringUtils.isEmpty(systemUser.getEmail()) && !StringUtils.isEmpty(systemUser.getPassword()) && systemUser.getSystemUserRole() != null
                && !StringUtils.isEmpty(systemUser.getUserName()) && systemUser.getEmail().matches(SYSTEM_USER_EMAIL_REGEX));
    }

    @Override
    public boolean validForUpdate(final SystemUser systemUser) {
        return systemUser != null
                && !StringUtils.isEmpty(systemUser.getEmail())
                && systemUser.getSystemUserRole() != null
                && !StringUtils.isEmpty(systemUser.getUserName())
                && systemUser.getEmail().matches(SYSTEM_USER_EMAIL_REGEX);
    }

    /**
     * system user delete is a soft delete as the entry should never be deleted from the database.
     *
     * @param e the e
     * @return true, if successful
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean delete(SystemUser e) {
        var success = false;
        try {
            Optional<SystemUser> value = systemUserRepository.findById(e.getId());
            SystemUser systemUser = value.orElseThrow();

            if (Boolean.TRUE.equals(systemUser.getIsCustomerConfig())) {
                // remove relation with CustomerConfig
                CustomerConfig customer = customerConfigRepository.findBySystemUserId(systemUser.getId());
                if (null != customer) {
                    customer.setSystemUserId(0);
                    customerConfigRepository.save(customer);
                }
                systemUserRepository.delete(systemUser);
                success = true;

            } else {

                systemUser.setEnabled(false);
                systemUserRepository.save(systemUser);
                success = true;
            }
        } catch (Exception exception) {
            LOGGER.error(exception.getMessage());
            success = false;
        }
        return success;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the system user
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public SystemUser update(SystemUser e) {
        Optional<SystemUser> value = systemUserRepository.findById(e.getId());
        SystemUser systemUser = value.orElseThrow();
        systemUser.setCompany(e.getCompany());
        systemUser.setContact(e.getContact());
        systemUser.setEmail(e.getEmail());
        systemUser.setEnabled(e.isEnabled());
        systemUser.setFirstName(e.getFirstName());
        systemUser.setGroups(e.getGroups());
        systemUser.setLastName(e.getLastName());
        systemUser.setLocal(e.getLocal());
        systemUser.setPassword(e.getPassword());
        systemUser.setSystemUserRole(e.getSystemUserRole());
        systemUser.setUserName(e.getUserName());
        systemUser.setProfiles(e.getProfiles());
        systemUser.setHashValue(e.getUserName());
        systemUser = systemUserRepository.save(systemUser);
        return systemUser;
    }

    /**
     * Find by groups.
     *
     * @param groups the groups
     * @return the sets the
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.ISystemUserService#findByGroups(java.util.List)
     */
    @Override
    public Set<SystemUser> findByGroups(@SuppressWarnings("rawtypes") Set groups) {
        return systemUserRepository.findByGroupsIn(groups);
    }

    /**
     * Find by is default.
     *
     * @param flag the flag
     * @return the system user
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.ISystemUserService#findByIsDefault(boolean)
     */
    @Override
    public SystemUser findByIsDefault(final boolean flag) {
        return systemUserRepository.findByIsDefault(flag);
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the system user
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.ISystemUserService#findByEmail(java.lang. String)
     */
    @Override
    public SystemUser findByEmail(final String email) {
        return systemUserRepository.findByEmail(email);
    }

    @Override
    public SystemUser findByHashValue(final String hashValue) {
        return systemUserRepository.findByHashValue(hashValue);
    }

    @Override
    public SystemUser findByUuid(final String uuid) {
        return systemUserRepository.findByUuid(uuid);
    }
}
