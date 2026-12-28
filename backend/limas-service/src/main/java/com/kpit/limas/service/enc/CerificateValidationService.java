package com.kpit.limas.service.enc;

import com.kpit.limas.dto.CertificateCacheDto;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URI;
import java.security.InvalidAlgorithmParameterException;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.security.NoSuchProviderException;
import java.security.Security;
import java.security.UnrecoverableKeyException;
import java.security.cert.CertPathValidator;
import java.security.cert.CertPathValidatorException;
import java.security.cert.Certificate;
import java.security.cert.CertificateEncodingException;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.security.cert.PKIXCertPathValidatorResult;
import java.security.cert.PKIXParameters;
import java.security.cert.X509Certificate;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import javax.net.ssl.SSLSession;
import javax.net.ssl.X509TrustManager;
import org.bouncycastle.asn1.x509.AccessDescription;
import org.bouncycastle.asn1.x509.AuthorityInformationAccess;
import org.bouncycastle.asn1.x509.GeneralName;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.cert.jcajce.JcaX509CertificateHolder;
import org.bouncycastle.cert.ocsp.BasicOCSPResp;
import org.bouncycastle.cert.ocsp.CertificateID;
import org.bouncycastle.cert.ocsp.CertificateStatus;
import org.bouncycastle.cert.ocsp.OCSPException;
import org.bouncycastle.cert.ocsp.OCSPReq;
import org.bouncycastle.cert.ocsp.OCSPReqBuilder;
import org.bouncycastle.cert.ocsp.OCSPResp;
import org.bouncycastle.cert.ocsp.OCSPRespBuilder;
import org.bouncycastle.cert.ocsp.RevokedStatus;
import org.bouncycastle.est.ESTService;
import org.bouncycastle.est.jcajce.JcaJceUtils;
import org.bouncycastle.est.jcajce.JsseESTServiceBuilder;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jsse.provider.BouncyCastleJsseProvider;
import org.bouncycastle.operator.OperatorCreationException;
import org.bouncycastle.operator.jcajce.JcaDigestCalculatorProviderBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.ObjectUtils;

/**
 * The Class CerificateValidationService.
 */
