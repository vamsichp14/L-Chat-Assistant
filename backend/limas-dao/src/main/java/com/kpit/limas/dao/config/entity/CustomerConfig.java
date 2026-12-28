package com.kpit.limas.dao.config.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.OneToMany;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * CustomerConfig is used in server import license.
 *
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class CustomerConfig {

    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @Column(unique = true)
    private String name;

    @Column(unique = true)
    private String serverHardwareId;

    @OneToMany(fetch = FetchType.EAGER) @JoinTable(name = "CUSTOMER_CONFIG_GROUP_JOIN", joinColumns = @JoinColumn(name = "CUSTOMER_CONFIG_ID"),
            inverseJoinColumns = @JoinColumn(name = "GROUP_ID"))
    private Set<Group> userGroups = new HashSet<>();

    @OneToMany(fetch = FetchType.EAGER, mappedBy = "customerConfig")
    private Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();

    private long systemUserId;

    private boolean isStandard = false;

    private boolean isHybrid = false;

    private boolean isFullLicense = false;

    // for MSSQL above 8000 it does not work
    @Column(columnDefinition = "longtext")
    private String customerLicense;
    
    private String uuid;
    
    public CustomerConfig() {
    }

    /**
    *CustomerConfig is paramitarised constructor.
    *
    *@param name is of string type.
    *@param serverHardwareId is of string type need to provide hardwareId.
    *@param userGroups is of hashset of usergroup.
    *@param standardLicenseConfigs is of hashset with object.
    *@param systemUserId for sys user id
    *
    */
    public CustomerConfig(final String name, final String serverHardwareId, final Set<Group> userGroups, final Set<StandardLicenseConfig> standardLicenseConfigs,
            final long systemUserId) {
        this.name = name;
        this.serverHardwareId = serverHardwareId;
        this.userGroups = userGroups;
        this.standardLicenseConfigs = standardLicenseConfigs;
        this.systemUserId = systemUserId;
    }

    public String getName() {
        return name;
    }

    public void setName(final String name) {
        this.name = name;
    }

    public String getServerHardwareId() {
        return serverHardwareId;
    }

    public void setServerHardwareId(final String serverHardwareId) {
        this.serverHardwareId = serverHardwareId;
    }

    public Set<Group> getUserGroups() {
        return this.userGroups;
    }

    public void setUserGroup(Set<Group> userGroups) {
        this.userGroups = userGroups;
    }

    public Set<StandardLicenseConfig> getStandardLicenseConfigs() {
        return standardLicenseConfigs;
    }

    public void setStandardLicenseConfigs(final Set<StandardLicenseConfig> standardLicenseConfigs) {
        this.standardLicenseConfigs = standardLicenseConfigs;
    }

    public long getSystemUserId() {
        return systemUserId;
    }

    public void setSystemUserId(long systemUserId) {
        this.systemUserId = systemUserId;
    }

    public boolean getIsStandard() {
        return isStandard;
    }

    public void setIsStandard(boolean isStandard) {
        this.isStandard = isStandard;
    }

    public boolean getIsHybrid() {
        return isHybrid;
    }

    public void setIsHybrid(boolean isHybrid) {
        this.isHybrid = isHybrid;
    }

    public boolean getIsFullLicense() {
        return isFullLicense;
    }

    public void setIsFullLicense(boolean isFullLicense) {
        this.isFullLicense = isFullLicense;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getCustomerLicense() {
        return customerLicense;
    }

    public void setCustomerLicense(String customerLicense) {
        this.customerLicense = customerLicense;
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
