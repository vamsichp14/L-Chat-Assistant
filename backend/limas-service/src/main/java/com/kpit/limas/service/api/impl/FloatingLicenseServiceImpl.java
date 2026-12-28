package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfloatingLicenseRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseQueryDto;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IproductProfileService;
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
import jakarta.persistence.criteria.Subquery;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.apache.commons.collections4.CollectionUtils;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.joda.time.DateTime;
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
 * The Class FloatingLicenseServiceImpl.
 */
@Service
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods", "PMD.CyclomaticComplexity" })
public class FloatingLicenseServiceImpl implements IfloatingLicenseService {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(FloatingLicenseServiceImpl.class);

    /** The Constant FLOATING_LICENSE_EXPIRED_DATE_MESSAGE. */
    private static final String FLOATING_LICENSE_EXPIRED_DATE_MESSAGE = "Floating license expiration date is after the configured date";

    /** The Constant FLOATING_lICENSE_EXPIRED_DATE_CHECK_FAIL. */
    private static final String FL_LIC_EXP_DT_CHK_FL_MSG = "Checkout date is less than the license expiration date";

    /** The Constant ERROR_FLOATING_LICENSE_REPORT. */
    private static final String ERROR_FLOATING_LICENSE_REPORT = "Exception while creating excel report for floating licenses {}";

    /** The Constant EXPIRINGON. */
    protected static final String EXPIRINGON = "expiringOn";

    /** The Constant CREATEDON. */
    protected static final String CREATEDON = "createdOn";

    /** The Constant USERID. */
    protected static final String USERID = "userId";

    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;

    /** The floating license repository. */
    @Autowired
    IfloatingLicenseRepository floatingLicenseRepository;

    /** The floating license config service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The floating license history service. */
    @Autowired
    IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /** The hardware id repository. */
    @Autowired
    private IhardwareIdRepository hardwareIdRepository;

    /** The limas service utils. */
    @Autowired
    private LimasServiceUtils limasServiceUtils;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<FloatingLicense> findAll() {
        return floatingLicenseRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the floating license
     */
    @Override
    public FloatingLicense findOne(final long id) {
        final Optional<FloatingLicense> value = floatingLicenseRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return floatingLicenseRepository.count();
    }

    /**
     * This save method contains logic to save the FloatingLicense. Use this method
     * if you know what you are doing
     *
     * @param license the license
     * @return the floating license
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public FloatingLicense save(final FloatingLicense license) {
        return floatingLicenseRepository.save(license);

    }

    /**
     * Save.
     *
     * @param requestDto the request dto
     * @return the floating license
     * @throws LimasException the limas exception
     */

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, noRollbackFor = LimasException.class)
    public FloatingLicense save(FloatingLicenseRequestDto requestDto) throws LimasException {

        // Check if provided profile exists
        final ProductProfile productProfile = productProfileService.findByName(requestDto.getProfileName());
        if (null == productProfile) {
            LOGGER.error(
                    "profile with given name not found."
                    + "This error occours when the client application is send a worong profile name or the Server is not configured with the mutually agreed profile");
            throw new LimasException("Profile does not exist for profile name:" + requestDto.getProfileName());
        }

        final User user = fetchUser(requestDto);
        final FloatingLicenseConfig floatingLicenseConfig = fetchFloatingLicenseConfig(user, productProfile);
        FloatingLicense oldfloatingLicense = null;

        // ####check if a floating license already exists for this
        // hardware
        // id

        final List<FloatingLicense> flaotingLicenses = floatingLicenseConfig.getFloatingLicenses().stream()
                .filter(p -> p.getHardwareId().equals(requestDto.getHardwareId())).collect(Collectors.toList());
        for (final FloatingLicense floatingLicense : flaotingLicenses) {
            if (requestDto.isUpdate()) {
                oldfloatingLicense = floatingLicense;
            } else {
                return floatingLicense;
            }
        }

        final DateTime dateExpiry = validateDateOfExpiry(requestDto, floatingLicenseConfig, oldfloatingLicense);

        // ####check if floating license limit is reached
        if (floatingLicenseConfig.getNumberOfOccupiedLicenses() == floatingLicenseConfig.getNumberOfLicenses()) {

            if (null == oldfloatingLicense) {
                throw new LimasException(
                        "All licenses occupied of count: " + floatingLicenseConfig.getNumberOfOccupiedLicenses());
            }

            oldfloatingLicense.setExpiringOn(dateExpiry.toDate());
            return floatingLicenseRepository.save(oldfloatingLicense);

        } else {
            if (oldfloatingLicense != null) {
                oldfloatingLicense.setExpiringOn(dateExpiry.toDate());
                return floatingLicenseRepository.save(oldfloatingLicense);
            } else {
                final FloatingLicense floatingLicense = new FloatingLicense(floatingLicenseConfig.getId(),
                        requestDto.getHardwareId(), user.getId(), new Date(), dateExpiry.toDate(), true,
                        floatingLicenseConfig.getProductProfile(), floatingLicenseConfig.getProfileRole());
                return floatingLicenseRepository.save(floatingLicense);
            }
        }
    }