@SuppressFBWarnings(value = "URLCONNECTION_SSRF_FD", justification = "URL is coming from certificate which are safe and internal ")
@Service
public class CerificateValidationService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(CerificateValidationService.class);

    /** The Constant FORMAT_PKIX. */
    private static final String FORMAT_PKIX = "PKIX";

    /** The Constant CERTIFICATE_FORMAT. */
    private static final String CERTIFICATE_FORMAT = "X.509";

    /** The Constant SUN_JSSE. */
    private static final String SUN_JSSE = "SunJSSE";

    /** The Constant TLS. */
    private static final String TLS = "TLS";

    private String responseNull = "OCSP response is null";

    @Autowired
    CertificateServerHandler certificateServerHandler;

    /** The est server url. */
    @Value("${est.server.url}")
    String estServerUrl;

    /** The est server realm. */
    @Value("${mtls.enabled}")
    Boolean mtlsEnabled;

    /**
     * Validate client certificate with ca Certificate.
     *
     * @param clientCert the client certificate
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    public boolean validateClientCertificateWithCaCert(X509Certificate clientCert) throws LimasException {
        LOGGER.debug("validating client certificate with server ca certificate {}", clientCert.getSigAlgName());
        boolean isValid;
        List<X509Certificate> certx = new ArrayList<>();
        certx.add(clientCert);
        CertificateFactory cf;
        try {
            cf = CertificateFactory.getInstance(CERTIFICATE_FORMAT);
            var keystore = certificateServerHandler.pemToPkcs12Keystore(cf);
            var params = new PKIXParameters(keystore);
            params.setRevocationEnabled(false);
            var path = cf.generateCertPath(certx);
            var validator = CertPathValidator.getInstance(FORMAT_PKIX);
            PKIXCertPathValidatorResult pathValidatorResult = (PKIXCertPathValidatorResult) validator.validate(path, params);
            var trustAnchor = pathValidatorResult.getTrustAnchor();
            if (trustAnchor != null) {
                isValid = true;
                LOGGER.debug("validated client certificate with server ca certificate {} :", trustAnchor.getCAName());
            } else {
                isValid = false;
            }
        } catch (CertificateException e) {
            isValid = false;
        } catch (NoSuchAlgorithmException | KeyStoreException | InvalidAlgorithmParameterException | CertPathValidatorException e) {
            throw new LimasException(" Excpetion while validating Client certificate with CA certificate" + e.getMessage(), e);
        }
        return isValid;
    }

    /**
     * Fetch ca certificate.
     *
     * @return the object[]
     * @throws LimasException the limas exception
     */
    Object[] fetchCaCertificate() throws LimasException {
        ESTService estService;
        try {
            CertificateCacheDto cacheDto = CertificateCache.CERTIFICATE_CACHE.get("CAcert");
            if (!ObjectUtils.isEmpty(cacheDto)
                && (getCurrentDate().equals(cacheDto.getDate()) || getCurrentDate().before(cacheDto.getDate()))) {
                LOGGER.debug("Return  ca certificate from catch {}", estServerUrl);
                return Arrays.copyOf(cacheDto.getCaCertificateObject(), cacheDto.getCaCertificateObject().length, Object[].class);
            }
            LOGGER.debug("Fetching ca certificate from est server {}", estServerUrl);
            Security.addProvider(new BouncyCastleJsseProvider());
            JsseESTServiceBuilder builder = null;
            var trustManagers = new X509TrustManager[] { JcaJceUtils.getTrustAllTrustManager() };
            builder = new JsseESTServiceBuilder(estServerUrl, trustManagers);
            builder.withTLSVersion(TLS);
            builder.withProvider(SUN_JSSE);
            if (Boolean.TRUE.equals(mtlsEnabled)) {
                var ks = certificateServerHandler.createKeyStore();
                builder
                    .withKeyManagers(JcaJceUtils.createKeyManagerFactory("X509", null, ks, "serverKeyPass".toCharArray()).getKeyManagers());
            }
            estService = builder.build();
            var caCertsResponse = estService.getCACerts();
            Certificate[] certs = ((SSLSession) caCertsResponse.getSession()).getPeerCertificates();
            cacheDto = new CertificateCacheDto(getCurrentDate(), certs);
            CertificateCache.CERTIFICATE_CACHE.put("CAcert", cacheDto);
            return Arrays.copyOf(certs, certs.length, Object[].class);
        } catch (IOException | ParseException | NoSuchProviderException | UnrecoverableKeyException | NoSuchAlgorithmException
            | KeyStoreException e) {
            throw new LimasException("Exception while getting CA cerificate from Est server:" + e.getMessage(), e);
        }
    }

    /**
     * Gets the current date.
     *
     * @return the current date
     * @throws ParseException the parse exception
     */
    private Date getCurrentDate() throws ParseException {
        var sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        String formattedCurrentDate = sdf.format(new Date());
        return sdf.parse(formattedCurrentDate);
    }

    /**
     * Validate ocsp.
     *
     * @param clientCertificate the client certificate
     * @param issuerCertificate the issuer certificate
     * @param ocspResponderUrl  the ocsp responder url
     * @return true, if successful
     * @throws CertificateEncodingException the certificate encoding exception
     * @throws IOException                  Signals that an I/O exception has
     *                                      occurred.
     * @throws OperatorCreationException    the operator creation exception
     * @throws OCSPException                the OCSP exception
     */
    public boolean validateOcsp(X509Certificate clientCertificate, X509Certificate issuerCertificate, String ocspResponderUrl)
        throws CertificateEncodingException, IOException, OperatorCreationException, OCSPException {
        BasicOCSPResp basicResp;
        var certificateHolder = new X509CertificateHolder(clientCertificate.getEncoded());
        var ocspReq = createOcspRequest(certificateHolder, issuerCertificate);
        var ocspResp = sendOcspRequest(ocspResponderUrl, ocspReq);
        if (ocspResp != null) {
            basicResp = parseOcspResponse(ocspResp);
        } else {
            LOGGER.error(responseNull);
            throw new OCSPException(responseNull);
        }
        boolean isValid;
        if (basicResp != null) {
            var singleResp = basicResp.getResponses()[0];
            CertificateStatus status = singleResp.getCertStatus();
            /* The status object for the response, null if it is good. */
            if (ObjectUtils.isEmpty(status)) {
                LOGGER.info("Certificate is valid.");
                isValid = true;
            } else if (status instanceof RevokedStatus) {
                LOGGER.error("Certificate is revoked.");
                isValid = false;
            } else {
                LOGGER.error("Certificate validation status unknown.");
                isValid = false;
            }
        } else {
            LOGGER.error("OCSP response is null or invalid.");
            isValid = false;
        }
        return isValid;
    }

    /**
     * Extract ocsp url.
     *
     * @param certificate the certificate
     * @return the string
     */
    public String extractOcspUrl(X509Certificate certificate) {
        Security.addProvider(new BouncyCastleProvider());
        byte[] extensionValue = certificate.getExtensionValue("1.3.6.1.5.5.7.1.1");
        if (extensionValue != null) {
            var aia = AuthorityInformationAccess.getInstance(extensionValue);
            AccessDescription[] accessDescriptions = aia.getAccessDescriptions();

            for (AccessDescription accessDescription : accessDescriptions) {
                if (accessDescription.getAccessMethod().equals(AccessDescription.id_ad_ocsp)) {
                    GeneralName accessLocation = accessDescription.getAccessLocation();
                    if (accessLocation.getTagNo() == GeneralName.uniformResourceIdentifier) {
                        return accessLocation.getName().toString();
                    }
                }
            }
        }
        return null;
    }

    /**
     * Creates the OCSP request.
     *
     * @param certificateHolder the certificate holder
     * @param issuerCertificate the issuer certificate
     * @return the OCSP request
     * @throws IOException                  Signals that an I/O exception has
     *                                      occurred.
     * @throws OperatorCreationException    the operator creation exception
     * @throws OCSPException                the OCSP exception
     * @throws CertificateEncodingException the certificate encoding exception
     */
    private static OCSPReq createOcspRequest(X509CertificateHolder certificateHolder, X509Certificate issuerCertificate)
        throws CertificateEncodingException, OperatorCreationException, OCSPException {
        // Create OCSP request using Bouncy Castle
        var certId = new CertificateID(new JcaDigestCalculatorProviderBuilder().setProvider("BC").build().get(CertificateID.HASH_SHA1),
            new JcaX509CertificateHolder(issuerCertificate), certificateHolder.getSerialNumber());
        var ocspReqBuilder = new OCSPReqBuilder();
        ocspReqBuilder.addRequest(certId);
        return ocspReqBuilder.build();
    }

    /**
     * Send OCSP request.
     *
     * @param ocspResponderURL the ocsp responder URL
     * @param ocspReq          the ocsp request
     * @return the OCSP response
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private static OCSPResp sendOcspRequest(String ocspResponderUrl, OCSPReq ocspReq) throws IOException {
        Security.addProvider(new BouncyCastleProvider());
        var url = URI.create(ocspResponderUrl);
        HttpURLConnection connection = (HttpURLConnection) url.toURL().openConnection();
        connection.setRequestMethod("POST");
        connection.setRequestProperty("Content-Type", "application/ocsp-request");
        connection.setDoOutput(true);

        try (var outputStream = connection.getOutputStream()) {
            outputStream.write(ocspReq.getEncoded());
        }

        if (connection.getResponseCode() == HttpURLConnection.HTTP_OK) {
            var in = connection.getInputStream();
            return new OCSPResp(in);
        } else {
            return null;
        }
    }

    /**
     * Parses the OCSP response.
     *
     * @param ocspResp the ocsp response
     * @return the basic OCSP response
     * @throws OCSPException the OCSP exception
     */
    private static BasicOCSPResp parseOcspResponse(OCSPResp ocspResp) throws OCSPException {
        if (ocspResp.getStatus() == OCSPRespBuilder.SUCCESSFUL) {
            return (BasicOCSPResp) ocspResp.getResponseObject();
        }
        return null;
    }
}
