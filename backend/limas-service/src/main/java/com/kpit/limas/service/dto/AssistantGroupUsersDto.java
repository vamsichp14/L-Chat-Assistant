package com.kpit.limas.service.dto;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Safe read-only DTO for users belonging to a specific Group.
 * Excludes emails, contacts, hardware IDs, passwords, tokens, and UUIDs.
 */
@NoArgsConstructor
@Getter
@Setter
public class AssistantGroupUsersDto {

    /** Safe numeric Group identifier for assistant deep-link navigation (no UUID). */
    private Long resourceId;

    /** Matched group name. */
    private String groupName;

    /** Total number of users assigned to the group. */
    private long totalUsers;

    /** Minimal capped user list entries. */
    private List<AssistantUserEntryDto> users = new ArrayList<>();

    /** Whether the returned user list was truncated to the safety cap. */
    private boolean truncated;

    /** UTC timestamp when the response was generated. */
    private Instant generatedAt;

    /** Minimal non-PII user display entry. */
    @NoArgsConstructor
    @AllArgsConstructor
    @Getter
    @Setter
    public static class AssistantUserEntryDto {
        private String displayName;
        private boolean enabled;
    }
}
