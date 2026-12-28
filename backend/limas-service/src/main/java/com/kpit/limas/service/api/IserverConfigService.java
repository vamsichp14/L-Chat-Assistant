package com.kpit.limas.service.api;

import com.kpit.limas.dto.ServerConfigDto;
import com.kpit.limas.service.exception.LimasException;
import java.security.NoSuchAlgorithmException;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * The Interface IServerConfigService.
 */
public interface IserverConfigService {

    /**
     * Creates the.
     *
     * @param config the config
     * @return the server config dto
     * @throws LimasException the limas exception
     */
    ServerConfigDto create(ServerConfigDto config) throws LimasException;

    /**
     * Find all.
     *
     * @return the server config dto
     */
    ServerConfigDto findAll();

    /**
     * Update.
     *
     * @param serverConfigDto the server config dto
     * @return the server config dto
     * @throws LimasException the limas exception
     */
    ServerConfigDto update(@RequestBody ServerConfigDto serverConfigDto) throws LimasException;
    
    /**
     * Generate symmetric key.
     *
     * @return the string
     * @throws NoSuchAlgorithmException the no such algorithm exception
     */
    String generateSymmetricKey() throws NoSuchAlgorithmException;
}
