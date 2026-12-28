package com.kpit.limas.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Instantiates a new customer config dto.
 *
 * @param id                     the id
 * @param name                   the name
 * @param serverHardwareId       the server hardware id
 * @param userGroups             the user groups
 * @param standardLicenseConfigs the standard license configs
 * @param systemUserId           the system user id
 * @param isStandard             the is standard
 * @param isHybrid               the is hybrid
 * @param isFullLicense          the is full license
 * @param customerLicense        the customer license
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class CustomerConfigDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /** The server hardware id. */
    private String serverHardwareId;

    /** The user groups. */
    private Set<Group> userGroups = new HashSet<>();

    /** The standard license configs. */
    private Set<StandardLicenseConfig> standardLicenseConfigs = new HashSet<>();

    /** The system user id. */
    private long systemUserId;

    /** The is standard. */
    @JsonProperty("isStandard")
    private boolean isStandard = false;

    /** The is hybrid. */
    @JsonProperty("isHybrid")
    private boolean isHybrid = false;

    /** The is full license. */
    @JsonProperty("isFullLicense")
    private boolean isFullLicense = false;

    /** The customer license. */
    private String customerLicense;

    private String uuid;

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }
}
