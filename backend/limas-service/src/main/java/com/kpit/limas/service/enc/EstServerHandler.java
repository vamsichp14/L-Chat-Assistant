package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.StringReader;
import java.security.KeyFactory;
import java.security.KeyStore;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.security.NoSuchProviderException;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.Security;
import java.security.UnrecoverableKeyException;
import java.security.cert.Certificate;
import java.security.cert.CertificateEncodingException;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.security.cert.TrustAnchor;
import java.security.cert.X509Certificate;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.PKCS8EncodedKeySpec;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.est.ESTService;
import org.bouncycastle.est.EnrollmentResponse;
import org.bouncycastle.est.jcajce.JcaHttpAuthBuilder;
import org.bouncycastle.est.jcajce.JcaJceUtils;
import org.bouncycastle.est.jcajce.JsseESTServiceBuilder;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jsse.provider.BouncyCastleJsseProvider;
import org.bouncycastle.openssl.PEMParser;
import org.bouncycastle.operator.OperatorCreationException;
import org.bouncycastle.pkcs.PKCS10CertificationRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

/**
 * The Class EstServerHandler.
 */
public class EstServerHandler implements CertificateServerHandler {

    /** The Constant LOGGER. */
    private static final Logger LOGGER = LoggerFactory.getLogger(EstServerHandler.class);

    /** The Constant TLS. */
    private static final String TLS = "TLS";

    /** The est server url. */
    @Value("${est.server.url}")
    String estServerUrl;

    /** The est server username. */
    @Value("${est.server.username}")
    String estServerUsername;

    /** The est server password. */
    @Value("${est.server.password}")
    String estServerPassword;

    /** The est server realm. */
    @Value("${est.server.realm}")
    String estServerRealm;

    /** The limas client key. */
    @Value("${limas.client.key}")
    private String limasClientKey;

    /** The limas client certificate. */
    @Value("${limas.client.certificate}")
    private String limasClientCertificate;

    /** The keystore password. */
    @Value("${key-store.password}")
    private String keystorePassword;

    /** The keystore key alias. */
    @Value("${key-store.key-alias}")
    private String keystoreKeyAlias;

    /** The est server realm. */
    @Value("${mtls.enabled}")
    Boolean mtlsEnabled;

    /** The cerificate validation utility. */
    @Autowired
    CerificateValidationService cerificateValidationService;

    @Autowired
    CustomKeyHandler keyHandler;

    /**
     * Gets the certificate.
     *
     * @param csrString the csr string
     * @return the certificate
     * @throws LimasException the limas exception
     */
    @Override
    public String getCertificate(String csrString) throws LimasException {
        LOGGER.debug("Processing client cetificate request via Est server {}", csrString);
        Security.addProvider(new BouncyCastleJsseProvider());
        EnrollmentResponse enr;
        try {
            JsseESTServiceBuilder est = new JsseESTServiceBuilder(estServerUrl,
                JcaJceUtils.getCertPathTrustManager(toTrustAnchor(cerificateValidationService.fetchCaCertificate()), null))
                    .withTLSVersion(TLS).withProvider(BouncyCastleJsseProvider.PROVIDER_NAME);
            PKCS10CertificationRequest csrRequest = parseCertificateRequest(csrString);
            X509Certificate x509Certificate = null;
            enr = getEnrollmentResponse(est, csrRequest);
            X509CertificateHolder enrolledAsHolder = ESTService.storeToArray(enr.getStore())[0];
            x509Certificate = convertToX509Certificate(enrolledAsHolder);
            byte[] certificateBytes = x509Certificate.getEncoded();
            return Base64.getEncoder().encodeToString(certificateBytes);
        } catch (IOException | OperatorCreationException e) {
            throw new LimasException("Exception while getting certificate from est server:" + e.getMessage(), e);
        } catch (CertificateEncodingException e) {
            throw new LimasException("An error occurred while encoding client certificate :" + e.getMessage(), e);
        } catch (CertificateException e) {
            throw new LimasException("Exception while converting X509 Certificate:" + e.getMessage(), e);
        } catch (NoSuchProviderException | NoSuchAlgorithmException | UnrecoverableKeyException | KeyStoreException e) {
            throw new LimasException("Exception while parsing csr request:" + e.getMessage(), e);
        }
    }

    private EnrollmentResponse getEnrollmentResponse(JsseESTServiceBuilder est, PKCS10CertificationRequest csrRequest)
        throws OperatorCreationException, IOException, LimasException, UnrecoverableKeyException, NoSuchAlgorithmException,
        KeyStoreException, NoSuchProviderException {
        if (Boolean.TRUE.equals(mtlsEnabled)) {
            var ks = createKeyStore();
            est.withKeyManagers(JcaJceUtils.createKeyManagerFactory("X509", null, ks, "serverKeyPass".toCharArray()).getKeyManagers());
            var estService = est.build();
            Security.addProvider(new BouncyCastleProvider());
            return estService.simpleEnroll(false, csrRequest, null);
        } else {
            var estService = est.build();
            Security.addProvider(new BouncyCastleProvider());
            return estService.simpleEnroll(false, csrRequest,
                new JcaHttpAuthBuilder(estServerRealm, estServerUsername, estServerPassword.toCharArray())
                    .setNonceGenerator(new SecureRandom()).setProvider(BouncyCastleJsseProvider.PROVIDER_NAME).build());
        }
    }

