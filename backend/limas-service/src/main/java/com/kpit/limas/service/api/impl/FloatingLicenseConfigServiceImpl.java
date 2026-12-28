package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.FloatingLicenseCheckoutConfig;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigHistoryRepository;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigQueryDto;
import com.kpit.limas.service.api.IfloatingLicenseConfigHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.export.GenerateExcel;
import com.kpit.limas.service.helper.FloatingLicenseConfigServiceUtils;
import com.kpit.limas.service.helper.LimasConstants;
import com.kpit.limas.service.helper.LimasServiceUtils;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Order;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class FloatingLicenseConfigServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods" })
public class FloatingLicenseConfigServiceImpl implements IfloatingLicenseConfigService {

    /** The floating license config repository. */
    @Autowired
    IfloatingLicenseConfigRepository floatingLicenseConfigRepository;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The group service. */
    @Autowired
    IgroupService groupService;

    /** The floating license config history repository. */
    @Autowired
    IfloatingLicenseConfigHistoryRepository floatingLicenseConfigHistoryRepository;

    /** The floating license config history service. */
    @Autowired
    IfloatingLicenseConfigHistoryService floatingLicenseConfigHistoryService;

    /** The limas service utils. */
    @Autowired
    LimasServiceUtils limasServiceUtils;

    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;
    
    @Autowired
    FloatingLicenseConfigServiceUtils floatingLicenseConfigServiceUtils;

