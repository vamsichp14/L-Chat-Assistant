package com.kpit.limas.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * ProfileAuthorizationDto mechanism for DTO used for ProfileAuthorization.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ProfileAuthorizationDto {
    /** The id. */
    private long id;

    /** The product profile id. */
    private long productProfileId;
    
    /** The profile role id. */
    private long profileRoleId;
    
    /** The feature id. */
    private long featureId;
    
    /** The feature version id. */
    private long featureVersionId;
    
    /** The access level id. */
    private long accessLevelId;

    /**
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }


}
