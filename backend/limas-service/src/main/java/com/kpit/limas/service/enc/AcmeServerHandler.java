package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.IOException;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.KeyPair;
import java.security.KeyStore;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.security.cert.CertificateEncodingException;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.Optional;
import org.bouncycastle.cert.ocsp.OCSPException;
import org.bouncycastle.operator.OperatorCreationException;
import org.shredzone.acme4j.Account;
import org.shredzone.acme4j.AccountBuilder;
import org.shredzone.acme4j.AcmeJsonResource;
import org.shredzone.acme4j.Authorization;
import org.shredzone.acme4j.Certificate;
import org.shredzone.acme4j.Identifier;
import org.shredzone.acme4j.Order;
import org.shredzone.acme4j.Session;
import org.shredzone.acme4j.Status;
import org.shredzone.acme4j.challenge.Http01Challenge;
import org.shredzone.acme4j.exception.AcmeException;
import org.shredzone.acme4j.exception.AcmeRetryAfterException;
import org.shredzone.acme4j.exception.AcmeServerException;
import org.shredzone.acme4j.util.KeyPairUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.util.ObjectUtils;

/**
 * The Class AcmeServerHandler.
 */
@SuppressFBWarnings("MDM_THREAD_YIELD")
public class AcmeServerHandler implements CertificateServerHandler {

    /** The Constant LOGGER. */
    private static final Logger LOGGER = LoggerFactory.getLogger(AcmeServerHandler.class);
    
    private static final String KEY_INTERMEDIATE = "intermediate";

    private static final String KEY_ROOT = "root";

    /** The acme server url. */
    @Value("${acme.server.url}")
    private String acmeServerUrl;

    /** The acme server domain. */
    @Value("${acme.server.domain}")
    private String acmeServerDomain;

    /** The acme server email. */
    @Value("${acme.server.email}")
    private String acmeServerEmail;

    /** The limas server domain. */
    @Value("${limas.server.domain}")
    private String limasServerUrl;

    /** The limas server domain. */
    @Value("${acme.challenge.path}")
    private String challengePath;

    /** The intermediate certificate. */
    @Value("${intermediate.cert}")
    private String intermediateCaCert;

    /** The root certificate. */
    @Value("${root.cert}")
    private String rootCaCert;

    /** The key handler. */
    @Autowired
    CustomKeyHandler keyHandler;

    /** The cerificate validation utility. */
    @Autowired
    CerificateValidationService cerificateValidationService;

    /**
     * Gets the certificate.
     *
     * @param clientCertificate the client certificate
     * @return the certificate
     * @throws LimasException the limas exception
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public String getCertificate(String clientCertificate) throws LimasException, IOException {
        byte[] csr = Base64.getDecoder().decode(clientCertificate);
        var keyPair = keyHandler.getKeyPair();
        if (ObjectUtils.isArray(keyPair)) {
            createAcmeAccount();
        }
        var session = new Session(acmeServerUrl);
        Account account;
        Certificate certificate = null;
        try {
            account = new AccountBuilder().useKeyPair(keyPair).onlyExisting().create(session);
            certificate = generateCertificate(account, csr);
        } catch (AcmeServerException e) {
            if (e.getMessage().contains("Account does not exist")) {
                account = createAcmeAccount();
                certificate = generateCertificate(account, csr);
            } else {
                throw new LimasException("An error occurred while creatig acme account with onlyExisting :" + e.getMessage(), e);
            }
        } catch (AcmeException | LimasException e) {
            throw new LimasException("An error occurred while creatig acme account with onlyExisting :" + e.getMessage(), e);
        }
        var x509Certificate = certificate.getCertificate();
        byte[] certificateBytes;
        try {
            certificateBytes = x509Certificate.getEncoded();
        } catch (CertificateEncodingException e) {
            throw new LimasException("An error occurred while encoding client certificate :" + e.getMessage(), e);
        }
        return Base64.getEncoder().encodeToString(certificateBytes);
    }

    /**
     * Validate certificate.
     *
     * @param clientCertificate the client certificate
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean validateCertificate(X509Certificate clientCertificate) throws LimasException {
        var isVaild = false;
        X509Certificate issuerCertificate = null;
        try {
            isVaild = validateClientCertificateWithCaCert(clientCertificate);
            if (isVaild) {
                issuerCertificate = clientCertificate;
            }
            if (isVaild) {
                String ocspResponderUrl = cerificateValidationService.extractOcspUrl(clientCertificate);
                if (ocspResponderUrl != null) {
                    isVaild = cerificateValidationService.validateOcsp(clientCertificate, issuerCertificate, ocspResponderUrl);
                }
            }
        } catch (IOException | CertificateEncodingException | OperatorCreationException | OCSPException e) {
            throw new LimasException("Exception while validating client certificate :" + e.getMessage(), e);
        }
        return isVaild;
    }

    /**
     * Validate client certificate with ca cert.
     *
     * @param clientCert the client cert
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    private boolean validateClientCertificateWithCaCert(X509Certificate clientCert) throws LimasException {
        return cerificateValidationService.validateClientCertificateWithCaCert(clientCert);
    }

    /**
     * Pem to pkcs 12 keystore.
     *
     * @param cf the cf
     * @return the key store
     * @throws LimasException the limas exception
     */
    public KeyStore pemToPkcs12Keystore(CertificateFactory cf) throws LimasException {
        java.security.cert.Certificate rootCert;
        KeyStore ks = null;
        try {
            rootCert = keyHandler.readPemCert(cf, rootCaCert);
            java.security.cert.Certificate cert = keyHandler.readPemCert(cf, intermediateCaCert);
            ks = KeyStore.getInstance("PKCS12");
            ks.load(null);
            ks.setCertificateEntry(KEY_INTERMEDIATE, cert);
            ks.setCertificateEntry(KEY_ROOT, rootCert);
        } catch (CertificateException | IOException | KeyStoreException | NoSuchAlgorithmException e) {
            throw new LimasException("Exception while creating  KeyStore object:" + e.getMessage(), e);
        }
        return ks;
    }

