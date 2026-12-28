package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.service.api.IassistantService;
import com.kpit.limas.service.dto.AssistantGroupUsersDto;
import com.kpit.limas.service.dto.AssistantGroupUsersDto.AssistantUserEntryDto;
import com.kpit.limas.service.dto.AssistantLicenseListDto;
import com.kpit.limas.service.dto.AssistantLicenseListDto.AssistantLicenseItemDto;
import com.kpit.limas.service.dto.AssistantNamedListDto;
import com.kpit.limas.service.dto.AssistantSummaryDto;
import com.kpit.limas.service.dto.AssistantUserStatusDto;
import com.kpit.limas.service.exception.AssistantQueryException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Read-only implementation of {@link IassistantService}.
 *
 * <p>Uses read-only JPQL queries only, enforces caller account scope matching
 * {@code AccountScopeController} (only ROLE_ADMIN + ROLE_SUPERUSER receives
 * global scope), caps list results, and excludes all sensitive PII.
 */
@Service
@Transactional(readOnly = true)
public class AssistantServiceImpl implements IassistantService {

    /** Maximum number of items returned in any list response. */
    static final int MAX_LIST_RESULTS = 25;

    /** Maximum date range (days) permitted for expiring license queries. */
    static final long MAX_DATE_RANGE_DAYS = 366L;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public AssistantSummaryDto getSummary(final boolean isAdmin, final boolean isSuperUser, final String email) {
        final AssistantSummaryDto dto = new AssistantSummaryDto();
        dto.setGeneratedAt(Instant.now());

        final boolean hasFullAccess = isAdmin && isSuperUser;
        final boolean hasEmail = hasText(email);

        if (isAdmin) {
            dto.setTotalSystemUsers(countQuery("SELECT COUNT(s) FROM SystemUser s"));
            dto.setEnabledSystemUsers(
                    countQueryWithParam("SELECT COUNT(s) FROM SystemUser s WHERE s.enabled = :enabled", "enabled", true));
            dto.setDisabledSystemUsers(
                    countQueryWithParam("SELECT COUNT(s) FROM SystemUser s WHERE s.enabled = :enabled", "enabled", false));
        }

        if (hasFullAccess) {
            dto.setTotalUserGroups(countQuery("SELECT COUNT(g) FROM Group g WHERE g.enabled = true"));
            dto.setTotalProfiles(countQuery("SELECT COUNT(p) FROM ProductProfile p"));
            dto.setTotalFloatingLicenses(countQuery("SELECT COUNT(fl) FROM FloatingLicense fl"));
            dto.setTotalStandardLicenses(countQuery("SELECT COUNT(l) FROM License l"));
            return dto;
        }

        if (isAdmin || isSuperUser) {
            if (hasEmail) {
                dto.setTotalUserGroups(countQueryWithParam(
                        "SELECT COUNT(DISTINCT g) FROM SystemUser s JOIN s.groups g WHERE s.userName = :email AND g.enabled = true",
                        "email", email));
                dto.setTotalProfiles(countQueryWithParam(
                        "SELECT COUNT(DISTINCT p) FROM SystemUser s JOIN s.profiles p WHERE s.userName = :email",
                        "email", email));
            } else {
                dto.setTotalUserGroups(0L);
                dto.setTotalProfiles(0L);
            }
        }

        if (isSuperUser) {
            if (hasEmail) {
                dto.setTotalFloatingLicenses(countQueryWithParam(
                        "SELECT COUNT(fl) FROM FloatingLicense fl WHERE fl.userId IN "
                                + "(SELECT u.id FROM User u WHERE u.group IN "
                                + "(SELECT g FROM SystemUser s JOIN s.groups g WHERE s.userName = :email))",
                        "email", email));
                dto.setTotalStandardLicenses(countQueryWithParam(
                        "SELECT COUNT(l) FROM License l WHERE l.user IN "
                                + "(SELECT u FROM User u WHERE u.group IN "
                                + "(SELECT g FROM SystemUser s JOIN s.groups g WHERE s.userName = :email))",
                        "email", email));
            } else {
                dto.setTotalFloatingLicenses(0L);
                dto.setTotalStandardLicenses(0L);
            }
        }

        return dto;
    }

