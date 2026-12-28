package com.kpit.limas.service.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Lightweight Group projection returned by GET /limas/api/approval-scope/current.
 * Contains only the fields required by the approval-scope response contract.
 */
@NoArgsConstructor
@Getter
@Setter
public class ApprovalScopeGroupDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /**
     * Instantiates a new approval scope group dto.
     *
     * @param id   the id
     * @param name the name
     */
    public ApprovalScopeGroupDto(final long id, final String name) {
        this.id = id;
        this.name = name;
    }
}