    /**
     * Validate date of expiry.
     *
     * @param requestDto            the request dto
     * @param floatingLicenseConfig the floating license config
     * @param oldfloatingLicense    the oldfloating license
     * @return the date time
     * @throws LimasException the limas exception
     */
    private DateTime validateDateOfExpiry(FloatingLicenseRequestDto requestDto,
            FloatingLicenseConfig floatingLicenseConfig, FloatingLicense oldfloatingLicense) throws LimasException {
        var dateExpiry = new DateTime();
        // ####check if max check out time is more than configured
        // in
        // config. If so then use from config. Else use from request
        if (floatingLicenseConfig.getMaxCheckoutTimeInHours() > requestDto.getMaxCheckOutTimeInHours()
                || requestDto.isUpdate()) {
            dateExpiry = dateExpiry.plusHours(requestDto.getMaxCheckOutTimeInHours());
            final User u = userService.findOne(requestDto.getUserId());
            validateDateExpiryAndLicenseExpiry(oldfloatingLicense, dateExpiry, u);
        } else {
            dateExpiry = dateExpiry.plusHours(floatingLicenseConfig.getMaxCheckoutTimeInHours());
        }

        // check if the expiration date is before the expiration date in
        // the
        // config
        if (dateExpiry.isAfter(floatingLicenseConfig.getExpirationDate().getTime())) {
            LOGGER.info(FLOATING_LICENSE_EXPIRED_DATE_MESSAGE);
            throw new LimasException(FLOATING_LICENSE_EXPIRED_DATE_MESSAGE + "dateExpiry: " + dateExpiry
                    + " is after floating license config expiration date: "
                    + floatingLicenseConfig.getExpirationDate());
        }
        return dateExpiry;
    }

