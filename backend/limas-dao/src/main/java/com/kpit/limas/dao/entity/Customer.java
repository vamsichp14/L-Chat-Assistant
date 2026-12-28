package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import java.util.HashSet;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

/**
 * The Class Customer entity.
 *
 * @author amodm1
 */
@AllArgsConstructor
@NoArgsConstructor
@Entity
public class Customer extends CustomerDao {

    public Set<Group> getUserGroups() {
        return userGroups;
    }

    public void setUserGroups(Set<Group> userGroups) {
        this.userGroups = userGroups;
    }

    public Set<StandardLicenseConfig> getStandardLicenseConfigs() {
        return standardLicenseConfigs;
    }

    public void setStandardLicenseConfigs(Set<StandardLicenseConfig> standardLicenseConfigs) {
        this.standardLicenseConfigs = standardLicenseConfigs;
    }

    public SystemUser getSystemUser() {
        return systemUser;
    }

    public void setSystemUser(SystemUser systemUser) {
        this.systemUser = systemUser;
    }

    @JsonProperty("isManipulated")
    public boolean isManipulated() {
        return isManipulated;
    }

    @JsonProperty("isManipulated")
    public void setIsManipulated(boolean isManipulated) {
        this.isManipulated = isManipulated;
    }

    /** The user group. */
    @OneToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "CUSTOMER_GROUP_JOIN", joinColumns = @JoinColumn(name = "CUSTOMER_ID"), inverseJoinColumns = @JoinColumn(name = "GROUP_ID"))
    private Set<Group> userGroups = new HashSet<>();

    /** The standard license configs. */
    @OneToMany(fetch = FetchType.LAZY, mappedBy = "customer")
    private Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();

    /** The system user. */
    @OneToOne(fetch = FetchType.LAZY, optional = true)
    private SystemUser systemUser;

    /** The is manipulated. */
    @JsonProperty("isManipulated")
    private boolean isManipulated = false;

    /**
     * Instantiates a new customer.
     *
     * @param name                   the name
     * @param serverHardwareId       the server hardware id
     * @param userGroup              the user group
     * @param standardLicenseConfigs the standard license configs
     * @param systemUser             the system user
     */
    public Customer(final String name, final String serverHardwareId, final Set<Group> userGroup,
            final Set<StandardLicenseConfig> standardLicenseConfigs, final SystemUser systemUser) {
        this.setName(name);
        this.setServerHardwareId(serverHardwareId);
        this.standardLicenseConfigs = standardLicenseConfigs;
        this.userGroups = userGroup;
        this.systemUser = systemUser;
    }
}
