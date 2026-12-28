package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Date;

/**
 * Lightweight response DTO for GET /limas/api/slconfig.
 * Contains only scalar fields and shallow references, avoiding
 * Hibernate lazy-proxy traversal during Jackson serialization.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class StandardLicenseConfigListDto {

    private long id;
    private long versionId;
    private boolean enabled;
    private Date expirationDate;
    private Date maintenanceDate;
    private Date createdDate;
    private Date modifiedDate;
    private int numberOfLicenses;
    private int numberOfOccupiedLicenses;
    private Boolean isCustomerConfig;
    private ProductProfileRef productProfile;
    private ProfileRoleRef profileRole;

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }

    public long getVersionId() { return versionId; }
    public void setVersionId(long versionId) { this.versionId = versionId; }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public Date getExpirationDate() { return expirationDate; }
    public void setExpirationDate(Date expirationDate) { this.expirationDate = expirationDate; }

    public Date getMaintenanceDate() { return maintenanceDate; }
    public void setMaintenanceDate(Date maintenanceDate) { this.maintenanceDate = maintenanceDate; }

    public Date getCreatedDate() { return createdDate; }
    public void setCreatedDate(Date createdDate) { this.createdDate = createdDate; }

    public Date getModifiedDate() { return modifiedDate; }
    public void setModifiedDate(Date modifiedDate) { this.modifiedDate = modifiedDate; }

    public int getNumberOfLicenses() { return numberOfLicenses; }
    public void setNumberOfLicenses(int numberOfLicenses) { this.numberOfLicenses = numberOfLicenses; }

    public int getNumberOfOccupiedLicenses() { return numberOfOccupiedLicenses; }
    public void setNumberOfOccupiedLicenses(int numberOfOccupiedLicenses) { this.numberOfOccupiedLicenses = numberOfOccupiedLicenses; }

    public Boolean getIsCustomerConfig() { return isCustomerConfig; }
    public void setIsCustomerConfig(Boolean isCustomerConfig) { this.isCustomerConfig = isCustomerConfig; }

    public ProductProfileRef getProductProfile() { return productProfile; }
    public void setProductProfile(ProductProfileRef productProfile) { this.productProfile = productProfile; }

    public ProfileRoleRef getProfileRole() { return profileRole; }
    public void setProfileRole(ProfileRoleRef profileRole) { this.profileRole = profileRole; }

    // ---- shallow references (same shape as UserListDto) --------------

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class ProductProfileRef {
        private long id;
        private String name;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class ProfileRoleRef {
        private long id;
        private String name;
        private int value;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public int getValue() { return value; }
        public void setValue(int value) { this.value = value; }
    }
}