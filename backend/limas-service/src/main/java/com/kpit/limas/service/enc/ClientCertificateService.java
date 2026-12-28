package com.kpit.limas.service.enc;

import com.kpit.limas.dto.CsrDto;
import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.io.StringReader;
import java.net.URI;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import javax.net.ssl.HttpsURLConnection;
import org.apache.commons.lang3.StringUtils;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter;
import org.bouncycastle.openssl.PEMParser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * The Class CertificateService.
 */
@Service
public class ClientCertificateService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ClientCertificateService.class);

    @Autowired
    CertificateServerHandler certificateServerHandler;

    /**
     * Gets the client certificate.
     *
     * @param csrDto the csr dto
     * @return the client certificate
     * @throws LimasException the limas exception
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public String getClientCertificate(CsrDto csrDto) throws LimasException, IOException {
        if (StringUtils.isEmpty(csrDto.getCsr())) {
            throw new LimasException("The certificate signing request dto is null :" + csrDto.getCsr());
        }
        return certificateServerHandler.getCertificate(csrDto.getCsr());
    }

    /**
     * Validate client cert with ca cert.
     *
     * @param clientCert the client cert
     * @return the string
     * @throws LimasException the limas exception
     */
    public String validateClientCertWithCaCert(String clientCert) throws LimasException {
        var clientCertificate = convertToX509Certificate(clientCert);
        return String.valueOf(certificateServerHandler.validateCertificate(clientCertificate)); 
    }

    /**
     * Gets the certificate from host.
     *
     * @param hostUrl the host url
     * @return the certificate from host
     */
    public java.security.cert.Certificate[] getCertificateFromHost(String hostUrl) {
        java.security.cert.Certificate[] certificates = null;
        try {
            var url = URI.create(hostUrl);
            HttpsURLConnection connection = (HttpsURLConnection) url.toURL().openConnection();
            connection.connect();
            certificates = connection.getServerCertificates();
        } catch (IOException e) {
            LOGGER.error("Exception during Http URL connection" + e.getMessage(), e);
        }
        return certificates; 
    }

    /**
     * Convert to X 509 certificate.
     *
     * @param pem the pem
     * @return the x 509 certificate
     * @throws LimasException the limas exception
     */
    private X509Certificate convertToX509Certificate(String pem) throws LimasException {
        var certBegin = "-----BEGIN CERTIFICATE-----\n";
        var endCert = "-----END CERTIFICATE-----";
        var certificateString = certBegin + pem + "\n" + endCert;
        var pemParser = new PEMParser(new StringReader(certificateString));
        X509CertificateHolder clientCertificateHolder = null;
        X509Certificate certificate = null;
        try {
            clientCertificateHolder = (X509CertificateHolder) pemParser.readObject();
            var certificateConverter = new JcaX509CertificateConverter();
            certificate = certificateConverter.getCertificate(clientCertificateHolder);
        } catch (IOException | CertificateException e) {
            throw new LimasException("Validation Exception :Exception while converting client ceritifcate to X509Certificate " + e.getMessage(), e);
        }
        return certificate;
    }
}
