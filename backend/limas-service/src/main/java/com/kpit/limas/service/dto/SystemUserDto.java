package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.LimasUserDao;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.SystemUserRole;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * The Class SystemUser.
 */
@NoArgsConstructor
@ToString
@Getter
@Setter
public class SystemUserDto extends LimasUserDao {
    
    /** The id. */
    private long id;

    /** The groups. */
    private Set<Group> groups = new HashSet<>();

    /** The profiles. */
    private Set<ProductProfile> profiles = new HashSet<>();

    /** The system user role. */
    private SystemUserRole systemUserRole;

    /** The is customer config. */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /** The is private. */
    private boolean isPrivate = false;

    /** The is default. */
    private boolean isDefault = false;
    
    private String uuid;

    /**
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }
    
    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
