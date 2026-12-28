package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.UserProfileRoleMappingDto;
import com.kpit.limas.service.exception.LimasException;
import org.springframework.http.ResponseEntity;

/**
 * The Interface ILimasConnectorService.
 */
public interface IlimasConnectorService {

    /**
     * Update user profile role in connector.
     *
     * @param userProfileRoleMapping the user profile role mapping
     * @return the response entity
     * @throws LimasException the limas exception
     */
    ResponseEntity<UserProfileRoleMappingDto> updateUserProfileRoleInConnector(final UserProfileRoleMappingDto userProfileRoleMapping)
            throws LimasException;

    /**
     * Update U ser profile roles in limas.
     *
     * @param userProfileRoleMapping the user profile role mapping
     * @return the user
     * @throws LimasException the limas exception
     */
    User updateUserProfileRolesInLimas(final UserProfileRoleMappingDto userProfileRoleMapping) throws LimasException;
}
