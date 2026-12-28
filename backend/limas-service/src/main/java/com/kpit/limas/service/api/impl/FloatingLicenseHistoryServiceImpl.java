package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfloatingLicenseHistoryRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseQueryDto;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.export.GenerateExcel;
import com.kpit.limas.service.helper.LimasConstants;
import com.kpit.limas.service.helper.LimasServiceUtils;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import jakarta.servlet.http.HttpServletResponse;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class FloatingLicenseHistoryServiceImpl.
 *
 * @author swathip1
 */
@Service
@SuppressWarnings("PMD.TooManyMethods")
public class FloatingLicenseHistoryServiceImpl implements IfloatingLicenseHistoryService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(FloatingLicenseHistoryServiceImpl.class);

    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;

    /** The floating license history repository. */
    @Autowired
    IfloatingLicenseHistoryRepository floatingLicenseHistoryRepository;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /** The floating license config service. */
    @Autowired
    private IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The limas service utils. */
    @Autowired
    private LimasServiceUtils limasServiceUtils;
    
    /** The exception in method. */
    private String exceptionInMethod = "Exception in FloatingLicenseHistorySerivceImpl prepareExportDataFromFloatingLicenses method";
    
    /** The workbook not created. */
    private String workbookNotCreated = "Workbook not created!!";
    
    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<FloatingLicenseHistory> findAll() {
        return floatingLicenseHistoryRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the floating license history
     */
    @Override
    public FloatingLicenseHistory findOne(final long id) {
        final Optional<FloatingLicenseHistory> value = floatingLicenseHistoryRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return floatingLicenseHistoryRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the floating license history
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public FloatingLicenseHistory save(final FloatingLicenseHistory e) throws LimasException {
        return floatingLicenseHistoryRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean delete(final FloatingLicenseHistory e) throws LimasException {
        return false;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the floating license history
     * @throws LimasException the limas exception
     */
    @Override
    public FloatingLicenseHistory update(final FloatingLicenseHistory e) throws LimasException {
        return null;
    }

    /**
     * Save floating license history.
     *
     * @param flicenses the f licenses
     * @param deletedOn the deleted on
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public void saveFloatingLicenseHistory(final List<FloatingLicense> flicenses, final Date deletedOn) throws LimasException {
        for (final FloatingLicense fl : flicenses) {
            final FloatingLicenseHistory history = new FloatingLicenseHistory();
            history.setFloatingLicenseConfigId(fl.getFloatingLicenseConfigId());
            history.setCreatedOn(fl.getCreatedOn());
            history.setExpiringOn(fl.getExpiringOn());
            history.setEnabled(fl.isEnabled());
            history.setHardwareId(fl.getHardwareId());
            history.setProductProfileName(fl.getProductProfile().getName());
            history.setProfileRoleName(fl.getProfileRole().getName());

            final Map<String, String> returnedValue = floatingLicenseConfigService.appendFeatureAndFeatureVersions(fl.getProductProfile(),
                fl.getProfileRole());

            final String featureNames = returnedValue.get(LimasConstants.FEATURE);
            final String featureVersion = returnedValue.get(LimasConstants.FEATURE_VERSION);

            history.setFeatureName(featureNames);
            history.setFeatureVersion(featureVersion);

            final Optional<User> value = userRepository.findById(fl.getUserId());
            final User user = value.orElseThrow();
            if (user != null) {
                history.setUserId(user.getId());
                history.setContact(user.getContact());
                history.setUserEmail(user.getEmail());
            }
            history.setDeletedOn(deletedOn);

            floatingLicenseHistoryRepository.save(history);
        }
    }

    /**
     * Find all deleted floating license pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<FloatingLicenseHistory> findAllDeletedFloatingLicensePagable(final Pageable pageable) throws LimasException {
        try {
            return floatingLicenseHistoryRepository.findAll(pageable);
        } catch (final Exception e1) {
            throw new LimasException("Exception while getting deleted floating licenses {} " + pageable.getPageNumber(), e1);

        }
    }

    /**
     * Sets properties which need to be excluded in export.
     *
     * @return the excluded props
     */
    private List<String> getExcludedProps() {
        final List<String> excludedProps = new ArrayList<>();
        excludedProps.add(LimasConstants.FEATURE);
        excludedProps.add(LimasConstants.FEATURE_VERSION);
        return excludedProps;
    }

    /**
     * Prepares deleted floating licenses DTO for excel report generation.
     *
     * @param data of FloatingLicenseHistory data
     * @return the list of report floating license
     */
    public List<ReportFloatingLicenseQueryDto> prepareFloatingLicenseForExport(final Collection<FloatingLicenseHistory> data) {

        final List<ReportFloatingLicenseQueryDto> floatingLicenses = new ArrayList<>(data.size());

        for (final FloatingLicenseHistory floating : data) {
            final ReportFloatingLicenseQueryDto floatingDto = new ReportFloatingLicenseQueryDto();
            floatingDto.setEmail(floating.getUserEmail());
            floatingDto.setContact(floating.getContact());
            floatingDto.setHardwareId(floating.getHardwareId());
            floatingDto.setCreatedDate(floating.getCreatedOn());
            floatingDto.setExpirationDate(floating.getExpiringOn());
            floatingDto.setDeletedOn(floating.getDeletedOn());
            floatingDto.setProductProfile(floating.getProductProfileName());
            floatingDto.setProfileRole(floating.getProfileRoleName());
            floatingLicenses.add(floatingDto);
        }
        return floatingLicenses;
    }

    /**
     * Creates the workbook floating licenses history.
     *
     * @param deletedFloatingLicenses the deleted floating licenses
     * @param workbook                the workbook
     * @return the XSSF workbook
     * @throws LimasException the limas exception
     */
    public XSSFWorkbook createWorkbookFloatingLicensesHistory(final List<FloatingLicenseHistory> deletedFloatingLicenses,
        final XSSFWorkbook workbook) throws LimasException {
        try {
            final List<String> flLicenseHeaders = limasServiceUtils.prepareLicensesHeadersForExport();
            final List<String> excludeProps = getExcludedProps();
            final List<ReportFloatingLicenseQueryDto> fllicenses = prepareFloatingLicenseForExport(deletedFloatingLicenses);
            final Sheet sheet = workbook.createSheet();
            workbook.setActiveSheet(LimasConstants.INDEX);
            workbook.setSheetName(LimasConstants.INDEX, "Exported Deleted Floating Licenses");
            return GenerateExcel.exportData(flLicenseHeaders, fllicenses, workbook, sheet, excludeProps);
        } catch (final LimasException e) {
            throw new LimasException("Exception while generating excel file {} " + workbook.getName(LimasConstants.DELETEDON), e);

        }
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    @Override
    public List<FloatingLicenseHistory> findByEmail(final String email) {
        return floatingLicenseHistoryRepository.findByUserEmail(email);
    }

    /**
     * Delete all licenses by email.
     *
     * @param email the email
     * @return true, if successful
     */
    @Override
    public boolean deleteAllLicensesByEmail(final String email) {
        var result = false;
        try {
            final List<FloatingLicenseHistory> floatingLicenseHistories = floatingLicenseHistoryRepository.findByUserEmail(email);
            if (!floatingLicenseHistories.isEmpty()) {
                floatingLicenseHistoryRepository.deleteAll(floatingLicenseHistories);
            }
            result = true;
        } catch (final Exception e) {
            LOGGER.error("Exception while deleting the floating licenses from history table", e);
        }
        return result;
    }

    /**
     * Find filtered deleted floating licenses.
     *
     * @param page                     the page
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<FloatingLicenseHistory> findFilteredDeletedFloatingLicenses(final Pageable page,
        final ReportDeletedLicenseDto reportDeletedFloatingdto) throws LimasException {
        try {
            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicenseHistory> cq = cb.createQuery(FloatingLicenseHistory.class);
            final Root<FloatingLicenseHistory> flh = cq.from(FloatingLicenseHistory.class);
            final List<Predicate> listOfPredicates = populatePredicates(cb, cq, flh, reportDeletedFloatingdto);
            if (!listOfPredicates.isEmpty()) {
                listOfPredicates.add(cb.equal(flh.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(flh).where(listOfPredicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicenseHistory> query = entityManager.createQuery(cq).setFirstResult((int) page.getOffset())
                    .setMaxResults(page.getPageSize());
                final List<FloatingLicenseHistory> licenses = query.getResultList();
                // Create Count Query for pagination bar — separate query with fresh subquery (Hibernate 6 rule)
                final CriteriaQuery<Long> countQuery = cb.createQuery(Long.class);
                final Root<FloatingLicenseHistory> licenseRootCount = countQuery.from(FloatingLicenseHistory.class);
                final List<Predicate> countPredicates = populatePredicates(cb, countQuery, licenseRootCount, reportDeletedFloatingdto);
                countPredicates.add(cb.equal(licenseRootCount.get(LimasConstants.ENABLED), Boolean.TRUE));
                countQuery.select(cb.count(licenseRootCount)).where(cb.and(countPredicates.toArray(new Predicate[0])));
                final Long totalFloatingLicenseHitory = entityManager.createQuery(countQuery).getSingleResult();
                return new PageImpl<>(licenses, page, totalFloatingLicenseHitory);
            } else {
                final Page<FloatingLicenseHistory> allDeletedFloatingLicenses = findAllDeletedFloatingLicensePagable(page);
                final List<FloatingLicenseHistory> licenses = allDeletedFloatingLicenses.getContent();
                return new PageImpl<>(licenses, page, allDeletedFloatingLicenses.getTotalElements());
            }
        } catch (final Exception e1) {
            throw new LimasException(
                "Criteria Query failed!!Exception in FloatingLicenseHistorySerivceImpl findFilteredDeletedFloatingLicenses method {} "
                    + page.getPageNumber(),
                e1);
        }
    }

    /**
     * Populate predicates.
     *
     * @param cb                       the cb
     * @param query                    the owning CriteriaQuery (required to create subqueries — Hibernate 6 rule)
     * @param floatingLicenseHistory   the floating license history root
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @return the list
     */
    private List<Predicate> populatePredicates(final CriteriaBuilder cb, final CriteriaQuery<?> query,
            final Root<FloatingLicenseHistory> floatingLicenseHistory,
            final ReportDeletedLicenseDto reportDeletedFloatingdto) {

        final List<Predicate> predicates = new ArrayList<>();

        // expirationDate
        if (reportDeletedFloatingdto.getExpirationDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(floatingLicenseHistory.get(FloatingLicenseServiceImpl.EXPIRINGON),
                LicenseServiceImpl.addNumberOfDaysToDate(reportDeletedFloatingdto.getExpirationDate(), 1)));
        }
        // deletionDate
        if (reportDeletedFloatingdto.getDeletionDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(floatingLicenseHistory.get(LimasConstants.DELETION_DATE),
                LicenseServiceImpl.addNumberOfDaysToDate(reportDeletedFloatingdto.getDeletionDate(), 1)));
        }

        // hardwareId
        if (reportDeletedFloatingdto.getHardwareId() != null) {
            predicates.add(cb.like(floatingLicenseHistory.get(LimasConstants.HARDWARE_ID),
                LicenseHistoryServiceImpl.WILDCARD + reportDeletedFloatingdto.getHardwareId() + LicenseHistoryServiceImpl.WILDCARD));
        }
        // email — field name in FloatingLicenseHistory is "userEmail" (column mapped as "email")
        if (reportDeletedFloatingdto.getEmail() != null) {
            predicates.add(cb.like(floatingLicenseHistory.get("userEmail"),
                LicenseHistoryServiceImpl.WILDCARD + reportDeletedFloatingdto.getEmail() + LicenseHistoryServiceImpl.WILDCARD));
        }

        // groupIds — Group scope via floatingLicenseConfigId subquery.
        // Configs that were physically deleted will not match, so their history rows are excluded
        // for Super Users (Admin sees all via separate unfiltered endpoint).
        if (reportDeletedFloatingdto.getGroupIds() != null
                && !reportDeletedFloatingdto.getGroupIds().isEmpty()) {
            final Subquery<Long> configSubquery = query.subquery(Long.class);
            final Root<FloatingLicenseConfig> configRoot = configSubquery.from(FloatingLicenseConfig.class);
            configSubquery.select(configRoot.get("id"))
                    .where(configRoot.get(LimasConstants.GROUP).get("id").in(reportDeletedFloatingdto.getGroupIds()));
            predicates.add(floatingLicenseHistory.get("floatingLicenseConfigId").in(configSubquery));
        }

        // productProfileNames — exact IN match for authorization scope
        if (reportDeletedFloatingdto.getProductProfileNames() != null
                && !reportDeletedFloatingdto.getProductProfileNames().isEmpty()) {
            predicates.add(floatingLicenseHistory.get("productProfileName")
                    .in(reportDeletedFloatingdto.getProductProfileNames()));
        }

        // profileRoleNames — exact IN match for authorization scope
        if (reportDeletedFloatingdto.getProfileRoleNames() != null
                && !reportDeletedFloatingdto.getProfileRoleNames().isEmpty()) {
            predicates.add(floatingLicenseHistory.get("profileRoleName")
                    .in(reportDeletedFloatingdto.getProfileRoleNames()));
        }

        return predicates;
    }

    /**
     * Find deleted floating licenses.
     *
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @return the list
     * @throws LimasException the limas exception
     */
    public List<FloatingLicenseHistory> findDeletedFloatingLicenses(final ReportDeletedLicenseDto reportDeletedFloatingdto)
        throws LimasException {
        List<FloatingLicenseHistory> results = null;
        try {
            final var criteriaBuilder = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicenseHistory> criteriaQuery = criteriaBuilder.createQuery(FloatingLicenseHistory.class);
            final Root<FloatingLicenseHistory> floatingLicenseHistory = criteriaQuery.from(FloatingLicenseHistory.class);
            final List<Predicate> listOfPredicates = populatePredicates(criteriaBuilder, criteriaQuery, floatingLicenseHistory, reportDeletedFloatingdto);
            if (!listOfPredicates.isEmpty()) {
                listOfPredicates.add(criteriaBuilder.equal(floatingLicenseHistory.get(LimasConstants.ENABLED), Boolean.TRUE));
                criteriaQuery.select(floatingLicenseHistory).where(listOfPredicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicenseHistory> query = entityManager.createQuery(criteriaQuery);
                results = query.getResultList();
            }
        } catch (final Exception e1) {
            throw new LimasException(
                "Criteria Query failed!!Exception in FloatingLicenseHistorySerivceImpl findFilteredDeletedFloatingLicenses method {} "
                    + e1.getMessage(),
                e1);
        }
        return results;
    }

    /**
     * Prepare export data from floating licenses.
     *
     * @param response                 the response
     * @param reportDeletedFloatingdto the report deleted floatingdto
     * @throws LimasException the limas exception
     */
    @SuppressWarnings("deprecation")
    @Override
    public void prepareExportDataFromFloatingLicenses(final HttpServletResponse response,
        final ReportDeletedLicenseDto reportDeletedFloatingdto) throws LimasException {
        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            final List<FloatingLicenseHistory> deletedLicenses = findDeletedFloatingLicenses(reportDeletedFloatingdto);
            if (!deletedLicenses.isEmpty()) {
                GenerateExcel.sendFileinResponseOutputStream(response, createWorkbookFloatingLicensesHistory(deletedLicenses, workbook));
            } else {
                GenerateExcel.sendFileinResponseOutputStream(response, workbook);
            }
        } catch (final RuntimeException ex) {
            throw new LimasException(exceptionInMethod + "{}"
                + workbookNotCreated, ex);
        } catch (final Exception e) {
            throw new LimasException(exceptionInMethod + "{}" + workbookNotCreated, e);
        }

    }

}
