package com.kpit.limas.service.dto;

import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Read-only aggregate summary response for GET /limas/api/assistant/summary.
 *
 * <p>Contains scalar aggregate counts only. No emails, usernames, passwords,
 * tokens, nested groups, license records, or customer PII are ever included.
 *
 * <p>Field visibility by authority:
 * <ul>
 *   <li>ROLE_ADMIN: totalSystemUsers, enabledSystemUsers, disabledSystemUsers,
 *       totalUserGroups, totalProfiles. License counts remain null.</li>
 *   <li>ROLE_SUPERUSER: totalUserGroups, totalProfiles, totalFloatingLicenses,
 *       totalStandardLicenses. System-user counts remain null.</li>
 *   <li>ROLE_ADMIN + ROLE_SUPERUSER: all aggregate count fields populated.</li>
 * </ul>
 */
@NoArgsConstructor
@Getter
@Setter
public class AssistantSummaryDto {

    /** Total number of system users. Null when caller lacks ROLE_ADMIN. */
    private Long totalSystemUsers;

    /** Number of enabled system users. Null when caller lacks ROLE_ADMIN. */
    private Long enabledSystemUsers;

    /** Number of disabled system users. Null when caller lacks ROLE_ADMIN. */
    private Long disabledSystemUsers;

    /** Total number of user groups visible to the caller. */
    private Long totalUserGroups;

    /** Total number of product profiles visible to the caller. */
    private Long totalProfiles;

    /** Total number of floating licenses visible to the caller. Null when caller lacks ROLE_SUPERUSER. */
    private Long totalFloatingLicenses;

    /** Total number of standard licenses visible to the caller. Null when caller lacks ROLE_SUPERUSER. */
    private Long totalStandardLicenses;

    /** UTC timestamp when the aggregate summary was generated. */
    private Instant generatedAt;
}
