package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.io.StringReader;
import java.security.cert.CertificateEncodingException;
import java.util.Base64;
import org.bouncycastle.asn1.ASN1ObjectIdentifier;
import org.bouncycastle.asn1.x500.X500Name;
import org.bouncycastle.asn1.x500.style.IETFUtils;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.openssl.PEMParser;
import org.bouncycastle.pkcs.PKCS10CertificationRequest;

/**
 * The Class ClientCertificateUtility.
 */
public class ClientCertificateUtility {

    private ClientCertificateUtility() {
    }

    /**
     * Gets the emailId from client certificate.
     *
     * @return the emailId in string.
     * @throws IOException exception.
     * @throws LimasException the LimasException.
     * @throws CertificateEncodingException the exception.
     */
    public static String getRequestedDetailsFromClientCertificate(String clientCertificate, ASN1ObjectIdentifier expression) throws IOException {
        var certBegin = "-----BEGIN CERTIFICATE-----\n";
        var endCert = "-----END CERTIFICATE-----";
        var certificateString = certBegin + clientCertificate + "\n" + endCert;
        var pemParser = new PEMParser(new StringReader(certificateString));
        X509CertificateHolder clientCertificateHolder = (X509CertificateHolder) pemParser.readObject();
        var x500name = clientCertificateHolder.getSubject();
        return IETFUtils.valueToString(x500name.getRDNs(expression)[0].getFirst().getValue());
    }

    /**
     * Gets the requested details from certificate request.
     *
     * @param csrString the csr string
     * @param expression the expression
     * @return the requested details from certificate request
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public static String getRequestedDetailsFromCertificateRequest(String csrString, ASN1ObjectIdentifier expression) throws IOException {
        byte[] decodedBytes = Base64.getDecoder().decode(csrString);
        var certificationRequest = new PKCS10CertificationRequest(decodedBytes);
        X500Name subject = certificationRequest.getSubject();
        return IETFUtils.valueToString(subject.getRDNs(expression)[0].getFirst().getValue());
    }
}