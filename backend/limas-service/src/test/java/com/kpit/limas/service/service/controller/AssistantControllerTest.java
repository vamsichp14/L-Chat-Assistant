package com.kpit.limas.service.service.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.kpit.limas.service.api.IassistantService;
import com.kpit.limas.service.controller.AssistantController;
import com.kpit.limas.service.dto.AssistantSummaryDto;
import java.lang.reflect.Method;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Unit, contract, and authorization tests for {@link AssistantController}.
 */
class AssistantControllerTest {

    private static final Set<String> APPROVED_FIELDS = Set.of(
            "totalSystemUsers",
            "enabledSystemUsers",
            "disabledSystemUsers",
            "totalUserGroups",
            "totalProfiles",
            "totalFloatingLicenses",
            "totalStandardLicenses",
            "generatedAt");

    private IassistantService assistantService;
    private AssistantController controller;
    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        assistantService = mock(IassistantService.class);
        controller = new AssistantController();
        ReflectionTestUtils.setField(controller, "assistantService", assistantService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
        objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
        SecurityContextHolder.clearContext();
    }

    @Test
    void testAnnotationsEnforceReadOnlyAndRoleSecurity() throws Exception {
        PreAuthorize classPreAuth = AssistantController.class.getAnnotation(PreAuthorize.class);
        assertNotNull(classPreAuth);
        assertEquals("hasAnyRole('ADMIN', 'SUPERUSER')", classPreAuth.value());

        Method summaryMethod = AssistantController.class.getMethod("getSummary", Authentication.class, String.class);
        GetMapping getMapping = summaryMethod.getAnnotation(GetMapping.class);
        assertNotNull(getMapping);
        assertEquals("/summary", getMapping.value()[0]);

        Transactional transactional = summaryMethod.getAnnotation(Transactional.class);
        assertNotNull(transactional);
        assertTrue(transactional.readOnly());
    }

