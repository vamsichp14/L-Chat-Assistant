package com.kpit.limas.service.controller;

import com.kpit.limas.dto.KeyResponse;
import com.kpit.limas.dto.ServerConfigDto;
import com.kpit.limas.service.api.IserverConfigService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import jakarta.transaction.Transactional.TxType;
import java.security.NoSuchAlgorithmException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class ServerConfigController.
 */
@RestController
@RequestMapping("/limas/api/config")
@OpenAPIDefinition(tags = {
    @Tag(name = "ServerConfig", description = "Operations pertaining to server configuration") })
@PreAuthorize("hasRole('ADMIN')") 
public class ServerConfigController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ServerConfigController.class);

    /** The server config service. */
    @Autowired
    IserverConfigService serverConfigService;

    /**
     * Creates the.
     *
     * @param config the config
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Transactional(value = TxType.REQUIRES_NEW)
    @Operation(summary = "Create server configuration")
    public ResponseEntity<ServerConfigDto> create(@RequestBody ServerConfigDto config) throws LimasException {
        // create email confi g
        final ServerConfigDto configDto = serverConfigService.create(config);
        return new ResponseEntity<>(configDto, HttpStatus.CREATED);
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all server configurations")
    public ResponseEntity<ServerConfigDto> findAll() {
        final ServerConfigDto configDto = serverConfigService.findAll();
        return new ResponseEntity<>(configDto, HttpStatus.OK);

    }

    /**
     * Update.
     *
     * @param serverConfigDto the server config dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update server configuration")
    public ResponseEntity<ServerConfigDto> update(@RequestBody ServerConfigDto serverConfigDto) throws LimasException {
        final ServerConfigDto configDto = serverConfigService.update(serverConfigDto);

        return new ResponseEntity<>(configDto, HttpStatus.OK);
    }
    
    /**
     * Generate symmetric key.
     *
     * @return the response entity
     */
    @GetMapping(value = "/keys/symmetric") 
    @Operation(summary = "Create Symeetric key and Store it on azure Key vault")
    public ResponseEntity<KeyResponse> generateSymmetricKey() {
        String symmetricKeyString = null;
        try {
            symmetricKeyString = serverConfigService.generateSymmetricKey();
            if (!symmetricKeyString.isEmpty()) {
                KeyResponse keyResponse = new KeyResponse(symmetricKeyString);
                return new ResponseEntity<>(keyResponse, HttpStatus.CREATED);
            }
        } catch (final NoSuchAlgorithmException e) {
            LOGGER.error("Exception while create symmetric key", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