    /** The error in work book creation. */
    private String errorInWorkBookCreation = "Workbook not created!!Error in creating excel report";

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<FloatingLicenseConfig> findAll() {
        return floatingLicenseConfigRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the floating license config
     */
    @Override
    public FloatingLicenseConfig findOne(final long id) {
        final Optional<FloatingLicenseConfig> value = floatingLicenseConfigRepository.findById(id);
        return value.orElseThrow();

    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return floatingLicenseConfigRepository.count();
    }

    /**
     * Redundant method as the Configuration should be saved as a cascade operation
     * through a group.
     *
     * @param e the e
     * @return the floating license config
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public FloatingLicenseConfig save(final FloatingLicenseConfig e) {
        return floatingLicenseConfigRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean delete(final FloatingLicenseConfig e) throws LimasException {
        var result = false;
        final Optional<FloatingLicenseConfig> value = floatingLicenseConfigRepository.findById(e.getId());
        final FloatingLicenseConfig config = value.orElseThrow();
        if (null != config) {
            final Set<FloatingLicenseConfig> groupConfigs = config.getGroup().getFloatingLicenseConfigs();
            if (groupConfigs.remove(config)) {
                config.getGroup().setFloatingLicenseConfigs(groupConfigs);
            }
            final Set<FloatingLicenseConfig> profileConfigs = config.getProductProfile().getFloatingLicenseConfig();
            if (profileConfigs.remove(config)) {
                config.getProductProfile().setFloatingLicenseConfig(profileConfigs);
            }
            try {
                floatingLicenseConfigRepository.delete(config);
                result = true;
            } catch (final Exception e2) {
                throw new LimasException("Exception in delete Floating License config {} " + config.getId(), e2);

            }
        }
        return result;

    }

    /**
     * Delete floating license config and save history.
     *
     * @param featureConfig the feature config
     * @param sysUsrName    the sys usr name
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public boolean deleteFloatingLicenseConfigAndSaveHistory(final FloatingLicenseConfig featureConfig, final String sysUsrName)
        throws LimasException {
        saveFloatingLicenseConfigHistory(featureConfig, sysUsrName);
        try {
            delete(featureConfig);
            return true;
        } catch (final LimasException e) {
            throw new LimasException(
                "Exception in beforeDeleteFLCSaveSysUser, Saving and Deleting Floating License Config {} " + featureConfig.getId(), e);

        }
    }

    /**
     * saves the deleted floating license config in history table.
     *
     * @param e          -{@link FloatingLicenseConfig e }
     * @param sysUsrName -{@link String systemusername}
     * @throws LimasException the limas exception
     */
    private void saveFloatingLicenseConfigHistory(final FloatingLicenseConfig e, final String sysUsrName) throws LimasException {
        try {
            final Map<String, String> returnedValue = appendFeatureAndFeatureVersions(e.getProductProfile(), e.getProfileRole());

            final String featureNames = returnedValue.get(LimasConstants.FEATURE);
            final String featureVersion = returnedValue.get(LimasConstants.FEATURE_VERSION);

            final FloatingLicenseConfigHistory deletedFlc = new FloatingLicenseConfigHistory();
            deletedFlc.setFloatingLicenseConfigId(e.getId());
            deletedFlc.setVersionId(e.getVersionId());
            deletedFlc.setEnabled(e.isEnabled());
            deletedFlc.setExpirationDate(e.getExpirationDate());
            deletedFlc.setMaintenanceDate(e.getMaintenanceDate());
            deletedFlc.setCreatedDate(e.getCreatedDate());
            deletedFlc.setModifiedDate(e.getModifiedDate());
            deletedFlc.setGroupName(e.getGroup().getName());
            deletedFlc.setProductProfileName(e.getProductProfile().getName());
            deletedFlc.setProfileRoleName(e.getProfileRole().getName());
            deletedFlc.setCreatedBy(e.getSystemUser().getUserName());
            deletedFlc.setDeletedBy(sysUsrName);
            deletedFlc.setNumberOfLicenses(e.getNumberOfLicenses());
            deletedFlc.setNumberOfOccupiedLicenses(e.getNumberOfOccupiedLicenses());
            deletedFlc.setMaxCheckoutTimeInHours(e.getMaxCheckoutTimeInHours());
            deletedFlc.setAvailableForCheckout(e.isAvailableForCheckout());
            deletedFlc.setFeatureName(featureNames);
            deletedFlc.setFeatureVersion(featureVersion);

            floatingLicenseConfigHistoryService.save(deletedFlc);

        } catch (final Exception e1) {
            throw new LimasException("Exception while saving floating License Config {} " + e.getId(), e1);

        }
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the floating license config
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public FloatingLicenseConfig update(final FloatingLicenseConfig e) throws LimasException {
        final Optional<FloatingLicenseConfig> value = floatingLicenseConfigRepository.findById(e.getId());
        final FloatingLicenseConfig config = value.orElseThrow();
        config.setEnabled(e.isEnabled());
        config.setExpirationDate(e.getExpirationDate());
        config.setGroup(e.getGroup());
        config.setMaintenanceDate(e.getMaintenanceDate());
        config.setMaxCheckoutTimeInHours(e.getMaxCheckoutTimeInHours());
        config.setNumberOfLicenses(e.getNumberOfLicenses());
        config.setNumberOfOccupiedLicenses(e.getNumberOfOccupiedLicenses());
        config.setProductProfile(e.getProductProfile());
        config.setProfileRole(e.getProfileRole());
        config.setAvailableForCheckout(e.isAvailableForCheckout());
        config.setModifiedDate(new Date());
        return floatingLicenseConfigRepository.save(config);
    }

    /**
     * Find by group.
     *
     * @param group the group
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see com.kpit.limas.api.IFloatingLicenseConfigService#findByGroup()
     */
    @Override
    public List<FloatingLicenseConfig> findByGroup(final Group group) {
        return floatingLicenseConfigRepository.findByGroup(group);
    }

    /**
     * Find by user.
     *
     * @param userId the user id
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see com.kpit.limas.api.IFloatingLicenseConfigService#findByUser(com.kpit.
     * limas.entity.User)
     */
    @Override
    public List<FloatingLicenseConfig> findByUser(final long userId) {
        final Optional<User> value = userRepository.findById(userId);
        final User user = value.orElseThrow();
        if (null == user) {
            return Collections.emptyList();
        } else {
            return findByGroup(user.getGroup());
        }
    }

    /**
     * Find by expiration date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see com.kpit.limas.api.IFloatingLicenseConfigService#findByExpirationDate(
     * java.util.Date, java.util.Set)
     */
    @Override
    public List<FloatingLicenseConfig> findByExpirationDate(final Date date, final long systemUserId) {
        final SystemUser systemUser = systemUserService.findOne(systemUserId);
        final Set<Group> groups = systemUser.getGroups();
        final Set<Group> groupsToBeFiltered = new HashSet<>();
        for (final Group group : groups) {
            final Set<Group> set = groupService.getParentAndChildGroupList(group);
            groupsToBeFiltered.addAll(set);
        }
        final List<FloatingLicenseConfig> configs = floatingLicenseConfigRepository.findByExpirationDate(date, groupsToBeFiltered);
        if (null == configs) {
            return new ArrayList<>();
        }
        return configs;
    }

    /**
     * Find by expiration date.
     *
     * @param date the date
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see com.kpit.limas.api.IFloatingLicenseConfigService#findByExpirationDate
     * (java.util.Date)
     */
    @Override
    public List<FloatingLicenseConfig> findByExpirationDate(final Date date) {
        return floatingLicenseConfigRepository.findByExpirationDate(date);
    }

    /**
     * Find by maintenance date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see com.kpit.limas.api.IFloatingLicenseConfigService#findByMaintenanceDate(
     * java.util.Date, java.util.Set)
     */

    @Override
    public List<FloatingLicenseConfig> findByMaintenanceDate(final Date date, final long systemUserId) {
        final SystemUser systemUser = systemUserService.findOne(systemUserId);
        final Set<Group> groups = systemUser.getGroups();
        final Set<Group> groupsToBeFiltered = new HashSet<>();
        for (final Group group : groups) {
            final Set<Group> set = groupService.getParentAndChildGroupList(group);
            groupsToBeFiltered.addAll(set);
        }

        final List<FloatingLicenseConfig> configs = floatingLicenseConfigRepository.findByMaintenanceDate(date, groupsToBeFiltered);
        if (null == configs) {
            return new ArrayList<>();
        }
        return configs;
    }

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see com.kpit.limas.api.IFloatingLicenseConfigService#
     * findByMaintenanceDate(java.util.Date)
     */

    @Override
    public List<FloatingLicenseConfig> findByMaintenanceDate(final Date date) {
        return floatingLicenseConfigRepository.findByMaintenanceDate(date);
    }

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the list
     */
    /*
     * (non-Javadoc)
     * 
     * @see
     * com.kpit.limas.api.IFloatingLicenseConfigService#findByProfileRole(com.kpit.
     * limas.entity.ProfileRole)
     */

    @Override
    public List<FloatingLicenseConfig> findByProfileRole(final ProfileRole profileRole) {
        return floatingLicenseConfigRepository.findByProfileRole(profileRole);
    }

    /**
     * Find by expiration date pagable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    @Override
    public Page<FloatingLicenseConfig> findByExpirationDatePagable(final Pageable pageable, final Date date, final long systemUserId) {
        final SystemUser systemUser = systemUserService.findOne(systemUserId);
        final Set<Group> groups = systemUser.getGroups();
        final Set<Group> groupsToBeFiltered = new HashSet<>();
        for (final Group group : groups) {
            final Set<Group> set = groupService.getParentAndChildGroupList(group);
            groupsToBeFiltered.addAll(set);
        }
        return floatingLicenseConfigRepository.findByExpirationDatePagable(pageable, date, groupsToBeFiltered);
    }

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    @Override
    public Page<FloatingLicenseConfig> findByMaintenanceDatePagable(final Pageable pageable, final Date date, final long systemUserId) {
        final SystemUser systemUser = systemUserService.findOne(systemUserId);
        final Set<Group> groups = systemUser.getGroups();
        final Set<Group> groupsToBeFiltered = new HashSet<>();
        for (final Group group : groups) {
            final Set<Group> set = groupService.getParentAndChildGroupList(group);
            groupsToBeFiltered.addAll(set);
        }
        return floatingLicenseConfigRepository.findByMaintenanceDatePagable(pageable, date, groupsToBeFiltered);
    }

    /**
     * Find all configs pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<ReportFloatingLicenseConfigQueryDto> findAllConfigsPagable(final Pageable pageable) throws LimasException {
        try {
            final Page<FloatingLicenseConfig> configList = floatingLicenseConfigRepository.findAll(pageable);
            final List<ReportFloatingLicenseConfigQueryDto> flconfigDto = convertFloatingLicenseToDto(configList.getContent());
            return new PageImpl<>(flconfigDto, pageable, configList.getTotalElements());

        } catch (final Exception e1) {
            throw new LimasException("Exception while getting floating license config table, Query failed {} " + pageable.getPageNumber(),
                e1);

        }
    }

    /**
     * this method gets the config information and appends to DTO the required user
     * information.
     *
     * @param data - List of {@link FloatingLicenseConfig}
     * @return list of {@link ReportFloatingLicenseConfigQueryDto}
     */
    private List<ReportFloatingLicenseConfigQueryDto> convertFloatingLicenseToDto(final Collection<FloatingLicenseConfig> data) {
        final List<ReportFloatingLicenseConfigQueryDto> configs = new ArrayList<>(data.size());

        for (final FloatingLicenseConfig config : data) {
            final ReportFloatingLicenseConfigQueryDto configDto = new ReportFloatingLicenseConfigQueryDto();
            configDto.setGroup(config.getGroup().getName());
            configDto.setProductProfile(config.getProductProfile().getName());
            configDto.setExpirationDate(config.getExpirationDate());
            configDto.setMaintenanceDate(config.getMaintenanceDate());
            configDto.setSystemUser(config.getSystemUser().getUserName());
            configDto.setDeletedBy("");
            configDto.setModifiedDate(config.getModifiedDate());
            configDto.setCreatedDate(config.getCreatedDate());
            configDto.setNumberOfOccupiedLicenses(String.valueOf(config.getNumberOfOccupiedLicenses()));
            configDto.setAvailableForCheckout(String.valueOf(config.isAvailableForCheckout()));
            configDto.setProfileRole(config.getProfileRole().getName());
            configs.add(configDto);
        }
        return configs;
    }

    // filtered floating license configs implemented with paging option
    /**
     * Find filtered configs pagable.
     *
     * @param page                        the page
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the page
     * @throws LimasException the limas exception
     */
    // uses criteria builder
    @Override
    public Page<ReportFloatingLicenseConfigQueryDto> findFilteredConfigsPagable(final Pageable page,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) throws LimasException {
        try {
            final var criteriaBuilder = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicenseConfig> criteriaQuery = criteriaBuilder.createQuery(FloatingLicenseConfig.class);
            final Root<FloatingLicenseConfig> floatingLicenseConfig = criteriaQuery.from(FloatingLicenseConfig.class);
            final List<Predicate> listOfPredicates = populatePredicates(criteriaBuilder, floatingLicenseConfig, reportFloatingLicenseConfig);

            if (!listOfPredicates.isEmpty()) {
                listOfPredicates.add(criteriaBuilder.equal(floatingLicenseConfig.get(LimasConstants.ENABLED), Boolean.TRUE));
                criteriaQuery.select(floatingLicenseConfig).where(listOfPredicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicenseConfig> query = entityManager.createQuery(criteriaQuery).setFirstResult((int) page.getOffset())
                    .setMaxResults(page.getPageSize());

                final List<FloatingLicenseConfig> configs = query.getResultList();
                final List<ReportFloatingLicenseConfigQueryDto> floatingqueryDto = getFilterSearchFeatureAndVersion(configs);

                // Create Count Query for pagination bar — enabled predicate added to match data query
                final CriteriaQuery<Long> countQuery = criteriaBuilder.createQuery(Long.class);
                final Root<FloatingLicenseConfig> licenseRootCount = countQuery.from(FloatingLicenseConfig.class);
                final List<Predicate> predicatesList = populatePredicates(criteriaBuilder, licenseRootCount, reportFloatingLicenseConfig);
                predicatesList.add(criteriaBuilder.equal(licenseRootCount.get(LimasConstants.ENABLED), Boolean.TRUE));
                countQuery.select(criteriaBuilder.count(licenseRootCount)).where(criteriaBuilder.and(predicatesList.toArray(new Predicate[0])));
                final Long totalFloatingConfigs = entityManager.createQuery(countQuery).getSingleResult();

                return new PageImpl<>(floatingqueryDto, page, totalFloatingConfigs);

            } else {
                final Page<ReportFloatingLicenseConfigQueryDto> configs = findAllConfigsPagable(page);
                final List<ReportFloatingLicenseConfigQueryDto> floatingqueryDto = configs.getContent();
                return new PageImpl<>(floatingqueryDto, page, configs.getTotalElements());
            }
        } catch (final Exception e1) {
            throw new LimasException("Criteria Query failed!! Exception in FloatingLicenseConfigSerivceImpl findByFLCParams method {} "
                + reportFloatingLicenseConfig.getSystemUser(), e1);

        }
    }

    /**
     * populates the predicates for criteria query for filter search.
     *
     * @param cb                          -{@link CriteriaBuilder}
     * @param flc                         -{@link FloatingLicenseConfig}
     * @param reportFloatingLicenseConfig -{@link ReportFloatingLicenseConfigDto}
     * @return a list of predicates pertaining to floating license config
     */
    private List<Predicate> populatePredicates(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {

        List<Long> profilelist = floatingLicenseConfigServiceUtils.getProfilelist(reportFloatingLicenseConfig);
        List<Long> grouplist = floatingLicenseConfigServiceUtils.getGrouplist(reportFloatingLicenseConfig);
        List<Long> profilerolelist = floatingLicenseConfigServiceUtils.getProfilerolelist(reportFloatingLicenseConfig);
        List<Long> superuserlist = floatingLicenseConfigServiceUtils.getSuperuserlist(reportFloatingLicenseConfig);
        return Stream.of(

            floatingLicenseConfigServiceUtils.getExpirationDatePredicate(cb, flc, reportFloatingLicenseConfig),
            floatingLicenseConfigServiceUtils.getMaintenanceDatePredicate(cb, flc, reportFloatingLicenseConfig),
            floatingLicenseConfigServiceUtils.getProfilePredicate(cb, flc, profilelist),
            floatingLicenseConfigServiceUtils.getGroupPredicate(cb, flc, grouplist),
            floatingLicenseConfigServiceUtils.getProfileRolePredicate(cb, flc, profilerolelist),
            floatingLicenseConfigServiceUtils.getAvailableForCheckoutPredicate(cb, flc, reportFloatingLicenseConfig),
            floatingLicenseConfigServiceUtils.getSuperUserPredicate(cb, flc, superuserlist),
            floatingLicenseConfigServiceUtils.getModifiedDatePredicate(cb, flc, reportFloatingLicenseConfig),
            floatingLicenseConfigServiceUtils.getCreatedDatePredicate(cb, flc, reportFloatingLicenseConfig)

        ).filter(Objects::nonNull) // Remove null predicates
            .collect(Collectors.toList());

    }

    /**
     * The criteria query execution returns ResultSet, the configs which are
     * filtered by search parameters, the results are further filter by Feature and
     * Feature Version and the results are stored in DTO.
     *
     * @param configs -{@link FloatingLicenseConfig} takes configs
     * @return ReportFloatingLicenseConfigQueryDTO
     *         .{@link ReportFloatingLicenseConfigQueryDto} returns DTO
     */
    private List<ReportFloatingLicenseConfigQueryDto> getFilterSearchFeatureAndVersion(final Collection<FloatingLicenseConfig> configs) {
        return convertFloatingLicenseToDto(configs);
    }

    // filtered floating license configs for export to excel without paging
    /**
     * Find filtered configs.
     *
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the list
     * @throws LimasException the limas exception
     */
    // uses criteria builder
    public List<ReportFloatingLicenseConfigQueryDto> findFilteredConfigs(final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig)
        throws LimasException {

        List<ReportFloatingLicenseConfigQueryDto> result = null;
        try {
            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicenseConfig> cq = cb.createQuery(FloatingLicenseConfig.class);
            final Root<FloatingLicenseConfig> flc = cq.from(FloatingLicenseConfig.class);

            final List<Predicate> predicates = populatePredicates(cb, flc, reportFloatingLicenseConfig);

            if (!predicates.isEmpty()) {

                predicates.add(cb.equal(flc.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(flc).where(predicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicenseConfig> query = entityManager.createQuery(cq);

                final List<FloatingLicenseConfig> configs = query.getResultList();

                final List<ReportFloatingLicenseConfigQueryDto> floatingqueryDto = getFilterSearchFeatureAndVersion(configs);

                result = floatingqueryDto;
            }
        } catch (final Exception e1) {
            throw new LimasException("Criteria Query failed!!Exception in FloatingLicenseConfigSerivceImpl findFilteredConfigs method {} "
                + reportFloatingLicenseConfig.getSystemUser(), e1);

        }
        return result;
    }

    /**
     * creates a excel format with required data listings received *.
     *
     * @param reportFlc - {@link FloatingLicenseConfig} floating license config
     * @param workbook  - {@link XSSFWorkbook} an instance of workbook
     * @return workbook - {@link XSSFWorkbook} returns a workbook
     * @throws LimasException the limas exception
     */
    private XSSFWorkbook createWorkbookFloatingLicenseConfigs(final List<ReportFloatingLicenseConfigQueryDto> reportFlc,
        XSSFWorkbook workbook) throws LimasException {
        try {
            final List<String> floatingLicenseConfigsHeaders = limasServiceUtils.prepareConfigsHeadersForExport();
            final List<String> excludeProps = limasServiceUtils.getExcludedProps();
            final Sheet sheet = workbook.createSheet();
            workbook.setActiveSheet(LimasConstants.INDEX);
            workbook.setSheetName(LimasConstants.INDEX, "Exported Configs");
            return GenerateExcel.exportData(floatingLicenseConfigsHeaders, reportFlc, workbook, sheet, excludeProps);
        } catch (final LimasException e) {
            throw new LimasException(
                "errorInWorkBookCreation {} " + workbook.getSheetName(LimasConstants.INDEX), e);

        }
    }

    /**
     * Prepare export data from configs.
     *
     * @param response   the response
     * @param reportsDto the reports DTO
     * @throws LimasException the limas exception
     */
    @SuppressWarnings("deprecation")
    @Override
    public void prepareExportDataFromConfigs(final HttpServletResponse response, final ReportFloatingLicenseConfigDto reportsDto)
        throws LimasException {
        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            final List<ReportFloatingLicenseConfigQueryDto> filteredConfigs = findFilteredConfigs(reportsDto);
            if (!filteredConfigs.isEmpty()) {
                GenerateExcel.sendFileinResponseOutputStream(response, createWorkbookFloatingLicenseConfigs(filteredConfigs, workbook));
            } else {
                GenerateExcel.sendFileinResponseOutputStream(response, workbook);
            }
        } catch (final IOException e) {
            throw new LimasException(errorInWorkBookCreation, e);
        }

    }

    /**
     * gets the authorized Feature, Versions and Roles for the selected Product
     * Profile.
     *
     * @param pp -{@link ProductProfile} profile entity
     * @param pr -{@link ProfileRole} profile role entity
     * @return Map
     */
    private Map<String, List<String>> getFeatureFeatureVersionProfileRole(final ProductProfile pp, final ProfileRole pr) {
        final Map<String, List<String>> map = new HashMap<>();
        String fversion = null;
        String fname = null;

        for (final Feature feature : pp.getFeatures()) {
            final Set<ProfileAuthorization> authorizations = pp.getProfileAuthorizations();
            final List<String> versionList = new ArrayList<>(authorizations.size());
            for (final FeatureVersion version : feature.getFeatureVersion()) {
                for (final ProfileAuthorization auth : authorizations) {
                    if (auth.getProfileRoleId() == pr.getId() && auth.getFeatureVersionId() == version.getId()) {
                        fname = feature.getName();
                        fversion = version.getFeatureVersion();
                        versionList.add(fversion);
                    }
                }
            }
            if (fname != null) {
                map.put(fname, versionList);
            }
        }
        return map;
    }

    /**
     * Append feature and feature versions.
     *
     * @param pp the pp
     * @param pr the pr
     * @return the map
     */
    @Override
    public Map<String, String> appendFeatureAndFeatureVersions(final ProductProfile pp, final ProfileRole pr) {
        var featureNames = "";
        final Set<String> fversion = new HashSet<>();
        String featureVersion = null;

        final Map<String, String> finalMap = new HashMap<>();
        final Map<String, List<String>> map = getFeatureFeatureVersionProfileRole(pp, pr);

        if (!map.keySet().isEmpty()) {
            featureNames = map.keySet().stream().map(String::valueOf).collect(Collectors.joining(","));

        }

        for (final List<String> key : map.values()) {
            if (!key.isEmpty()) {
                fversion.addAll(key);
            }

        }

        if (fversion.isEmpty()) {
            featureVersion = "";
        } else {

            featureVersion = fversion.stream().map(String::valueOf).collect(Collectors.joining(","));
        }

        finalMap.put(LimasConstants.FEATURE, featureNames);
        finalMap.put(LimasConstants.FEATURE_VERSION, featureVersion);

        return finalMap;
    }

    /**
     * Find by profile and group.
     *
     * @param profile the profile
     * @param group   the group
     * @return the floating license config
     */
    @Override
    public FloatingLicenseConfig findByProfileAndGroup(ProductProfile profile, Group group) {
        return floatingLicenseConfigRepository.findByProfileAndGroup(profile, group);
    }

}
