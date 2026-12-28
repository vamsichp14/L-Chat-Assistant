package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.SecurityToken;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.UpdateReport;
import com.kpit.limas.dao.entity.UpdateReportHistory;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.entity.UserFilter;
import com.kpit.limas.dao.entity.UserGroupUpdate;
import com.kpit.limas.dao.repository.IfloatingLicenseRepository;
import com.kpit.limas.dao.repository.IgdprConfigRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IlicenseRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileAuthorizationRepository;
import com.kpit.limas.dao.repository.IsecurityTokenRepository;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.dao.repository.IupdateReportHistoryRepository;
import com.kpit.limas.dao.repository.IupdateReportRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.service.LimasUtils;
import com.kpit.limas.service.api.IcustomerService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.LimasConstants.NumberEnum;
import com.kpit.limas.service.specification.UserSpecification;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import java.nio.charset.StandardCharsets;
import java.text.DateFormat;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.apache.commons.codec.binary.Base64;
import org.apache.commons.collections.CollectionUtils;
import org.apache.commons.lang3.StringUtils;
import org.joda.time.DateTime;
import org.joda.time.DateTimeZone;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class UserServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods", "PMD.CyclomaticComplexity" })
public class UserServiceImpl implements IuserService {

    /** The slf 4 j logger. */
    private static final Logger slf4jLogger = LoggerFactory.getLogger(UserServiceImpl.class);

    /** The Constant EXCEPTION_MSG. */
    private static final String EXCEPTION_MSG = "StandardLicense count has been reached for profile ";

    /** The Constant TOKEN_USER_ADMIN. */
    public static final String TOKEN_USER_ADMIN = "dG9rZW51c2Vy";

    /** The Constant FLOATING_SUFFIX. */
    private static final String FLOATING_SUFFIX = ".floating";

    /** The user repository. */
    @Autowired
    private IuserRepository userRepository;

    /** The update report repository. */
    @Autowired
    private IupdateReportRepository updateReportRepository;

    /** The license repository. */
    @Autowired
    private IlicenseRepository licenseRepository;

    /** The hardware id repository. */
    @Autowired
    private IhardwareIdRepository hardwareIdRepository;

    /** The product profile repository. */
    @Autowired
    private IproductProfileRepository productProfileRepository;

    /** The profile roles repository. */
    @Autowired
    private com.kpit.limas.dao.repository.IprofileRolesRepository profileRolesRepository;

    /** The fl repository. */
    @Autowired
    private IfloatingLicenseRepository flRepository;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The group service. */
    @Autowired
    IgroupService groupService;

    /** The security token repository. */
    @Autowired
    IsecurityTokenRepository securityTokenRepository;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /** The gdpr config repository. */
    @Autowired
    IgdprConfigRepository gdprConfigRepository;

    /** The gdpr consent service. */
    @Autowired
    IgdprConsentService gdprConsentService;

    /** The license request service. */
    @Autowired
    IlicenserRequestService licenseRequestService;

    /** The update report history repository. */
    @Autowired
    IupdateReportHistoryRepository updateReportHistoryRepository;

    /** The floating license history service. */
    @Autowired
    IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /** The standard license config repository. */
    @Autowired
    IstandardLicenseConfigRepository standardLicenseConfigRepository;

    /** The profile authorization repository. */
    @Autowired
    IprofileAuthorizationRepository profileAuthorizationRepository;

    /** The feature version service. */
    @Autowired
    IfeatureVersionService featureVersionService;

    /** The customer service. */
    @Autowired
    IcustomerService customerService;

    /** The user not null. */
    private String userNotNull = "user cannot be null";

    /** The is customer config. */
    @Value("${isCustomerConfig}")
    private Boolean isCustomerConfig;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<User> findAll() {
        return userRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the user
     */
    @Override
    public User findOne(final long id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isPresent()) {
            return user.get();
        }
        return null;
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return (int) userRepository.count();
    }

    /**
     * Save.
     *
     * @param user the user
     * @return the user
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public User save(final User user) {
        Set<HardwareId> hardwareIds = null != user.getHardwareIds() ? user.getHardwareIds() : new HashSet<>();
        for (final HardwareId iterable_element : hardwareIds) {
            iterable_element.setUser(user);
        }
        // Set Security token for the user
        final String token = generateToken(user.getEmail());
        final SecurityToken securityToken = new SecurityToken(token);
        securityToken.setUser(user);
        user.setSecurityToken(securityToken);

        // Set the GDPR consent for the user
        GdprConsent gdprConsent = user.getGdprConsent();
        if (gdprConsent == null) {
            GdprConsentStatus gdprConsentStatus = this.getGdprConsentForUser(user);
            gdprConsent = new GdprConsent(gdprConsentStatus);
        }
        gdprConsent.setUser(user);
        user.setGdprConsent(gdprConsent);
        user.setLicenses(removeDuplicateLicenses(user.getLicenses()));
        user.setUuid();
        return userRepository.save(user);
    }

    /**
     * Gets the gdpr consent for user.
     *
     * @param user the user
     * @return the gdpr consent for user
     */
    private GdprConsentStatus getGdprConsentForUser(User user) {
        List<GdprConfig> gdprConfigs = gdprConfigRepository.findAll();
        var isGdprComplianceRequired = true;
        if (!gdprConfigs.isEmpty()) {
            GdprConfig gdprConfig = gdprConfigs.get(NumberEnum.ZERO.getValue());
            isGdprComplianceRequired = gdprConfig.isGdprComplianceRequired();
        }
        GdprConsentStatus gdprConsentStatus = GdprConsentStatus.PENDING;
        if (isGdprComplianceRequired) {
            final LicenseRequest licenseRequest = licenseRequestService.findRecentRequestByEmail(user.getEmail());
            if (licenseRequest != null && licenseRequest.getGdprConsentStatus() != null) {
                gdprConsentStatus = licenseRequest.getGdprConsentStatus();
            }
        } else {
            gdprConsentStatus = GdprConsentStatus.EXEMPTED;
        }

        return gdprConsentStatus;
    }

