package com.kpit.limas.service.dto;

import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Lightweight ProductProfile projection returned inside ApprovalScopeDto.
 * ProfileRoles are included to avoid a subsequent round-trip.
 */
@NoArgsConstructor
@Getter
@Setter
public class ApprovalScopeProfileDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /** The profile roles. */
    private List<ApprovalScopeProfileRoleDto> profileRoles = new ArrayList<>();

    /**
     * Instantiates a new approval scope profile dto.
     *
     * @param id           the id
     * @param name         the name
     * @param profileRoles the profile roles
     */
    public ApprovalScopeProfileDto(final long id, final String name,
            final List<ApprovalScopeProfileRoleDto> profileRoles) {
        this.id = id;
        this.name = name;
        if (profileRoles != null) {
            this.profileRoles.addAll(profileRoles);
        }
    }
}
