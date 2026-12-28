package com.kpit.limas.service.api.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.kpit.limas.service.dto.AssistantSummaryDto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Unit tests for {@link AssistantServiceImpl}.
 */
class AssistantServiceImplTest {

    private EntityManager entityManager;
    private AssistantServiceImpl service;

    @BeforeEach
    void setUp() {
        entityManager = mock(EntityManager.class);
        service = new AssistantServiceImpl();
        ReflectionTestUtils.setField(service, "entityManager", entityManager);
    }

    @Test
    @SuppressWarnings("unchecked")
    void testDualRoleReturnsGlobalCounts() {
        TypedQuery<Long> q = mock(TypedQuery.class);
        when(entityManager.createQuery(anyString(), eq(Long.class))).thenReturn(q);
        when(q.setParameter(anyString(), any())).thenReturn(q);
        when(q.getSingleResult()).thenReturn(10L, 8L, 2L, 5L, 4L, 20L, 35L);

        AssistantSummaryDto dto = service.getSummary(true, true, "dual@example.com");

        assertEquals(10L, dto.getTotalSystemUsers());
        assertEquals(8L, dto.getEnabledSystemUsers());
        assertEquals(2L, dto.getDisabledSystemUsers());
        assertEquals(5L, dto.getTotalUserGroups());
        assertEquals(4L, dto.getTotalProfiles());
        assertEquals(20L, dto.getTotalFloatingLicenses());
        assertEquals(35L, dto.getTotalStandardLicenses());
        assertNotNull(dto.getGeneratedAt());
    }

    @Test
    @SuppressWarnings("unchecked")
    void testAdminOnlyOmitsLicenseCounts() {
        TypedQuery<Long> q = mock(TypedQuery.class);
        when(entityManager.createQuery(anyString(), eq(Long.class))).thenReturn(q);
        when(q.setParameter(anyString(), any())).thenReturn(q);
        when(q.getSingleResult()).thenReturn(6L, 5L, 1L, 3L, 2L);

        AssistantSummaryDto dto = service.getSummary(true, false, "admin@example.com");

        assertEquals(6L, dto.getTotalSystemUsers());
        assertEquals(5L, dto.getEnabledSystemUsers());
        assertEquals(1L, dto.getDisabledSystemUsers());
        assertEquals(3L, dto.getTotalUserGroups());
        assertEquals(2L, dto.getTotalProfiles());
        assertNull(dto.getTotalFloatingLicenses());
        assertNull(dto.getTotalStandardLicenses());
    }

    @Test
    @SuppressWarnings("unchecked")
    void testSuperUserOnlyOmitsSystemUserCounts() {
        TypedQuery<Long> q = mock(TypedQuery.class);
        when(entityManager.createQuery(anyString(), eq(Long.class))).thenReturn(q);
        when(q.setParameter(anyString(), any())).thenReturn(q);
        when(q.getSingleResult()).thenReturn(4L, 3L, 18L, 27L);

        AssistantSummaryDto dto = service.getSummary(false, true, "super@example.com");

        assertNull(dto.getTotalSystemUsers());
        assertNull(dto.getEnabledSystemUsers());
        assertNull(dto.getDisabledSystemUsers());
        assertEquals(4L, dto.getTotalUserGroups());
        assertEquals(3L, dto.getTotalProfiles());
        assertEquals(18L, dto.getTotalFloatingLicenses());
        assertEquals(27L, dto.getTotalStandardLicenses());
    }

    @Test
    @SuppressWarnings("unchecked")
    void testSingleRoleWithoutEmailReturnsZeroScopedCounts() {
        TypedQuery<Long> q = mock(TypedQuery.class);
        when(entityManager.createQuery(anyString(), eq(Long.class))).thenReturn(q);
        when(q.setParameter(anyString(), any())).thenReturn(q);
        when(q.getSingleResult()).thenReturn(0L);

        AssistantSummaryDto dto = service.getSummary(false, true, null);

        assertEquals(0L, dto.getTotalUserGroups());
        assertEquals(0L, dto.getTotalProfiles());
        assertEquals(0L, dto.getTotalFloatingLicenses());
        assertEquals(0L, dto.getTotalStandardLicenses());
    }

