package com.kpit.limas.service;

import com.azure.storage.blob.BlobServiceClient;
import com.azure.storage.blob.BlobServiceClientBuilder;
import com.azure.storage.common.StorageSharedKeyCredential;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * The Class AzureStorageConfig.
 */
@Configuration
public class AzureStorageConfig {
    
    @Value("${azure.storage.account.name}")
    private String accountName;
    
    @Value("${azure.storage.account.key}")
    private String accountKey;
       
    /**
     * Blob service client.
     *
     * @return the blob service client
     */
    @Bean
    public BlobServiceClient blobServiceClient() {
        var endpoint = String.format(Locale.ROOT, "https://%s.blob.core.windows.net", accountName);
        var credential = new StorageSharedKeyCredential(accountName, accountKey);
        return new BlobServiceClientBuilder().endpoint(endpoint).credential(credential).buildClient();
    }
}
