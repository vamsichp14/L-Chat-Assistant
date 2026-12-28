package com.kpit.limas.service.controller;

import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.entity.KeyPairDto;
import com.kpit.limas.service.api.IkeyPairService;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class KeyPairController.
 */
@RestController
@RequestMapping("/limas/api/key")
@OpenAPIDefinition(tags = {
    @Tag(name = "KeyPair", description = "Operations pertaining to key pairs for encrypting data updates") })
@PreAuthorize("hasRole('ADMIN')")
public class KeyPairController {

    /** The key pair service. */
    @Autowired
    private IkeyPairService keyPairService;

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all key pairs")
    public ResponseEntity<List<KeyPair>> findAll() {
        List<KeyPair> keyPairs = keyPairService.findAll();
        return new ResponseEntity<>(keyPairs, HttpStatus.OK);
    }

    /**
     * Creates the.
     *
     * @param pairDto the pair
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Operation(summary = "Create a key pair")
    public ResponseEntity<KeyPairDto> create(@RequestBody KeyPairDto pairDto) throws LimasException {

        KeyPair keyPair = new KeyPair();
        keyPair.setActive(true);
        keyPair.setKeyUid(pairDto.getKeyUid());
        keyPair.setName(pairDto.getName());
        keyPair.setProvateKey(pairDto.getPrivateKey());
        keyPair.setPublicKey(pairDto.getPublicKey());

        if (0 != keyPair.getId()) {
            return new ResponseEntity<>(HttpStatus.CONFLICT);
        }
        KeyPair keyPairs = keyPairService.save(keyPair);
        KeyPairDto keyPairDto = generateKeyPairDto(keyPairs);
        return new ResponseEntity<>(keyPairDto, HttpStatus.CREATED);
    }

    private KeyPairDto generateKeyPairDto(KeyPair keyPairs) {
        KeyPairDto keyPairDto = new KeyPairDto();
        keyPairDto.setId(keyPairs.getId());
        keyPairDto.setKeyUid(keyPairs.getKeyUid());
        keyPairDto.setName(keyPairs.getName());
        keyPairDto.setPrivateKey(keyPairs.getPrivateKey());
        keyPairDto.setPublicKey(keyPairs.getPublicKey());
        return keyPairDto;
    }
}
