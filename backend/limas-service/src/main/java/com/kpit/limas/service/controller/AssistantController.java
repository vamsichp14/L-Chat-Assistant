package com.kpit.limas.service.controller;

import com.kpit.limas.service.api.IassistantService;
import com.kpit.limas.service.dto.AssistantGroupUsersDto;
import com.kpit.limas.service.dto.AssistantLicenseListDto;
import com.kpit.limas.service.dto.AssistantNamedListDto;
import com.kpit.limas.service.dto.AssistantSummaryDto;
import com.kpit.limas.service.dto.AssistantUserStatusDto;
import com.kpit.limas.service.exception.AssistantQueryException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes read-only aggregate and parameterized query endpoints for the
 * LIMAS 3.0 floating in-application assistant.
 *
 * <p>Strictly GET-only and minimal-field. No PII (emails, contacts, hardware
 * IDs, UUIDs, passwords, tokens) or raw entity graphs are returned.
 */
@RestController
@RequestMapping("/limas/api/assistant")
@OpenAPIDefinition(tags = {
    @Tag(name = "Assistant", description = "Read-only summary and parameterized queries for the LIMAS in-application assistant") })
@PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
public class AssistantController {

    @Autowired
    private IassistantService assistantService;

    @GetMapping(value = "/summary")
    @Operation(summary = "Get role-scoped aggregate summary counts for the assistant")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantSummaryDto> getSummary(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final AssistantSummaryDto summary = assistantService.getSummary(
                hasAuthority(authentication, "ROLE_ADMIN"),
                hasAuthority(authentication, "ROLE_SUPERUSER"),
                email);
        return new ResponseEntity<>(summary, HttpStatus.OK);
    }

    @GetMapping(value = "/users/{username:.+}/groups")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get enabled groups assigned to a unique system user")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantNamedListDto> getUserGroups(
            final Authentication authentication,
            @PathVariable("username") final String username) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(assistantService.getSystemUserGroups(username), HttpStatus.OK);
    }

    @GetMapping(value = "/users/{username:.+}/profiles")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get product profiles assigned to a unique system user")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantNamedListDto> getUserProfiles(
            final Authentication authentication,
            @PathVariable("username") final String username) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(assistantService.getSystemUserProfiles(username), HttpStatus.OK);
    }

    @GetMapping(value = "/users/{username:.+}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get active/disabled status of a unique system user")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantUserStatusDto> getUserStatus(
            final Authentication authentication,
            @PathVariable("username") final String username) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(assistantService.getSystemUserStatus(username), HttpStatus.OK);
    }

    @GetMapping(value = "/users/{username:.+}/licenses")
    @PreAuthorize("hasRole('SUPERUSER')")
    @Operation(summary = "Get standard and floating license summaries for a unique end user")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantLicenseListDto> getUserLicenses(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email,
            @PathVariable("username") final String username) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(
                assistantService.getUserLicenses(username, hasFullAccess(authentication), email),
                HttpStatus.OK);
    }

    @GetMapping(value = "/users/{username:.+}/license-expiry")
    @PreAuthorize("hasRole('SUPERUSER')")
    @Operation(summary = "Get license expiration dates for a unique end user")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantLicenseListDto> getUserLicenseExpiry(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email,
            @PathVariable("username") final String username) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(
                assistantService.getUserLicenseExpiry(username, hasFullAccess(authentication), email),
                HttpStatus.OK);
    }

    @GetMapping(value = "/groups/{groupName}/users")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @Operation(summary = "Get user count and capped minimal user list for a unique group")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantGroupUsersDto> getGroupUsers(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email,
            @PathVariable("groupName") final String groupName) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(
                assistantService.getGroupUsers(groupName, hasFullAccess(authentication), email),
                HttpStatus.OK);
    }

    @GetMapping(value = "/licenses/expiring")
    @PreAuthorize("hasRole('SUPERUSER')")
    @Operation(summary = "Get licenses expiring within a given ISO date range")
    @Transactional(readOnly = true)
    public ResponseEntity<AssistantLicenseListDto> getExpiringLicenses(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email,
            @RequestParam("from") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) final LocalDate from,
            @RequestParam("to") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) final LocalDate to) {

        if (!isAuthenticated(authentication)) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        return new ResponseEntity<>(
                assistantService.getExpiringLicenses(from, to, hasFullAccess(authentication), email),
                HttpStatus.OK);
    }

    @ExceptionHandler(AssistantQueryException.class)
    public ResponseEntity<Map<String, String>> handleAssistantQueryException(final AssistantQueryException ex) {
        return ResponseEntity.status(ex.getStatus())
                .body(Map.of(
                        "code", ex.getCode(),
                        "message", ex.getMessage()));
    }

    private boolean isAuthenticated(final Authentication authentication) {
        return authentication != null && authentication.isAuthenticated();
    }

    private boolean hasAuthority(final Authentication authentication, final String authority) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> authority.equals(a.getAuthority()));
    }

    private boolean hasFullAccess(final Authentication authentication) {
        return hasAuthority(authentication, "ROLE_ADMIN")
                && hasAuthority(authentication, "ROLE_SUPERUSER");
    }
}
