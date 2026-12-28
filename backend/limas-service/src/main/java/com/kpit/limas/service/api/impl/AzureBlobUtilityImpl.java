package com.kpit.limas.service.api.impl;

import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClient;
import com.azure.storage.blob.models.BlobStorageException;
import com.azure.storage.blob.sas.BlobSasPermission;
import com.azure.storage.blob.sas.BlobServiceSasSignatureValues;
import com.azure.storage.common.sas.SasProtocol;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.api.AzureBlobUtility;
import com.kpit.limas.service.exception.LimasException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class AzureBlobUtilityImpl.
 */
@Service
public class AzureBlobUtilityImpl implements AzureBlobUtility {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(AzureBlobUtilityImpl.class);
    private static final int HTTP_NOT_FOUND = 404;
    
    /** The azure storage cdn url. */
    @Value("${azure.storage.cdn.url}")
    private  String azureStorageCdnUrl;

    /** The use single container. */
    @Value("${azure.storage.use.single.container}")
    private boolean useSingleContainer;

    /** The single container name. */
    @Value("${azure.storage.container.name}")
    private String singleContainerName;
    
    /** The blob service client. */
    @Autowired
    private BlobServiceClient blobServiceClient;

    /**
     * Gets the blob url.
     *
     * @param dto the dto
     * @return the blob url
     * @throws LimasException the limas exception
     */
    
    @Override
    public String getBlobUrl(UpdateDto dto) throws LimasException {
        final String containerName = getContainerName(dto.getFeatureId());
        final String blobName = createBlobName(dto.getFeatureId(), dto.getFeatureVersion());

        var containerClient = blobServiceClient.getBlobContainerClient(containerName);
        if (!containerClient.exists()) {
            throw new LimasException("Container '" + containerName + "' is not present.");
        }

        var blobClient = containerClient.getBlobClient(blobName);
        // Prefer getProperties() to avoid TOCTOU; you can keep exists() if you like
        try {
            blobClient.getProperties(); // throws if not found
        } catch (BlobStorageException ex) {
            if (ex.getStatusCode() == HTTP_NOT_FOUND) {
                throw new LimasException("Blob '" + blobName + "' is not present in container '" + containerName + "'.", ex);
            }
            throw ex;
        }

        // Read-only SAS for 1 hour
        OffsetDateTime expiry = OffsetDateTime.now(ZoneOffset.UTC).plusHours(1);
        BlobSasPermission perm = new BlobSasPermission().setReadPermission(true);

        BlobServiceSasSignatureValues sasValues = new BlobServiceSasSignatureValues(expiry, perm)
                .setStartTime(OffsetDateTime.now(ZoneOffset.UTC)) // optional: reduce clock skew issues
                .setProtocol(SasProtocol.HTTPS_ONLY)              // optional: enforce HTTPS
                .setContentDisposition(null)                      // optional: set download filename
                .setContentType(null);                            // optional: set content-type

        String sasToken = blobClient.generateSas(sasValues);

        // Option B: Use CDN URL (ensure CDN forwards query strings and origin path matches)
        var baseUrl = String.format("%s/%s/%s", azureStorageCdnUrl, containerName, blobName);

        // IMPORTANT: Use '&', not '&amp;'
        long cacheBuster = OffsetDateTime.now(ZoneOffset.UTC).toEpochSecond();
        return baseUrl + "?" + sasToken + "&v=" + cacheBuster;
    }

    /**
     * Validate and upload file.
     *
     * @param multipartFile the multipart file
     * @param featureId the feature id
     * @param featureVersion the feature version
     * @return the string
     * @throws LimasException the limas exception
     */
    @Override
    public String validateAndUploadFile(MultipartFile multipartFile, String featureId, String featureVersion) throws LimasException {
        String containerName = getContainerName(featureId);
        BlobContainerClient containerClient = getOrCreateContainer(containerName);
        return uploadFileToBlob(containerClient, multipartFile, createBlobName(featureId, featureVersion));
    }

    /**
     * Creates the blob name.
     *
     * @param featureId the feature id
     * @param featureVersion the feature version
     * @return the string
     */
    private String createBlobName(String featureId, String featureVersion) {
        return featureId + "-" + featureVersion + ".zip";
    }

    /**
     * Upload file to blob.
     *
     * @param containerClient the container client
     * @param multipartFile the multipart file
     * @param blobName the blob name
     * @return the string
     * @throws LimasException the limas exception
     */
    private String uploadFileToBlob(BlobContainerClient containerClient, MultipartFile multipartFile, String blobName) throws LimasException {
        logger.debug("Uploading blob to Azure Blob Storage: {}. Container: {}", blobName, containerClient.getBlobContainerName());
        var blobClient = containerClient.getBlobClient(blobName);
        if (Boolean.TRUE.equals(blobClient.exists())) {
            blobClient.delete();
        }
        try (var inputStream = multipartFile.getInputStream()) {
            blobClient.upload(inputStream, multipartFile.getSize(), true);
            return "File uploaded successfully: " + multipartFile.getOriginalFilename();
        } catch (Exception e) {
            throw new LimasException("File upload failed: " + e.getMessage(), e);
        }
    }

    /**
     * Gets the container name.
     *
     * @param featureId the feature id
     * @return the container name
     */
    private String getContainerName(String featureId) {
        return useSingleContainer ? singleContainerName : getDynamicContainerName(featureId);
    }

    /**
     * Gets the dynamic container name.
     *
     * @param fileName the file name
     * @return the dynamic container name
     */
    private String getDynamicContainerName(String fileName) {
        return fileName.replaceAll("[`~!@#$%^&*()_|+\\-=?;:'\",.<>\\{\\}\\[\\]\\\\\\/]", "-").toLowerCase(Locale.ROOT);
    }

    /**
     * Gets the or create container.
     *
     * @param containerName the container name
     * @return the or create container
     */
    private BlobContainerClient getOrCreateContainer(String containerName) {
        logger.debug("Creating blob container named: {}", containerName);
        var blobContainerClient = blobServiceClient.getBlobContainerClient(containerName);
        if (!blobContainerClient.exists()) {
            blobContainerClient.create();
        }
        return blobContainerClient;
    }

    /**
     * Delete blob.
     *
     * @param featureId the feature id
     * @param featureVersison the feature versison
     * @return the string
     * @throws LimasException the limas exception
     */
    @Override
    public String deleteBlob(String featureId, String featureVersison) throws LimasException {
        String containerName = getContainerName(featureId);
        var blobContainerClient = blobServiceClient.getBlobContainerClient(containerName);
        if (Boolean.FALSE.equals(blobContainerClient.exists())) {
            throw new LimasException("Container '" + containerName + "' is not present.");
        }
        String blobName = createBlobName(featureId, featureVersison);
        var blobClient = blobContainerClient.getBlobClient(blobName);
        try {
            blobClient.deleteIfExists();
            logger.debug("File deleted from Azure Blob Storage for feature {} and {}", featureId, featureVersison);
            return "Blob deleted successfully " + blobName;
        } catch (Exception e) {
            throw new LimasException("Error deleting file from Azure Blob Storage for feature " + featureId + ": " + e.getMessage(), e);
        }
    }

}