    /**
     * Validate date expiry and license expiry.
     *
     * @param oldfloatingLicense the oldfloating license
     * @param dateExpiry         the date expiry
     * @param u                  the u
     * @throws LimasException the limas exception
     */
    private void validateDateExpiryAndLicenseExpiry(FloatingLicense oldfloatingLicense, DateTime dateExpiry, User u)
            throws LimasException {
        for (final License l : u.getLicenses()) {
            for (final Feature f : l.getProductProfile().getFeatures()) {
                for (final Feature f1 : oldfloatingLicense.getProductProfile().getFeatures()) {
                    if (f.getStringId().contains(f1.getStringId())
                            && dateExpiry.isAfter(l.getExpirationDate().getTime())) {
                        throw new LimasException("Limas exception" + FL_LIC_EXP_DT_CHK_FL_MSG + "dateExpiry:"
                                + dateExpiry + " is after license expiration date: " + l.getExpirationDate());
                    }
                }
            }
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
    public boolean delete(final FloatingLicense e) throws LimasException {
        try {
            floatingLicenseRepository.delete(e);
            return true;
        } catch (final Exception e2) {
            throw new LimasException("Exception in limas licence:" + e2.getMessage(), e2);
        }
    }

    /**
     * Delete.
     *
     * @param floatingLicenses the floating licenses
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, noRollbackFor = LimasException.class)
    public boolean delete(List<FloatingLicense> floatingLicenses) throws LimasException {
        try {
            for (final FloatingLicense floatingLicense : floatingLicenses) {
                delete(floatingLicense);
            }
            return true;
        } catch (final Exception e2) {
            throw new LimasException("Exception in limas licence" + e2.getMessage(), e2);
        }
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the floating license
     * @throws LimasException the limas exception
     */
    @Override
    public FloatingLicense update(final FloatingLicense e) throws LimasException {
        throw new UnsupportedOperationException();
    }


    /**
     * Find by expiring on.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    @Override
    public List<FloatingLicense> findByExpiringOn(final Date date, final long systemUserId) {
        return floatingLicenseRepository.findByExpiringOn(date, systemUserId);
    }

    /**
     * Find by expiring on.
     *
     * @param date the date
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see
     * com.kpit.limas.api.IFloatingLicenseService#findByExpiringOn(java.util.Date)
     */
    @Override
    public List<FloatingLicense> findByExpiringOn(final Date date) {
        return floatingLicenseRepository.findByExpiringOn(date);
    }

    /**
     * Prolong.
     *
     * @param dto the dto
     * @return the floating license
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFloatingLicenseService#prolongLicense(long)
     */

    @Override
    public FloatingLicense prolong(FlProlongationDto dto) throws LimasException {
        final Optional<FloatingLicense> value = floatingLicenseRepository.findById(dto.getFloatingLicenseId());
        final FloatingLicense floatingLicense = value.orElseThrow();

        final FloatingLicenseConfig config = floatingLicenseConfigService
                .findOne(floatingLicense.getFloatingLicenseConfigId());
        // check if pro-longation time is more that the allowed time. if yes then
        // assign the maximum allowed time
        var expiry = new DateTime(floatingLicense.getExpiringOn());
        if (dto.getProlonginHours() > config.getMaxCheckoutTimeInHours()) {
            expiry = expiry.plusHours(config.getMaxCheckoutTimeInHours());
        } else {
            expiry = expiry.plusHours(dto.getProlonginHours());
        }

        // check if the expiration date is before the expiration date in the config
        if (expiry.isAfter(config.getExpirationDate().getTime())) {
            LOGGER.info(FLOATING_LICENSE_EXPIRED_DATE_MESSAGE);
            throw new LimasException(FLOATING_LICENSE_EXPIRED_DATE_MESSAGE + expiry);
        }
        floatingLicense.setExpiringOn(expiry.toDate());
        return floatingLicenseRepository.save(floatingLicense);
    }

    /**
     * Release.
     *
     * @param id the id
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFloatingLicenseService#release(long)
     */
    @Override
    public boolean release(final long id) throws LimasException {
        // Action of releasing results into deletion of a license
        final Optional<FloatingLicense> value = floatingLicenseRepository.findById(id);
        final FloatingLicense floatingLicense = value.orElseThrow();
        final List<FloatingLicense> floatingLicenseList = new ArrayList<>();
        floatingLicenseList.add(floatingLicense);
        floatingLicenseHistoryService.saveFloatingLicenseHistory(floatingLicenseList, new Date());
        floatingLicenseRepository.delete(floatingLicense);
        return true;
    }

    /**
     * Find by user id.
     *
     * @param userId the user id
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFloatingLicenseService#findByUserId(long)
     */
    @Override
    public List<FloatingLicense> findByUserId(final long userId) {
        return floatingLicenseRepository.findByUserId(userId);
    }

    /**
     * Find by user email.
     *
     * @param email the email
     * @return the list
     * @throws LimasException the limas exception
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFloatingLicenseService#findByUserEmail(java.lang.
     * String)
     */
    @Override
    public List<FloatingLicense> findByUserEmail(final String email) throws LimasException {
        final User user = userService.findByEmail(email);
        if (null == user) {
            throw new LimasException("User with email `" + email + "` not found");
        }
        return findByUserId(user.getId());
    }

    /**
     * Find by profile role.
     *
     * @param profileRole the profile role
     * @return the list
     */
    @Override
    public List<FloatingLicense> findByProfileRole(final ProfileRole profileRole) {
        return floatingLicenseRepository.findByProfileRole(profileRole);
    }

    /**
     * Find all floating licenses pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<ReportFloatingLicenseQueryDto> findAllFloatingLicensesPagable(final Pageable pageable)
            throws LimasException {
        try {
            final Page<FloatingLicense> floatingList = floatingLicenseRepository.findAll(pageable);
            final List<ReportFloatingLicenseQueryDto> floatingqueryDto = convertFloatingLicenseToDto(
                    floatingList.getContent());
            return new PageImpl<>(floatingqueryDto, pageable, floatingList.getTotalElements());
        } catch (final Exception e1) {
            throw new LimasException("Exception while getting floating licenses for the page {} " + e1.getMessage(),
                    e1);
        }
    }

    /**
     * Fetch floating license config.
     *
     * @param user           the user
     * @param productProfile the product profile
     * @return the floating license config
     * @throws LimasException the limas exception
     */
    private FloatingLicenseConfig fetchFloatingLicenseConfig(User user, ProductProfile productProfile)
            throws LimasException {
        final Group group = user.getGroup();

        final Set<FloatingLicenseConfig> configs = group.getFloatingLicenseConfigs();

        if (configs.isEmpty()) {
            LOGGER.info("No floating license configuration for group {}", group.getName());
            throw new LimasException("No configuration for floating license found for group " + group.getName());
        }

        // Load Config for the profile for which floating license is
        // requested

        final Optional<FloatingLicenseConfig> floatingLicenseConfig = configs.stream()
                .filter(iteratedItem -> iteratedItem.getProductProfile().getId() == productProfile.getId()).findFirst();

        // Floating license configuration with the provided product
        // profile is not available
        if (floatingLicenseConfig.isEmpty()) {
            LOGGER.info("No floating license configuration for group '{}' and profile '{}'", group.getName(),
                    productProfile.getName());
            throw new LimasException("No configuration for floating license found for profile with group:"
                    + group.getName() + " and productProfile: " + productProfile.getName());
        }
        return floatingLicenseConfig.get();
    }

    /**
     * Fetch user.
     *
     * @param requestDto the request dto
     * @return the user
     * @throws LimasException the limas exception
     */
    private User fetchUser(FloatingLicenseRequestDto requestDto) throws LimasException {
        final User user = userService.findOne(requestDto.getUserId());

        if (null == user) {
            throw new LimasException("Invalid User for the requested userId:" + requestDto.getUserId());
        }

        // ####Check if the HW Id is valid
        final Set<HardwareId> hardwareIds = null != user.getHardwareIds() ? user.getHardwareIds() : new HashSet<>();

        final Optional<HardwareId> matchingHardwareId = hardwareIds.stream()
                .filter(hardwareId -> null != hardwareId.getHardwareId()
                        && hardwareId.getHardwareId().equals(requestDto.getHardwareId()))
                .findFirst();

        if (matchingHardwareId.isEmpty()) {
            LOGGER.info("Hardware id is not registered for user");
            throw new LimasException("Hardware id is not registered for this user:" + requestDto.getHardwareId());
        }

        return user;

    }

    /**
     * Extracts the required information for display on UI from the given list of
     * floating licenses.
     *
     * @param floatingList the floating list
     * @return the list
     */
    private List<ReportFloatingLicenseQueryDto> convertFloatingLicenseToDto(final List<FloatingLicense> floatingList) {

        final List<ReportFloatingLicenseQueryDto> floatingqueryDto = new ArrayList<>(floatingList.size());

        for (final FloatingLicense fl : floatingList) {
            final ReportFloatingLicenseQueryDto reportFloatingLicenseQueryDto = new ReportFloatingLicenseQueryDto();
            final User user = userService.findOne(fl.getUserId());
            reportFloatingLicenseQueryDto.setContact(user.getContact());
            reportFloatingLicenseQueryDto.setEmail(user.getEmail());
            reportFloatingLicenseQueryDto.setProductProfile(fl.getProductProfile().getName());
            reportFloatingLicenseQueryDto.setProfileRole(fl.getProfileRole().getName());
            reportFloatingLicenseQueryDto.setExpirationDate(fl.getExpiringOn());
            reportFloatingLicenseQueryDto.setCreatedDate(fl.getCreatedOn());
            reportFloatingLicenseQueryDto.setHardwareId(fl.getHardwareId());
            floatingqueryDto.add(reportFloatingLicenseQueryDto);
        }
        return floatingqueryDto;
    }

    /**
     * Find filtered floating licenses.
     *
     * @param page                     the page
     * @param reportFloatingLicensedto the report floating licensedto
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<ReportFloatingLicenseQueryDto> findFilteredFloatingLicenses(final Pageable page,
            final ReportFloatingLicenseDto reportFloatingLicensedto) throws LimasException {

        Page<ReportFloatingLicenseQueryDto> results;
        try {
            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicense> cq = cb.createQuery(FloatingLicense.class);
            final Root<FloatingLicense> floatingLicense = cq.from(FloatingLicense.class);
            final List<Predicate> predicates = populatePredicates(cb, floatingLicense, reportFloatingLicensedto);
            if (!predicates.isEmpty()) {
                predicates.add(cb.equal(floatingLicense.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(floatingLicense).where(predicates.toArray(new Predicate[] {}));

                final TypedQuery<FloatingLicense> query = entityManager.createQuery(cq)
                        .setFirstResult((int) page.getOffset()).setMaxResults(page.getPageSize());

                final List<FloatingLicense> floatingLicenses = query.getResultList();
                final List<ReportFloatingLicenseQueryDto> floatingqueryDto = convertFloatingLicenseToDto(
                        floatingLicenses);
                // Create Count Query for pagination bar — predicates rebuilt on count root (Hibernate 6 rule)
                final CriteriaQuery<Long> countQuery = cb.createQuery(Long.class);
                final Root<FloatingLicense> licenseRootCount = countQuery.from(FloatingLicense.class);
                final List<Predicate> countPredicates = populatePredicates(cb, licenseRootCount, reportFloatingLicensedto);
                countPredicates.add(cb.equal(licenseRootCount.get(LimasConstants.ENABLED), Boolean.TRUE));
                countQuery.select(cb.count(licenseRootCount)).where(cb.and(countPredicates.toArray(new Predicate[0])));
                final Long totalFloatingLicenses = entityManager.createQuery(countQuery).getSingleResult();

                return new PageImpl<>(floatingqueryDto, page, totalFloatingLicenses);
            } else {
                final Page<ReportFloatingLicenseQueryDto> licenses = findAllFloatingLicensesPagable(page);
                final List<ReportFloatingLicenseQueryDto> floatingqueryDto = licenses.getContent();
                results = new PageImpl<>(floatingqueryDto, page, licenses.getTotalElements());
            }

        } catch (final Exception e1) {
            throw new LimasException(
                    "Criteria Query failed!!Exception in FloatingLicenseSerivceImpl findFilteredFloatingLicenses method {} "
                            + page.getPageNumber(),
                    e1);

        }
        return results;
    }

    /**
     * Populate additional predicates.
     *
     * @param predicates         the predicates
     * @param cb                 the cb
     * @param floatingLicense    the floating license
     * @param reportFlLicensedto the report fl licensedto
     */
    private void populateAdditionalPredicates(Collection<Predicate> predicates, final CriteriaBuilder cb,
            final Root<FloatingLicense> floatingLicense, final ReportFloatingLicenseDto reportFlLicensedto) {
        // Product profile
        if (reportFlLicensedto.getProductProfile() != null && !reportFlLicensedto.getProductProfile().isEmpty()) {
            final List<Long> profilelist = getProductProfile(reportFlLicensedto);
            if (!profilelist.isEmpty()) {
                predicates.add(cb.isTrue(floatingLicense.get(LimasConstants.PRODUCT_PROFILE).get("id").in(profilelist)));
            }
        }
        // profileRole
        if (reportFlLicensedto.getProfileRole() != null && !reportFlLicensedto.getProfileRole().isEmpty()) {
            final List<Long> profilerolelist = getProfileRole(reportFlLicensedto);
            if (!profilerolelist.isEmpty()) {
                predicates.add(cb.isTrue(floatingLicense.get(LimasConstants.PROFILE_ROLE).get("id").in(profilerolelist)));
            }
        }

        // groupIds — subquery: FloatingLicense.floatingLicenseConfigId IN (
        //     SELECT flc.id FROM FloatingLicenseConfig flc WHERE flc.group.id IN groupIds)
        if (reportFlLicensedto.getGroupIds() != null && !reportFlLicensedto.getGroupIds().isEmpty()) {
            final Subquery<Long> configSubquery = cb.createQuery(FloatingLicense.class).subquery(Long.class);
            final Root<FloatingLicenseConfig> flcRoot = configSubquery.from(FloatingLicenseConfig.class);
            configSubquery.select(flcRoot.get("id"))
                    .where(flcRoot.get(LimasConstants.GROUP).get("id").in(reportFlLicensedto.getGroupIds()));
            predicates.add(floatingLicense.get("floatingLicenseConfigId").in(configSubquery));
        }

        // hardwareId
        final List<String> hardwareIdlist = getHardwareId(reportFlLicensedto);

        if (!hardwareIdlist.isEmpty()) {
            predicates.add(cb.isTrue(floatingLicense.get(LimasConstants.HARDWARE_ID).in(hardwareIdlist)));
        }

    }

    /**
     * populates the predicates for criteria query for filter search.
     *
     * @param cb                 -{@link CriteriaBuilder}
     * @param floatingLicense    -{@link FloatingLicense}
     * @param reportFlLicensedto -{@link ReportFloatingLicenseDto}
     * @return list of {@link Predicate}
     */
    private List<Predicate> populatePredicates(final CriteriaBuilder cb, final Root<FloatingLicense> floatingLicense,
            final ReportFloatingLicenseDto reportFlLicensedto) {

        final List<Predicate> predicates = new ArrayList<>();

        // expirationDate
        if (reportFlLicensedto.getExpirationDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(floatingLicense.get(EXPIRINGON),
                    LicenseServiceImpl.addNumberOfDaysToDate(reportFlLicensedto.getExpirationDate(), 1)));
        }
        // createdDate
        if (reportFlLicensedto.getCreatedDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(floatingLicense.get(CREATEDON),
                    LicenseServiceImpl.addNumberOfDaysToDate(reportFlLicensedto.getCreatedDate(), 1)));
        }
        // Email
        if (reportFlLicensedto.getEmail() != null) {
            final Set<User> users = userService.searchEmailByContains(reportFlLicensedto.getEmail());
            if (!users.isEmpty()) {
                final List<Long> userIdlist = new ArrayList<>(users.size());
                final Iterator<User> iteratoru = users.iterator();
                while (iteratoru.hasNext()) {
                    userIdlist.add(iteratoru.next().getId());
                }
                predicates.add(cb.isTrue(floatingLicense.get(USERID).in(userIdlist)));
            } else {
                predicates.add(cb.isNull(floatingLicense.get(USERID)));
            }

        }

        populateAdditionalPredicates(predicates, cb, floatingLicense, reportFlLicensedto);

        return predicates;
    }

