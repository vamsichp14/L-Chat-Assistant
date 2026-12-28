package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.FloatingLicenseConfigHistory;
import com.kpit.limas.dao.repository.IfloatingLicenseConfigHistoryRepository;
import com.kpit.limas.dto.ReportDeletedConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigQueryDto;
import com.kpit.limas.service.api.IfloatingLicenseConfigHistoryService;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class FloatingLicenseConfigHistoryServiceImpl.
 */

@Service
@SuppressWarnings("PMD.TooManyMethods")
public class FloatingLicenseConfigHistoryServiceImpl implements IfloatingLicenseConfigHistoryService {

    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;

    /** The floating license config history repository. */
    @Autowired
    IfloatingLicenseConfigHistoryRepository floatingLicenseConfigHistoryRepository;

    /** The limas service utils. */
    @Autowired
    LimasServiceUtils limasServiceUtils;
    
    private String errorInReportCreation = "Error in creating excel report, Workbook not created";

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<FloatingLicenseConfigHistory> findAll() {
        return floatingLicenseConfigHistoryRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the floating license config history
     */
    @Override
    public FloatingLicenseConfigHistory findOne(final long id) {
        final Optional<FloatingLicenseConfigHistory> value = floatingLicenseConfigHistoryRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return floatingLicenseConfigHistoryRepository.count();
    }

    /**
     * Redundant method as the Configuration should be saved as a cascade operation
     * through a group.
     *
     * @param e the e
     * @return the floating license config history
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public FloatingLicenseConfigHistory save(final FloatingLicenseConfigHistory e) throws LimasException {
        return floatingLicenseConfigHistoryRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     */
    @Override
    public boolean delete(final FloatingLicenseConfigHistory e) {
        return false;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the floating license config history
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public FloatingLicenseConfigHistory update(final FloatingLicenseConfigHistory e) throws LimasException {
        final Optional<FloatingLicenseConfigHistory> value = floatingLicenseConfigHistoryRepository.findById(e.getId());
        final FloatingLicenseConfigHistory config = value.orElseThrow();
        config.setFloatingLicenseConfigId(e.getFloatingLicenseConfigId());
        config.setEnabled(e.isEnabled());
        config.setExpirationDate(e.getExpirationDate());
        config.setMaintenanceDate(e.getMaintenanceDate());
        config.setCreatedDate(e.getCreatedDate());
        config.setModifiedDate(e.getModifiedDate());
        config.setGroupName(e.getGroupName());
        config.setProductProfileName(e.getProductProfileName());
        config.setProfileRoleName(e.getProfileRoleName());
        config.setCreatedBy(e.getCreatedBy());
        config.setDeletedBy(e.getDeletedBy());
        config.setNumberOfLicenses(e.getNumberOfLicenses());
        config.setNumberOfOccupiedLicenses(e.getNumberOfOccupiedLicenses());
        config.setMaxCheckoutTimeInHours(e.getMaxCheckoutTimeInHours());
        config.setAvailableForCheckout(e.isAvailableForCheckout());

        return floatingLicenseConfigHistoryRepository.save(config);
    }

    /**
     * Find all deleted configs pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<FloatingLicenseConfigHistory> findAllDeletedConfigsPagable(final Pageable pageable) throws LimasException {
        try {
            return floatingLicenseConfigHistoryRepository.findAll(pageable);
        } catch (final Exception e1) {
            throw new LimasException("Exception while fetching results from floating license config table {} " + pageable.getPageNumber(),
                e1);
        }
    }

    /**
     * collects the required data/details from configs and converts into DTO, which
     * will be exported.
     *
     * @param deletedData -{@link FloatingLicenseConfigHistory}
     * @return ReportFloatingLicenseConfigQueryDTO
     *         -{@link ReportFloatingLicenseConfigQueryDto}
     */
    private List<ReportFloatingLicenseConfigQueryDto> prepareConfigsForExport(final Collection<FloatingLicenseConfigHistory> deletedData) {
        final List<ReportFloatingLicenseConfigQueryDto> historyConfigs = new ArrayList<>(deletedData.size());

        for (final FloatingLicenseConfigHistory delConfig : deletedData) {
            final ReportFloatingLicenseConfigQueryDto configHistoryDto = new ReportFloatingLicenseConfigQueryDto();
            configHistoryDto.setGroup(delConfig.getGroupName());
            configHistoryDto.setProductProfile(delConfig.getProductProfileName());
            configHistoryDto.setProfileRole(delConfig.getProfileRoleName());
            configHistoryDto.setExpirationDate(delConfig.getExpirationDate());
            configHistoryDto.setMaintenanceDate(delConfig.getMaintenanceDate());
            configHistoryDto.setSystemUser(delConfig.getCreatedBy());
            configHistoryDto.setDeletedBy(delConfig.getDeletedBy());
            configHistoryDto.setModifiedDate(delConfig.getModifiedDate());
            configHistoryDto.setCreatedDate(delConfig.getCreatedDate());
            configHistoryDto.setNumberOfOccupiedLicenses(String.valueOf(delConfig.getNumberOfOccupiedLicenses()));
            configHistoryDto.setAvailableForCheckout(String.valueOf(delConfig.isAvailableForCheckout()));
            historyConfigs.add(configHistoryDto);
        }
        return historyConfigs;

    }

    /**
     * Creates the workbook floating license configs history.
     *
     * @param deletedFlc the deleted FLC
     * @param workbook   the workbook
     * @return the XSSF workbook
     * @throws LimasException the limas exception
     */
    public XSSFWorkbook createWorkbookFloatingLicenseConfigsHistory(final List<FloatingLicenseConfigHistory> deletedFlc,
        final XSSFWorkbook workbook) throws LimasException {
        try {
            final List<String> floatingLicenseConfigsHistoryHeaders = limasServiceUtils.prepareConfigsHeadersForExport();
            final List<String> excludeProps = limasServiceUtils.getExcludedProps();
            final List<ReportFloatingLicenseConfigQueryDto> floatingLicenseConfigsHistory = prepareConfigsForExport(deletedFlc);
            final Sheet sheet = workbook.createSheet();
            workbook.setActiveSheet(LimasConstants.INDEX);
            workbook.setSheetName(LimasConstants.INDEX, "Exported Deleted Configs");
            return GenerateExcel.exportData(floatingLicenseConfigsHistoryHeaders, floatingLicenseConfigsHistory, workbook, sheet,
                excludeProps);
        } catch (final LimasException e) {
            throw new LimasException("Error in creating excel report ,Workbook not created {} " + deletedFlc.get(0), e);

        }
    }

    /**
     * Find deleted configs pagable.
     *
     * @param page                   the page
     * @param reportdeletedConfigdto the reportdeleted configdto
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<FloatingLicenseConfigHistory> findDeletedConfigsPagable(final Pageable page,
        final ReportDeletedConfigDto reportdeletedConfigdto) throws LimasException {

        try {

            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicenseConfigHistory> cq = cb.createQuery(FloatingLicenseConfigHistory.class);
            final Root<FloatingLicenseConfigHistory> flc = cq.from(FloatingLicenseConfigHistory.class);

            final List<Predicate> predicates = populatePredicates(cb, flc, reportdeletedConfigdto);

            if (!predicates.isEmpty()) {

                predicates.add(cb.equal(flc.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(flc).where(predicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicenseConfigHistory> query = entityManager.createQuery(cq).setFirstResult((int) page.getOffset())
                    .setMaxResults(page.getPageSize());

                final List<FloatingLicenseConfigHistory> configs = query.getResultList();

                // Create Count Query for pagination bar
                final CriteriaQuery<Long> countQuery = cb.createQuery(Long.class);
                final Root<FloatingLicenseConfigHistory> licenseRootCount = countQuery.from(FloatingLicenseConfigHistory.class);
                final List<Predicate> countPredicates = populatePredicates(cb, licenseRootCount, reportdeletedConfigdto);
                countPredicates.add(cb.equal(licenseRootCount.get(LimasConstants.ENABLED), Boolean.TRUE));
                countQuery.select(cb.count(licenseRootCount)).where(cb.and(countPredicates.toArray(new Predicate[0])));
                final Long totalDeletedConfigs = entityManager.createQuery(countQuery).getSingleResult();
                return new PageImpl<>(configs, page, totalDeletedConfigs);
            } else {
                final Page<FloatingLicenseConfigHistory> allDeletedFloatingConfigs = findAllDeletedConfigsPagable(page);
                final List<FloatingLicenseConfigHistory> configs = allDeletedFloatingConfigs.getContent();
                return new PageImpl<>(configs, page, allDeletedFloatingConfigs.getTotalElements());
            }
        } catch (final Exception e1) {
            throw new LimasException("Exception in FloatingLicenseConfigSerivceImpl findByFLCParams method,Criteria Query failed {} "
                + reportdeletedConfigdto.getGroupName(), e1);
        }

    }

    /**
     * Find deleted configs.
     *
     * @param reportdeletedConfigdto the reportdeleted configdto
     * @return the list
     * @throws LimasException the limas exception
     */
    public List<FloatingLicenseConfigHistory> findDeletedConfigs(final ReportDeletedConfigDto reportdeletedConfigdto)
        throws LimasException {
        List<FloatingLicenseConfigHistory> results = null;
        try {
            final var criteriaBuilder = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicenseConfigHistory> criteriaQuery = criteriaBuilder.createQuery(FloatingLicenseConfigHistory.class);
            final Root<FloatingLicenseConfigHistory> floatingLicenseConfigHistory = criteriaQuery.from(FloatingLicenseConfigHistory.class);
            final List<Predicate> listOfpredicates = populatePredicates(criteriaBuilder, floatingLicenseConfigHistory, reportdeletedConfigdto);
            if (!listOfpredicates.isEmpty()) {
                listOfpredicates.add(criteriaBuilder.equal(floatingLicenseConfigHistory.get(LimasConstants.ENABLED), Boolean.TRUE));
                criteriaQuery.select(floatingLicenseConfigHistory).where(listOfpredicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicenseConfigHistory> query = entityManager.createQuery(criteriaQuery);
                results = query.getResultList();
            }
            return results;
        } catch (final Exception e1) {
            throw new LimasException(
                "Exception in FloatingLicenseConfigSerivceImpl findByFLCParams method, Criteria Query failed {} " + e1.getMessage(), e1);
        }
    }

    /**
     * Prepare export data from configs.
     *
     * @param response               the response
     * @param reportDeletedConfigdto the report deleted configdto
     * @throws LimasException the limas exception
     */
    @Override
    public void prepareExportDataFromConfigs(HttpServletResponse response, ReportDeletedConfigDto reportDeletedConfigdto)
        throws LimasException {
        try (var workbook = new XSSFWorkbook()) {

            final List<FloatingLicenseConfigHistory> deletedConfigs = findDeletedConfigs(reportDeletedConfigdto);
            if (!deletedConfigs.isEmpty()) {
                GenerateExcel.sendFileinResponseOutputStream(response,
                    createWorkbookFloatingLicenseConfigsHistory(deletedConfigs, workbook));
            } else {
                GenerateExcel.sendFileinResponseOutputStream(response, workbook);
            }
        } catch (final IOException e) {
            throw new LimasException(errorInReportCreation, e);

        }
    }

    /**
     * Populate predicates.
     *
     * @param cb                     the cb
     * @param flc                    the flc
     * @param reportdeletedConfigdto the reportdeleted configdto
     * @return the list
     */
    private List<Predicate> populatePredicates(final CriteriaBuilder cb, final Root<FloatingLicenseConfigHistory> flc,
        final ReportDeletedConfigDto reportdeletedConfigdto) {

        final List<Predicate> predicates = new ArrayList<>();

        // expirationDate
        if (reportdeletedConfigdto.getExpirationDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(flc.get(LimasConstants.EXPIRATION_DATE),
                LicenseServiceImpl.addNumberOfDaysToDate(reportdeletedConfigdto.getExpirationDate(), 1)));
        }
        // deletedBy
        if (reportdeletedConfigdto.getDeletedBy() != null) {
            predicates.add(cb.equal(flc.get(LimasConstants.DELETED_BY), reportdeletedConfigdto.getDeletedBy()));
        }
        // groupName
        if (reportdeletedConfigdto.getGroupName() != null) {
            predicates.add(cb.equal(flc.get(LimasConstants.GROUP_NAME), reportdeletedConfigdto.getGroupName()));
        }
        // createdBy
        if (reportdeletedConfigdto.getCreatedBy() != null) {
            predicates.add(cb.equal(flc.get(LimasConstants.CREATED_BY), reportdeletedConfigdto.getCreatedBy()));
        }

        // groupNames — exact IN match for mandatory authorization scope
        if (reportdeletedConfigdto.getGroupNames() != null
                && !reportdeletedConfigdto.getGroupNames().isEmpty()) {
            predicates.add(flc.get(LimasConstants.GROUP_NAME).in(reportdeletedConfigdto.getGroupNames()));
        }

        // productProfileNames — exact IN match for mandatory authorization scope
        if (reportdeletedConfigdto.getProductProfileNames() != null
                && !reportdeletedConfigdto.getProductProfileNames().isEmpty()) {
            predicates.add(flc.get("productProfileName").in(reportdeletedConfigdto.getProductProfileNames()));
        }

        // profileRoleNames — exact IN match for mandatory authorization scope
        if (reportdeletedConfigdto.getProfileRoleNames() != null
                && !reportdeletedConfigdto.getProfileRoleNames().isEmpty()) {
            predicates.add(flc.get("profileRoleName").in(reportdeletedConfigdto.getProfileRoleNames()));
        }

        return predicates;
    }

}
