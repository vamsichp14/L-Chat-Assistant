package com.kpit.limas.service.dto;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Safe read-only DTO for named-item list responses such as a user's assigned
 * groups or product profiles.
 */
@NoArgsConstructor
@Getter
@Setter
public class AssistantNamedListDto {

    /** Safe numeric resource identifier for assistant deep-link navigation (no UUID/email). */
    private Long resourceId;

    /** Matched subject identifier (sanitized). */
    private String subject;

    /** Total number of matching items. */
    private int count;

    /** Minimal item names only (no UUIDs, nested entities, or PII). */
    private List<String> items = new ArrayList<>();

    /** Whether the list was truncated to the configured safety cap. */
    private boolean truncated;

    /** UTC timestamp when the response was generated. */
    private Instant generatedAt;
}
