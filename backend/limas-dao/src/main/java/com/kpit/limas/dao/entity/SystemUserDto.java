package com.kpit.limas.dao.entity;

/**
 * The Class SystemUserDto.
 */
@SuppressWarnings({ "java:S107", "PMD.ExcessiveParameterList" })
public class SystemUserDto extends LimasUserDao {

    /** The id. */
    private long id;
    
    /** The group id. */
    private long groupId;
    
    /** The system user role dto. */
    private SystemUserRoleDto systemUserRoleDto;

    /**
     * Instantiates a new system user dto.
     */
    public SystemUserDto() {
    }

    /**
     * Instantiates a new system user dto.
     *
     * @param userName the user name
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @param company the company
     * @param contact the contact
     * @param local the local
     * @param password the password
     * @param enabled the enabled
     * @param groupId the group id
     * @param systemUserRoleDto the system user role dto
     */
    public SystemUserDto(final String userName, final String firstName, final String lastName, final String email,
            final String company, final String contact, final String local, final String password,
            final boolean enabled, final long groupId, final SystemUserRoleDto systemUserRoleDto) {
        this.setUserName(userName);
        this.setFirstName(firstName);
        this.setLastName(lastName);
        this.setEmail(email);
        this.setLocal(local);
        this.setPassword(password);
        this.setEnabled(enabled);
        this.setCompany(company);
        this.setContact(contact);
        this.groupId = groupId;
        this.systemUserRoleDto = systemUserRoleDto;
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
    public void setId(long id) {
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
}