    /**
     * Generate certificate.
     *
     * @param account the account
     * @param csr the csr
     * @return the certificate
     * @throws AcmeException the acme exception
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private Certificate generateCertificate(Account account, byte[] csr) throws LimasException, IOException {
        Order order = null;
        try {
            var limasServerAddress = InetAddress.getByName(limasServerUrl);
            var notBeforeInstant = Instant.now().minus(2, ChronoUnit.HOURS);
            order = account.newOrder().notBefore(notBeforeInstant).identifier(Identifier.ip(limasServerAddress)).create();
        } catch (AcmeException | UnknownHostException e) {
            throw new LimasException("An error occurred while creating order :" + e.getMessage(), e);
        }
        try {
            for (Authorization auth : order.getAuthorizations()) {
                Optional<Http01Challenge> challenge = auth.findChallenge(Http01Challenge.class);
                if (challenge.isPresent()) {
                    if (auth.getStatus() == Status.PENDING) {
                        processAuth(challenge.get());
                    }
                    challenge.get().trigger();
                    statusUpdate(auth, Status.VALID);
                }
            }
            statusUpdate(order, Status.READY);
            order.execute(csr);
            statusUpdate(order, Status.VALID);
            return order.getCertificate();
        } catch (AcmeException e) {
            throw new LimasException("An error occurred while generating client certificate :" + e.getMessage(), e);
        }
    }

    /**
     * Status update.
     *
     * @param resource the resource
     * @param expected the expected
     * @throws AcmeException the acme exception
     */
    private static void statusUpdate(AcmeJsonResource resource, Status expected) throws AcmeException {
        var retry = Instant.now();
        Status status;
        do {
            long sleepTime = Duration.between(Instant.now(), retry).toMillis();
            if (sleepTime > 0) {
                try {
                    Thread.sleep(sleepTime);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    throw new AcmeException("Interrupted while waiting for resource status update " + e.getMessage(), e);
                }
            }
            try {
                resource.update();
            } catch (AcmeRetryAfterException e) {
                retry = e.getRetryAfter();
            }
            status = resource.getJSON().get("status").asStatus();
            if (status == Status.INVALID) {
                throw new IllegalStateException("Status became INVALID." + resource.getJSON());
            }
        } while (status != expected);
    }

    /**
     * Process auth.
     *
     * @param challenge the challenge
     * @throws LimasException the
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private void processAuth(Http01Challenge challenge) throws LimasException {
        String token = challenge.getToken();
        String keyAuth = challenge.getAuthorization();
        var baseDir = Paths.get(challengePath);
        Path acmeChallengeDir = baseDir.resolve(".well-known/acme-challenge");
        var tokenPath = acmeChallengeDir.resolve(token);
        try {
            Files.createDirectories(acmeChallengeDir);
            Files.writeString(tokenPath, keyAuth);
        } catch (IOException e) {
            throw new LimasException("An error occurred while writing acme-challenge  :" + e.getMessage(), e);
        }
    }

    /**
     * Creates the acme account.
     *
     * @return the account
     * @throws LimasException the limas exception
     */
    private Account createAcmeAccount() throws LimasException {
        KeyPair keyPair;
        keyPair = KeyPairUtils.createKeyPair(2048);
        keyPair = keyHandler.storeKeyPair(keyPair);
        var session = new Session(acmeServerUrl);
        String contact = "mailto:acme@" + acmeServerDomain;
        Account account;
        try {
            account = new AccountBuilder().addContact(contact).addEmail(acmeServerEmail).agreeToTermsOfService().useKeyPair(keyPair).create(session);
        } catch (AcmeException e) {
            throw new LimasException("An error occurred while creatig acme account :" + e.getMessage(), e);
        }
        return account;
    }

    @Override
    public KeyStore createKeyStore() throws LimasException {
        LOGGER.info("getSecrets method is not implemented");
        return null;
    }
}
