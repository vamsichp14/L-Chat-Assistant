package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseRepository;
import com.kpit.limas.dao.repository.IlicenseRepository;
import com.kpit.limas.dao.repository.IprofileAuthorizationRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.ObjectUtils;

/**
 * The Class ProfileRoleServiceImpl.
 */
@Service
public class ProfileRoleServiceImpl implements IprofileRolesService {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(ProfileRoleServiceImpl.class);

    /** The profile roles repository. */
    @Autowired
    IprofileRolesRepository profileRolesRepository;

    /** The profile authorization repository. */
    @Autowired
    IprofileAuthorizationRepository profileAuthorizationRepository;

    /** The license repository. */
    @Autowired
    IlicenseRepository licenseRepository;

    /** The floating license repository. */
    @Autowired
    IfloatingLicenseRepository floatingLicenseRepository;

    /** The floating license config repository. */
    @Autowired
    IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    String errorMsg = "Role cannot be deleted as ";

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<ProfileRole> findAll() {
        return profileRolesRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the profile role
     */
    @Override
    public ProfileRole findOne(final long id) {
        Optional<ProfileRole> value = profileRolesRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return profileRolesRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the profile role
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public ProfileRole save(final ProfileRole e) {
        return profileRolesRepository.save(e);
    }

    private void validateFloatingLicenseAssociation(final ProfileRole role) throws LimasException {
        // check for floating config associations
        List<FloatingLicenseConfig> floatingLicenseConfigs = floatingLicenseConfigRepository.findByProfileRole(role);
        if (null != floatingLicenseConfigs && !floatingLicenseConfigs.isEmpty()) {
            var msg = " Floating License Config(s) is/are associated to this role";
            // cannot remove role
            SLF4JLOGGER.error("Role cannot be deleted as size:{}, msg:{}", floatingLicenseConfigs.size(), msg);
            throw new LimasException("PRL-101" + role.getId(),
                    new LimasException(errorMsg + floatingLicenseConfigs.size()
                            + " Floating License Config(s) is/are associated to this role " + role));
        }

        // check for floating licenses associated (if the above is true
        // then this check is not needed)
        List<FloatingLicense> floatingLicenses = floatingLicenseRepository.findByProfileRole(role);
        if (null != floatingLicenses && !floatingLicenses.isEmpty()) {
            // cannot remove licenses
            throw new LimasException("PRL-102 " + role.getId(), new LimasException("Role cannot be deleted as "
                    + floatingLicenses.size() + " Floating License(s) is/are associated to this role " + role));

        }
    }

    private void validateStandardLicenseAssociation(final ProfileRole role) throws LimasException {
        // check of there are any licenses that are associated with the
        // role
        Set<License> licenses = licenseRepository.findByProfileRole(role);

        if (null != licenses && !licenses.isEmpty()) {

            // cannot remove role
            throw new LimasException("PRL-100 " + role.getId(), new LimasException(
                    errorMsg + licenses.size() + " license(s) is/are associated to this role" + role));
        }

    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Throwable.class)
    public boolean delete(final ProfileRole e) throws LimasException {
        try {
            validateFloatingLicenseAssociation(e);
            validateStandardLicenseAssociation(e);

            // delete all authorizations for this role as there are no FL,
            // FLC's and Licenses configured
            List<ProfileAuthorization> authorizations = profileAuthorizationRepository
                    .findByProductProfileIdAndProfileRoleId(e.getProductProfileId(), e.getId());
            if (!ObjectUtils.isEmpty(authorizations)) {
                profileAuthorizationRepository.deleteAll(authorizations);
            }
            profileRolesRepository.delete(e);
            return true;
        } catch (Exception e2) {

            throw new LimasException("Exception in limas licence {} " + e.getId(), e2);
        }
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the profile role
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public ProfileRole update(final ProfileRole e) {
        Optional<ProfileRole> value = profileRolesRepository.findById(e.getId());
        ProfileRole profileRole = value.orElseThrow();
        profileRole.setName(e.getName());
        profileRole.setValue(e.getValue());
        return profileRolesRepository.save(profileRole);
    }
    
    @Override
    public ProfileRole findByName(String name) {
        return this.profileRolesRepository.findByName(name);
    }

    @Override
    public ProfileRole findByNameAndProductProfileId(String name, long productProfileId) {
        return this.profileRolesRepository.findByNameAndProductProfileId(name, productProfileId);
    }

}
