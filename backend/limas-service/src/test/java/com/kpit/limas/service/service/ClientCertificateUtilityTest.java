package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;

import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.enc.ClientCertificateUtility;
import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.math.BigInteger;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.NoSuchProviderException;
import java.security.Security;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import java.util.Base64;
import java.util.Date;
import org.bouncycastle.asn1.x500.X500Name;
import org.bouncycastle.asn1.x500.X500NameBuilder;
import org.bouncycastle.asn1.x500.style.BCStyle;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.cert.X509v3CertificateBuilder;
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.operator.ContentSigner;
import org.bouncycastle.operator.OperatorCreationException;
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder;
import org.bouncycastle.pkcs.PKCS10CertificationRequest;
import org.bouncycastle.pkcs.PKCS10CertificationRequestBuilder;
import org.bouncycastle.pkcs.jcajce.JcaPKCS10CertificationRequestBuilder;
import org.junit.jupiter.api.Test;

/**
 * The Class ClientCertificateUtilityTest.
 */
class ClientCertificateUtilityTest extends AbstractLimasServiceTest {

    @Test
    void testGetRequestedDetailsFromClientCertificate() throws IOException, CertificateException, LimasException,
            NoSuchAlgorithmException, NoSuchProviderException, OperatorCreationException {
        String pemCert = Base64.getEncoder().encodeToString((getClientCertificate().getEncoded()));
        String hardwareId = ClientCertificateUtility.getRequestedDetailsFromClientCertificate(pemCert, BCStyle.INITIALS);
        assertEquals("testhardwareId", hardwareId);
        String username = ClientCertificateUtility.getRequestedDetailsFromClientCertificate(pemCert, BCStyle.EmailAddress);
        assertEquals("testUser", username);
    }
    
    private X509Certificate getClientCertificate() throws IOException, CertificateException, NoSuchAlgorithmException, NoSuchProviderException, OperatorCreationException {
        Security.addProvider(new BouncyCastleProvider());
        KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("Ed25519", "BC");
        keyPairGenerator.initialize(256);
        KeyPair keyPair = keyPairGenerator.generateKeyPair();
        X500Name subject = createCertInfo("testUser", "testhardwareId");
        byte[] csr = generateCsr(keyPair, subject);
        PKCS10CertificationRequest csRequest = new PKCS10CertificationRequest(csr);
        X509v3CertificateBuilder certBuilder = new X509v3CertificateBuilder(new X500Name("CN=CA"),
                BigInteger.valueOf(System.currentTimeMillis()), new Date(System.currentTimeMillis() - 1000L * 60 * 60 * 24 * 30),
                new Date(System.currentTimeMillis() + (1000L * 60 * 60 * 24 * 365 * 10)), csRequest.getSubject(),
                csRequest.getSubjectPublicKeyInfo());
        final X509CertificateHolder certHolder = certBuilder.build(new JcaContentSignerBuilder("Ed25519").setProvider("BC").build(keyPair.getPrivate()));
        return new JcaX509CertificateConverter().setProvider("BC").getCertificate(certHolder);
    }
    
    private X500Name createCertInfo(String userName, String hardwareId) {
        X500NameBuilder builder = new X500NameBuilder(BCStyle.INSTANCE);
        builder.addRDN(BCStyle.EmailAddress, userName);
        builder.addRDN(BCStyle.INITIALS, hardwareId);
        return builder.build();
    }
    
    private byte[] generateCsr(KeyPair keyPair, X500Name subject) throws OperatorCreationException, IOException {
        ContentSigner signer = new JcaContentSignerBuilder("Ed25519").build(keyPair.getPrivate());
        PKCS10CertificationRequestBuilder csrBuilder = new JcaPKCS10CertificationRequestBuilder(subject, keyPair.getPublic());
        PKCS10CertificationRequest csr = csrBuilder.build(signer);
        return csr.getEncoded();
    }

}