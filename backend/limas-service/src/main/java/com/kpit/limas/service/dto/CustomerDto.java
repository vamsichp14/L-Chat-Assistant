package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.CustomerDao;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import java.util.HashSet;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class Customer entity.
 *
 * @author amodm1
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class CustomerDto extends CustomerDao {

    private Set<Group> userGroups = new HashSet<>();

    private Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();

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
    public CustomerDto(final String name, final String serverHardwareId, final Set<Group> userGroup,
            final Set<StandardLicenseConfig> standardLicenseConfigs, final SystemUser systemUser) {
        this.setName(name);
        this.setServerHardwareId(serverHardwareId);
        this.standardLicenseConfigs = standardLicenseConfigs;
        this.userGroups = userGroup;
        this.systemUser = systemUser;
    }
}
