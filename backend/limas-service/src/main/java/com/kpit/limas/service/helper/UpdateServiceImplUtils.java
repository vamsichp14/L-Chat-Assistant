package com.kpit.limas.service.helper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.FeatureUpdatesDto;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.util.Optional;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class UpdateServiceImplUtils.
 */
@Component
public class UpdateServiceImplUtils {

    /**
     * Gets the feature update dto.
     *
     * @param updateDtoJson the update dto json
     * @return the feature update dto
     * @throws LimasException the limas exception
     */
    public FeatureUpdatesDto getFeatureUpdateDto(String updateDtoJson) throws LimasException {
        try {
            return new ObjectMapper().readValue(updateDtoJson, FeatureUpdatesDto.class);
        } catch (final IOException e) {
            throw new LimasException("Exception while parsing your request  {} " + e.getMessage(), e);
        }
    }

    /**
     * Gets the system user.
     *
     * @param systemUserService the system user service
     * @return the system user
     */
    public SystemUser getSystemUser(IsystemUserService systemUserService) {
        final String userName = SecurityContextHolder.getContext().getAuthentication().getName();
        return systemUserService.findByUserName(userName);
    }

    /**
     * Gets the file name.
     *
     * @param file the file
     * @return the file name
     */
    public String getFileName(MultipartFile file) {
        return Optional.ofNullable(file.getOriginalFilename()).orElse("");
    }

}