    /**
     * Selected ProductProfile ids are saved in collection and send back to criteria
     * query.
     *
     * @param reportFloatingLicensedto - {@link ReportFloatingLicenseDto}
     * @return profileList
     */
    private List<Long> getProductProfile(final ReportFloatingLicenseDto reportFloatingLicensedto) {
        final Iterator<ProductProfile> iteratorpp = reportFloatingLicensedto.getProductProfile().iterator();
        final List<Long> profilelist = new ArrayList<>(reportFloatingLicensedto.getProductProfile().size());
        while (iteratorpp.hasNext()) {
            profilelist.add(iteratorpp.next().getId());
        }
        return profilelist;
    }

    /**
     * Selected ProfileRoles ids are saved in collection and send back to criteria
     * query.
     *
     * @param reportFloatingLicensedto - {@link ReportFloatingLicenseDto}
     * @return list of profile role ids
     */
    private List<Long> getProfileRole(final ReportFloatingLicenseDto reportFloatingLicensedto) {
        final List<Long> profilerolelist = new ArrayList<>(reportFloatingLicensedto.getProfileRole().size());
        final Iterator<ProfileRole> iteratorpr = reportFloatingLicensedto.getProfileRole().iterator();
        while (iteratorpr.hasNext()) {
            profilerolelist.add(iteratorpr.next().getId());
        }
        return profilerolelist;
    }

