package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.LicenseConfigDao;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * The Class StandardLicenseConfig.
 */

@NoArgsConstructor
@ToString
@Getter
@Setter
public class StandardLicenseConfigDto extends LicenseConfigDao {

    /** The customer. */
    private Customer customer;

    /** The product profile. */
    private ProductProfile productProfile;

    /** The profile role. */
    private ProfileRole profileRole;

    /** The system user. */
    private SystemUser systemUser;
    
    private String uuid;

    /**
     * Default value is false. This value is set while exporting license
     */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /**
     * Checks if is customer config.
     *
     * @return true, if is customer config
     */
    public Boolean isCustomerConfig() {
        return isCustomerConfig;
    }

    /**
     * Sets the customer config.
     *
     * @param isCustomerConfig the new customer config
     */
    public void setCustomerConfig(Boolean isCustomerConfig) {
        this.isCustomerConfig = isCustomerConfig;
    }
    
    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }
}
