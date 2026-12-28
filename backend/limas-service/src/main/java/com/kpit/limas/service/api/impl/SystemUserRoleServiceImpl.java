package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.repository.IsystemUserRoleRepository;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class SystemUserRoleServiceImpl.
 */
@Service
public class SystemUserRoleServiceImpl implements IsystemUserRoleService {

    /** The exception msg. */
    private static final String EXCEPTION_MSG = "Function not supported: ";

    /** The system user role repository. */
    @Autowired
    IsystemUserRoleRepository systemUserRoleRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<SystemUserRole> findAll() {
        return systemUserRoleRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the system user role
     */
    @Override
    public SystemUserRole findOne(long id) {
        Optional<SystemUserRole> value = systemUserRoleRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return systemUserRoleRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the system user role
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public SystemUserRole save(SystemUserRole e) {
        return systemUserRoleRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean delete(SystemUserRole e) throws LimasException {
        throw new LimasException(EXCEPTION_MSG + e.getId(), new LimasException(EXCEPTION_MSG + e.getId()));
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the system user role
     * @throws LimasException the limas exception
     */
    @Override
    public SystemUserRole update(SystemUserRole e) throws LimasException {
        throw new LimasException(EXCEPTION_MSG + e.getId(), new LimasException(EXCEPTION_MSG + e.getId()));
    }

}