    /**
     * gets the collection of all users having hardware Ids.
     *
     * @param reportFloatingLicensedto the report floating licensedto
     * @return a hardwareId object {@link HardwareId}
     */
    private List<String> getHardwareId(final ReportFloatingLicenseDto reportFloatingLicensedto) {

        final List<String> hardwarelist = new ArrayList<>();
        if (reportFloatingLicensedto.getHardwareId() != null) {
            final Iterator<HardwareId> iteratorhd = reportFloatingLicensedto.getHardwareId().iterator();
            while (iteratorhd.hasNext()) {
                final Set<HardwareId> hids = hardwareIdRepository
                        .findByHardwareIdString(iteratorhd.next().getHardwareId());
                final Iterator<HardwareId> iteratorhw = hids.iterator();
                while (iteratorhw.hasNext()) {
                    hardwarelist.add(iteratorhw.next().getHardwareId());
                }

            }
        }
        return hardwarelist;

    }

    // filtered floating license configs for export to excel without paging
    /**
     * Find filteredlicenses.
     *
     * @param reportFloatingLicensedto the report floating licensedto
     * @return the list
     * @throws LimasException the limas exception
     */
    // uses criteria builder
    public List<ReportFloatingLicenseQueryDto> findFilteredlicenses(
            final ReportFloatingLicenseDto reportFloatingLicensedto) throws LimasException {

        List<ReportFloatingLicenseQueryDto> result = null;
        try {
            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<FloatingLicense> cq = cb.createQuery(FloatingLicense.class);
            final Root<FloatingLicense> fl = cq.from(FloatingLicense.class);

            final List<Predicate> predicates = populatePredicates(cb, fl, reportFloatingLicensedto);

            if (!predicates.isEmpty()) {

                predicates.add(cb.equal(fl.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(fl).where(predicates.toArray(new Predicate[] {}));
                final TypedQuery<FloatingLicense> query = entityManager.createQuery(cq);

                final List<FloatingLicense> flicenses = query.getResultList();

                final List<ReportFloatingLicenseQueryDto> floatingqueryDto = convertFloatingLicenseToDto(flicenses);

                result = floatingqueryDto;
            } else {
                List<FloatingLicense> allLicenses = findAll();
                return convertFloatingLicenseToDto(allLicenses);
            }

        } catch (final Exception e1) {
            throw new LimasException(
                    "Criteria Query failed!!Exception in FloatingLicenseSerivceImpl findFilteredlicenses method  {} "
                            + e1.getMessage(),
                    e1);

        }
        return result;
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
     * creates a excel format with required data listings received.
     *
     * @param floatingLicenses - {@link FloatingLicense} list of floatingLicenses
     * @param workbook         - {@link XSSFWorkbook} workbook
     * @return workbook - {@link XSSFWorkbook} workbook
     * @throws LimasException the limas exception
     */
    private XSSFWorkbook createWorkbookForFloatingLicenses(final List<ReportFloatingLicenseQueryDto> floatingLicenses,
            XSSFWorkbook workbook) throws LimasException {
        try {
            final List<String> flLicenseHeaders = limasServiceUtils.prepareLicensesHeadersForExport();
            final List<String> excludeProps = getExcludedProps();
            final Sheet sheet = workbook.createSheet();
            workbook.setActiveSheet(LimasConstants.INDEX);
            workbook.setSheetName(LimasConstants.INDEX, "Exported FloatingLicenses");
            return GenerateExcel.exportData(flLicenseHeaders, floatingLicenses, workbook, sheet, excludeProps);
        } catch (final LimasException e) {
            throw new LimasException(ERROR_FLOATING_LICENSE_REPORT + e.getMessage(), e);

        }
    }

    /**
     * Prepare export data from floating licenses.
     *
     * @param response                 the response
     * @param reportFloatingLicensedto the report floating licensedto
     * @throws LimasException the limas exception
     * @throws IOException    the IO Exception
     */
    @SuppressWarnings("resource")
    @Override
    public void prepareExportDataFromFloatingLicenses(final HttpServletResponse response,
            final ReportFloatingLicenseDto reportFloatingLicensedto) throws LimasException, IOException {
        var workbook = new XSSFWorkbook();
        try {
            final List<ReportFloatingLicenseQueryDto> floatingLicenses = findFilteredlicenses(reportFloatingLicensedto);
            if (!floatingLicenses.isEmpty()) {
                workbook = createWorkbookForFloatingLicenses(floatingLicenses, workbook);
            }
            GenerateExcel.sendFileinResponseOutputStream(response, workbook);
        } catch (final RuntimeException ex) {
            throw new LimasException(ERROR_FLOATING_LICENSE_REPORT + ex.getMessage(), ex);
        } catch (final Exception e) {
            throw new LimasException(ERROR_FLOATING_LICENSE_REPORT + e.getMessage(), e);
        } finally {
            workbook.close();
        }
    }

    /**
     * Find by expiring on pageable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    @Override
    public Page<FloatingLicense> findByExpiringOnPageable(final Pageable pageable, final Date date,
            final long systemUserId) {
        final List<Long> users = findUsersAssociatedWithSystemUser(systemUserId);
        return CollectionUtils.isEmpty(users) ? null
                : floatingLicenseRepository.findByExpiringOnPageable(pageable, date, users);
    }

    /**
     * Find users associated with system user.
     *
     * @param systemUserId the system user id
     * @return the list
     */
    private List<Long> findUsersAssociatedWithSystemUser(final long systemUserId) {
        final Set<User> users = userService.findUsersAssociatedWithSystemUser(systemUserId);
        final List<Long> userIds = new ArrayList<>(users.size());
        for (final User user : users) {
            userIds.add(user.getId());
        }
        return userIds;
    }

    /**
     * Find by user clientId.
     *
     * @param clientId the clientId
     * @return the list
     * @throws LimasException the limas exception
     */
    @Override
    public List<FloatingLicense> findByUserClientId(String clientId) throws LimasException {
        User user = userService.findByClientId(clientId);
        if (null == user) {
            throw new LimasException("User with clientId `" + clientId + "` not found");
        }
        return findByUserId(user.getId());
    }

}
