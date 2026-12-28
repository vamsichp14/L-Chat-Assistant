package com.kpit.limas.service.api;

import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.exception.LimasException;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Interface AzureBlobUtility.
 */
public interface AzureBlobUtility {
    
    /**
     * Gets the blob url.
     *
     * @param dto the dto
     * @return the blob url
     * @throws LimasException the limas exception
     */
    String getBlobUrl(UpdateDto dto) throws LimasException;

    /**
     * Validate and upload file.
     *
     * @param multipartFile the multipart file
     * @param featureId the feature id
     * @param featureVersion the feature version
     * @return the string
     * @throws LimasException the limas exception
     */
    String validateAndUploadFile(MultipartFile multipartFile, String featureId, String featureVersion) throws LimasException;

    /**
     * Delete blob.
     *
     * @param featureId the feature id
     * @param featureVersison the feature versison
     * @return the string
     * @throws LimasException the limas exception
     */
    String deleteBlob(String featureId, String featureVersison) throws LimasException;

}
