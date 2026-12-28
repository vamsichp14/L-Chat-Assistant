package com.kpit.limas.service.dto;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Safe read-only DTO for license listings and expiry summaries.
 * Excludes hardware IDs, UUIDs, emails, contact data, tokens, and passwords.
 */
@NoArgsConstructor
@Getter
@Setter
public class AssistantLicenseListDto {

    /** Safe numeric User identifier for assistant deep-link navigation (null for date-range queries). */
    private Long resourceId;

    /** Subject label (user display label or expiring date range). */
    private String subject;

    /** Total number of matching licenses across standard and floating types. */
    private int count;

    /** Earliest upcoming expiration timestamp, if any. */
    private String nearestExpirationDate;

    /** Minimal license summary rows. */
    private List<AssistantLicenseItemDto> licenses = new ArrayList<>();

    /** Whether the list was truncated to the configured safety cap. */
    private boolean truncated;

    /** UTC timestamp when the response was generated. */
    private Instant generatedAt;

    /** Minimal license summary entry with no PII or hardware IDs. */
    @NoArgsConstructor
    @AllArgsConstructor
    @Getter
    @Setter
    public static class AssistantLicenseItemDto {
        private String type;
        private String profileName;
        private String roleName;
        private boolean enabled;
        private String expirationDate;
    }
}
