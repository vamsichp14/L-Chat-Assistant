package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.UserProfileRoleMappingDto;
import com.kpit.limas.service.api.IlimasConnectorService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class LimasConnectorController.
 */
@RestController
@RequestMapping("/limas/api/connector")
@OpenAPIDefinition(tags = {
    @Tag(name = "LimasConnector", description = "Operations pertaining to connector") })
public class LimasConnectorController {

    /** The Constant LOGGER. */
    private static final  Logger LOGGER = LoggerFactory.getLogger(LimasConnectorController.class);

    /** The limas connector service. */
    @Autowired
    private IlimasConnectorService limasConnectorService;

    /** The is connector sync enabled. */
    @Value("${limas.conector.data.sync.enabled}")
    private boolean isConnectorSyncEnabled;

    /**
     * Update user profile roles.
     *
     * @param userProfileRoleMapping the user profile role mapping
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/rolemgmt")
    public ResponseEntity<User> updateUserProfileRoles(final @RequestBody UserProfileRoleMappingDto userProfileRoleMapping)
            throws LimasException {
        LOGGER.info("PUT request received for updating profile roles");
        try {
            User user = null;
            ResponseEntity<?> responseEntity = limasConnectorService
                    .updateUserProfileRoleInConnector(userProfileRoleMapping);
            if (responseEntity.getStatusCode() == HttpStatus.OK) {
                user = limasConnectorService.updateUserProfileRolesInLimas(userProfileRoleMapping);
            }
            return new ResponseEntity<>(user, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Gets the connector sync enabled status.
     *
     * @return the connector sync enabled status
     */
    @GetMapping("/status")
    public ResponseEntity<String> getConnectorSyncEnabledStatus() {
        return new ResponseEntity<>("{\"status\":" + isConnectorSyncEnabled + "}", HttpStatus.OK);
    }
}
