package com.kpit.limas.service.enc;

import static org.junit.Assert.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.azure.security.keyvault.secrets.SecretClient;
import com.azure.security.keyvault.secrets.models.KeyVaultSecret;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * The Class AzureUtilityTest.
 */
@ExtendWith(MockitoExtension.class)
@SuppressFBWarnings(value = "NM_CONFUSING", justification = "Method names are intentionally similar for API consistency")
class AzureUtilityTest {

    /** Mocked Azure Key-Vault client. */
    @Mock
    private SecretClient mockSecretClient;

    /** Instance under test. */
    private AzureUtility azureUtility;

    /*
     * to inject the mock:
     * -------------------------------------------------------------- a) Using the
     * constructor (preferred): azureUtility = new AzureUtility(
     * "https://example-vault.vault.azure.net", "dummy-managed-identity-id",
     * mockSecretClient);
     *
     * b) Using the legacy setter (kept for compatibility):
     */
    @BeforeEach
    void setup() {
        MockitoAnnotations.openMocks(this);
        mockSecretClient = mock(SecretClient.class);
        azureUtility = new AzureUtility(); 
        azureUtility.setAzureVault("https://example-vault.vault.azure.net");
        azureUtility.setSecretClient(mockSecretClient); // inject mock
    }

    @Test
    void testLoadKeyFromKeyVault() {
        // --------- arrange ----------
        KeyVaultSecret secret = mock(KeyVaultSecret.class);
        when(mockSecretClient.getSecret(anyString())).thenReturn(secret);
        when(secret.getValue()).thenReturn("8V343m0CYzigfadrpQe2o7tkSj5l8DNj");

        // --------- act ----------
        String actual = azureUtility.loadKeyFromKeyVault("my-key-name");

        // --------- assert ----------
        assertEquals("8V343m0CYzigfadrpQe2o7tkSj5l8DNj", actual);
        verify(mockSecretClient).getSecret("my-key-name");
    }

    @Test
    void testStoreKeyInKeyVault() {
        // --------- arrange ----------
        KeyVaultSecret returned = mock(KeyVaultSecret.class);
        when(mockSecretClient.setSecret(any(KeyVaultSecret.class))).thenReturn(returned);

        SecretKey secretKey = new SecretKeySpec("secret-key".getBytes(StandardCharsets.UTF_8), "AES");

        // --------- act ----------
        azureUtility.storeKeyInKeyVault(secretKey, "my-key-name");

        // --------- assert ----------
        verify(mockSecretClient).setSecret(argThat(kv -> {
            // name must match
            if (!"my-key-name".equals(kv.getName())) {
                return false;
            }
            // value must be Base64 of the raw key bytes
            String expectedBase64 = java.util.Base64.getEncoder().encodeToString(secretKey.getEncoded());
            return expectedBase64.equals(kv.getValue());
        }));
    }
}