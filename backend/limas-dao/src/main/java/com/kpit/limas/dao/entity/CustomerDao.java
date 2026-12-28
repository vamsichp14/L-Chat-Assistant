package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

/**
 * The Class CustomerDao.
 */
@AllArgsConstructor
@NoArgsConstructor
@MappedSuperclass
public class CustomerDao {

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getServerHardwareId() {
        return serverHardwareId;
    }

    public void setServerHardwareId(String serverHardwareId) {
        this.serverHardwareId = serverHardwareId;
    }

    @JsonProperty("isStandard")
    public boolean isStandard() {
        return isStandard;
    }

    public void setIsStandard(boolean isStandard) {
        this.isStandard = isStandard;
    }

    public String getCustomerLicense() {
        return customerLicense;
    }

    public void setCustomerLicense(String customerLicense) {
        this.customerLicense = customerLicense;
    }

    @JsonProperty("isHybrid")
    public boolean isHybrid() {
        return isHybrid;
    }

    @JsonProperty("isFullLicense")
    public boolean isFullLicense() {
        return isFullLicense;
    }

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The name. */
    @Column(unique = true)
    private String name;

    /** The server hardware id. */
    @Column(unique = true)
    private String serverHardwareId;

    /** The is standard. */
    @JsonProperty("isStandard")
    private boolean isStandard;

    /** The is hybrid. */
    @JsonProperty("isHybrid")
    private boolean isHybrid;

    /** The is full license. */
    @JsonProperty("isFullLicense")
    private boolean isFullLicense;

    public void setIsHybrid(boolean isHybrid) {
        this.isHybrid = isHybrid;
    }

    public void setIsFullLicense(boolean isFullLicense) {
        this.isFullLicense = isFullLicense;
    }

    /** The customer license. */
    // for MSSQL above 8000 it does not work
    @Column(columnDefinition = "longtext")
    private String customerLicense;
}
