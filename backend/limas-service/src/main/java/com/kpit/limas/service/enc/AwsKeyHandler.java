package com.kpit.limas.service.enc;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.service.exception.LimasException;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.PublicKey;
import java.security.cert.Certificate;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import software.amazon.awssdk.services.secretsmanager.SecretsManagerClient;
import software.amazon.awssdk.services.secretsmanager.model.CreateSecretRequest;
import software.amazon.awssdk.services.secretsmanager.model.GetSecretValueRequest;
import software.amazon.awssdk.services.secretsmanager.model.GetSecretValueResponse;
import software.amazon.awssdk.services.secretsmanager.model.ResourceExistsException;
import software.amazon.awssdk.services.secretsmanager.model.UpdateSecretRequest;

/**
 * Handles interactions with AWS Secrets Manger for encryption operations.
 */
public class AwsKeyHandler implements CustomKeyHandler {
 
    /** The Constant LOGGER. */
    private static final Logger LOGGER = LoggerFactory.getLogger(AwsKeyHandler.class);
    
    /** The acme account key pair. */
    private static final String ACME_ACCOUNT_KEY_PAIR = "acmeAccountKeyPair";
    
    /** The limas server key pair. */
    private static final String LIMAS_SERVER_KEY_PAIR = "limasServerKeyPair";
    
    /** The secrets manager client. */
    private SecretsManagerClient secretsManagerClient;

    /** The cyber security utils. */
    @Autowired
    private CyberSecurityUtils cyberSecurityUtils;

    ObjectMapper mapper = new ObjectMapper();

    /**
     * Instantiates a new aws key handler.
     *
     * @param secretsManagerClient the secrets manager client 
     */
    public AwsKeyHandler(SecretsManagerClient secretsManagerClient) {
        this.secretsManagerClient =  secretsManagerClient;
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
        var keyPair = getKeyPair(LIMAS_SERVER_KEY_PAIR);
        return cyberSecurityUtils.createSignature(keyPair.getPrivate(), dataToSign);
    }

    /**
     * Gets the public key.
     *
     * @return the public key
     * @throws LimasException the limas exception
     */
    @Override
    public PublicKey getPublicKey() throws LimasException {
        var keyPair = getKeyPair(LIMAS_SERVER_KEY_PAIR);
        return keyPair.getPublic();
    }

    
    /**
     * Gets the key pair.
     *
     * @return the key pair
     * @throws LimasException the limas exception
     */
    @Override
    public KeyPair getKeyPair() throws LimasException {
        return getKeyPair(ACME_ACCOUNT_KEY_PAIR);
    }

    /**
     * Gets the key pair.
     *
     * @param secretName the secret name
     * @return the key pair
     * @throws LimasException the limas exception
     */
    private KeyPair getKeyPair(String secretName) throws LimasException {
        GetSecretValueRequest request = GetSecretValueRequest.builder().secretId(secretName).build();
        GetSecretValueResponse response = secretsManagerClient.getSecretValue(request);
        JsonNode jsonNode = null;
        try {
            jsonNode = mapper.readTree(response.secretString());
        } catch (JsonProcessingException e) {
            throw new LimasException("Exception while retriving json string :" + e.getMessage(), e);
        }
        String publicKey = jsonNode.get("publicKey").asText();
        String privateKey = jsonNode.get("privateKey").asText();
        return cyberSecurityUtils.stringToKeyPair(privateKey, publicKey);
    }


    /**
     * Store key pair.
     *
     * @param keyPair the key pair
     * @return the key pair
     */
    @Override
    public KeyPair storeKeyPair(KeyPair keyPair) {
        var publicKeyBase64 = Base64.getEncoder().encodeToString(keyPair.getPublic().getEncoded());
        var privateKeyBase64 = Base64.getEncoder().encodeToString(keyPair.getPrivate().getEncoded());
        try {
            secretsManagerClient.createSecret(CreateSecretRequest.builder().name(ACME_ACCOUNT_KEY_PAIR).description("Key pair for ACME Server Account")
                    .secretString("{\"publicKey\":\"" + publicKeyBase64 + "\",\"privateKey\":\"" + privateKeyBase64 + "\"}").build());
        } catch (ResourceExistsException e) {
            secretsManagerClient.updateSecret(UpdateSecretRequest.builder().secretId(ACME_ACCOUNT_KEY_PAIR).description("Updated -Key pair for ACME Server Account")
                    .secretString("{\"publicKey\":\"" + publicKeyBase64 + "\",\"privateKey\":\"" + privateKeyBase64 + "\"}").build());
        }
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
    public Certificate readPemCert(CertificateFactory cf, String secretName) throws IOException, CertificateException {
        GetSecretValueRequest request = GetSecretValueRequest.builder().secretId(secretName).build();
        GetSecretValueResponse response = secretsManagerClient.getSecretValue(request);
        var certBegin = "-----BEGIN CERTIFICATE-----\n";
        var endCert = "-----END CERTIFICATE-----";
        String pemCert = certBegin + response.secretString() + "\n" + endCert;
        try (var in = new ByteArrayInputStream(pemCert.getBytes(StandardCharsets.UTF_8))) {
            return cf.generateCertificate(in);
        }
    }
    
    @Override
    public String getSecrets(String keyName) throws LimasException {
        LOGGER.info("getSecrets method is not implemented");
        return null;
    }
}