    @Test
    void testUnauthenticatedReturns401() throws Exception {
        mockMvc.perform(get("/limas/api/assistant/summary"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(assistantService);
    }

    @Test
    void testAdminAllowedReturnsOnlyAdminAndSharedMetrics() throws Exception {
        AssistantSummaryDto dto = new AssistantSummaryDto();
        dto.setTotalSystemUsers(12L);
        dto.setEnabledSystemUsers(10L);
        dto.setDisabledSystemUsers(2L);
        dto.setTotalUserGroups(5L);
        dto.setTotalProfiles(4L);
        dto.setGeneratedAt(Instant.parse("2026-12-28T10:00:00Z"));

        when(assistantService.getSummary(eq(true), eq(false), isNull())).thenReturn(dto);

        Authentication auth = new UsernamePasswordAuthenticationToken(
                "admin-user", "n/a", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        MvcResult result = mockMvc.perform(get("/limas/api/assistant/summary")
                        .principal(auth)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSystemUsers").value(12))
                .andExpect(jsonPath("$.enabledSystemUsers").value(10))
                .andExpect(jsonPath("$.disabledSystemUsers").value(2))
                .andExpect(jsonPath("$.totalUserGroups").value(5))
                .andExpect(jsonPath("$.totalProfiles").value(4))
                .andExpect(jsonPath("$.totalFloatingLicenses").doesNotExist())
                .andExpect(jsonPath("$.totalStandardLicenses").doesNotExist())
                .andReturn();

        assertOnlyApprovedFields(result.getResponse().getContentAsString());
        verify(assistantService).getSummary(true, false, null);
    }

    @Test
    void testSuperUserAllowedReturnsOnlySuperUserAndSharedMetrics() throws Exception {
        AssistantSummaryDto dto = new AssistantSummaryDto();
        dto.setTotalUserGroups(3L);
        dto.setTotalProfiles(2L);
        dto.setTotalFloatingLicenses(25L);
        dto.setTotalStandardLicenses(40L);
        dto.setGeneratedAt(Instant.parse("2026-12-28T10:00:00Z"));

        when(assistantService.getSummary(eq(false), eq(true), isNull())).thenReturn(dto);

        Authentication auth = new UsernamePasswordAuthenticationToken(
                "super-user", "n/a", List.of(new SimpleGrantedAuthority("ROLE_SUPERUSER")));

        MvcResult result = mockMvc.perform(get("/limas/api/assistant/summary")
                        .principal(auth)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSystemUsers").doesNotExist())
                .andExpect(jsonPath("$.totalUserGroups").value(3))
                .andExpect(jsonPath("$.totalProfiles").value(2))
                .andExpect(jsonPath("$.totalFloatingLicenses").value(25))
                .andExpect(jsonPath("$.totalStandardLicenses").value(40))
                .andReturn();

        assertOnlyApprovedFields(result.getResponse().getContentAsString());
        verify(assistantService).getSummary(false, true, null);
    }

    @Test
    void testDualRoleAdminAndSuperUserReceivesAllMetrics() throws Exception {
        AssistantSummaryDto dto = new AssistantSummaryDto();
        dto.setTotalSystemUsers(15L);
        dto.setEnabledSystemUsers(13L);
        dto.setDisabledSystemUsers(2L);
        dto.setTotalUserGroups(8L);
        dto.setTotalProfiles(6L);
        dto.setTotalFloatingLicenses(30L);
        dto.setTotalStandardLicenses(55L);
        dto.setGeneratedAt(Instant.parse("2026-12-28T10:00:00Z"));

        when(assistantService.getSummary(eq(true), eq(true), isNull())).thenReturn(dto);

        Authentication auth = new UsernamePasswordAuthenticationToken(
                "dual-role-user",
                "n/a",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"), new SimpleGrantedAuthority("ROLE_SUPERUSER")));

        MvcResult result = mockMvc.perform(get("/limas/api/assistant/summary")
                        .principal(auth)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSystemUsers").value(15))
                .andExpect(jsonPath("$.totalFloatingLicenses").value(30))
                .andExpect(jsonPath("$.totalStandardLicenses").value(55))
                .andReturn();

        assertOnlyApprovedFields(result.getResponse().getContentAsString());
    }

    @Test
    void testUnauthorizedRoleRejectedByMethodSecurity() {
        try (AnnotationConfigApplicationContext ctx = new AnnotationConfigApplicationContext(MethodSecurityTestConfig.class)) {
            AssistantController securedController = ctx.getBean(AssistantController.class);
            IassistantService mockService = ctx.getBean(IassistantService.class);
            when(mockService.getSummary(anyBoolean(), anyBoolean(), anyString())).thenReturn(new AssistantSummaryDto());

            Authentication unauthorizedAuth = new UsernamePasswordAuthenticationToken(
                    "license-user", "n/a", List.of(new SimpleGrantedAuthority("ROLE_LICENSEUSER")));
            SecurityContextHolder.getContext().setAuthentication(unauthorizedAuth);

            boolean denied = false;
            try {
                securedController.getSummary(unauthorizedAuth, "user@example.com");
            } catch (AccessDeniedException ex) {
                denied = true;
            }
            assertTrue(denied, "ROLE_LICENSEUSER must be denied by @PreAuthorize");
            verifyNoInteractions(mockService);

            Authentication adminAuth = new UsernamePasswordAuthenticationToken(
                    "admin", "n/a", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
            SecurityContextHolder.getContext().setAuthentication(adminAuth);
            ResponseEntity<AssistantSummaryDto> response = securedController.getSummary(adminAuth, "admin@example.com");
            assertEquals(200, response.getStatusCode().value());
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @Test
    void testMutatingHttpMethodsAreRejected() throws Exception {
        mockMvc.perform(post("/limas/api/assistant/summary")).andExpect(status().isMethodNotAllowed());
        mockMvc.perform(put("/limas/api/assistant/summary")).andExpect(status().isMethodNotAllowed());
        mockMvc.perform(delete("/limas/api/assistant/summary")).andExpect(status().isMethodNotAllowed());
        mockMvc.perform(patch("/limas/api/assistant/summary")).andExpect(status().isMethodNotAllowed());
        mockMvc.perform(post("/limas/api/assistant/users/john.smith/groups")).andExpect(status().isMethodNotAllowed());
        mockMvc.perform(delete("/limas/api/assistant/groups/Engineering/users")).andExpect(status().isMethodNotAllowed());
        verifyNoInteractions(assistantService);
    }

    @Test
    void testParameterizedUserGroupsReturns404And409Properly() throws Exception {
        Authentication adminAuth = new UsernamePasswordAuthenticationToken(
                "admin-user", "n/a", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        when(assistantService.getSystemUserGroups("missing.user"))
                .thenThrow(new com.kpit.limas.service.exception.AssistantQueryException(
                        org.springframework.http.HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "No matching system user was found."));
        mockMvc.perform(get("/limas/api/assistant/users/missing.user/groups").principal(adminAuth))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("USER_NOT_FOUND"));

        when(assistantService.getSystemUserGroups("john"))
                .thenThrow(new com.kpit.limas.service.exception.AssistantQueryException(
                        org.springframework.http.HttpStatus.CONFLICT, "AMBIGUOUS_USER", "Multiple system users match."));
        mockMvc.perform(get("/limas/api/assistant/users/john/groups").principal(adminAuth))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("AMBIGUOUS_USER"));
    }

    @Test
    void testParameterizedUserStatusAndEmptyGroups() throws Exception {
        Authentication adminAuth = new UsernamePasswordAuthenticationToken(
                "admin-user", "n/a", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        com.kpit.limas.service.dto.AssistantNamedListDto emptyGroups = new com.kpit.limas.service.dto.AssistantNamedListDto();
        emptyGroups.setSubject("john.smith");
        emptyGroups.setCount(0);
        emptyGroups.setItems(List.of());
        when(assistantService.getSystemUserGroups("john.smith")).thenReturn(emptyGroups);

        mockMvc.perform(get("/limas/api/assistant/users/john.smith/groups").principal(adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(0))
                .andExpect(jsonPath("$.items").isArray())
                .andExpect(jsonPath("$.items").isEmpty());

        com.kpit.limas.service.dto.AssistantUserStatusDto statusDto = new com.kpit.limas.service.dto.AssistantUserStatusDto();
        statusDto.setDisplayName("John Smith");
        statusDto.setEnabled(true);
        statusDto.setStatus("ACTIVE");
        statusDto.setRole("SUPER_USER");
        when(assistantService.getSystemUserStatus("john.smith")).thenReturn(statusDto);

        mockMvc.perform(get("/limas/api/assistant/users/john.smith/status").principal(adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void testExpiringLicensesRejectsInvalidDateRange() throws Exception {
        Authentication superAuth = new UsernamePasswordAuthenticationToken(
                "super-user", "n/a", List.of(new SimpleGrantedAuthority("ROLE_SUPERUSER")));

        when(assistantService.getExpiringLicenses(
                eq(java.time.LocalDate.of(2026, 12, 31)),
                eq(java.time.LocalDate.of(2026, 12, 1)),
                eq(false),
                isNull()))
                .thenThrow(new com.kpit.limas.service.exception.AssistantQueryException(
                        org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_DATE_RANGE", "The 'to' date must be on or after the 'from' date."));

        mockMvc.perform(get("/limas/api/assistant/licenses/expiring")
                        .param("from", "2026-12-31")
                        .param("to", "2026-12-01")
                        .principal(superAuth))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DATE_RANGE"));
    }

    @Test
    void testGroupUsersReturnsMinimalEntriesWithoutPii() throws Exception {
        Authentication dualAuth = new UsernamePasswordAuthenticationToken(
                "dual-user",
                "n/a",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"), new SimpleGrantedAuthority("ROLE_SUPERUSER")));

        com.kpit.limas.service.dto.AssistantGroupUsersDto groupDto = new com.kpit.limas.service.dto.AssistantGroupUsersDto();
        groupDto.setGroupName("Engineering");
        groupDto.setTotalUsers(1L);
        groupDto.setUsers(List.of(new com.kpit.limas.service.dto.AssistantGroupUsersDto.AssistantUserEntryDto("John Smith", true)));
        when(assistantService.getGroupUsers(eq("Engineering"), eq(true), isNull())).thenReturn(groupDto);

        mockMvc.perform(get("/limas/api/assistant/groups/Engineering/users").principal(dualAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.groupName").value("Engineering"))
                .andExpect(jsonPath("$.totalUsers").value(1))
                .andExpect(jsonPath("$.users[0].displayName").value("John Smith"))
                .andExpect(jsonPath("$.users[0].email").doesNotExist())
                .andExpect(jsonPath("$.users[0].hardwareId").doesNotExist());
    }

    private void assertOnlyApprovedFields(String json) throws Exception {
        JsonNode root = objectMapper.readTree(json);
        Set<String> fieldNames = new HashSet<>();
        root.fieldNames().forEachRemaining(fieldNames::add);
        assertFalse(fieldNames.isEmpty(), "Response should contain metric fields");
        for (String field : fieldNames) {
            assertTrue(APPROVED_FIELDS.contains(field), "Unexpected non-approved field in response: " + field);
        }
    }

    @Configuration
    @EnableMethodSecurity(prePostEnabled = true)
    static class MethodSecurityTestConfig {
        @Bean
        IassistantService assistantService() {
            return mock(IassistantService.class);
        }

        @Bean
        AssistantController assistantController(IassistantService service) {
            AssistantController c = new AssistantController();
            ReflectionTestUtils.setField(c, "assistantService", service);
            return c;
        }
    }
}
