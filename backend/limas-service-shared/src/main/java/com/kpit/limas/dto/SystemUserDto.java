package com.kpit.limas.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.LimasUserDao;
import com.kpit.limas.dao.entity.ProductProfile;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * The Class SystemUserDto.
 */
@Getter
@NoArgsConstructor
@SuppressWarnings({ "java:S107", "PMD.ExcessiveParameterList" })
public class SystemUserDto extends LimasUserDao {

    /** The id. */
    private long id;

    /** The group id. */
    private long groupId;

    /** The system user role dto. */
    private SystemUserRoleDto systemUserRoleDto;

    /** The groups. */
    private Set<Group> groups = new HashSet<>();

    /** The profiles. */
    private Set<ProductProfile> profiles = new HashSet<>();

    /** The is customer config. */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /** The is private. */
    private boolean isPrivate = false;

    /** The is default. */
    private boolean isDefault = false;

    private String uuid;

    /**
     * Instantiates a new system user dto.
     *
     * @param userName          the user name
     * @param firstName         the first name
     * @param lastName          the last name
     * @param email             the email
     * @param company           the company
     * @param contact           the contact
     * @param local             the local
     * @param password          the password
     * @param enabled           the enabled
     * @param groupId           the group id
     * @param systemUserRoleDto the system user role dto
     */
    public SystemUserDto(final long id, final String userName, final String firstName, final String lastName,
            final String email, final String company, final String contact, final String local, final String password,
            final boolean enabled, final long groupId, final SystemUserRoleDto systemUserRoleDto,
            final Set<Group> groups, final Set<ProductProfile> profiles) {
        this.setId(id);
        this.setUserName(userName);
        this.setFirstName(firstName);
        this.setLastName(lastName);
        this.setEmail(email);
        this.setCompany(company);
        this.setContact(contact);
        this.setLocal(local);
        this.setPassword(password);
        this.setEnabled(enabled);
        this.groupId = groupId;
        this.systemUserRoleDto = systemUserRoleDto;
        this.groups = groups;
        this.profiles = profiles;
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Sets the id.
     *
     * @param id the new id
     */
    public final void setId(long id) {
        this.id = id;
    }

    /**
     * Gets the system user role.
     *
     * @return the system user role
     */
    public SystemUserRoleDto getSystemUserRole() {
        return systemUserRoleDto;
    }

    /**
     * Sets the system user role dto.
     *
     * @param systemUserRole the new system user role dto
     */
    public void setSystemUserRoleDto(SystemUserRoleDto systemUserRole) {
        this.systemUserRoleDto = systemUserRole;
    }

    /**
     * Gets the group id.
     *
     * @return the group id
     */
    public long getGroupId() {
        return groupId;
    }

    /**
     * Sets the group id.
     *
     * @param groupId the new group id
     */
    public void setGroupId(long groupId) {
        this.groupId = groupId;
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }
}