    @Override
    public AssistantNamedListDto getSystemUserGroups(final String username) {
        final SystemUser systemUser = resolveUniqueSystemUser(username);
        final List<String> names = systemUser.getGroups().stream()
                .filter(Group::isEnabled)
                .map(Group::getName)
                .filter(this::hasText)
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();

        return buildNamedList(systemUser.getId(), systemUser.getUserName(), names);
    }

    @Override
    public AssistantNamedListDto getSystemUserProfiles(final String username) {
        final SystemUser systemUser = resolveUniqueSystemUser(username);
        final List<String> names = systemUser.getProfiles().stream()
                .map(ProductProfile::getName)
                .filter(this::hasText)
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();

        return buildNamedList(systemUser.getId(), systemUser.getUserName(), names);
    }

    @Override
    public AssistantUserStatusDto getSystemUserStatus(final String username) {
        final SystemUser systemUser = resolveUniqueSystemUser(username);
        final AssistantUserStatusDto dto = new AssistantUserStatusDto();
        dto.setResourceId(systemUser.getId());
        dto.setDisplayName(formatSystemUserDisplayName(systemUser));
        dto.setEnabled(systemUser.isEnabled());
        dto.setStatus(systemUser.isEnabled() ? "ACTIVE" : "DISABLED");
        dto.setRole(systemUser.getSystemUserRole() != null ? systemUser.getSystemUserRole().getName() : null);
        dto.setGeneratedAt(Instant.now());
        return dto;
    }

    @Override
    public AssistantLicenseListDto getUserLicenses(
            final String username,
            final boolean hasFullAccess,
            final String callerEmail) {
        final User user = resolveUniqueScopedEndUser(username, hasFullAccess, callerEmail);
        final List<AssistantLicenseItemDto> items = fetchUserLicenseItems(user);
        return buildLicenseList(user.getId(), formatEndUserDisplayName(user), items);
    }

    @Override
    public AssistantLicenseListDto getUserLicenseExpiry(
            final String username,
            final boolean hasFullAccess,
            final String callerEmail) {
        final User user = resolveUniqueScopedEndUser(username, hasFullAccess, callerEmail);
        final List<AssistantLicenseItemDto> items = fetchUserLicenseItems(user).stream()
                .sorted(Comparator.comparing(
                        AssistantLicenseItemDto::getExpirationDate,
                        Comparator.nullsLast(String::compareTo)))
                .toList();
        return buildLicenseList(user.getId(), formatEndUserDisplayName(user), items);
    }

    @Override
    public AssistantGroupUsersDto getGroupUsers(
            final String groupName,
            final boolean hasFullAccess,
            final String callerEmail) {
        final Group group = resolveUniqueScopedGroup(groupName, hasFullAccess, callerEmail);

        final Long totalUsers = entityManager.createQuery(
                        "SELECT COUNT(u) FROM User u WHERE u.group.id = :groupId", Long.class)
                .setParameter("groupId", group.getId())
                .getSingleResult();

        final List<User> users = entityManager.createQuery(
                        "SELECT u FROM User u WHERE u.group.id = :groupId ORDER BY u.firstName, u.lastName",
                        User.class)
                .setParameter("groupId", group.getId())
                .setMaxResults(MAX_LIST_RESULTS)
                .getResultList();

        final AssistantGroupUsersDto dto = new AssistantGroupUsersDto();
        dto.setResourceId(group.getId());
        dto.setGroupName(group.getName());
        dto.setTotalUsers(totalUsers != null ? totalUsers : 0L);
        dto.setUsers(users.stream()
                .map(u -> new AssistantUserEntryDto(formatEndUserDisplayName(u), u.isEnabled()))
                .toList());
        dto.setTruncated(dto.getTotalUsers() > MAX_LIST_RESULTS);
        dto.setGeneratedAt(Instant.now());
        return dto;
    }

