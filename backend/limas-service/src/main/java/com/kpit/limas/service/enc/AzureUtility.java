package com.kpit.limas.service.enc;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.security.keyvault.secrets.SecretClient;
import com.azure.security.keyvault.secrets.SecretClientBuilder;
import com.azure.security.keyvault.secrets.models.KeyVaultSecret;
import java.util.Base64;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.ObjectUtils;

/**
 * The Class AzureUtility.
 */
@Service
public class AzureUtility {
    /** The secret client. */
    SecretClient secretClient;
    
    /** The azure vault. */
    @Value("${azure.key.vault.url}")
    private String azureVault;
    
    /** The aks managed identity client id. */
    @Value("${aks.managed.identity.client.id}")
    private String aksManagedIdentityClientId;
    
    /** The lock. */
    private final Object lock = new Object();
    
    /**
     * Instantiates a new azure utility.
     */
    public AzureUtility() {
        // Spring will inject the @Value fields and call the lazy-init later.
    }
    
    /**
     * Instantiates a new azure utility.
     *
     * @param azureVault the azure vault
     * @param aksManagedIdentityClientId the aks managed identity client id
     * @param secretClient the secret client
     */
    public AzureUtility(String azureVault, String aksManagedIdentityClientId, SecretClient secretClient) {
        this.azureVault = azureVault;
        this.aksManagedIdentityClientId = aksManagedIdentityClientId;
        this.secretClient = secretClient;
    }

    /**
     * Sets the azure vault.
     *
     * @param azureVault the new azure vault
     */
    public void setAzureVault(String azureVault) {
        synchronized (lock) {
            this.azureVault = azureVault;
        }

    }
    
    /**
     * Gets the secret client.
     *
     * @return the secret client
     */
    protected SecretClient createSecretClient() {
        return new SecretClientBuilder().vaultUrl(azureVault).credential(new DefaultAzureCredentialBuilder().managedIdentityClientId(aksManagedIdentityClientId) // add this line
                .build()).buildClient();
    }

    /**
     * Load key from key vault.
     *
     * @param keyName the key name
     * @return the string
     */
    public String loadKeyFromKeyVault(String keyName) {
        synchronized (lock) {
            if (ObjectUtils.isEmpty(secretClient)) {
                secretClient = createSecretClient();
            }
            return secretClient.getSecret(keyName).getValue();
        }
    }
    
   
    /**
     * Store key in key vault.
     *
     * @param secretKey the secret key
     * @param keyName the key name
     */
    public void storeKeyInKeyVault(SecretKey secretKey, String keyName) {
        synchronized (lock) {
            if (ObjectUtils.isEmpty(secretClient)) {
                secretClient = createSecretClient();
            }
            byte[] keyBytes = secretKey.getEncoded();
            var keyBase64 = Base64.getEncoder().encodeToString(keyBytes);
            secretClient.setSecret(new KeyVaultSecret(keyName, keyBase64));
        }
    }

    /**
     * Sets the secret client.
     *
     * @param secretClient the new secret client
     */
    // This method is for mocking purposes only
    public void setSecretClient(SecretClient secretClient) {
        synchronized (lock) {
            this.secretClient = secretClient;
        }
    }

}