    /**
     * Find by email.
     *
     * @param email the email
     * @return the user
     */
    @Override
    public User findByEmail(final String email) {

        return userRepository.findByEmail(email);
    }

    /**
     * Find by clientId.
     *
     * @param clientId the clientId
     * @return the user
     */
    @Override
    public User findByClientId(String clientId) {
        return userRepository.findByClientId(clientId);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(final User e) throws LimasException {
        try {
            deleteDependentUserEntities(e);
            userRepository.delete(e);
        } catch (Exception e2) {

            throw new LimasException("Exception in limas licence  {} " + e.getId(), e2);
        }
        return true;
    }

    /**
     * Delete update report.
     *
     * @param e the e
     */
    private void deleteUpdateReport(final User e) {
        List<UpdateReport> updateReport = updateReportRepository.findByUserId(e.getId());
        if (null != updateReport) {
            saveDeletedUpdateReport(updateReport);
            updateReportRepository.deleteAll(updateReport);
        }
    }

    /**
     * Delete dependent user entities.
     *
     * @param e the e
     * @throws LimasException the limas exception
     */
    @Override
    public void deleteDependentUserEntities(final User e) throws LimasException {
        List<FloatingLicense> floatingLicenses = flRepository.findByUserId(e.getId());
        if (null != floatingLicenses) {
            try {
                floatingLicenseHistoryService.saveFloatingLicenseHistory(floatingLicenses, new Date());
            } catch (Exception e2) {
                throw new LimasException("Exception in limas Licence " + e2.getMessage(), e2);
            }
            flRepository.deleteAll(floatingLicenses);
        }

        deleteUpdateReport(e);

        // before deleting user, decrease the no of standard licenses occupied
        // count by no of standard licenses present in this user
        Set<License> licenses = e.getLicenses().stream().filter(p -> p.getProductProfile().getIsCustomerConfig()).collect(Collectors.toSet());
        for (License license : licenses) {
            Set<Feature> features = license.getProductProfile().getFeatures().stream().filter(p -> !p.getStringId().contains(FLOATING_SUFFIX)).collect(Collectors.toSet());
            if (!features.isEmpty()) {
                var standardLicenseConfig = standardLicenseConfigRepository.findByProductProfile(license.getProductProfile().getId());
                if (null != standardLicenseConfig) {
                    standardLicenseConfig.setNumberOfOccupiedLicenses(standardLicenseConfig.getNumberOfOccupiedLicenses() - 1);
                }

            }
        }
    }

    /**
     * Save deleted update report.
     *
     * @param updateReport the update report
     */
    private void saveDeletedUpdateReport(List<UpdateReport> updateReport) {
        List<UpdateReportHistory> updateReportHistorys = new ArrayList<>(updateReport.size());
        for (UpdateReport ureport : updateReport) {
            final var updateReportHistory = new UpdateReportHistory(ureport.getFeatureId(), ureport.getFeatureVersion(), ureport.getHardwareId(),
                    ureport.getStatus(), ureport.getType(), ureport.getUser().getEmail(), ureport.getCreatedTime(), ureport.getCauseOfFailure(), null, ureport.getComments());
            updateReportHistorys.add(updateReportHistory);
        }
        updateReportHistoryRepository.saveAll(updateReportHistorys);
    }

    /**
     * Find by group id.
     *
     * @param groupId the group id
     * @return the list
     */
    @Override
    public List<User> findByGroupId(final long groupId) {
        return userRepository.findByGroupId(groupId);
    }

    /**
     * Update user.
     *
     * @param e the e
     * @return the user
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public User updateUser(final User e) throws LimasException {
        if (slf4jLogger.isInfoEnabled()) {
            slf4jLogger.info("New user Object {}", LimasUtils.sanitizeLoggerValue(e.getEmail()));
        }
        User updatable = userRepository.findById(e.getId()).orElse(null);
        if (updatable != null && slf4jLogger.isInfoEnabled()) {
            slf4jLogger.info("Old  user Object {}", LimasUtils.sanitizeLoggerValue(updatable.getEmail()));
        }
        // Capture submitted License IDs before removeDuplicateLicenses
        // may drop entries — deletion detection must compare against the
        // original submitted set, not the deduplicated one.
        final Set<Long> submittedLicenseIds =
                e.getLicenses() == null
                        ? Collections.emptySet()
                        : e.getLicenses().stream()
                            .map(License::getId)
                            .filter(id -> id > 0)
                            .collect(Collectors.toSet());

        slf4jLogger.info("DIAG — incoming user.id={}, raw license count={}, raw submitted IDs={}",
                e.getId(),
                e.getLicenses() != null ? e.getLicenses().size() : 0,
                submittedLicenseIds);

        // Remove duplicate licenses
        e.setLicenses(removeDuplicateLicenses(e.getLicenses()));

        // Detect whether any incoming License is new (id <= 0) before
        // any processing so User scalar fields can be preserved when
        // the request carries only a new License alongside existing ones.
        final boolean hasNewLicense =
                e.getLicenses() != null
                && e.getLicenses().stream()
                    .anyMatch(license -> license.getId() <= 0);

        // used only in customer Instance
        // In case of koel customer license.getProductProfile().getIsCustomerConfig()
        // is false so added Or condition to have control on license count
        e.getLicenses().stream().filter(p -> p.getProductProfile().getIsCustomerConfig() || !isCustomerConfig).forEach(q -> {
            try {
                standardLicenseCheck(q);
            } catch (LimasException e1) {
                slf4jLogger.info("Exception in standard license check {}", e1.getMessage());
            }
        });

        // License-only update: request carries only License changes
        // (Role, dates) — all User scalar fields, Group, GDPR consent,
        // and Hardware IDs arrive as null. Preserve the managed entity's
        // current values to avoid overwriting them with request nulls
        // or attaching transient HardwareId objects.
        final boolean licenseOnlyUpdate =
                e.getId() > 0
                && CollectionUtils.isNotEmpty(e.getLicenses())
                && e.getEmail() == null
                && e.getGroup() == null;

        // update gdpr details
        if (!licenseOnlyUpdate && !hasNewLicense) {
            if (updatable != null) {
                updateGdprDetails(e, updatable);
            } else {
                throw new LimasException(userNotNull);
            }
        } else if (updatable == null) {
            throw new LimasException(userNotNull);
        }

        if (!licenseOnlyUpdate && !hasNewLicense) {
            updatable.setCompany(e.getCompany());
            updatable.setContact(e.getContact());
            updatable.setEmail(e.getEmail());
            updatable.setEnabled(e.isEnabled());
            updatable.setFirstName(e.getFirstName());
            updatable.setGroup(e.getGroup());
            updatable.setLastName(e.getLastName());
            updatable.setClientId(e.getClientId());
            updatable.setDeliveryNote(e.getDeliveryNote());
        }

        // Snapshot persisted licenses before modification for accurate
        // deletion detection by numeric ID. Detached incoming licenses
        // (from Jackson deserialization) do not compare reliably with
        // managed entities via equals() / contains().
        final Set<License> existingLicenses =
                updatable.getLicenses() != null
                        ? new HashSet<>(updatable.getLicenses())
                        : Collections.emptySet();

        slf4jLogger.info("DIAG — managed user.id={}, persisted license count={}",
                updatable.getId(),
                existingLicenses.size());

        final Set<Long> persistedIds = existingLicenses.stream()
                .map(License::getId)
                .filter(id -> id > 0)
                .collect(Collectors.toSet());

        // Guard: an empty submitted set during edit would delete all licenses.
        if (submittedLicenseIds.isEmpty() && !persistedIds.isEmpty()) {
            throw new LimasException(
                    "The update request contains no License IDs "
                    + "but the user has existing Licenses. "
                    + "A Role/date edit must include all current License IDs.");
        }

        // Compute genuinely deleted IDs via set subtraction.
        // Uses submittedLicenseIds (captured before dedup) to avoid
        // falsely detecting deduplicated IDs as deletions.
        final Set<Long> deletedIds = new HashSet<>(persistedIds);
        deletedIds.removeAll(submittedLicenseIds);

        slf4jLogger.info("License update for user {} — persistedIds: {}, submittedIds: {}, deletedIds: {}",
                updatable.getId(), persistedIds, submittedLicenseIds, deletedIds);

        // Save deletion history and adjust config occupancy
        // only for IDs genuinely absent from the request.
        final List<License> deletedLicenses = new ArrayList<>();
        for (final License existingLicense : existingLicenses) {
            if (existingLicense.getId() > 0
                    && deletedIds.contains(existingLicense.getId())) {
                // Safety stop: if the submitted IDs contain this same ID,
                // there is a logic error — do not write deletion history.
                if (submittedLicenseIds.contains(existingLicense.getId())) {
                    throw new LimasException(
                            "Deletion logic error: License ID "
                            + existingLicense.getId()
                            + " is in both submittedLicenseIds and deletedIds. "
                            + "persistedIds=" + persistedIds
                            + " submittedLicenseIds=" + submittedLicenseIds
                            + " deletedIds=" + deletedIds);
                }
                try {
                    licenseService.saveDeletedLicense(existingLicense);
                } catch (final LimasException e1) {
                    throw new LimasException(
                            "Failed to save license in license history table  {} "
                                    + e1.getMessage(), e1);
                }
                var standardLicenseConfig = standardLicenseConfigRepository
                        .findByProductProfile(existingLicense.getProductProfile().getId());
                if (standardLicenseConfig != null) {
                    standardLicenseConfig.setNumberOfOccupiedLicenses(
                            standardLicenseConfig.getNumberOfOccupiedLicenses() - 1);
                    standardLicenseConfigRepository.save(standardLicenseConfig);
                }
                deletedLicenses.add(existingLicense);
            }
        }
        if (!licenseOnlyUpdate && !hasNewLicense) {
            updateHardwareIdDetails(e, updatable);
        }

        final User managedUser = updatable;
        final var now = new DateTime(DateTimeZone.UTC);

        // Work on the managed license collection directly — never replace
        // it with detached request-deserialized License objects (avoids
        // Hibernate optimistic-lock failures from cascade merge).
        final Set<License> managedLicenses =
                updatable.getLicenses() != null
                        ? updatable.getLicenses()
                        : new HashSet<>();
        updatable.setLicenses(managedLicenses);

        // Remove genuinely deleted licenses from the managed collection.
        if (CollectionUtils.isNotEmpty(deletedLicenses)) {
            managedLicenses.removeAll(deletedLicenses);
            deletedLicenses.forEach(license -> licenseRepository.deleteById(license.getId()));
        }

        // Update existing managed licenses and add new ones.
        for (License incoming : e.getLicenses()) {
            if (incoming.getId() > 0) {
                // Existing: find the managed instance and update fields.
                licenseRepository.findById(incoming.getId()).ifPresent(managed -> {
                    managed.setProfileRole(incoming.getProfileRole());
                    managed.setExpirationDate(incoming.getExpirationDate());
                    managed.setMaintenanceDate(incoming.getMaintenanceDate());
                    managed.setUser(managedUser);
                    managed.setModifiedDate(now.toDate());
                });
            } else {
                // New license: resolve detached relationships into managed
                // entities before attaching to the managed User graph.

                // Resolve HardwareId
                if (incoming.getHardwareId() == null
                        || StringUtils.isBlank(
                            incoming.getHardwareId().getHardwareId())) {
                    throw new LimasException(
                            "Hardware ID is required for a new License.");
                }

                final String hardwareIdValue =
                        incoming.getHardwareId()
                                .getHardwareId()
                                .trim();

                HardwareId managedHwId;

                if (incoming.getHardwareId().getId() > 0) {
                    managedHwId = hardwareIdRepository
                            .findById(incoming.getHardwareId().getId())
                            .orElseThrow(() -> new LimasException(
                                    "Hardware ID not found: "
                                    + incoming.getHardwareId().getId()));

                    if (managedHwId.getUser() == null
                            || managedHwId.getUser().getId()
                                != managedUser.getId()) {
                        throw new LimasException(
                                "Hardware ID does not belong to this user.");
                    }
                } else {
                    // Check if the same Hardware ID value already exists
                    // for this managed User to prevent duplicates.
                    managedHwId = hardwareIdRepository
                            .findByHardwareIdStringAndUser(
                                hardwareIdValue, managedUser);

                    if (managedHwId == null) {
                        HardwareId newHardwareId = new HardwareId();
                        newHardwareId.setHardwareId(hardwareIdValue);
                        newHardwareId.setDetails(
                            incoming.getHardwareId().getDetails());
                        newHardwareId.setUser(managedUser);

                        managedHwId =
                            hardwareIdRepository.save(newHardwareId);

                        managedUser.getHardwareIds()
                            .add(managedHwId);
                    }
                }
                incoming.setHardwareId(managedHwId);

                // Resolve ProductProfile
                if (incoming.getProductProfile() == null
                        || incoming.getProductProfile().getId() <= 0) {
                    throw new LimasException(
                            "New License must reference an existing Product Profile.");
                }
                ProductProfile managedProfile = productProfileRepository
                        .findById(incoming.getProductProfile().getId());
                if (managedProfile == null) {
                    throw new LimasException(
                            "Product Profile not found: "
                            + incoming.getProductProfile().getId());
                }
                incoming.setProductProfile(managedProfile);

                // Resolve ProfileRole
                if (incoming.getProfileRole() == null
                        || incoming.getProfileRole().getId() <= 0) {
                    throw new LimasException(
                            "New License must reference an existing Profile Role.");
                }
                ProfileRole managedRole = profileRolesRepository
                        .findById(incoming.getProfileRole().getId())
                        .orElseThrow(() -> new LimasException(
                                "Profile Role not found: "
                                + incoming.getProfileRole().getId()));
                incoming.setProfileRole(managedRole);

                incoming.setUser(managedUser);
                if (incoming.getCreatedDate() == null) {
                    incoming.setCreatedDate(now.toDate());
                }
                incoming.setModifiedDate(now.toDate());
                managedLicenses.add(incoming);
            }
        }

        // When adding a license that uses an existing Hardware ID, skip
        // updateHardwareIdDetails — it would replace the managed
        // PersistentSet with detached request-deserialized objects,
        // causing PersistentObjectException on auto-flush.
        if (hasNewLicense) {
            slf4jLogger.info(
                    "Add License detected — skipping hardware ID replacement "
                    + "to preserve managed collection for user {}.",
                    managedUser.getId());
        }
        if (!licenseOnlyUpdate && !hasNewLicense) {
            updatable.setLocal(e.getLocal());
            updatable.setPassword(e.getPassword());
        }

        slf4jLogger.info("Updated  user Object {} Version Time {} Security Token Version Time {}", updatable.getEmail(), updatable.getVersionTime(),
                updatable.getSecurityToken().getVersionTime());

        releaseInvalidFloatingLicense(e);
        return updatable;
    }

    /**
     * Update hardware id details.
     *
     * @param e         the e
     * @param updatable the updatable
     */
    private void updateHardwareIdDetails(final User e, User updatable) {
        // remove the deleted hardware Id's
        Set<HardwareId> availableIds = null != updatable.getHardwareIds() ? updatable.getHardwareIds() : new HashSet<>();
        for (HardwareId hardwareId : availableIds) {
            if (!e.getHardwareIds().contains(hardwareId)) {
                hardwareIdRepository.delete(hardwareId);
            }
        }
        for (HardwareId hardwareId : e.getHardwareIds()) {
            hardwareId.setUser(updatable);
            // Set the licenses in HardwareId. as this relation has to be
            // established
            Set<License> licenses = new HashSet<>();
            for (License iterableElement : e.getLicenses()) {
                if (iterableElement.getHardwareId().equals(hardwareId) || iterableElement.getHardwareId().getHardwareId() == null) {
                    DateTime maintenanceDate = new DateTime(iterableElement.getMaintenanceDate(), DateTimeZone.UTC).withHourOfDay(23).withMinuteOfHour(59).withSecondOfMinute(59);
                    iterableElement.setMaintenanceDate(maintenanceDate.toDate());

                    DateTime expiryDate = new DateTime(iterableElement.getExpirationDate(), DateTimeZone.UTC).withHourOfDay(23).withMinuteOfHour(59).withSecondOfMinute(59);
                    iterableElement.setExpirationDate(expiryDate.toDate());
                    if (iterableElement.getCreatedDate() == null) {
                        var createdDate = new DateTime(DateTimeZone.UTC);
                        iterableElement.setCreatedDate(createdDate.toDate());
                    }
                    licenses.add(iterableElement);
                }
            }
            hardwareId.setLicenses(licenses);
        }
        updatable.setHardwareIds(e.getHardwareIds());
    }

    /**
     * Delete old licenses.
     *
     * @param e         the e
     * @param updatable the updatable
     * @return the list
     * @throws LimasException the limas exception
     */
    private List<License> deleteOldLicenses(final User e, User updatable) throws LimasException {
        // 1. get all IDs from the user's licenses
        final Set<Long> newIds = e.getLicenses().stream().map(License::getId).collect(Collectors.toSet());

        // save the licenses in the history before deleting.
        try {
            final Set<License> licenses = updatable.getLicenses();
            for (final License license : licenses) {
                if (!newIds.contains(license.getId())) {
                    licenseService.saveDeletedLicense(license);

                    // decrease the count by 1 in standard config when license is deleted
                    var standardLicenseConfig = standardLicenseConfigRepository.findByProductProfile(license.getProductProfile().getId());
                    if (standardLicenseConfig != null) {
                        standardLicenseConfig.setNumberOfOccupiedLicenses(standardLicenseConfig.getNumberOfOccupiedLicenses() - 1);
                        standardLicenseConfigRepository.save(standardLicenseConfig);
                    }
                }
            }
        } catch (final LimasException e1) {
            throw new LimasException("Failed to save license in license history table  {} " + e1.getMessage(), e1);

        }

        // 2. search for licenses which are not part of the existing ones
        return updatable.getLicenses().stream().filter(license -> !newIds.contains(license.getId())).collect(Collectors.toList());
    }

    /**
     * Update gdpr details.
     *
     * @param e         the e
     * @param updatable the updatable
     */
    private void updateGdprDetails(final User e, User updatable) {
        // Incoming user may lack GDPR consent during License-only updates.
        // Preserve the existing persisted consent in that case.
        if (e.getGdprConsent() == null) {
            return;
        }

        // update the GDPR consent for the user
        GdprConsent gdprConsent = updatable.getGdprConsent();
        if (gdprConsent == null) {
            GdprConsentStatus gdprConsentStatus = this.getGdprConsentForUser(updatable);
            gdprConsent = new GdprConsent(gdprConsentStatus);
        } else {
            gdprConsent.setStatus(e.getGdprConsent().getStatus());
            if (StringUtils.isNotEmpty(e.getGdprConsent().getComments())) {
                gdprConsent.setComments(e.getGdprConsent().getComments());
            }
        }
        gdprConsent.setUser(updatable);
        updatable.setGdprConsent(gdprConsent);
    }

    /**
     * Focused GDPR Consent update — touches only the GdprConsent row.
     * No License, Hardware ID, Group, or other User-field processing.
     */
    @Override
    @Transactional
    public void updateGdprConsent(final long userId, final GdprConsentStatus status, final String comments)
            throws LimasException {
        final User managed = userRepository.findById(userId).orElse(null);
        if (managed == null) {
            throw new LimasException(userNotNull);
        }

        GdprConsent consent = managed.getGdprConsent();
        if (consent == null) {
            consent = new GdprConsent(status);
        } else {
            consent.setStatus(status);
        }
        if (comments != null) {
            consent.setComments(comments);
        }
        consent.setUser(managed);
        managed.setGdprConsent(consent);
    }

    /**
     * updateUserGroup.
     *
     * @param userGroupUpdate updated the user group
     * @return the boolean result
     */
    public boolean updateUserGroup(UserGroupUpdate userGroupUpdate) {
        Set<User> users = userGroupUpdate.getUsers();
        Group group = groupService.findOne(userGroupUpdate.getGroup().getId());
        for (User user : users) {
            User existingUser = userService.findOne(user.getId());
            existingUser.setGroup(group);
            userRepository.save(existingUser);
            slf4jLogger.info("user {} group {} updated successfully.", existingUser.getEmail(), group.getName());
        }
        return true;
    }

    /**
     * Removes the duplicate licenses.
     *
     * @param licenses the licenses
     * @return the sets the
     */
    private Set<License> removeDuplicateLicenses(Set<License> licenses) {
        final Set<License> userLicenses = new HashSet<>();
        final Map<String, Set<String>> hardwareLicenses = new HashMap<>();
        licenses.stream().forEach(license -> {
            if (!hardwareLicenses.containsKey(license.getHardwareId().getHardwareId())) {
                hardwareLicenses.put(license.getHardwareId().getHardwareId(), new HashSet<>(Collections.singletonList(license.getProductProfile().getName())));
                userLicenses.add(license);
            } else if (!hardwareLicenses.get(license.getHardwareId().getHardwareId()).contains(license.getProductProfile().getName())) {
                hardwareLicenses.get(license.getHardwareId().getHardwareId()).add(license.getProductProfile().getName());
                userLicenses.add(license);
            }
        });
        return userLicenses;
    }

    /**
     * Standard license check.
     *
     * @param license the license
     * @throws LimasException the limas exception
     */
    private void standardLicenseCheck(License license) throws LimasException {

        Optional<Customer> customer = customerService.findAll().stream().filter(Customer::isFullLicense).findFirst();
        if (customer.isPresent()) {
            // In case of koel customer the license assignment/approval should be based on
            // product profile not on role so added if specific to koel
            if (Boolean.FALSE.equals(isCustomerConfig)) {
                updateNoOfLicenseBasedonProductProfile(license);
            }
            long isFloating = license.getProductProfile().getFeatures().stream()
                    .filter(feature -> feature.getStringId().contains(FLOATING_SUFFIX) || !feature.getIsCustomerConfig()).count();

            // if license we are creating is standard
            if (isFloating == 0) {
                // to check weather we are creating new standard license or
                // updating the existing one
                var licenseExistence = licenseRepository.findByUserAndProductProfileAndHardwareId(license.getUser(), license.getProductProfile(), license.getHardwareId());
                // check weather standard config exist for this profile
                var standardLicenseConfig = standardLicenseConfigRepository.findByProductProfile(license.getProductProfile().getId());

                if (standardLicenseConfig != null && standardLicenseConfig.getProfileRole().equals(license.getProfileRole())) {
                    updateLicenseDetails(license, licenseExistence, standardLicenseConfig);
                } else {
                    throw new LimasException("Invalid profileRole assigned" + standardLicenseConfig);
                }
            }
        }
    }

    private void updateLicenseDetails(License license, License licenseExistence, StandardLicenseConfig standardLicenseConfig) throws LimasException {
        if (licenseExistence == null) {
            checkAndUpdateNoOfOccupiedLicenses(license, standardLicenseConfig);
        } else {
            checkAndUpdateExistingLicense(license, licenseExistence, standardLicenseConfig);
        }
    }

    /**
     * Check and update existing license.
     *
     * @param license               the license
     * @param licenseExistence      the license existence
     * @param standardLicenseConfig the standard license config
     * @throws LimasException the limas exception
     */
    private void checkAndUpdateExistingLicense(License license, License licenseExistence, StandardLicenseConfig standardLicenseConfig) throws LimasException {
        if (!new Date(licenseExistence.getExpirationDate().getTime()).equals(license.getExpirationDate())
                || !new Date(licenseExistence.getMaintenanceDate().getTime()).equals(license.getMaintenanceDate())) {
            if (standardLicenseConfig.getNumberOfLicenses() >= standardLicenseConfig.getNumberOfOccupiedLicenses()) {
                expiryValidation(standardLicenseConfig, license);
                invalidStandardLicense(license);
            } else {
                throw new LimasException(EXCEPTION_MSG + standardLicenseConfig.getProductProfile().getName() + COUNT_EXCEED_MSG);
            }
        }
    }

    /**
     * Check and update no of occupied licenses.
     *
     * @param license               the license
     * @param standardLicenseConfig the standard license config
     * @throws LimasException the limas exception
     */
    private void checkAndUpdateNoOfOccupiedLicenses(License license, StandardLicenseConfig standardLicenseConfig) throws LimasException {
        if (standardLicenseConfig.getNumberOfLicenses() > standardLicenseConfig.getNumberOfOccupiedLicenses()) {
            int noOfOccupiedLicenses = standardLicenseConfig.getNumberOfOccupiedLicenses();
            featureVersionValidation(standardLicenseConfig, license);
            expiryValidation(standardLicenseConfig, license);
            standardLicenseConfig.setNumberOfOccupiedLicenses(noOfOccupiedLicenses + 1);
            standardLicenseConfigRepository.save(standardLicenseConfig);
        } else {
            throw new LimasException(EXCEPTION_MSG + standardLicenseConfig.getProductProfile().getName() + COUNT_EXCEED_MSG);
        }
    }

    /**
     * Update no of license basedon product profile.
     *
     * @param license the license
     * @throws LimasException the limas exception
     */
    private void updateNoOfLicenseBasedonProductProfile(License license) throws LimasException {
        var standardLicenseConfigDetails = standardLicenseConfigRepository.findByProductProfile(license.getProductProfile().getId());
        // Fetched the feature name from license file
        List<String> requestedFeature = licenseRequestService.findByEmail(license.getUser().getEmail()).stream().map(LicenseRequest::getFeatureName).collect(Collectors.toList());

        // Fetched the all features name exist in database
        List<String> existingFeatures = standardLicenseConfigDetails.getProductProfile().getFeatures().stream().map(Feature::getStringId).collect(Collectors.toList());
        // verified the requested feature exist in db the allowed the license approval
        boolean isFeatureExists = existingFeatures.stream().anyMatch(requestedFeature::contains);
        if (isFeatureExists) {
            if (standardLicenseConfigDetails.getNumberOfLicenses() > standardLicenseConfigDetails.getNumberOfOccupiedLicenses()) {
                int noOfOccupiedLicenses = standardLicenseConfigDetails.getNumberOfOccupiedLicenses();
                standardLicenseConfigDetails.setNumberOfOccupiedLicenses(noOfOccupiedLicenses + 1);
                standardLicenseConfigRepository.save(standardLicenseConfigDetails);
            } else {
                throw new LimasException(EXCEPTION_MSG + standardLicenseConfigDetails.getProductProfile().getName() + COUNT_EXCEED_MSG);
            }

        } else {
            throw new LimasException("Requested license for invalid featureId " + requestedFeature.get(0));
        }
    }

    /**
     * Save standard license config.
     *
     * @param licenseExistence the license existence
     * @param license          the license
     */
    private void saveStandardLicenseConfig(License licenseExistence, final License license) {
        if (licenseExistence.getExpirationDate().after(license.getExpirationDate())) {
            var standardLicenseConfig = standardLicenseConfigRepository.findByProductProfile(license.getProductProfile().getId());
            standardLicenseConfig.setNumberOfOccupiedLicenses(standardLicenseConfig.getNumberOfOccupiedLicenses() - 1);
            standardLicenseConfigRepository.save(standardLicenseConfig);
        }
    }

    /**
     * Invalid standard license.
     *
     * @param license the license
     * @throws LimasException the limas exception
     */
    /*
     * This method is used to reduce the count of number of occupied standard
     * licenses if expired and also to increase the count if expired date is
     * modified to future date
     */
    private void invalidStandardLicense(final License license) throws LimasException {
        var licenseExistence = licenseRepository.findByUserAndProductProfileAndHardwareId(license.getUser(), license.getProductProfile(), license.getHardwareId());
        DateFormat formatter = new SimpleDateFormat("dd/MM/yyyy", Locale.ENGLISH);
        try {
            Date todayWithZeroTime = formatter.parse(formatter.format(new Date()));
            if ((licenseExistence.getExpirationDate().after(todayWithZeroTime) || licenseExistence.getExpirationDate().equals(todayWithZeroTime))
                    && license.getExpirationDate().before(todayWithZeroTime)) {
                saveStandardLicenseConfig(licenseExistence, license);

            }
            if ((licenseExistence.getExpirationDate().before(todayWithZeroTime)
                    && (license.getExpirationDate().after(todayWithZeroTime) || license.getExpirationDate().equals(todayWithZeroTime)))) {
                updateStandardLicenseConfig(license);
            }
        } catch (ParseException e) {
            slf4jLogger.debug("Error parsing date{}", e.getMessage());
        }
    }

    /**
     * update standard license config.
     *
     * @param license the license
     * @throws LimasException the limas exception
     */
    private void updateStandardLicenseConfig(License license) throws LimasException {
        var standardLicenseConfig = standardLicenseConfigRepository.findByProductProfile(license.getProductProfile().getId());
        if (standardLicenseConfig.getNumberOfLicenses() < standardLicenseConfig.getNumberOfOccupiedLicenses() + 1) {
            throw new LimasException(EXCEPTION_MSG + standardLicenseConfig.getProductProfile().getName(), new LimasException(COUNT_EXCEED_MSG));
        }
        standardLicenseConfig.setNumberOfOccupiedLicenses(standardLicenseConfig.getNumberOfOccupiedLicenses() + 1);
        standardLicenseConfigRepository.save(standardLicenseConfig);
    }

    /**
     * Expiry validation.
     *
     * @param standardLicenseConfig the standard license config
     * @param license               the license
     * @throws LimasException the limas exception
     */
    private void expiryValidation(final StandardLicenseConfig standardLicenseConfig, final License license) throws LimasException {
        if (!(license.getExpirationDate().before(standardLicenseConfig.getExpirationDate()) || license.getExpirationDate().equals(standardLicenseConfig.getExpirationDate()))) {
            throw new LimasException("Cannot create license as expiration date " + license.getExpirationDate() + " is greater than configs expiry date "
                    + standardLicenseConfig.getExpirationDate());
        }
    }

    /**
     * Feature version validation.
     *
     * @param standardLicenseConfig the standard license config
     * @param license               the license
     * @throws LimasException the limas exception
     */
    private void featureVersionValidation(final StandardLicenseConfig standardLicenseConfig, final License license) throws LimasException {
        // extract standardProfileAuthorizations to get feature version from
        // standardLicenseConfig
        List<ProfileAuthorization> standardProfileAuthorizations = profileAuthorizationRepository
                .findByProductProfileIdAndProfileRoleId(standardLicenseConfig.getProductProfile().getId(), standardLicenseConfig.getProfileRole().getId());

        // extract profileAuthorizations to get feature version from license
        List<ProfileAuthorization> profileAuthorizations = profileAuthorizationRepository.findByProductProfileIdAndProfileRoleId(license.getProductProfile().getId(),
                license.getProfileRole().getId());

        for (ProfileAuthorization standardProfileAuthorization : standardProfileAuthorizations) {
            var configFeatureVersion = featureVersionService.findOne(standardProfileAuthorization.getFeatureVersionId());
            for (ProfileAuthorization profileAuthorization : profileAuthorizations) {
                var featureVersion = featureVersionService.findOne(profileAuthorization.getFeatureVersionId());
                if (!validateFeatureVersion(featureVersion.getFeatureVersion(), configFeatureVersion.getFeatureVersion())) {
                    throw new LimasException("Cannot create license as version " + featureVersion.getFeatureVersion() + " is greater than configs version "
                            + configFeatureVersion.getFeatureVersion());
                }
            }
        }
    }

    /**
     * Validate feature version.
     *
     * @param profileFeatureVersion the profile feature version
     * @param configFeatureVersion  the config feature version
     * @return true, if successful
     */
    private boolean validateFeatureVersion(String profileFeatureVersion, String configFeatureVersion) {
        var count = 0;
        var isValid = false;
        String[] featureVersionArray = profileFeatureVersion.split("\\.");
        String[] featureVersionToBeValidatedArray = configFeatureVersion.split("\\.");

        var featureVersionIntArray = new int[featureVersionArray.length];
        var featureVersionToBeValidatedIntArray = new int[featureVersionToBeValidatedArray.length];

        for (var i = 0; i < featureVersionIntArray.length; i++) {
            try {
                featureVersionIntArray[i] = Integer.parseInt(featureVersionArray[i]);
                featureVersionToBeValidatedIntArray[i] = Integer.parseInt(featureVersionToBeValidatedArray[i]);
            } catch (Exception e) {
                slf4jLogger.debug("Error parsing feature version {}", e.getMessage());
                return false;
            }
            // check if first position of config version is greater than the
            // first position of the version we are updating
            if (i == 0 && featureVersionToBeValidatedIntArray[i] > featureVersionIntArray[i]) {
                isValid = true;
                count++;
            }
        }
        // check if first position of config version is eaqual to the first
        // position of the version we are updating and and check further
        // postions
        if (count == 0) {
            isValid = validateFeatureVersion(featureVersionToBeValidatedIntArray, featureVersionIntArray);
        }
        return isValid;
    }

    /**
     * Validate feature version.
     *
     * @param featureVersionToBeValidatedIntArray the feature version to be
     *                                            validated int array
     * @param featureVersionIntArray              the feature version int array
     * @return true, if successful
     */
    private boolean validateFeatureVersion(int[] featureVersionToBeValidatedIntArray, int... featureVersionIntArray) {
        boolean isValid;
        if ((featureVersionToBeValidatedIntArray[NumberEnum.ZERO.getValue()] == featureVersionIntArray[NumberEnum.ZERO.getValue()])
                && ((featureVersionToBeValidatedIntArray[NumberEnum.ONE.getValue()] > featureVersionIntArray[NumberEnum.ONE.getValue()])
                        || (featureVersionToBeValidatedIntArray[NumberEnum.ONE.getValue()] == featureVersionIntArray[NumberEnum.ONE.getValue()]
                                && featureVersionToBeValidatedIntArray[NumberEnum.TWO.getValue()] >= featureVersionIntArray[NumberEnum.TWO.getValue()]))) {
            isValid = true;
        } else {
            isValid = false;
        }
        return isValid;

    }

    /**
     * Release invalid floating license.
     *
     * @param e the e
     * @throws LimasException the limas exception
     */
    private void releaseInvalidFloatingLicense(final User e) {
        List<FloatingLicense> floatingLicenses = floatingLicenseService.findByUserId(e.getId());
        floatingLicenses.stream()
                .forEach(p -> e.getLicenses().stream().forEach(license -> license.getProductProfile().getFeatures().stream()
                        .forEach(f -> p.getProductProfile().getFeatures().stream()
                                .filter(p1 -> f.getStringId().contains(p1.getStringId() + FLOATING_SUFFIX) && p.getExpiringOn().getTime() > license.getExpirationDate().getTime())
                                .forEach(feature -> {
                                    try {
                                        floatingLicenseService.release(p.getId());
                                    } catch (LimasException e1) {
                                        slf4jLogger.error("Error while releasing license {} : ", e1.getMessage(), e1);
                                    }
                                }))));
    }

    /**
     * Find all pageable.
     *
     * @param pageable the pageable
     * @return the page
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IUserService#findAll(org.springframework.data.domain.
     * Pageable)
     */
    @Override
    public Page<User> findAllPageable(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    /**
     * Find by group.
     *
     * @param group the group
     * @return the sets the
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IUserService#findByGroup(com.kpit.limas.entity.Group)
     */
    @Override
    public Set<User> findByGroup(Group group) {
        return new HashSet<>(userRepository.findByGroup(group));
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
     * @see com.kpit.limas.api.IUserService#findByGroup(java.util.Set)
     */
    @Override
    public Set<User> findByGroups(Set<Group> groups) {
        Set<User> lstUsr = new HashSet<>();
        for (Group group : groups) {
            List<User> users = userRepository.findByGroup(group);
            if (null != users) {
                lstUsr.addAll(users);
            }
        }
        return lstUsr;
    }

    /**
     * Find users associated with system user.
     *
     * @param systemUserId the system user id
     * @return the sets the
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IUserService#findUsersAssociatedWithSystemUser(com.
     * kpit.limas.entity.SystemUser)
     */
    @Override
    public Set<User> findUsersAssociatedWithSystemUser(long systemUserId) {
        SystemUser systemUser = systemUserService.findOne(systemUserId);
        Set<Group> groups = systemUser.getGroups();
        Set<Group> fltLst = new HashSet<>();
        for (Group group : groups) {
            Set<Group> set = groupService.getParentAndChildGroupList(group);
            fltLst.addAll(set);
        }
        return findByGroups(fltLst);
    }

    /**
     * Find by group pageable.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @return the page
     */
    @Override
    public Page<User> findByGroupPageable(Pageable pageable, long... groupIds) {

        List<Long> list = new ArrayList<>(groupIds.length);
        for (long id : groupIds) {
            list.add(id);
        }

        return userRepository.findByGroupIdIn(pageable, list);
    }

    /**
     * Find by group and filter pageable.
     *
     * @param pageable   the pageable
     * @param groupIds   the group ids
     * @param userFilter the user filter
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<User> findByGroupAndFilterPageable(final Pageable pageable, final long[] groupIds, final UserFilter userFilter) throws LimasException {

        try {
            Page<User> users = userRepository.findAll(
                    new UserSpecification(userFilter, groupIds, userRepository, licenseRepository, productProfileRepository, licenseService, hardwareIdRepository, userService),
                    pageable);
            return users;
        } catch (final Exception e1) {
            throw new LimasException("Criteria Query failed!!Exception in UserSerivceImpl findByGroupAndFilterPageable method {} " + e1.getMessage(), e1);

        }
    }

    /**
     * Find by email and client id.
     *
     * @param email    the email
     * @param clientId the client id
     * @return the user
     */
    @Override
    public User findByEmailAndClientId(final String email, final String clientId) {
        return userRepository.findByEmailAndClientId(email, clientId);
    }

    /**
     * Generate token.
     *
     * @param email the email
     * @return the string
     */
    @SuppressWarnings("deprecation")
    @Override
    public String generateToken(final String email) {
        return Jwts.builder().setSubject(email).setIssuedAt(new Date()).signWith(SignatureAlgorithm.HS256, getBase64EncodedSecretKey()).compact();
    }

    /**
     * Generates Base64 encoded string.
     *
     * @return base64 encoded string
     */
    private String getBase64EncodedSecretKey() {
        final SystemUser systemUser = systemUserService.findByUserName(TOKEN_USER_ADMIN);
        final String auth = systemUser.getUserName() + ":" + systemUser.getPassword();
        final byte[] encodedAuth = Base64.encodeBase64(auth.getBytes(StandardCharsets.US_ASCII));
        return new String(encodedAuth, StandardCharsets.UTF_8);
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the user
     * @throws LimasException the limas exception
     */
    @Override
    public User update(User e) throws LimasException {
        return userRepository.save(e);
    }

    /**
     * Search email by contains.
     *
     * @param email the email
     * @return the sets the
     */
    @Override
    public Set<User> searchEmailByContains(final String email) {
        return userRepository.searchEmailByContains(email);
    }

    /**
     * Removes the unwante objects.
     *
     * @param user the user
     * @return the user
     */
    @Override
    public User removeUnwanteObjects(User user) {
        user.getGroup().setChildren(new HashSet<>());
        user.getGroup().setParent(null);
        return user;
    }

    @Override
    public User findByUuid(String uuid) {
        return userRepository.findByUuid(uuid);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public void deleteLicense(final long userId, final long licenseId) throws LimasException {
        final License managedLicense = licenseRepository.findById(licenseId)
                .orElseThrow(() -> new LimasException("License not found: " + licenseId));

        if (managedLicense.getUser() == null || managedLicense.getUser().getId() != userId) {
            throw new LimasException("License does not belong to User " + userId);
        }

        // Save deletion history (same as the existing PUT /users flow).
        licenseService.saveDeletedLicense(managedLicense);

        // Adjust Standard License occupancy for this License only.
        final StandardLicenseConfig config = standardLicenseConfigRepository
                .findByProductProfile(managedLicense.getProductProfile().getId());
        if (config != null) {
            config.setNumberOfOccupiedLicenses(config.getNumberOfOccupiedLicenses() - 1);
            standardLicenseConfigRepository.save(config);
        }

        // Remove the License from the owning User's collection.
        final User managedUser = managedLicense.getUser();
        if (managedUser.getLicenses() != null) {
            managedUser.getLicenses().remove(managedLicense);
        }

        licenseRepository.delete(managedLicense);
    }
}