    /**
     * Convert to X 509 certificate.
     *
     * @param certificateHolder the certificate holder
     * @return the x 509 certificate
     * @throws CertificateException the certificate exception
     * @throws IOException          Signals that an I/O exception has occurred.
     */
    public static X509Certificate convertToX509Certificate(X509CertificateHolder certificateHolder)
        throws CertificateException, IOException {
        LOGGER.debug("Converting X509CertificateHolder to X509Certificate {}", certificateHolder.getSubject());
        var certificateFactory = CertificateFactory.getInstance("X.509");
        var byteArrayInputStream = new ByteArrayInputStream(certificateHolder.getEncoded());
        X509Certificate certificate = (X509Certificate) certificateFactory.generateCertificate(byteArrayInputStream);
        byteArrayInputStream.close();
        return certificate;
    }

    /**
     * Parses the certificate request.
     *
     * @param csrString the csr string
     * @return the PKCS 10 certification request
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public static PKCS10CertificationRequest parseCertificateRequest(String csrString) throws IOException {
        LOGGER.debug("Parssing certificate request {}", csrString);
        String pemEncodedCsr = "-----BEGIN CERTIFICATE REQUEST-----\n" + csrString + "\n" + "-----END CERTIFICATE REQUEST-----\n";
        var reader = new StringReader(pemEncodedCsr);

        try (var pemParser = new PEMParser(reader)) {
            var parsedObj = pemParser.readObject();
            if (parsedObj instanceof PKCS10CertificationRequest) {
                LOGGER.debug("Parsed certificate request {}", csrString);
                return (PKCS10CertificationRequest) parsedObj;
            } else {
                throw new IllegalArgumentException("Invalid CSR format " + csrString);
            }
        }
    }

    /**
     * To trust anchor.
     *
     * @param objects the objects
     * @return the sets the
     * @throws CertificateException the certificate exception
     * @throws IOException          Signals that an I/O exception has occurred.
     */
    @SuppressFBWarnings(value = "ITC_INHERITANCE_TYPE_CHECKING", justification = "Type checking is necessary here due to legacy design constraints")
    public static Set<TrustAnchor> toTrustAnchor(Object... objects) throws CertificateException, IOException {
        var fac = CertificateFactory.getInstance("X509");
        Set<TrustAnchor> out = new HashSet<>();
        for (Object object : objects) {
            if (object instanceof X509CertificateHolder) {
                out.add(new TrustAnchor(
                    (X509Certificate) fac.generateCertificate(new ByteArrayInputStream(((X509CertificateHolder) object).getEncoded())),
                    null));
            } else if (object instanceof X509Certificate) {
                out.add(new TrustAnchor((X509Certificate) object, null));
            } else {
                throw new IllegalArgumentException("Could not convert " + object.getClass().getName() + " to X509Certificate");
            }
        }
        return out;
    }

    /**
     * Validate certificate.
     *
     * @param clientCert the client cert
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean validateCertificate(X509Certificate clientCert) throws LimasException {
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
        Certificate[] rootCert;
        KeyStore ks = null;
        try {
            rootCert = convertToJavaCertificates(cerificateValidationService.fetchCaCertificate());
            ks = KeyStore.getInstance("PKCS12");
            ks.load(null);
            for (var i = 0; i < rootCert.length; i++) {
                ks.setCertificateEntry("alias_" + i, rootCert[i]);
            }
        } catch (LimasException | KeyStoreException | NoSuchAlgorithmException | CertificateException | IOException e) {
            throw new LimasException("Exception while creating  KeyStore object:" + e.getMessage(), e);
        }
        return ks;
    }

    /**
     * Convert to java certificates.
     *
     * @param rootCert the root cert
     * @return the certificate[]
     */
    public static Certificate[] convertToJavaCertificates(Object... rootCert) {
        List<Certificate> certificates = new ArrayList<>();
        for (Object certObject : rootCert) {
            if (certObject instanceof Certificate) {
                certificates.add((Certificate) certObject);
            }
        }
        return certificates.toArray(new Certificate[0]);
    }

    @Override
    public KeyStore createKeyStore() throws LimasException {
        KeyStore keyStore = null;
        try {
            String key = keyHandler.getSecrets(limasClientKey);
            var certiString = keyHandler.getSecrets(limasClientCertificate);
            PrivateKey privateKey = null;
            var factory = KeyFactory.getInstance("RSA");
            var privateKeySpec = new PKCS8EncodedKeySpec(Base64.getDecoder().decode(key));
            privateKey = factory.generatePrivate(privateKeySpec);
            byte[] decodedBytes = Base64.getDecoder().decode(certiString);
            var certificateFactory = CertificateFactory.getInstance("X.509");
            X509Certificate certificate = (X509Certificate) certificateFactory.generateCertificate(new ByteArrayInputStream(decodedBytes));
            keyStore = KeyStore.getInstance("PKCS12");
            keyStore.load(null, null);
            keyStore.setKeyEntry(keystoreKeyAlias, privateKey, keystorePassword.toCharArray(), new Certificate[] { certificate });
        } catch (LimasException | KeyStoreException | NoSuchAlgorithmException | CertificateException | IOException
            | InvalidKeySpecException e) {
            throw new LimasException("Exception while creating key store :" + e.getMessage(), e);
        }
        return keyStore;
    }
}
