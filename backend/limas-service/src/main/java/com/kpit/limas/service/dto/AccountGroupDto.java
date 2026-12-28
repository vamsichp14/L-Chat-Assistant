package com.kpit.limas.service.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Lightweight Group projection for GET /limas/api/account-scope/usergroups.
 *
 * <p>Contains only the fields required for account-scoped group selection
 * and optional hierarchy reconstruction by the frontend.
 */
@NoArgsConstructor
@Getter
@Setter
public class AccountGroupDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /** The parent id, or null for top-level groups. */
    private Long parentId;

    /**
     * Instantiates a new account group dto.
     *
     * @param id       the group id
     * @param name     the group name
     * @param parentId the parent group id, or null
     */
    public AccountGroupDto(final long id, final String name, final Long parentId) {
        this.id = id;
        this.name = name;
        this.parentId = parentId;
    }
}