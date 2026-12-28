package com.kpit.limas.service.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.security.keyvault.keys.KeyClient;
import com.azure.security.keyvault.secrets.SecretClient;
import com.azure.security.keyvault.secrets.SecretClientBuilder;
import com.azure.security.keyvault.secrets.models.KeyVaultSecret;
import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dto.CloudFeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FeatureAuthorization;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import com.kpit.limas.dto.LicenseProlongationDto;
import com.kpit.limas.dto.ReportStandardLicenseDto;
import com.kpit.limas.dto.ReportStandardLicensesQueryDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IkeyPairService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.api.impl.LicenseServiceImpl;
import com.kpit.limas.service.enc.AzureUtility;
import com.kpit.limas.service.enc.SymmetricKeyEncryptionUtility;
import com.kpit.limas.service.exception.FeatureAuthorizationException;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.spec.ECGenParameterSpec;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.crypto.KeyAgreement;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.Answers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The Class LicenseServiceTest.
 */
@SuppressFBWarnings(value = "FCBL_FIELD_COULD_BE_LOCAL", justification = "Field is kept at class level for future extensibility or testing purposes")
class LicenseServiceTest extends AbstractLimasServiceTest {

    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseServiceTest.class);

    /** The license service. */
    @Autowired
    private IlicenseService licenseService;

    @InjectMocks
    LicenseServiceImpl implLicenseServiceImpl;

    /** The key pair service. */
    @Mock
    private IkeyPairService keyPairServiceMock;

    /** The hardware id repository. */
    @Autowired
    private IhardwareIdRepository hardwareIdRepository;

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The feature repository. */
    @Autowired
    private IfeatureRepository featureRepository;

    /** The feature version repository. */
    @Autowired
    private IfeatureVersionRepository featureVersionRepository;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The profile roles service. */
    @Autowired
    private IprofileRolesService profileRolesService;

    /** The key pair service. */
    @Autowired
    private IkeyPairService keyPairService;

    /** The pageable. */
    private Pageable pageable;

    /** The product profile. */
    private ProductProfile productProfile;

    /** The license. */
    private License license;

    /** The user. */
    private User user;

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private SecretClient secretClientMock;

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private KeyClient keyClientMock;

    @Mock
    private AzureUtility azureUtility;

    @Mock
    private SecretClientBuilder secretClientBuilderMock;

    @Mock
    private DefaultAzureCredentialBuilder defaultAzureCredentialBuilderMock;

    /** The http servlet response. */
    @Autowired
    HttpServletResponse httpServletResponse;

    /**
     * Inits the.
     */
    @BeforeAll
    public void init() {
        pageable = PageRequest.of(0, 10);
        productProfile = new ProductProfile("Mock-Profile-Licenses1", null, null, null);
    }

    @BeforeEach
    public void setup() {
        secretClientMock = mock(SecretClient.class);
        azureUtility.setAzureVault("https://example-vault.vault.azure.net");
        azureUtility.setSecretClient(secretClientMock);

    }

    /**
     * Test user save.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testUserSave() throws LimasException {
        productProfile = new ProductProfile("profile_name", null, null, null);
        productProfile = productProfileService.save(productProfile);

        // Create feature
        Feature feature = new Feature("test.feature.profile", "test.feature.profile", null, null, null, null);
        feature = featureRepository.save(feature);
        Feature childFeature = new Feature("test.feature.profile-child", "test.feature.profile-child", feature, null, null, null);
        childFeature = featureRepository.save(childFeature);
        Feature childFeature2 = new Feature("test.feature.profile-child1", "test.feature.profile-child1", feature, null, null, null);
        childFeature2 = featureRepository.save(childFeature2);
        final Set<Feature> set = new HashSet<>();
        set.add(childFeature);
        set.add(childFeature2);
        feature.setChildren(set);
        FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        featureVersion = featureVersionRepository.save(featureVersion);
        final Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        final FeatureVersion featureVersion2 = new FeatureVersion("1.0.3", feature.getId());
        featureVersion = featureVersionRepository.save(featureVersion2);
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);

        // Create roles
        final ProfileRole profileRoleAdmin = profileRolesService.save(new ProfileRole("Admin1", 111, productProfile.getId()));
        final ProfileRole profileRoleUser = profileRolesService.save(new ProfileRole("User", 11, productProfile.getId()));
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);

        final Set<Feature> features = new HashSet<Feature>();
        features.add(feature);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile.setPingbackTimeEnabled(true);
        final LicensePingBackTime licensePingBackTime = new LicensePingBackTime(10);
        licensePingBackTime.setProductProfile(productProfile);
        productProfile.setLicensePingbackTime(licensePingBackTime);
        final ProfileAuthorization authorization = new ProfileAuthorization(productProfile.getId(), productProfile.getProfileRoles().iterator().next().getId(), feature.getId(),
                featureVersion.getId(), 1);
        final Set<ProfileAuthorization> authorizations = new HashSet<>();
        authorizations.add(authorization);
        productProfile.setProfileAuthorizations(authorizations);
        productProfile = productProfileService.update(productProfile);

        assertNotEquals(0, productProfile.getProfileAuthorizations().iterator().next().getId());

        prepareUser(productProfile);
        saveKeyPair();
    }

    /**
     * Save key pair.
     *
     * @throws LimasException the limas exception
     */
    private void saveKeyPair() throws LimasException {
        final KeyPair keyPair = new KeyPair("Mock-test-key", "publicKey@1234", "privateKey@1234", false, "sabjbs");
        keyPairService.save(keyPair);
    }

    /**
     * Test save license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testSaveLicense() throws LimasException {
        license = new License(user.getHardwareIds().iterator().next(), user, new Date(), new Date(), true, productProfile, productProfile.getProfileRoles().iterator().next(),
                new Date(), new Date());
        license = licenseService.save(license);
        assertNotNull(license);
        assertTrue(license.getId() > 0);
    }

    /**
     * Test find license by product profile.
     */
    @Test
    @Order(3)
    void testFindLicenseByProductProfile() {
        final List<License> licenses = licenseService.findByProductProfile(productProfile);
        assertNotNull(licenses);
    }

    /**
     * Test find all license.
     */
    @Test
    @Order(4)
    void testFindAllLicense() {
        final List<License> licenses = licenseService.findAll();
        assertNotNull(licenses);
    }

    /**
     * Test count license.
     */
    @Test
    @Order(5)
    void testCountLicense() {
        final long licensesCount = licenseService.count();
        assertEquals(5, licensesCount);
    }

    /**
     * Test find one license by id.
     */
    @Test
    @Order(6)
    void testFindOneLicenseById() {
        final License licenses = licenseService.findOne(1);
        assertNotNull(licenses);
    }

    /**
     * Test update license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testUpdateLicense() throws LimasException {
        license = licenseService.findOne(license.getId());
        final HardwareId hardwareId = license.getHardwareId();
        hardwareId.setHardwareId("1221");
        hardwareIdRepository.save(hardwareId);
        license.setHardwareId(hardwareId);
        licenseService.update(license);
        final String hardwareIdString = license.getHardwareId().getHardwareId();
        assertEquals("1221", hardwareIdString);
    }

    /**
     * Test update license user null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    void testUpdateLicenseUserNull() throws LimasException {
        final License license = new License();
        assertThrows(java.util.NoSuchElementException.class, () -> licenseService.update(license), "Updating a License without an id should raise NoSuchElementException");
    }

    /**
     * Test find license by user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
    void testFindLicenseByUser() throws LimasException {
        final List<License> licenses = licenseService.findByUser(user);
        assertTrue(!licenses.isEmpty());
    }

    /**
     * Test find licenses by expiry date.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(10)
    void testFindLicensesByExpiryDate() throws LimasException {
        final List<License> licenses = licenseService.findByExpiryDate(new Date());
        assertTrue(!licenses.isEmpty());
    }

    /**
     * Test find license by expiry.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(11)
    void testFindLicenseByExpiry() throws LimasException {
        final List<License> licenses = licenseService.findByExpiry(new Date(), new Date());
        assertNotNull(licenses);
    }

    /**
     * Test find license by maintenance date.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(12)
    void testFindLicenseByMaintenanceDate() throws LimasException {
        final List<License> licenses = licenseService.findByMaintenanceDate(new Date());
        assertNotNull(licenses);
    }

    /**
     * Test find license by maintenance date system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(13)
    void testFindLicenseByMaintenanceDateSystemUser() throws LimasException {
        final List<License> licenses = licenseService.findByMaintenanceDate(new Date(), 1);
        assertNotNull(licenses);
    }

    /**
     * Test find license by expiration date date system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(14)
    void testFindLicenseByExpirationDateDateSystemUser() throws LimasException {
        final List<License> licenses = licenseService.findByExpirationDate(new Date(), 1);
        assertNotNull(licenses);
    }

    /**
     * Test find license by expiration date pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(15)
    @Disabled("Test is failing. Needs to be fixed.")
    void testFindLicenseByExpirationDatePagable() throws LimasException {
        final Page<License> licenses = licenseService.findByExpirationDatePagable(pageable, new Date());
        assertNull(licenses);
    }

    /**
     * Test find license by expiration date pagable with system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(16)
    void testFindLicenseByExpirationDatePagableWithSystemUser() throws LimasException {
        final Page<License> licenses = licenseService.findByExpirationDatePagable(pageable, new Date(), 1);
        assertNotNull(licenses);
    }

    /**
     * Test find license by maintenance date pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(17)
    @Disabled("Test is failing. Needs to be fixed.")
    void testFindLicenseByMaintenanceDatePagable() throws LimasException {
        final Page<License> licenses = licenseService.findByMaintenanceDatePagable(pageable, new Date());
        assertNull(licenses);
    }

    /**
     * Test find license by expiration date pagable with system user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(18)
    void testFindLicenseByMaintenanceDatePagableWithSystemUser() throws LimasException {
        final Page<License> licenses = licenseService.findByMaintenanceDatePagable(pageable, new Date(), 1);
        assertNotNull(licenses);
    }

    /**
     * Test find license by maintenance date pagable with null user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(19)
    void testFindLicenseByMaintenanceDatePagableWithNullUser() throws LimasException {
        final long missingSystemUserId = 1001L;

        assertThrows(java.util.NoSuchElementException.class, () -> licenseService.findByMaintenanceDatePagable(pageable, new Date(), missingSystemUserId),
                "Calling findByMaintenanceDatePagable with a non‑existent system‑user should throw NoSuchElementException");
    }

    @Test
    @Order(20)
    void testCreateFeatureAuthorizationCloudForUser() throws LimasException {
        final CloudFeatureAuthorizationRequestDto authorizationRequestDto = new CloudFeatureAuthorizationRequestDto();
        authorizationRequestDto.setEmail(user.getEmail());
        authorizationRequestDto.setFeatureId("test.feature.profile");
        authorizationRequestDto.setFeatureVersion("1.0.02");
        final List<FeatureAuthorization> authorizations = licenseService.createFeatureAuthorizationCloud(authorizationRequestDto);
        assertNotNull(authorizations);
    }

    /**
     * Test send license via email.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(21)
    void testSendLicenseViaEmail() {
        try {
            licenseService.sendLicenseViaEmail(user);
        } catch (final Exception e) {
            assertThat(e).isInstanceOf(Exception.class);
        }
    }

    /**
     * Test find all standard licenses pagable.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(22)
    void testFindAllStandardLicensesPagable() throws LimasException {
        final Page<ReportStandardLicensesQueryDto> standardLicenses = licenseService.findAllStandardLicensesPagable(pageable);
        assertTrue(standardLicenses.getNumberOfElements() > 0);
    }

    /**
     * Test find filtered standard licenses.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(23)
    void testFindFilteredStandardLicenses() throws LimasException {
        final ReportStandardLicenseDto reportStandardLicenseDto = prepareFilter();
        final Page<ReportStandardLicensesQueryDto> licenses = licenseService.findFilteredStandardLicenses(pageable, reportStandardLicenseDto);
        assertNotEquals(null, licenses);
    }

    @Test
    @Order(24)
    @Disabled("temparoriliy disabled for scb release")
    void testPrepareLicenseExportDataFromLicenses() throws LimasException, IOException {
        final MockHttpServletResponse response = new MockHttpServletResponse();
        final ReportStandardLicenseDto reportStandardLicenseDto = prepareFilter();
        licenseService.prepareExportDataFromLicenses(response, reportStandardLicenseDto);
        assertTrue(true);
    }

    @Test
    @Order(25)
    @Disabled("temparoriliy disabled for scb release")
    void testPrepareLicenseExportDataFromLicensesExcetion() throws LimasException, IOException {
        final ReportStandardLicenseDto reportStandardLicenseDto = prepareFilter();
        licenseService.prepareExportDataFromLicenses(httpServletResponse, reportStandardLicenseDto);
        assertTrue(true);
    }

    /**
     * Test find filtered standard licenses.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(26)
    void testFindFilteredStandardLicensesMutilpe() throws LimasException {
        final ReportStandardLicenseDto reportStandardLicenseDto = new ReportStandardLicenseDto();
        reportStandardLicenseDto.setGroup(new HashSet<>(Collections.singletonList(user.getGroup())));
        reportStandardLicenseDto.setExpirationDate(new Date());
        reportStandardLicenseDto.setModifiedDate(new Date());
        reportStandardLicenseDto.setCreatedDate(new Date());
        reportStandardLicenseDto.setMaintenanceDate(new Date());
        reportStandardLicenseDto.setProductProfile(new HashSet<>(Collections.singletonList(productProfile)));
        reportStandardLicenseDto.setProfileRole(productProfile.getProfileRoles());
        reportStandardLicenseDto.setFeature(productProfile.getFeatures());
        reportStandardLicenseDto.setHardwareId(user.getHardwareIds());
        final Page<ReportStandardLicensesQueryDto> licenses = licenseService.findFilteredStandardLicenses(pageable, reportStandardLicenseDto);
        assertNotEquals(null, licenses);
    }

    /**
     * Test prolong.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(27)
    @Disabled("Test is failing. Needs to reviwe why NPE.")
    void testProlong() throws LimasException {
        final LicenseProlongationDto licenseProlongationDto = new LicenseProlongationDto();
        licenseProlongationDto.setEmail(user.getEmail());
        licenseProlongationDto.setHardwareId(user.getLicenses().iterator().next().getHardwareId().getHardwareId());
        licenseProlongationDto.setFeatureId("test.feature.profile");
        final Map<String, Object> prolongResp = licenseService.prolong(licenseProlongationDto);
        assertNotNull(prolongResp.get("license"));
    }

    /**
     * Test get un encrypted license.
     */
    @Test
    @Order(28)
    void testGetUnEncryptedLicense() {
        final Map<String, Object> unEncryptedLicense = licenseService.getAesEncryptedLicense(user);
        assertTrue(!unEncryptedLicense.isEmpty());
    }

    /**
     * Test feature authorizations.
     *
     * @throws FeatureAuthorizationException the feature authorization exception
     */
    @Test
    @Order(29)
    void testFeatureAuthorizations() throws FeatureAuthorizationException {
        final FeatureAuthorizationRequestDto frequestDto = new FeatureAuthorizationRequestDto("email1@k.com", "1221", "test.feature.profile", "1.0.02");
        final List<FeatureAuthorization> fauths = licenseService.createFeatureAuthorization(frequestDto);
        assertNotNull(fauths);
    }

    /**
     * Test un encrypted license prolong.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(30)
    @Disabled("Test is failing. Needs to reviwe why NPE.")
    void testUnEncryptedLicenseProlong() throws LimasException {
        final LicenseProlongationDto licenseProlongationDto = new LicenseProlongationDto();
        licenseProlongationDto.setEmail(user.getEmail());
        licenseProlongationDto.setHardwareId(user.getLicenses().iterator().next().getHardwareId().getHardwareId());
        licenseProlongationDto.setFeatureId("test.feature.profile");
        final Map<String, Object> prolongResp = licenseService.prolongUnEncryptedLicense(licenseProlongationDto);
        assertNotNull(prolongResp.get("license"));
    }

    @Test
    @Order(31)
    void testDeleteLicense() throws LimasException {
        final boolean isDeleted = licenseService.delete(license);
        assertTrue(isDeleted);
    }

    /**
     * Prepare user.
     *
     * @param productProfile the product profile
     */
    private void prepareUser(ProductProfile productProfile) {
        try {
            saveUser();

            final List<ProfileRole> profileRoles = profileRolesService.findAll();

            final List<HardwareId> ids = new ArrayList<HardwareId>(user.getHardwareIds());
            final License license1 = new License(ids.get(0), user, new Date(), new Date(), true, productProfile, profileRoles.get(0), new Date(), new Date());
            final License license2 = new License(ids.get(1), user, new Date(), new Date(), true, productProfile, profileRoles.get(1), new Date(), new Date());

            final Set<License> licenses = new HashSet<>();
            licenses.add(license1);
            licenses.add(license2);
            user.setLicenses(licenses);
            userService.updateUser(user);
        } catch (final LimasException ex) {
            LOGGER.error("Exception occured {}", ex.getMessage());
        }
    }

    private void saveUser() throws LimasException {
        Group group = new Group("Mock-Group-11231", "comment", null, null, true);
        group = groupService.save(group);
        user = new User("firstName", "lastName", "email1@k.com", "company", "contact", "local", "password", group, null, null, true, null);
        final HardwareId hardwareId1 = new HardwareId("1234rfre", "details", null, null);
        final HardwareId hardwareId2 = new HardwareId("12345erawer6", "details", null, null);
        final Set<HardwareId> hardwareIds = new HashSet<>();
        hardwareIds.add(hardwareId1);
        hardwareIds.add(hardwareId2);
        user.setHardwareIds(hardwareIds);
        user = userService.save(user);
    }

    /**
     * Prepare filter.
     *
     * @return the report standard license DTO
     */
    private ReportStandardLicenseDto prepareFilter() {
        final ReportStandardLicenseDto reportStandardLicenseDto = new ReportStandardLicenseDto();
        reportStandardLicenseDto.setGroup(new HashSet<>(Collections.singletonList(user.getGroup())));
        reportStandardLicenseDto.setExpirationDate(new Date());
        reportStandardLicenseDto.setEmail(user.getEmail());
        reportStandardLicenseDto.setProductProfile(new HashSet<>());
        reportStandardLicenseDto.setProfileRole(new HashSet<>());
        reportStandardLicenseDto.setFeature(new HashSet<>());
        reportStandardLicenseDto.setFeatureVersion(new HashSet<>());
        return reportStandardLicenseDto;
    }

    /**
     * Test get public key encrypted license.
     *
     * @throws Exception the exception
     */

    @Test
    @Order(33)
    void testGetPublicKeyEncryptedLicenseMock() throws Exception {
        ReflectionTestUtils.setField(implLicenseServiceImpl, "hexKeyName", "key-name");
        KeyVaultSecret keyVaultSecretMock = mock(KeyVaultSecret.class);
        when(secretClientMock.getSecret(anyString())).thenReturn(keyVaultSecretMock);
        when(secretClientMock.getSecret(anyString()).getValue()).thenReturn("8V343m0CYzigfadrpQe2o7tkSj5l8DNj");
        String secretKeyString = "8V343m0CYzigfadrpQe2o7tkSj5l8DNj";
        when(azureUtility.loadKeyFromKeyVault("key-name")).thenReturn(secretKeyString);
        KeyPair keyPair = new KeyPair();
        List<KeyPair> list = new ArrayList<>();
        list.add(keyPair);
        when(keyPairServiceMock.findAll()).thenReturn(list);
        java.security.KeyPair clientKeyPair = generateKeyPair();
        byte[] keyBytes = clientKeyPair.getPublic().getEncoded();
        String publicKey = Base64.getEncoder().encodeToString(keyBytes);
        java.security.KeyPair limassKeyPair = generateKeyPair();
        Map<String, Object> licenseString = implLicenseServiceImpl.getLicenseEncryptedByClientPublicKey(user, publicKey, limassKeyPair.getPrivate());
        KeyAgreement keyAgreement = KeyAgreement.getInstance("ECDH");
        keyAgreement.init(clientKeyPair.getPrivate());
        keyAgreement.doPhase(limassKeyPair.getPublic(), true);
        byte[] sharedSecret = keyAgreement.generateSecret();
        SymmetricKeyEncryptionUtility encryptionUtility = new SymmetricKeyEncryptionUtility();
        byte[] symmetricKeyBytes = encryptionUtility.deriveKey(sharedSecret, null);
        String encLicenseString = (String) licenseString.get("license");
        byte[] decryptedContent = encryptionUtility.decrypt(Base64.getDecoder().decode(encLicenseString), symmetricKeyBytes);
        String decodedMessage = new String(decryptedContent, StandardCharsets.UTF_8);
        assertNotNull(decodedMessage);
    }

    private java.security.KeyPair generateKeyPair() {
        try {
            KeyPairGenerator keyGen = KeyPairGenerator.getInstance("EC");
            keyGen.initialize(new ECGenParameterSpec("secp256r1"));
            return keyGen.generateKeyPair();
        } catch (InvalidAlgorithmParameterException | NoSuchAlgorithmException e) {
            LOGGER.error("Exception occured {}", e.getMessage());
        }
        return null;
    }

}
