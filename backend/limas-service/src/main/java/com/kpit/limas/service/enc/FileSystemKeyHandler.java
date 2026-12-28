package com.kpit.limas.service.enc;


import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigInteger;
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.KeyPair;
import java.security.KeyStore;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.security.Security;
import java.security.cert.Certificate;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.util.Date;
import javax.crypto.IllegalBlockSizeException;
import org.bouncycastle.asn1.x500.X500Name;
import org.bouncycastle.asn1.x509.SubjectPublicKeyInfo;
import org.bouncycastle.cert.X509v3CertificateBuilder;
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.openssl.PEMKeyPair;
import org.bouncycastle.openssl.PEMParser;
import org.bouncycastle.openssl.jcajce.JcaPEMKeyConverter;
import org.bouncycastle.operator.ContentSigner;
import org.bouncycastle.operator.OperatorCreationException;
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder;
import org.bouncycastle.util.io.pem.PemReader;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * Handles interactions with File System for encryption operations.
 */
@SuppressFBWarnings(value = "URLCONNECTION_SSRF_FD", justification = "URL is are safe and internal ")
public class FileSystemKeyHandler implements CustomKeyHandler {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(FileSystemKeyHandler.class);

    /** The acme account private key. */
    private String acmeAccountPrivateKeyname;

    /** The server base url . */
    private String serverBaseUrl;

    /** The private key path . */
    private String privateKeyPath;

    /** The key store file. */
    private String keyStoreFile;

    /** The key store password. */
    private String keyStorePassword;

    /** The client certificate validator. */
    @Autowired
    ClientCertificateService clientCertificateService;

    @Autowired
    private CyberSecurityUtils cyberSecurityUtils;

    /**
     * Instantiates a new file system key handler.
     *
     * @param acmeAccountPrivateKeyname the acme account private keyname
     * @param serverBaseUrl the server base url
     * @param privateKeyPath the private key path
     * @param keyStoreFile the key store file
     * @param keyStorePassword the key store password
     */
    public FileSystemKeyHandler(String acmeAccountPrivateKeyname, String serverBaseUrl, String privateKeyPath, String keyStoreFile, String keyStorePassword) {
        super();
        this.acmeAccountPrivateKeyname = acmeAccountPrivateKeyname;
        this.serverBaseUrl = serverBaseUrl;
        this.privateKeyPath = privateKeyPath;
        this.keyStoreFile = keyStoreFile;
        this.keyStorePassword = keyStorePassword;
    }

    /**
     * Gets the public key.
     *
     * @return the public key
     * @throws LimasException the limas exception
     */
    @SuppressFBWarnings(value = "URLCONNECTION_SSRF_FD", justification = "URL is coming from certificate which are safe and internal ")
    @Override
    public java.security.PublicKey getPublicKey() throws LimasException {
        Certificate[] certificates = clientCertificateService.getCertificateFromHost(serverBaseUrl);
        if (certificates.length > 0 && certificates[0] instanceof X509Certificate) {
            var x509Certificate = (X509Certificate) certificates[0];
            return x509Certificate.getPublicKey();
        }
        return null;
    }

    /**
     * Generate signature.
     *
     * @param dataToSign the data to sign
     * @return the byte[]
     * @throws LimasException the limas exception
     * @throws IllegalBlockSizeException the block size exception
     */
    @Override
    public byte[] generateSignature(byte[] dataToSign) throws LimasException {
        Security.addProvider(new BouncyCastleProvider());
        var root = FileSystems.getDefault().getPath("").toAbsolutePath();
        var resourcePath = Paths.get(root.toString()).toString();
        var privateKeyFilePath = Paths.get(resourcePath, privateKeyPath);
        try (var reader = Files.newBufferedReader(privateKeyFilePath)) {
            return readKeyPairAndCreateSignature(reader, dataToSign);
        } catch (IOException e) {
            throw new LimasException("An error occurred while getting key pair :" + e.getMessage(), e);
        }
    }


    private byte[] readKeyPairAndCreateSignature(BufferedReader reader, byte[] dataToSign) throws LimasException {
        try (var pemParser = new PEMParser(reader)) {
            var keyObject = pemParser.readObject();
            if (keyObject instanceof PEMKeyPair) {
                var keyPair = new JcaPEMKeyConverter().getKeyPair((PEMKeyPair) keyObject);
                var privateKey = keyPair.getPrivate();
                return cyberSecurityUtils.createSignature(privateKey, dataToSign);
            }
        } catch (IOException e) {
            throw new LimasException("An error occurred while parsing the key pair file: " + e.getMessage(), e);
        } catch (Exception e) {
            throw new LimasException("An error occurred while signing the data: " + e.getMessage(), e);
        }
        return new byte[0];
    }

