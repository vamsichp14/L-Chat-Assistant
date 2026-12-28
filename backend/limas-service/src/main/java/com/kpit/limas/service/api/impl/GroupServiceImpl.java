package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IcustomerConfigRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.dto.GroupDto;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.GroupServiceImplUtils;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.joda.time.DateTime;
import org.joda.time.DateTimeZone;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class GroupServiceImpl.
 *
 * @author amodm1
 */
@Service
public class GroupServiceImpl implements IgroupService {

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The floating license config repository. */
    @Autowired
    IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    /** The systemuser repo. */
    @Autowired
    private IsystemUserRepository systemuserRepo;

    /** The customer config repository. */
    @Autowired
    private IcustomerConfigRepository customerConfigRepository;


    @Autowired
    GroupServiceImplUtils groupServiceImplUtils;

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
    public List<Group> findAll() {
        return groupRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the group
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findById(int)
     */
    @Override
    public Group findOne(final long id) {
        final Optional<Group> value = groupRepository.findById(id);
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
     * @see com.kpit.limas.api.IGenericService#count(int)
     */
    @Override
    public long count() {
        return groupRepository.count();
    }

    /**
     * Save.
     *
     * @param grp the grp
     * @return the group
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#save(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Group save(final Group grp) {
        grp.setUuid();
        return groupRepository.save(grp);
    }

    /**
     * Delete.
     *
     * @param grp the grp
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#delete(java.lang.Object)
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(final Group grp) throws LimasException {
        if (null == grp) {
            return false;
        }
        groupServiceImplUtils.checkUserGrouAssociation(grp);
        try {
            final Set<Group> groups = new HashSet<>();
            groups.add(grp);
            // Remove the System user and group association
            final Set<SystemUser> systemUsers = systemuserRepo.findByGroupsIn(groups);
            final List<FloatingLicenseConfig> floatingLicenseConfigs = floatingLicenseConfigRepository.findByGroup(grp);
            for (final SystemUser systemUser : systemUsers) {
                if (floatingLicenseConfigs.isEmpty()) {
                    systemUser.getGroups().remove(grp);
                    systemuserRepo.save(systemUser);
                }
            }
            // Remove the customer group association
            if (Boolean.TRUE.equals(grp.getIsCustomerConfig())) {
                final CustomerConfig customerConfig = customerConfigRepository.findByUserGroupsIn(groups);
                if (customerConfig != null) {
                    customerConfig.getUserGroups().remove(grp);
                    customerConfigRepository.save(customerConfig);
                }
            }

            groupServiceImplUtils.validateFloatingLicenseConfigs(floatingLicenseConfigs);

            groupRepository.delete(grp);
            return true;
        } catch (final Exception e2) {
            throw new LimasException(
                    "Limas licence exception :Exception while deleting the feature {} " + grp.getName(), e2);

        }
    }





    /**
     * Update.
     *
     * @param e the e
     * @return the group
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Group update(final Group e) {
        final Optional<Group> value = groupRepository.findById(e.getId());
        final Group group = value.orElseThrow();
        group.setChildren(e.getChildren());
        group.setComment(e.getComment());
        group.setEnabled(e.isEnabled());
        group.setName(e.getName());
        group.setParent(e.getParent());

        final Set<FloatingLicenseConfig> floatingConfigs = new HashSet<>(e.getFloatingLicenseConfigs().size());
        for (final FloatingLicenseConfig config : e.getFloatingLicenseConfigs()) {
            final DateTime maintenanceDate = new DateTime(config.getMaintenanceDate(), DateTimeZone.UTC).withHourOfDay(23)
                    .withMinuteOfHour(59).withSecondOfMinute(59);
            config.setMaintenanceDate(maintenanceDate.toDate());

            final DateTime expiryDate = new DateTime(config.getExpirationDate(), DateTimeZone.UTC).withHourOfDay(23)
                    .withMinuteOfHour(59).withSecondOfMinute(59);
            config.setExpirationDate(expiryDate.toDate());
            if (config.getCreatedDate() == null) {
                final var createdDate = new DateTime(DateTimeZone.UTC);
                config.setCreatedDate(createdDate.toDate());
            }
            final var modifiedDate = new DateTime(DateTimeZone.UTC);
            config.setModifiedDate(modifiedDate.toDate());
            floatingConfigs.add(config);
        }
        group.setFloatingLicenseConfigs(floatingConfigs);
        return groupRepository.save(group);
    }

    /**
     * Find by name.
     *
     * @param name the name
     * @return the group
     */
    @Override
    public Group findByName(final String name) {
        return groupRepository.findByName(name);
    }

    /**
     * Gets the parent and child group list.
     *
     * @param group the group
     * @return the parent and child group list
     */
    @Override
    public Set<Group> getParentAndChildGroupList(Group group) {
        final Set<Group> flatSet = new HashSet<>();
        flatSet.add(group);
        for (final Group child : group.getChildren()) {
            flatSet.addAll(getParentAndChildGroupList(child));
        }
        return flatSet;
    }

    /**
     * Gets the group response entity.
     *
     * @param name the name
     * @return the group response entity
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public GroupDto getOrCreateGroup(String name) throws LimasException {
        var group = groupRepository.findByName(name);
        if (null == group) {
            group = new Group(name, "", null, null, true);
            group = groupRepository.save(group);
            return groupServiceImplUtils.getDtoMapping(group);
        }
        return groupServiceImplUtils.getDtoMapping(group);
    }


    @Override
    public Group findByUuid(String uuid) {
        return groupRepository.findByUuid(uuid);
    }
}
