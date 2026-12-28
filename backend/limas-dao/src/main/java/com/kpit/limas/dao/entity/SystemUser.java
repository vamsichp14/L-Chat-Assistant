package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.kpit.limas.dao.repository.impl.HashValueUtility;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * The Class SystemUser.
 */
@Entity
@Table(name = "SYSTEM_USER_LIMAS")
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings({ "java:S107", "PMD.ExcessiveParameterList" })
public class SystemUser extends LimasUserDao {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The groups. */
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "SYSTEM_USER_LIMAS_GROUP_JOIN", joinColumns = @JoinColumn(name = "SYSTEM_USER_LIMAS.ID"), inverseJoinColumns = @JoinColumn(name = "GROUP.ID"))
    private Set<Group> groups = new HashSet<>();

    /** The profiles. */
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "SYSTEM_USER_LIMAS_PRODUCT_PROFILE_JOIN", joinColumns = @JoinColumn(name = "SYSTEM_USER_LIMAS.ID"), 
        inverseJoinColumns = @JoinColumn(name = "PRODUCT_PROFILE.ID"))
    private Set<ProductProfile> profiles = new HashSet<>();

    /** The system user role. */
    @ManyToOne(fetch = FetchType.EAGER)
    private SystemUserRole systemUserRole;

    /** The is customer config. */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /** The is private. */
    private boolean isPrivate = false;

    /** The is default. */
    private boolean isDefault = false;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String hashValue;

    private String uuid;

    /**
     * Instantiates a new system user.
     */
    public SystemUser() {
    }

    /**
     * Instantiates a new system user.
     *
     * @param userName       the user name
     * @param firstName      the first name
     * @param lastName       the last name
     * @param email          the email
     * @param company        the company
     * @param contact        the contact
     * @param local          the local
     * @param password       the password
     * @param groups         the groups
     * @param profiles       the profiles
     * @param systemUserRole the system user role
     * @param enabled        the enabled
     */
    public SystemUser(final String userName, final String firstName, final String lastName, final String email, final String company, final String contact, final String local,
            final String password, final Set<Group> groups, final Set<ProductProfile> profiles, final SystemUserRole systemUserRole, final boolean enabled) {
        super();
        this.setUserName(userName);
        this.setFirstName(firstName);
        this.setLastName(lastName);
        this.setEmail(email);
        this.setCompany(company);
        this.setContact(contact);
        this.setLocal(local);
        this.setPassword(password);
        this.groups = groups;
        this.profiles = profiles;
        this.systemUserRole = systemUserRole;
        this.setEnabled(enabled);
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    public void setCustomerConfig(Boolean isCustomerConfig) {
        this.isCustomerConfig = isCustomerConfig;
    }

    public void setPrivate(boolean isPrivate) {
        this.isPrivate = isPrivate;
    }

    public void setDefault(boolean isDefault) {
        this.isDefault = isDefault;
    }

    /**
     * set the id.
     *
     */
    public void setId(long id) {
        this.id = id;
    }

    /**
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Gets the groups.
     *
     * @return the groups
     */
    public Set<Group> getGroups() {
        return this.groups;
    }

    /**
     * Sets the groups.
     *
     * @param group the new groups
     */
    public void setGroups(Set<Group> group) {
        this.groups = group;
    }

    /**
     * Gets the profiles.
     *
     * @return the profiles
     */
    public Set<ProductProfile> getProfiles() {
        return this.profiles;
    }

    /**
     * Sets the profiles.
     *
     * @param profiles the new profiles
     */
    public void setProfiles(Set<ProductProfile> profiles) {
        this.profiles = profiles;
    }

    /**
     * Gets the system user role.
     *
     * @return the system user role
     */
    public SystemUserRole getSystemUserRole() {
        return systemUserRole;
    }

    /**
     * Sets the system user role.
     *
     * @param systemUserRole the new system user role
     */
    public void setSystemUserRole(SystemUserRole systemUserRole) {
        this.systemUserRole = systemUserRole;
    }

    /**
     * Gets the checks if is customer config.
     *
     * @return the checks if is customer config
     */
    public Boolean getIsCustomerConfig() {
        return isCustomerConfig;
    }

    /**
     * Gets the checks if is private.
     *
     * @return the checks if is private
     */
    public boolean getIsPrivate() {
        return isPrivate;
    }

    /**
     * Gets the checks if is default.
     *
     * @return the checks if is default
     */
    public boolean getIsDefault() {
        return isDefault;
    }

    /**
     * Sets the hash value.
     *
     * @param userNameString the new hash value
     */
    public void setHashValue(String userNameString) {
        this.hashValue = HashValueUtility.setHashValue(userNameString);
    }

    public String getHashValue() {
        return hashValue;
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
