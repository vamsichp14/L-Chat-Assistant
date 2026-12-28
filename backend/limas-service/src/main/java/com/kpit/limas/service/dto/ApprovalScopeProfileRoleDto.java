package com.kpit.limas.service.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Lightweight ProfileRole projection returned inside ApprovalScopeProfileDto.
 */
@NoArgsConstructor
@Getter
@Setter
public class ApprovalScopeProfileRoleDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /** The value. */
    private int value;

    /**
     * Instantiates a new approval scope profile role dto.
     *
     * @param id    the id
     * @param name  the name
     * @param value the value
     */
    public ApprovalScopeProfileRoleDto(final long id, final String name, final int value) {
        this.id = id;
        this.name = name;
        this.value = value;
    }
}
