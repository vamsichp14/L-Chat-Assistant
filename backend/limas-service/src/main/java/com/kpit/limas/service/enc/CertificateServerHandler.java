package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.security.KeyStore;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;

/**
 * The Interface CertificateServerHandler.
 */
public interface CertificateServerHandler {
    
    public String getCertificate(String csrString) throws LimasException, IOException;

    public boolean validateCertificate(X509Certificate clientCert) throws LimasException;

    public KeyStore pemToPkcs12Keystore(CertificateFactory cf) throws LimasException;
    
    public KeyStore createKeyStore() throws LimasException;

}