    @Override
    public AssistantLicenseListDto getExpiringLicenses(
            final LocalDate from,
            final LocalDate to,
            final boolean hasFullAccess,
            final String callerEmail) {
        if (from == null || to == null) {
            throw new AssistantQueryException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_DATE_RANGE",
                    "Both 'from' and 'to' query dates are required in YYYY-MM-DD format.");
        }
        if (to.isBefore(from)) {
            throw new AssistantQueryException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_DATE_RANGE",
                    "The 'to' date must be on or after the 'from' date.");
        }
        if (ChronoUnit.DAYS.between(from, to) > MAX_DATE_RANGE_DAYS) {
            throw new AssistantQueryException(
                    HttpStatus.BAD_REQUEST,
                    "DATE_RANGE_TOO_LARGE",
                    "Date range cannot exceed 366 days.");
        }

        final Date fromDate = Date.from(from.atStartOfDay(ZoneOffset.UTC).toInstant());
        final Date toDate = Date.from(to.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant().minusMillis(1));
        final String label = from + " to " + to;

        if (!hasFullAccess && !hasText(callerEmail)) {
            return buildLicenseList(null, label, List.of());
        }

        final List<License> standardLicenses = hasFullAccess
                ? entityManager.createQuery(
                                "SELECT l FROM License l WHERE l.expirationDate >= :fromDate AND l.expirationDate <= :toDate ORDER BY l.expirationDate",
                                License.class)
                        .setParameter("fromDate", fromDate)
                        .setParameter("toDate", toDate)
                        .setMaxResults(MAX_LIST_RESULTS)
                        .getResultList()
                : entityManager.createQuery(
                                "SELECT l FROM License l WHERE l.expirationDate >= :fromDate AND l.expirationDate <= :toDate "
                                        + "AND l.user.group IN (SELECT g FROM SystemUser s JOIN s.groups g WHERE s.userName = :email AND g.enabled = true) "
                                        + "ORDER BY l.expirationDate",
                                License.class)
                        .setParameter("fromDate", fromDate)
                        .setParameter("toDate", toDate)
                        .setParameter("email", callerEmail)
                        .setMaxResults(MAX_LIST_RESULTS)
                        .getResultList();

        final List<FloatingLicense> floatingLicenses = hasFullAccess
                ? entityManager.createQuery(
                                "SELECT fl FROM FloatingLicense fl WHERE fl.expiringOn >= :fromDate AND fl.expiringOn <= :toDate ORDER BY fl.expiringOn",
                                FloatingLicense.class)
                        .setParameter("fromDate", fromDate)
                        .setParameter("toDate", toDate)
                        .setMaxResults(MAX_LIST_RESULTS)
                        .getResultList()
                : entityManager.createQuery(
                                "SELECT fl FROM FloatingLicense fl WHERE fl.expiringOn >= :fromDate AND fl.expiringOn <= :toDate "
                                        + "AND fl.userId IN (SELECT u.id FROM User u WHERE u.group IN "
                                        + "(SELECT g FROM SystemUser s JOIN s.groups g WHERE s.userName = :email AND g.enabled = true)) "
                                        + "ORDER BY fl.expiringOn",
                                FloatingLicense.class)
                        .setParameter("fromDate", fromDate)
                        .setParameter("toDate", toDate)
                        .setParameter("email", callerEmail)
                        .setMaxResults(MAX_LIST_RESULTS)
                        .getResultList();

        final List<AssistantLicenseItemDto> combined = new ArrayList<>();
        for (final License l : standardLicenses) {
            combined.add(toLicenseItem("STANDARD", l.getProductProfile(), l.getProfileRole(), l.isEnabled(), l.getExpirationDate()));
        }
        for (final FloatingLicense fl : floatingLicenses) {
            combined.add(toLicenseItem("FLOATING", fl.getProductProfile(), fl.getProfileRole(), fl.isEnabled(), fl.getExpiringOn()));
        }
        combined.sort(Comparator.comparing(
                AssistantLicenseItemDto::getExpirationDate,
                Comparator.nullsLast(String::compareTo)));

        return buildLicenseList(null, label, combined);
    }

    private SystemUser resolveUniqueSystemUser(final String rawUsername) {
        final String identifier = requireIdentifier(rawUsername, "username");
        final List<SystemUser> matches = entityManager.createQuery(
                        "SELECT s FROM SystemUser s WHERE "
                                + "LOWER(s.userName) = :id OR "
                                + "LOWER(s.email) = :id OR "
                                + "LOWER(CONCAT(COALESCE(s.firstName, ''), '.', COALESCE(s.lastName, ''))) = :id",
                        SystemUser.class)
                .setParameter("id", identifier)
                .setMaxResults(2)
                .getResultList();

        if (matches.isEmpty()) {
            throw new AssistantQueryException(
                    HttpStatus.NOT_FOUND,
                    "USER_NOT_FOUND",
                    "No matching system user was found.");
        }
        if (matches.size() > 1) {
            throw new AssistantQueryException(
                    HttpStatus.CONFLICT,
                    "AMBIGUOUS_USER",
                    "Multiple system users match that identifier. Please provide an exact username.");
        }
        return matches.get(0);
    }

    private User resolveUniqueScopedEndUser(
            final String rawUsername,
            final boolean hasFullAccess,
            final String callerEmail) {
        final String identifier = requireIdentifier(rawUsername, "username");
        if (!hasFullAccess && !hasText(callerEmail)) {
            throw new AssistantQueryException(
                    HttpStatus.NOT_FOUND,
                    "USER_NOT_FOUND",
                    "No matching user was found in your scope.");
        }

        final String spacedIdentifier = identifier.replace('.', ' ');
        final List<User> matches = hasFullAccess
                ? entityManager.createQuery(
                                "SELECT u FROM User u WHERE "
                                        + "LOWER(u.email) = :id OR "
                                        + "LOWER(CONCAT(COALESCE(u.firstName, ''), '.', COALESCE(u.lastName, ''))) = :id OR "
                                        + "LOWER(CONCAT(COALESCE(u.firstName, ''), ' ', COALESCE(u.lastName, ''))) = :spaced",
                                User.class)
                        .setParameter("id", identifier)
                        .setParameter("spaced", spacedIdentifier)
                        .setMaxResults(2)
                        .getResultList()
                : entityManager.createQuery(
                                "SELECT u FROM User u WHERE "
                                        + "(LOWER(u.email) = :id OR "
                                        + "LOWER(CONCAT(COALESCE(u.firstName, ''), '.', COALESCE(u.lastName, ''))) = :id OR "
                                        + "LOWER(CONCAT(COALESCE(u.firstName, ''), ' ', COALESCE(u.lastName, ''))) = :spaced) "
                                        + "AND u.group IN (SELECT g FROM SystemUser s JOIN s.groups g WHERE s.userName = :email AND g.enabled = true)",
                                User.class)
                        .setParameter("id", identifier)
                        .setParameter("spaced", spacedIdentifier)
                        .setParameter("email", callerEmail)
                        .setMaxResults(2)
                        .getResultList();

        if (matches.isEmpty()) {
            throw new AssistantQueryException(
                    HttpStatus.NOT_FOUND,
                    "USER_NOT_FOUND",
                    "No matching user was found in your scope.");
        }
        if (matches.size() > 1) {
            throw new AssistantQueryException(
                    HttpStatus.CONFLICT,
                    "AMBIGUOUS_USER",
                    "Multiple users match that name. Please provide the exact email address.");
        }
        return matches.get(0);
    }

    private Group resolveUniqueScopedGroup(
            final String rawGroupName,
            final boolean hasFullAccess,
            final String callerEmail) {
        final String name = requireIdentifier(rawGroupName, "group name");
        if (!hasFullAccess && !hasText(callerEmail)) {
            throw new AssistantQueryException(
                    HttpStatus.NOT_FOUND,
                    "GROUP_NOT_FOUND",
                    "No matching group was found in your scope.");
        }

        final List<Group> matches = hasFullAccess
                ? entityManager.createQuery(
                                "SELECT g FROM Group g WHERE LOWER(g.name) = :name AND g.enabled = true",
                                Group.class)
                        .setParameter("name", name)
                        .setMaxResults(2)
                        .getResultList()
                : entityManager.createQuery(
                                "SELECT DISTINCT g FROM SystemUser s JOIN s.groups g WHERE s.userName = :email AND g.enabled = true AND LOWER(g.name) = :name",
                                Group.class)
                        .setParameter("email", callerEmail)
                        .setParameter("name", name)
                        .setMaxResults(2)
                        .getResultList();

        if (matches.isEmpty()) {
            throw new AssistantQueryException(
                    HttpStatus.NOT_FOUND,
                    "GROUP_NOT_FOUND",
                    "No matching group was found in your scope.");
        }
        if (matches.size() > 1) {
            throw new AssistantQueryException(
                    HttpStatus.CONFLICT,
                    "AMBIGUOUS_GROUP",
                    "Multiple groups match that name. Please specify an exact group name.");
        }
        return matches.get(0);
    }

    private List<AssistantLicenseItemDto> fetchUserLicenseItems(final User user) {
        final List<License> standard = entityManager.createQuery(
                        "SELECT l FROM License l WHERE l.user.id = :userId", License.class)
                .setParameter("userId", user.getId())
                .getResultList();
        final List<FloatingLicense> floating = entityManager.createQuery(
                        "SELECT fl FROM FloatingLicense fl WHERE fl.userId = :userId", FloatingLicense.class)
                .setParameter("userId", user.getId())
                .getResultList();

        final List<AssistantLicenseItemDto> items = new ArrayList<>(standard.size() + floating.size());
        for (final License l : standard) {
            items.add(toLicenseItem("STANDARD", l.getProductProfile(), l.getProfileRole(), l.isEnabled(), l.getExpirationDate()));
        }
        for (final FloatingLicense fl : floating) {
            items.add(toLicenseItem("FLOATING", fl.getProductProfile(), fl.getProfileRole(), fl.isEnabled(), fl.getExpiringOn()));
        }
        return items;
    }

    private AssistantNamedListDto buildNamedList(final Long resourceId, final String subject, final List<String> allItems) {
        final AssistantNamedListDto dto = new AssistantNamedListDto();
        dto.setResourceId(resourceId);
        dto.setSubject(subject);
        dto.setCount(allItems.size());
        dto.setTruncated(allItems.size() > MAX_LIST_RESULTS);
        dto.setItems(allItems.size() > MAX_LIST_RESULTS ? allItems.subList(0, MAX_LIST_RESULTS) : allItems);
        dto.setGeneratedAt(Instant.now());
        return dto;
    }

    private AssistantLicenseListDto buildLicenseList(final Long resourceId, final String subject, final List<AssistantLicenseItemDto> allItems) {
        final AssistantLicenseListDto dto = new AssistantLicenseListDto();
        dto.setResourceId(resourceId);
        dto.setSubject(subject);
        dto.setCount(allItems.size());
        dto.setTruncated(allItems.size() > MAX_LIST_RESULTS);
        final List<AssistantLicenseItemDto> page =
                allItems.size() > MAX_LIST_RESULTS ? allItems.subList(0, MAX_LIST_RESULTS) : allItems;
        dto.setLicenses(page);
        dto.setNearestExpirationDate(allItems.stream()
                .map(AssistantLicenseItemDto::getExpirationDate)
                .filter(this::hasText)
                .min(String::compareTo)
                .orElse(null));
        dto.setGeneratedAt(Instant.now());
        return dto;
    }

    private AssistantLicenseItemDto toLicenseItem(
            final String type,
            final ProductProfile profile,
            final com.kpit.limas.dao.entity.ProfileRole role,
            final boolean enabled,
            final Date expirationDate) {
        return new AssistantLicenseItemDto(
                type,
                profile != null ? profile.getName() : null,
                role != null ? role.getName() : null,
                enabled,
                expirationDate != null ? expirationDate.toInstant().toString() : null);
    }

    private String formatSystemUserDisplayName(final SystemUser user) {
        final String full = ((user.getFirstName() != null ? user.getFirstName() : "") + " "
                + (user.getLastName() != null ? user.getLastName() : "")).trim();
        return !full.isEmpty() ? full : user.getUserName();
    }

    private String formatEndUserDisplayName(final User user) {
        final String full = ((user.getFirstName() != null ? user.getFirstName() : "") + " "
                + (user.getLastName() != null ? user.getLastName() : "")).trim();
        return !full.isEmpty() ? full : "User #" + user.getId();
    }

    private String requireIdentifier(final String raw, final String label) {
        if (!hasText(raw)) {
            throw new AssistantQueryException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_PARAMETER",
                    "A valid " + label + " is required.");
        }
        return raw.trim().toLowerCase();
    }

    private boolean hasText(final String value) {
        return value != null && !value.isBlank();
    }

    private Long countQuery(final String jpql) {
        final Long result = entityManager.createQuery(jpql, Long.class).getSingleResult();
        return result != null ? result : 0L;
    }

    private Long countQueryWithParam(final String jpql, final String paramName, final Object paramValue) {
        final Long result = entityManager.createQuery(jpql, Long.class)
                .setParameter(paramName, paramValue)
                .getSingleResult();
        return result != null ? result : 0L;
    }
}
