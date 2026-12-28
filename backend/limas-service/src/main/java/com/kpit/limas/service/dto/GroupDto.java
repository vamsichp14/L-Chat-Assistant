package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import jakarta.validation.constraints.NotNull;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * GroupDto mechanism for DTO.
 *
 */
@NoArgsConstructor
@ToString
@Getter
@Setter
public class GroupDto {

    /** The id. */
    private long id;

    /** The name. */
    @NotNull
    private String name;

    /** The comment. */
    private String comment;

    /** The parent. */
    private Group parent;

    /** The children. */
    private Set<Group> children = new HashSet<>();

    /** The floating license configs. */
    private Set<FloatingLicenseConfig> floatingLicenseConfigs = new HashSet<>();

    /** The is customer config. */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    private String uuid;

    /** The enabled. */
    private boolean enabled = true;

    /**
     * Instantiates a new group.
     *
     * @param name        the name
     * @param comment     the comment
     * @param parentGroup the parent group
     * @param childGroups the child groups
     * @param enabled     the enabled
     */
    public GroupDto(final long id, final String name, final String comment, final Group parentGroup, final Set<Group> childGroups,
            final boolean enabled) {
        super();
        this.id = id;
        this.name = name;
        this.comment = comment;
        this.parent = parentGroup;
        if (null != childGroups) {
            this.children.addAll(childGroups);
        }
        this.enabled = enabled;
    }

    /**
     * Sets the children.
     *
     * @param children the new children
     */
    public void setChildren(final Set<Group> children) {
        this.children.clear();
        this.children.addAll(children);
    }

    /**
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Sets the floating license configs.
     *
     * @param floatingLicenseConfigs the new floating license configs
     */
    public void setFloatingLicenseConfigs(final Set<FloatingLicenseConfig> floatingLicenseConfigs) {
        this.floatingLicenseConfigs.clear();
        this.floatingLicenseConfigs.addAll(floatingLicenseConfigs);
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }
}
