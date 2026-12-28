package com.kpit.limas.service.enc;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsCredentialsProvider;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.secretsmanager.SecretsManagerClient;

/**
 * The Class KeyHandlerConfig.
 */
@Configuration
public class KeyHandlerConfig {
    
    /** The acme account public key. */
    @Value("${acme.account.public.keyname}")
    private String acmeAccountPublicKeyname;

    /** The acme account private key. */
    @Value("${acme.account.private.keyname}")
    private String acmeAccountPrivateKeyname;

    /** The azure key vault url. */
    @Value("${azure.key.vault.url}")
    private String azureKeyVaultUrl;

    /** The azure key name. */
    @Value("${azure.key.name}")
    private String azureKeyName;
    
    /** The server base url . */
    @Value("${server.base.url}")
    private String serverBaseUrl;

    /** The private key path . */
    @Value("${private.key.file.path}")
    private String privateKeyPath;
    
    /** The key store file. */
    @Value("${acme.key.store.file}")
    private String keyStoreFile;

    /** The key store password. */
    @Value("${acme.key,store.password}")
    private String keyStorePassword;
    
    /** The aws region. */
    @Value("${aws.region}")
    private String awsRegion;
    
    /** The aws access key. */
    @Value("${aws.accessKeyId}")
    private String awsAccessKey;

    /** The aws secret key. */
    @Value("${aws.secretKey}")
    private String awsSecretKey;
    

    /**
     * Custom handler.
     *
     * @param keyHandlerPreference the key handler preference
     * @return the custom key handler
     */
    @Bean
    CustomKeyHandler customHandler(@Value("${key.handler.preference}") KeyHandlerPreference keyHandlerPreference) {
        CustomKeyHandler keyHandler = null;
        if (KeyHandlerPreference.FILESYSTEM == keyHandlerPreference) {
            keyHandler = new FileSystemKeyHandler(acmeAccountPrivateKeyname, serverBaseUrl, privateKeyPath, keyStoreFile, keyStorePassword);
        } else if (KeyHandlerPreference.AZURE == keyHandlerPreference) {
            keyHandler = new AzureKeyHandler(acmeAccountPublicKeyname, acmeAccountPrivateKeyname, azureKeyVaultUrl, azureKeyName);
        } else if (KeyHandlerPreference.AWS == keyHandlerPreference) {
            keyHandler = new AwsKeyHandler(secretsManagerClient());
        }
        return keyHandler;
    }

    /**
     * Certificate server handler.
     *
     * @param serverMode the server mode
     * @return the certificate server handler
     */
    @Bean
    CertificateServerHandler certificateServerHandler(@Value("${certificate.server.mode}") CertificateServerPreference serverMode) {
        CertificateServerHandler certificateServerHandler = null;
        if (CertificateServerPreference.EST == serverMode) {
            certificateServerHandler = new EstServerHandler();
        } else {
            certificateServerHandler = new AcmeServerHandler();
        }
        return certificateServerHandler;
    }
    
    /**
     * Secrets manager client.
     *
     * @return the secrets manager client
     */
    SecretsManagerClient secretsManagerClient() {
        AwsCredentialsProvider credentialsProvider = StaticCredentialsProvider
                .create(software.amazon.awssdk.auth.credentials.AwsBasicCredentials.create(awsAccessKey, awsSecretKey));
        return SecretsManagerClient.builder().region(Region.of(awsRegion)).credentialsProvider(credentialsProvider).build();
    }

}
