package com.kpit.limas.service.dto;

import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Safe read-only status DTO for a single SystemUser.
 * Excludes passwords, tokens, UUIDs, emails, and contact details.
 */
@NoArgsConstructor
@Getter
@Setter
public class AssistantUserStatusDto {

    /** Safe numeric SystemUser identifier for assistant deep-link navigation (no UUID/email). */
    private Long resourceId;

    /** Matched display name (e.g. username or first+last name). */
    private String displayName;

    /** True if the account is enabled/active, false if disabled. */
    private boolean enabled;

    /** Human-readable status string: ACTIVE or DISABLED. */
    private String status;

    /** Assigned system user role label (e.g. ADMIN_USER, SUPER_USER). */
    private String role;

    /** UTC timestamp when the response was generated. */
    private Instant generatedAt;
}