    /**
     * Gets the key pair.
     *
     * @return the key pair
     * @throws LimasException the limas exception
     */
    @Override
    public KeyPair getKeyPair() throws LimasException {
        return readKeysFromCertificateFile(keyStoreFile, keyStorePassword);
    }

    /**
     * Read keys from certificate file.
     *
     * @param keyStrorFile the key stror file
     * @param keyStorePassword the key store password
     * @return the key pair
     * @throws LimasException the limas exception
     */
    private KeyPair readKeysFromCertificateFile(String keyStrorFile, String keyStorePassword) throws LimasException {
        var pkcs12KeystorePoc = new ClientCertificateKeystore();
        return pkcs12KeystorePoc.readClientCertificate(keyStrorFile, acmeAccountPrivateKeyname, keyStorePassword.toCharArray());
    }

    /**
     * Store key pair.
     *
     * @param keyPair the key pair
     * @return the key pair
     */
    @Override
    public KeyPair storeKeyPair(KeyPair keyPair) {
        // Save the keystore to a file
        KeyStore keyStore;
        try {
            keyStore = KeyStore.getInstance(KeyStore.getDefaultType());
            char[] password = keyStorePassword.toCharArray();
            keyStore.load(null, password);
            try (InputStream inputStream = new File(keyStoreFile).exists() ? Files.newInputStream(Paths.get(keyStoreFile)) : null;) {
                keyStore.load(inputStream, password);
            }
            X509Certificate certificate = generateSelfSignedCertificate(keyPair);
            var certChain = new Certificate[] { certificate };
            // Add the key pair to the keystore
            keyStore.setKeyEntry(acmeAccountPrivateKeyname, keyPair.getPrivate(), password, certChain);
            try (var fos = Files.newOutputStream(Paths.get(keyStoreFile))) {
                keyStore.store(fos, password);
            }
        } catch (IOException | LimasException | KeyStoreException | NoSuchAlgorithmException | CertificateException e) {
            LOGGER.error("Exception while Storing Key Pair  : {}", e.toString());
        }
        return keyPair;

    }

    /**
     * Generate self signed certificate.
     *
     * @param keyPair the key pair
     * @return the x 509 certificate
     * @throws LimasException the limas exception
     */
    private X509Certificate generateSelfSignedCertificate(KeyPair keyPair) throws LimasException {
        var serialNumber = BigInteger.valueOf(System.currentTimeMillis());
        var from = new Date();
        var to = new Date(from.getTime() + 10000 * 24L * 3600 * 1000);
        var subjectName = new X500Name("CN=Certificate, O=Organization, L=City, ST=State, C=US");
        X500Name issuerName = subjectName;
        var publicKeyInfo = SubjectPublicKeyInfo.getInstance(keyPair.getPublic().getEncoded());
        var certBuilder = new X509v3CertificateBuilder(issuerName, serialNumber, from, to, subjectName, publicKeyInfo);
        try {
            ContentSigner signer = new JcaContentSignerBuilder("SHA256withRSA").build(keyPair.getPrivate());
            return new JcaX509CertificateConverter().setProvider(new BouncyCastleProvider()).getCertificate(certBuilder.build(signer));
        } catch (CertificateException | OperatorCreationException e) {
            throw new LimasException("Exception while reading creating certificate file :" + e.getMessage(), e);
        }
    }

    /**
     * Read pem cert.
     *
     * @param cf the cf
     * @param pemPath the pem path
     * @return the java.security.cert. certificate
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws CertificateException the certificate exception
     */
    @Override
    public Certificate readPemCert(CertificateFactory cf, String pemPath) throws IOException, CertificateException {
        try (var pem = new PemReader(Files.newBufferedReader(Paths.get(pemPath)))) {
            var in = new ByteArrayInputStream(pem.readPemObject().getContent());
            return cf.generateCertificate(in);
        }
    }

    @Override
    public String getSecrets(String keyName) throws LimasException {
        LOGGER.info("getSecrets method is not implemented");
        return null;
    }

}
