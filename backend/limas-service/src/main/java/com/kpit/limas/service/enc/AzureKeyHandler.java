package com.kpit.limas.service.enc;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.security.keyvault.keys.KeyClient;
import com.azure.security.keyvault.keys.KeyClientBuilder;
import com.azure.security.keyvault.keys.cryptography.CryptographyClientBuilder;
import com.azure.security.keyvault.keys.cryptography.models.SignatureAlgorithm;
import com.azure.security.keyvault.keys.models.KeyVaultKey;
import com.azure.security.keyvault.secrets.SecretClient;
import com.azure.security.keyvault.secrets.SecretClientBuilder;
import com.azure.security.keyvault.secrets.models.KeyVaultSecret;
import com.kpit.limas.service.exception.LimasException;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.PublicKey;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * Handles interactions with Azure Key Vault for encryption operations.
 */
public class AzureKeyHandler implements CustomKeyHandler {

    /** The acme account public key. */
    private String acmeAccountPublicKeyname;

    /** The acme account private key. */
    private String acmeAccountPrivateKeyname;

    /** The azure key vault url. */
    private String azureKeyVaultUrl;

    /** The azure key name. */
    private String azureKeyName;

    @Autowired
    private CyberSecurityUtils cyberSecurityUtils;

    /**
     * Instantiates a new azure key handler.
     *
     * @param acmeAccountPublicKeyname the acme account public keyname
     * @param acmeAccountPrivateKeyname the acme account private keyname
     * @param azureKeyVaultUrl the azure key vault url
     * @param azureKeyName the azure key name
     */
    public AzureKeyHandler(String acmeAccountPublicKeyname, String acmeAccountPrivateKeyname, String azureKeyVaultUrl, String azureKeyName) {
        super();
        this.acmeAccountPublicKeyname = acmeAccountPublicKeyname;
        this.acmeAccountPrivateKeyname = acmeAccountPrivateKeyname;
        this.azureKeyVaultUrl = azureKeyVaultUrl;
        this.azureKeyName = azureKeyName;
    }


    /**
     * Gets the public key.
     *
     * @return the public key
     * @throws LimasException the limas exception
     */
    @Override
    public PublicKey getPublicKey() throws LimasException {
        var keyVaultKey = getKeyVaultKey();
        var jsonWebKey = keyVaultKey.getKey();
        var keyPair = jsonWebKey.toRsa();
        return keyPair.getPublic();
    }

    /**
     * Generate signature.
     *
     * @param dataToSign the data to sign
     * @return the byte[]
     * @throws LimasException the limas exception
     */
    @Override
    public byte[] generateSignature(byte[] dataToSign) throws LimasException {
        var keyVaultKey = getKeyVaultKey();
        var cryptographyClient = new CryptographyClientBuilder().keyIdentifier(keyVaultKey.getId()).credential(new DefaultAzureCredentialBuilder().build())
                .buildClient();
        var signResult = cryptographyClient.signData(SignatureAlgorithm.RS256, dataToSign);
        return signResult.getSignature();
    }

    /**
     * Gets the key vault key.
     *
     * @return the key vault key
     */
    private KeyVaultKey getKeyVaultKey() {
        KeyClient keyClient;
        keyClient = new KeyClientBuilder().vaultUrl(azureKeyVaultUrl).credential(new DefaultAzureCredentialBuilder().build()).buildClient();
        return keyClient.getKey(azureKeyName);
    }

    /**
     * Gets the key pair.
     *
     * @return the key pair
     * @throws LimasException the limas exception
     */
    @Override
    public KeyPair getKeyPair() throws LimasException {      
        var secretClient = getSecretClient();
        KeyVaultSecret retrievedPublicSecret = secretClient.getSecret(acmeAccountPublicKeyname);
        KeyVaultSecret retrievedPrivateSecret = secretClient.getSecret(acmeAccountPrivateKeyname);
        return cyberSecurityUtils.stringToKeyPair(retrievedPrivateSecret.getValue(), retrievedPublicSecret.getValue());
    }

    /**
     * Store key pair.
     *
     * @param keyPair the key pair
     * @return the key pair
     */
    @Override
    public KeyPair storeKeyPair(KeyPair keyPair) {
        var secretClient = getSecretClient();
        byte[] bytePublicKey = keyPair.getPublic().getEncoded();
        var strPublicKey = Base64.getEncoder().encodeToString(bytePublicKey);
        secretClient.setSecret(new KeyVaultSecret(acmeAccountPublicKeyname, strPublicKey));
        byte[] bytePrivateKey = keyPair.getPrivate().getEncoded();
        var strPrivateKey = Base64.getEncoder().encodeToString(bytePrivateKey);
        secretClient.setSecret(new KeyVaultSecret(acmeAccountPrivateKeyname, strPrivateKey));
        return keyPair;
    }
    
    /**
     * Read pem cert.
     *
     * @param cf the cf
     * @param secretName the secret name
     * @return the java.security.cert. certificate
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws CertificateException the certificate exception
     */
    @Override
    public java.security.cert.Certificate readPemCert(CertificateFactory cf, String secretName) throws IOException, CertificateException {
        var secretClient = getSecretClient();
        KeyVaultSecret retrievedPublicSecret = secretClient.getSecret(secretName);
        var certBegin = "-----BEGIN CERTIFICATE-----\n";
        var endCert = "-----END CERTIFICATE-----";
        String pemCert = certBegin + retrievedPublicSecret.getValue() + "\n" + endCert;
        try (var in = new ByteArrayInputStream(pemCert.getBytes(StandardCharsets.UTF_8))) {
            return cf.generateCertificate(in);
        }
    }


    /**
     * Gets the secret clinet.
     *
     * @return the secret clinet
     */
    private SecretClient getSecretClient() {
        return new SecretClientBuilder()
                .vaultUrl(azureKeyVaultUrl)
                .credential(new DefaultAzureCredentialBuilder().build())
                .buildClient();
    }
    
    /**
     * Gets the secrets.
     *
     * @param keyName the key name
     * @return the secrets
     * @throws LimasException the limas exception
     */
    @Override
    public String getSecrets(String keyName) throws LimasException {
        var secretClient = getSecretClient();
        KeyVaultSecret retrievedPublicSecret = secretClient.getSecret(keyName);
        return retrievedPublicSecret.getValue();
    }
}