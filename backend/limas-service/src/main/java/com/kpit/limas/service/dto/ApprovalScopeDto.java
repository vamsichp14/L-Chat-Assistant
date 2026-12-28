package com.kpit.limas.service.dto;

import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Response body for GET /limas/api/approval-scope/current.
 *
 * <p>Contracts:
 * <ul>
 *   <li>ADMIN principal   → systemUserId=null, unrestricted=true, groups=[], profiles=[]</li>
 *   <li>SUPERUSER with assignments → systemUserId set, unrestricted=false, groups/profiles populated</li>
 *   <li>SUPERUSER with no assignments → systemUserId set, unrestricted=false, groups=[], profiles=[]</li>
 * </ul>
 */
@NoArgsConstructor
@Getter
@Setter
public class ApprovalScopeDto {

    /** The system user id. Null for ADMIN principals. */
    private Long systemUserId;

    /** Whether the caller has unrestricted (ADMIN) access. */
    private boolean unrestricted;

    /** Enabled groups assigned to the System User. Empty for ADMIN. */
    private List<ApprovalScopeGroupDto> groups = new ArrayList<>();

    /** Assigned Product Profiles with their Profile Roles. Empty for ADMIN. */
    private List<ApprovalScopeProfileDto> profiles = new ArrayList<>();
}
