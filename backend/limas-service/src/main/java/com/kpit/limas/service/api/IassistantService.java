package com.kpit.limas.service.api;

import com.kpit.limas.service.dto.AssistantGroupUsersDto;
import com.kpit.limas.service.dto.AssistantLicenseListDto;
import com.kpit.limas.service.dto.AssistantNamedListDto;
import com.kpit.limas.service.dto.AssistantSummaryDto;
import com.kpit.limas.service.dto.AssistantUserStatusDto;
import java.time.LocalDate;

/**
 * Read-only service contract for aggregate and parameterized queries served to
 * the LIMAS in-application floating assistant.
 */
public interface IassistantService {

    /**
     * Computes role-scoped aggregate counts without loading full entity graphs
     * or exposing any PII.
     *
     * @param isAdmin whether the authenticated caller holds ROLE_ADMIN
     * @param isSuperUser whether the authenticated caller holds ROLE_SUPERUSER
     * @param email the authenticated caller's email claim (used to scope single-role callers)
     * @return populated AssistantSummaryDto; never null
     */
    AssistantSummaryDto getSummary(boolean isAdmin, boolean isSuperUser, String email);

    /**
     * Returns enabled group names assigned to a unique SystemUser.
     *
     * @param username typed username, email, or first.last identifier
     * @return populated AssistantNamedListDto
     */
    AssistantNamedListDto getSystemUserGroups(String username);

    /**
     * Returns product profile names assigned to a unique SystemUser.
     *
     * @param username typed username, email, or first.last identifier
     * @return populated AssistantNamedListDto
     */
    AssistantNamedListDto getSystemUserProfiles(String username);

    /**
     * Returns the active/disabled status of a unique SystemUser.
     *
     * @param username typed username, email, or first.last identifier
     * @return populated AssistantUserStatusDto
     */
    AssistantUserStatusDto getSystemUserStatus(String username);

    /**
     * Returns standard and floating license summaries for a unique end User
     * within the caller's account scope.
     *
     * @param username typed email, first.last, or full name identifier
     * @param hasFullAccess true when caller holds both ROLE_ADMIN and ROLE_SUPERUSER
     * @param callerEmail authenticated caller email claim for scoping
     * @return populated AssistantLicenseListDto
     */
    AssistantLicenseListDto getUserLicenses(String username, boolean hasFullAccess, String callerEmail);

    /**
     * Returns license expiration summaries for a unique end User within the
     * caller's account scope.
     *
     * @param username typed email, first.last, or full name identifier
     * @param hasFullAccess true when caller holds both ROLE_ADMIN and ROLE_SUPERUSER
     * @param callerEmail authenticated caller email claim for scoping
     * @return populated AssistantLicenseListDto
     */
    AssistantLicenseListDto getUserLicenseExpiry(String username, boolean hasFullAccess, String callerEmail);

    /**
     * Returns total count and capped minimal user entries for a unique Group
     * visible in the caller's account scope.
     *
     * @param groupName exact group name (case-insensitive)
     * @param hasFullAccess true when caller holds both ROLE_ADMIN and ROLE_SUPERUSER
     * @param callerEmail authenticated caller email claim for scoping
     * @return populated AssistantGroupUsersDto
     */
    AssistantGroupUsersDto getGroupUsers(String groupName, boolean hasFullAccess, String callerEmail);

    /**
     * Returns standard and floating licenses expiring within [from, to]
     * inside the caller's account scope.
     *
     * @param from inclusive start date
     * @param to inclusive end date
     * @param hasFullAccess true when caller holds both ROLE_ADMIN and ROLE_SUPERUSER
     * @param callerEmail authenticated caller email claim for scoping
     * @return populated AssistantLicenseListDto
     */
    AssistantLicenseListDto getExpiringLicenses(LocalDate from, LocalDate to, boolean hasFullAccess, String callerEmail);
}
