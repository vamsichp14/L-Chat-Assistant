package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dao.repository.IlicenseHistoryRepository;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.dto.ReportStandardLicensesQueryDto;
import com.kpit.limas.service.api.IlicenseHistoryService;
import com.kpit.limas.service.api.IuserService;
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
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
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
 * The Class LicenseHistoryServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings("PMD.TooManyMethods")
public class LicenseHistoryServiceImpl implements IlicenseHistoryService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseHistoryServiceImpl.class);

    /** The Constant WILDCARD. */
    protected static final String WILDCARD = "%";

    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;

    /** The license history repository. */
    @Autowired
    IlicenseHistoryRepository licenseHistoryRepository;

    /** The user service. */
    @Autowired
    IuserService userService;

    @Autowired
    private LimasServiceUtils limasServiceUtils;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<LicenseHistory> findAll() {
        return licenseHistoryRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the license history
     */
    @Override
    public LicenseHistory findOne(final long id) {
        final Optional<LicenseHistory> value = licenseHistoryRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return licenseHistoryRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the license history
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public LicenseHistory save(final LicenseHistory e) throws LimasException {
        return licenseHistoryRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean delete(final LicenseHistory e) throws LimasException {
        return false;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the license history
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public LicenseHistory update(final LicenseHistory e) throws LimasException {
        final Optional<LicenseHistory> value = licenseHistoryRepository.findById(e.getId());
        final LicenseHistory license = value.orElseThrow();
        license.setLicenseId(e.getLicenseId());
        license.setHardwareId(e.getHardwareId());
        license.setEmail(e.getEmail());
        license.setContact(e.getContact());
        license.setExpirationDate(e.getExpirationDate());
        license.setMaintenanceDate(e.getMaintenanceDate());
        license.setModifiedDate(e.getModifiedDate());
        license.setCreatedDate(e.getCreatedDate());
        license.setDeletedOn(e.getDeletedOn());
        license.setGroupName(e.getGroupName());
        license.setFeatureName(e.getFeatureName());
        license.setProductProfileName(e.getProductProfileName());
        license.setProfileRoleName(e.getProfileRoleName());
        license.setFeatureVersion(e.getFeatureVersion());

        return licenseHistoryRepository.save(license);
    }

    /**
     * Find all deleted license pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<LicenseHistory> findAllDeletedLicensePagable(final Pageable pageable) throws LimasException {
        try {
            return licenseHistoryRepository.findAll(pageable);
        } catch (final Exception e1) {

            throw new LimasException("Exception while deleted standard licenses " + e1.getMessage(), e1);
        }
    }

    /**
     * collects the required data/details from licenses and converts into DTO, which
     * will be exported.
     *
     * @param licenseHistoryList the license history list
     * @return {@link ReportStandardLicensesQueryDto}
     */
    private List<ReportStandardLicensesQueryDto> prepareLicensesForExport(
            final Collection<LicenseHistory> licenseHistoryList) {
        final List<ReportStandardLicensesQueryDto> licenses = new ArrayList<>(licenseHistoryList.size());
        for (final LicenseHistory licensehistory : licenseHistoryList) {
            final ReportStandardLicensesQueryDto licenseDto = new ReportStandardLicensesQueryDto();
            licenseDto.setGroup(licensehistory.getGroupName());
            licenseDto.setProductProfile(licensehistory.getProductProfileName());
            licenseDto.setProfileRole(licensehistory.getProfileRoleName());
            licenseDto.setExpirationDate(licensehistory.getExpirationDate());
            licenseDto.setMaintenanceDate(licensehistory.getMaintenanceDate());
            licenseDto.setModifiedDate(licensehistory.getModifiedDate());
            licenseDto.setCreatedDate(licensehistory.getCreatedDate());
            licenseDto.setDeletedOn(licensehistory.getDeletedOn());
            licenseDto.setEmail(licensehistory.getEmail());
            licenseDto.setHardwareId(licensehistory.getHardwareId());
            licenseDto.setContact(licensehistory.getContact());
            licenses.add(licenseDto);
        }
        return licenses;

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
     * Creates the workbook standard licenses history.
     *
     * @param deletedLicenses the deleted licenses
     * @param workbook        the workbook
     * @return the XSSF workbook
     * @throws LimasException the limas exception
     */
    public XSSFWorkbook createWorkbookStandardLicensesHistory(final List<LicenseHistory> deletedLicenses,
            XSSFWorkbook workbook) throws LimasException {
        try {
            final List<String> stdLicenseHeaders = limasServiceUtils.prepareLicensesHeadersForExport();
            final List<String> excludeProps = getExcludedProps();
            final List<ReportStandardLicensesQueryDto> licenses = prepareLicensesForExport(deletedLicenses);
            final Sheet sheet = workbook.createSheet();
            workbook.setActiveSheet(LimasConstants.INDEX);
            workbook.setSheetName(LimasConstants.INDEX, "Exported Deleted Licenses");
            return GenerateExcel.exportData(stdLicenseHeaders, licenses, workbook, sheet, excludeProps);
        } catch (final LimasException e) {
            throw new LimasException(
                    "Exception while generating excel export for deleted standard licenses " + e.getMessage(), e);
        }
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the list
     */
    @Override
    public List<LicenseHistory> findByEmail(final String email) {
        return licenseHistoryRepository.findByEmail(email);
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
            final List<LicenseHistory> licenseHistories = licenseHistoryRepository.findByEmail(email);
            if (!licenseHistories.isEmpty()) {
                licenseHistoryRepository.deleteAll(licenseHistories);
            }
            result = true;
        } catch (final Exception e) {
            LOGGER.error("Error while deleting the licenses from the history table", e);
        }
        return result;
    }

    /**
     * Find deleted license pagable.
     *
     * @param page                    the page
     * @param reportDeletedLicensedto the report deleted licensedto
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<LicenseHistory> findDeletedLicensePagable(final Pageable page,
            final ReportDeletedLicenseDto reportDeletedLicensedto) throws LimasException {

        try {
            final var criteriaBuilder = entityManager.getCriteriaBuilder();
            final CriteriaQuery<LicenseHistory> criteriaQuery = criteriaBuilder.createQuery(LicenseHistory.class);
            final Root<LicenseHistory> history = criteriaQuery.from(LicenseHistory.class);

            final List<Predicate> listOfPredicates = populatePredicates(criteriaBuilder, history, reportDeletedLicensedto);

            if (!listOfPredicates.isEmpty()) {
                listOfPredicates.add(criteriaBuilder.equal(history.get(LimasConstants.ENABLED), Boolean.TRUE));
                criteriaQuery.select(history).where(listOfPredicates.toArray(new Predicate[] {}));
                final TypedQuery<LicenseHistory> query = entityManager.createQuery(criteriaQuery)
                        .setFirstResult((int) page.getOffset()).setMaxResults(page.getPageSize());

                final List<LicenseHistory> licenses = query.getResultList();

                // Create Count Query for pagination bar
                final CriteriaQuery<Long> countQuery = criteriaBuilder.createQuery(Long.class);
                final Root<LicenseHistory> licenseRootCount = countQuery.from(LicenseHistory.class);
                final List<Predicate> predicatesList = populatePredicates(criteriaBuilder, licenseRootCount, reportDeletedLicensedto);
                countQuery.select(criteriaBuilder.count(licenseRootCount)).where(criteriaBuilder.and(predicatesList.toArray(new Predicate[0])));
                final Long totalDeletedLicenses = entityManager.createQuery(countQuery).getSingleResult();

                return new PageImpl<>(licenses, page, totalDeletedLicenses);

            } else {

                final Page<LicenseHistory> allDeletedLicenses = findAllDeletedLicensePagable(page);
                final List<LicenseHistory> licenses = allDeletedLicenses.getContent();
                return new PageImpl<>(licenses, page, allDeletedLicenses.getTotalElements());
            }
        } catch (final Exception e1) {
            throw new LimasException(
                    "Criteria Query failed!!Exception in LicenseSerivceHistoryImpl findDeletedLicensePagable method {} "
                            + e1.getMessage(),
                    e1);

        }
    }

    /**
     * Find deleted licenses.
     *
     * @param reportDeletedLicensedto the report deleted licensedto
     * @return the list
     * @throws LimasException the limas exception
     */
    public List<LicenseHistory> findDeletedLicenses(final ReportDeletedLicenseDto reportDeletedLicensedto)
            throws LimasException {

        List<LicenseHistory> result = null;
        try {
            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<LicenseHistory> cq = cb.createQuery(LicenseHistory.class);
            final Root<LicenseHistory> licenseHistory = cq.from(LicenseHistory.class);

            final List<Predicate> predicates = populatePredicates(cb, licenseHistory, reportDeletedLicensedto);

            if (!predicates.isEmpty()) {

                predicates.add(cb.equal(licenseHistory.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(licenseHistory).where(predicates.toArray(new Predicate[] {}));
                final TypedQuery<LicenseHistory> query = entityManager.createQuery(cq);

                result = query.getResultList();

            }
        } catch (final Exception e1) {
            throw new LimasException(
                    "Criteria Query failed!!Exception in LicenseSerivceHistoryImpl findDeletedLicenses method {} "
                            + e1.getMessage(),
                    e1);

        }
        return result;
    }

    /**
     * Populate predicates.
     *
     * @param cb                      the cb
     * @param licenseHistory          the license history
     * @param reportDeletedLicensedto the report deleted licensedto
     * @return the list
     */
    private List<Predicate> populatePredicates(final CriteriaBuilder cb, final Root<LicenseHistory> licenseHistory,
            final ReportDeletedLicenseDto reportDeletedLicensedto) {

        final List<Predicate> predicates = new ArrayList<>();

        // expirationDate
        if (reportDeletedLicensedto.getExpirationDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(licenseHistory.get(LimasConstants.EXPIRATION_DATE),
                    LicenseServiceImpl.addNumberOfDaysToDate(reportDeletedLicensedto.getExpirationDate(), 1)));
        }
        // deletionDate
        if (reportDeletedLicensedto.getDeletionDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(licenseHistory.get(LimasConstants.DELETION_DATE),
                    LicenseServiceImpl.addNumberOfDaysToDate(reportDeletedLicensedto.getDeletionDate(), 1)));
        }

        // hardwareId
        if (reportDeletedLicensedto.getHardwareId() != null) {
            predicates.add(cb.like(licenseHistory.get(LimasConstants.HARDWARE_ID),
                    WILDCARD + reportDeletedLicensedto.getHardwareId() + WILDCARD));
        }
        // email
        if (reportDeletedLicensedto.getEmail() != null) {
            predicates.add(cb.like(licenseHistory.get(LimasConstants.EMAIL),
                    WILDCARD + reportDeletedLicensedto.getEmail() + WILDCARD));
        }

        // groupNames — exact IN match for authorization scope
        if (reportDeletedLicensedto.getGroupNames() != null
                && !reportDeletedLicensedto.getGroupNames().isEmpty()) {
            predicates.add(licenseHistory.get(LimasConstants.GROUP_NAME)
                    .in(reportDeletedLicensedto.getGroupNames()));
        }

        // productProfileNames — exact IN match for authorization scope
        if (reportDeletedLicensedto.getProductProfileNames() != null
                && !reportDeletedLicensedto.getProductProfileNames().isEmpty()) {
            predicates.add(licenseHistory.get("productProfileName")
                    .in(reportDeletedLicensedto.getProductProfileNames()));
        }

        // profileRoleNames — exact IN match for authorization scope
        if (reportDeletedLicensedto.getProfileRoleNames() != null
                && !reportDeletedLicensedto.getProfileRoleNames().isEmpty()) {
            predicates.add(licenseHistory.get("profileRoleName")
                    .in(reportDeletedLicensedto.getProfileRoleNames()));
        }

        return predicates;
    }

    /**
     * Prepare export data from licenses.
     *
     * @param response                the response
     * @param reportdeletedLicensedto the reportdeleted licensedto
     * @throws LimasException the limas exception
     * @throws IOException    the IO Exception
     */
    @SuppressWarnings("resource")
    @Override
    public void prepareExportDataFromLicenses(final HttpServletResponse response,
            final ReportDeletedLicenseDto reportdeletedLicensedto) throws LimasException, IOException {
        var workbook = new XSSFWorkbook();
        try {
            final List<LicenseHistory> deletedLicenses = findDeletedLicenses(reportdeletedLicensedto);
            if (!deletedLicenses.isEmpty()) {
                workbook = createWorkbookStandardLicensesHistory(deletedLicenses, workbook);
            }
            GenerateExcel.sendFileinResponseOutputStream(response, workbook);
        } catch (final RuntimeException ex) {
            throw new LimasException(
                    "Exception in LicenseSerivceHistoryImpl prepareExportDataFromLicenses method,Workbook not created {} !!"
                            + ex.getMessage(),
                    ex);
        } catch (final Exception e) {
            throw new LimasException(
                    "Exception in LicenseSerivceHistoryImpl prepareExportDataFromLicenses method,Workbook not created {} !!"
                            + e.getMessage(),
                    e);
        } finally {
            workbook.close();
        }
    }

}
