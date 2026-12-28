package com.kpit.limas.service.service;

import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClient;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.api.impl.AzureBlobUtilityImpl;
import com.kpit.limas.service.exception.LimasException;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class AzureBlobUtilityImplTest.
 */
class AzureBlobUtilityImplTest {
    
    @Mock
    private BlobServiceClient blobServiceClient;

    @Mock
    BlobContainerClient blobContainerClient;

    @InjectMocks
    private AzureBlobUtilityImpl azureBlobUtilityImpl;

    private String featureId = "com.test.upload";
    private String featureVersion = "1.0.0";
    private String blobName = featureId + "-" + featureVersion + ".zip";
    private String sasToken = "sastoken";
    private UpdateDto updateDto;

    @BeforeEach
    void setup() {
        azureBlobUtilityImpl = new AzureBlobUtilityImpl();
        ReflectionTestUtils.setField(azureBlobUtilityImpl, "azureStorageCdnUrl", "https://cdn.example.com");
        MockitoAnnotations.initMocks(this);
        updateDto = new UpdateDto();
        updateDto.setFeatureId(featureId);
        updateDto.setFeatureVersion(featureVersion);
        when(blobServiceClient.getBlobContainerClient(anyString())).thenReturn(blobContainerClient);
        BlobClient blobClient = Mockito.mock(BlobClient.class);
        when(blobContainerClient.getBlobClient(anyString())).thenReturn(blobClient);
        when(blobClient.generateSas(any())).thenReturn(sasToken);
    }

    @Test
    void testGetBlobUrl() throws LimasException {
        when(blobContainerClient.exists()).thenReturn(true);
        when(blobContainerClient.getBlobClient(anyString())).thenReturn(Mockito.mock(BlobClient.class));
        BlobClient blobClient = Mockito.mock(BlobClient.class);
        when(blobClient.generateSas(any())).thenReturn(sasToken);
        when(blobContainerClient.getBlobClient(blobName)).thenReturn(blobClient);
        when(blobClient.exists()).thenReturn(true);
        String result = azureBlobUtilityImpl.getBlobUrl(updateDto);
        assertNotNull(result);
    }

    @Test
    void testGetBlobUrlContainerException() {
        when(blobContainerClient.exists()).thenReturn(false);
        assertThrows(LimasException.class, () ->  azureBlobUtilityImpl.getBlobUrl(updateDto));
    }

    @Test
    void testValidateAndUploadFile() throws LimasException {
        MultipartFile multipartFile = new MockMultipartFile("file", "com.test.upload-1.0.0.zip", "application/zip", "Test file".getBytes(StandardCharsets.UTF_8));
        String result = azureBlobUtilityImpl.validateAndUploadFile(multipartFile, featureId, featureVersion);
        assertEquals("File uploaded successfully: com.test.upload-1.0.0.zip", result);
    }
    
    @Test
    void testDeleteBlob() throws LimasException {
        when(blobServiceClient.getBlobContainerClient(anyString())).thenReturn(blobContainerClient);
        when(blobContainerClient.exists()).thenReturn(true);
        String result = azureBlobUtilityImpl.deleteBlob(featureId, featureVersion);
        assertEquals("Blob deleted successfully com.test.upload-1.0.0.zip", result);
    }
    
    @Test
    void testDeleteBlobContainer() throws LimasException {
        when(blobServiceClient.getBlobContainerClient(anyString())).thenReturn(blobContainerClient);
        assertThrows(LimasException.class, () ->  azureBlobUtilityImpl.deleteBlob(featureId, featureVersion));
    }
}