    @Test
    @SuppressWarnings("unchecked")
    void testSystemUserNotFoundAndAmbiguousThrowExpectedExceptions() {
        TypedQuery<com.kpit.limas.dao.entity.SystemUser> q = mock(TypedQuery.class);
        when(entityManager.createQuery(anyString(), eq(com.kpit.limas.dao.entity.SystemUser.class))).thenReturn(q);
        when(q.setParameter(anyString(), any())).thenReturn(q);
        when(q.setMaxResults(2)).thenReturn(q);
        when(q.getResultList()).thenReturn(java.util.List.of());

        com.kpit.limas.service.exception.AssistantQueryException notFound = org.junit.jupiter.api.Assertions.assertThrows(
                com.kpit.limas.service.exception.AssistantQueryException.class,
                () -> service.getSystemUserStatus("nobody"));
        assertEquals(org.springframework.http.HttpStatus.NOT_FOUND, notFound.getStatus());

        when(q.getResultList()).thenReturn(java.util.List.of(
                new com.kpit.limas.dao.entity.SystemUser(),
                new com.kpit.limas.dao.entity.SystemUser()));
        com.kpit.limas.service.exception.AssistantQueryException conflict = org.junit.jupiter.api.Assertions.assertThrows(
                com.kpit.limas.service.exception.AssistantQueryException.class,
                () -> service.getSystemUserGroups("john"));
        assertEquals(org.springframework.http.HttpStatus.CONFLICT, conflict.getStatus());
    }

    @Test
    void testExpiringLicensesValidatesDateRange() {
        com.kpit.limas.service.exception.AssistantQueryException reversed = org.junit.jupiter.api.Assertions.assertThrows(
                com.kpit.limas.service.exception.AssistantQueryException.class,
                () -> service.getExpiringLicenses(
                        java.time.LocalDate.of(2026, 12, 31),
                        java.time.LocalDate.of(2026, 12, 1),
                        true,
                        "dual@example.com"));
        assertEquals(org.springframework.http.HttpStatus.BAD_REQUEST, reversed.getStatus());

        com.kpit.limas.service.exception.AssistantQueryException tooWide = org.junit.jupiter.api.Assertions.assertThrows(
                com.kpit.limas.service.exception.AssistantQueryException.class,
                () -> service.getExpiringLicenses(
                        java.time.LocalDate.of(2025, 1, 1),
                        java.time.LocalDate.of(2026, 12, 31),
                        true,
                        "dual@example.com"));
        assertEquals(org.springframework.http.HttpStatus.BAD_REQUEST, tooWide.getStatus());
    }

    @Test
    @SuppressWarnings("unchecked")
    void testDynamicRuntimeEndUserLicenseLookupWithoutStaticAllowList() {
        String runtimeUsername = "runtime.user-991_added_today";
        com.kpit.limas.dao.entity.User dynamicUser = new com.kpit.limas.dao.entity.User();
        dynamicUser.setFirstName("Runtime");
        dynamicUser.setLastName("User");
        dynamicUser.setEmail(runtimeUsername + "@example.com");

        com.kpit.limas.dao.entity.ProductProfile profile = new com.kpit.limas.dao.entity.ProductProfile();
        profile.setName("Dynamic-Profile");
        com.kpit.limas.dao.entity.License license = new com.kpit.limas.dao.entity.License();
        license.setProductProfile(profile);
        license.setEnabled(true);
        license.setExpirationDate(java.util.Date.from(java.time.Instant.parse("2027-06-30T00:00:00Z")));

        TypedQuery<com.kpit.limas.dao.entity.User> userQuery = mock(TypedQuery.class);
        TypedQuery<com.kpit.limas.dao.entity.License> licenseQuery = mock(TypedQuery.class);
        TypedQuery<com.kpit.limas.dao.entity.FloatingLicense> floatingQuery = mock(TypedQuery.class);

        when(entityManager.createQuery(anyString(), eq(com.kpit.limas.dao.entity.User.class))).thenReturn(userQuery);
        when(userQuery.setParameter(anyString(), any())).thenReturn(userQuery);
        when(userQuery.setMaxResults(2)).thenReturn(userQuery);
        when(userQuery.getResultList()).thenReturn(java.util.List.of(dynamicUser));

        when(entityManager.createQuery(anyString(), eq(com.kpit.limas.dao.entity.License.class))).thenReturn(licenseQuery);
        when(licenseQuery.setParameter(anyString(), any())).thenReturn(licenseQuery);
        when(licenseQuery.getResultList()).thenReturn(java.util.List.of(license));

        when(entityManager.createQuery(anyString(), eq(com.kpit.limas.dao.entity.FloatingLicense.class))).thenReturn(floatingQuery);
        when(floatingQuery.setParameter(anyString(), any())).thenReturn(floatingQuery);
        when(floatingQuery.getResultList()).thenReturn(java.util.List.of());

        com.kpit.limas.service.dto.AssistantLicenseListDto result =
                service.getUserLicenses(runtimeUsername, true, "dual@example.com");

        assertEquals(1, result.getCount());
        assertEquals("STANDARD", result.getLicenses().get(0).getType());
        assertEquals("Dynamic-Profile", result.getLicenses().get(0).getProfileName());
        assertEquals("2027-06-30T00:00:00Z", result.getLicenses().get(0).getExpirationDate());
    }
}
