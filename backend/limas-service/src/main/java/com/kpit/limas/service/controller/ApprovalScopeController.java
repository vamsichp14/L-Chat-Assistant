package com.kpit.limas.service.controller;

import com.kpit.limas.service.api.IapprovalScopeService;
import com.kpit.limas.service.dto.ApprovalScopeDto;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes the approval scope of the authenticated caller.
 *
 * <p>ADMIN principals receive an unrestricted response.
 * SUPERUSER principals receive their assigned Groups and Product Profiles.
 */
@RestController
@RequestMapping("/limas/api/approval-scope")
@OpenAPIDefinition(tags = { @Tag(name = "ApprovalScope", description = "Returns the approval scope of the authenticated caller") })
@PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
public class ApprovalScopeController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ApprovalScopeController.class);

    /** The approval scope service. */
    @Autowired
    private IapprovalScopeService approvalScopeService;

    /**
     * Returns the approval scope of the currently authenticated principal.
     *
     * <p>ADMIN principals receive unrestricted=true with empty group/profile collections.
     * SUPERUSER principals receive their enabled assigned Groups and assigned Product Profiles
     * including Profile Roles. A SUPERUSER with no assignments receives unrestricted=false
     * with empty collections — this must never be treated as unrestricted access.
     *
     * @param authentication the Spring Security authentication token
     * @param email          the email claim extracted from the JWT by Spring Security;
     *                       null when the principal does not carry this claim (e.g. ADMIN via basic auth)
     * @return 200 with ApprovalScopeDto, or 401/403 if the caller is not authenticated
     *         with ADMIN or SUPERUSER role
     */
    @GetMapping(value = "/current")
    @Operation(summary = "Get the approval scope of the authenticated caller")
    public ResponseEntity<ApprovalScopeDto> getCurrentScope(
            final Authentication authentication,
            @AuthenticationPrincipal(expression = "claims['email']") final String email) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

        if (isAdmin) {
            return new ResponseEntity<>(approvalScopeService.getUnrestrictedScope(), HttpStatus.OK);
        }

        if (email == null || email.isBlank()) {
            LOGGER.error("Authenticated token is missing the email claim");
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }

        final ApprovalScopeDto scope = approvalScopeService.getScopeForSuperUser(email);
        return new ResponseEntity<>(scope, HttpStatus.OK);
    }
}
