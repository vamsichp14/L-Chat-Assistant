package com.kpit.limas.service.enc;

import static org.junit.Assert.assertNotNull;
import static org.mockito.Mockito.when;

import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.service.controller.LimasServiceApplicationRestTests;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.Security;
import java.util.ArrayList;
import java.util.List;
import org.bouncycastle.cert.X509CertificateHolder;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.util.io.pem.PemObject;
import org.bouncycastle.util.io.pem.PemReader;
import org.junit.Assert;
import org.junit.Before;
import org.junit.Ignore;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.mockito.junit.MockitoJUnitRunner;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The Class EstServerHandlerTest.
 */
@RunWith(MockitoJUnitRunner.class)
public class EstServerHandlerTest extends LimasServiceApplicationRestTests {

    /** The Client Controller. */
    @InjectMocks
    private EstServerHandler estServerHandler;

    /** The cerificate validation utility. */
    @Mock
    CerificateValidationService cerificateValidationUtility;

    /**
     * Sets the up.
     */
    @Before
    public void setUp() {
        MockitoAnnotations.openMocks(this);
        ReflectionTestUtils.setField(estServerHandler, "estServerUrl", "10.52.214.203:8085");
        ReflectionTestUtils.setField(estServerHandler, "estServerRealm", "estrealm");
        ReflectionTestUtils.setField(estServerHandler, "estServerUsername", "estuser");
        ReflectionTestUtils.setField(estServerHandler, "estServerPassword", "estpwd");
        ReflectionTestUtils.setField(estServerHandler, "mtlsEnabled", false);
    }

    @Ignore("ServerIssue")
    @Test
    public void testGetCertificate() throws LimasException, IOException {
        Security.addProvider(new BouncyCastleProvider());
        Path resourceDirectory = Paths.get("src", "test", "resources");
        Path absolutePath = resourceDirectory.resolve("testCaCertificate.pem");
        Object[] objects = readPemCertificates(absolutePath.toFile());
        when(cerificateValidationUtility.fetchCaCertificate()).thenReturn(objects);
        String csrString = readFileToString();
        String certificate = estServerHandler.getCertificate(csrString);
        absolutePath = resourceDirectory.resolve("clientcert.pem");
        Files.writeString(absolutePath, certificate);
        assertNotNull(certificate);
    }

    /**
     * Read file to string.
     *
     * @return the string
     */
    public static String readFileToString() {
        String content = null;
        try {
            String resourceName = "csr_text.txt";
            Path resourceDirectory = Paths.get("src", "test", "resources");
            Path absolutePath = resourceDirectory.resolve(resourceName);
            byte[] bytes = Files.readAllBytes(absolutePath);
            content = new String(bytes, StandardCharsets.UTF_8);
        } catch (IOException e) {
            Assert.fail("Fail! Method was expected to throw an exception because error while reading csr file.");
        }
        return content;
        
    }

    /**
     * Read pem certificates.
     *
     * @param path the path
     * @return the object[]
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public static Object[] readPemCertificates(File path) throws IOException {
        List<X509CertificateHolder> certs = new ArrayList<>();
        try (InputStream fileInputStream = java.nio.file.Files.newInputStream(path.toPath());
                InputStreamReader inputStreamReader = new InputStreamReader(fileInputStream, StandardCharsets.UTF_8);
                BufferedInputStream bufferedInputStream = new BufferedInputStream(fileInputStream);
                PemReader pemReader = new PemReader(inputStreamReader)) {
            PemObject pemObject;
            while ((pemObject = pemReader.readPemObject()) != null) {
                certs.add(new X509CertificateHolder(pemObject.getContent()));
            }
        }
        return certs.toArray(new Object[0]);
    }
}
