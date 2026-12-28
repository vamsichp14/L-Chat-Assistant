package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;

import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.EncryptedUserDto;
import com.kpit.limas.dto.FeatureAuthorization;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.dto.LicenseProlongationDto;
import com.kpit.limas.dto.LimasDataDto;
import com.kpit.limas.dto.ProductProfileContext;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IgdprConfigService;
import com.kpit.limas.service.api.IgdprConsentService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IlicenserRequestService;
import com.kpit.limas.service.api.IpasswordService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileAuthorizationService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IupdateService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.controller.SecureController;
import com.kpit.limas.service.dto.GdprConsentDto;
import com.kpit.limas.service.enc.CryptoUtils;
import com.kpit.limas.service.exception.FeatureAuthorizationException;
import com.kpit.limas.service.exception.InvalidInputException;
import com.kpit.limas.service.exception.LimasException;
import jakarta.mail.MessagingException;
import jakarta.servlet.http.HttpServletRequest;
import java.security.InvalidAlgorithmParameterException;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.spec.ECGenParameterSpec;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class SecureControllerTest.
 */
class SecureControllerTest extends LimasServiceApplicationRestTests {
    
    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SecureControllerTest.class);

    /** The Client Controller. */
    @InjectMocks
    private SecureController secureController;

    /** The mock user service. */
    @Mock
    private IuserService mockUserService;

    /** The mock license service. */
    @Mock
    IlicenseService mockLicenseService;

    /** The secret. */
    @Value("${user.password}")
    private String secret;

    /** The gdpr consent. */
    @Mock
    private GdprConsent gdprConsent;

    /** The mock system user service. */
    @Mock
    IsystemUserService mockSystemUserService;

    /** The mock feature service. */
    @Mock
    IfeatureService mockFeatureService;

    /** The mock group service. */
    @Mock
    IgroupService mockGroupService;

    /** The floating license service. */
    @Mock
    IfloatingLicenseService floatingLicenseService;

    /** The floating license config service. */
    @Mock
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The mock gdpr consent service. */
    @Mock
    IgdprConsentService mockGdprConsentService;

    /** The mock license request service. */
    @Mock
    IlicenserRequestService mockLicenseRequestService;

    /** The mock gdpr config service. */
    @Mock
    IgdprConfigService mockGdprConfigService;

    /** The mock product profile service. */
    @Mock
    IproductProfileService mockProductProfileService;

    /** The mock profile authorization service. */
    @Mock
    IprofileAuthorizationService mockProfileAuthorizationService;

    /** The mock password service. */
    @Mock
    IpasswordService mockPasswordService;

    /** The mock update service. */
    @Mock
    IupdateService mockUpdateService;

    /** The mock feature version service. */
    @Mock
    IfeatureVersionService mockFeatureVersionService;

    @Mock
    private ModelMapper mockModelMapper;
    
    /** The crypto utils. */
    @Mock
    CryptoUtils cryptoUtils;
    

    /**
     * Test find user id.
     */
    @Test
    void testFindUserId() {
        String clientId = "abc123";
        User user = new User();
        user.setId(1);
        user.setClientId(clientId);
        user.setGdprConsent(gdprConsent);
        when(mockUserService.findOne(1)).thenReturn(user);
        ResponseEntity<?> responseEntity = secureController.findById(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find user id if not found.
     */
    @Test
    void testFindUserIdIfNotFound() {
        when(mockUserService.findOne(1)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findById(1);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test find email user id.
     */
    @Test
    void testFindEmailUserId() {
        String emailId = "test@kpit.com";
        User user = new User();
        user.setId(1);
        user.setEmail(emailId);
        when(mockUserService.findByEmail(emailId)).thenReturn(user);
        ResponseEntity<?> responseEntity = secureController.find(emailId);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find user email id if not found.
     */
    @Test
    void testFindUserEmailIdIfNotFound() {
        when(mockUserService.findByEmail("test1@kpit.com")).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.find("test1@kpit.com");
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test find list of license.
     */
    @Test
    void testFindListOfLicense() {
        User user = new User();
        user.setId(1);
        License license = Mockito.mock(License.class);
        License license2 = Mockito.mock(License.class);
        user.setLicense(license);
        user.setLicense(license2);
        List<License> mockList = new ArrayList<>();
        License mockUser1 = Mockito.mock(License.class);
        License mockUser2 = Mockito.mock(License.class);
        mockList.add(mockUser1);
        mockList.add(mockUser2);
        when(mockUserService.findOne(1)).thenReturn(user);
        when(mockLicenseService.findByUser(user)).thenReturn(mockList);
        ResponseEntity<?> responseEntity = secureController.find(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find list of license if no content.
     */
    @Test
    void testFindListOfLicenseIfNoContent() {
        when(mockUserService.findOne(1)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.find(1);
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test find system user by name.
     */
    @Test
    void testFindSystemUserByName() {
        SystemUser systemUser = new SystemUser();
        systemUser.setCompany("testCompany");
        systemUser.setEmail("testSuperUser@kpit.com");
        systemUser.setFirstName("testFirstName");
        systemUser.setLastName("testLastName");
        systemUser.setContact("testContact");
        systemUser.setLocal("testLocal");
        systemUser.setPassword(secret);
        systemUser.setEnabled(true);
        systemUser.setId(1);
        systemUser.setUserName("testUser");
        SystemUserRole role = new SystemUserRole();
        role.setName("testRole");
        role.setId(1);
        systemUser.setSystemUserRole(role);
        when(mockSystemUserService.findByUserName(systemUser.getUserName())).thenReturn(systemUser);
        ResponseEntity<?> responseEntity = secureController.findByUserName(systemUser.getUserName());
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find system user by name if no content.
     */
    @Test
    void testFindSystemUserByNameIfNoContent() {
        SystemUser systemUser = Mockito.mock(SystemUser.class);
        systemUser.setUserName("testUser");
        when(mockSystemUserService.findByUserName(systemUser.getUserName())).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findByUserName(systemUser.getUserName());
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test find all features in limas.
     */
    @Test
    void testFindAllFeaturesInLimas() {
        List<Feature> mockList = new ArrayList<>();
        Feature mockFeature1 = Mockito.mock(Feature.class);
        Feature mockFeature2 = Mockito.mock(Feature.class);
        mockList.add(mockFeature1);
        mockList.add(mockFeature2);
        when(mockFeatureService.findAll()).thenReturn(mockList);
        ResponseEntity<?> responseEntity = secureController.findAllFeatures();
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find by group name.
     */
    @Test
    void testFindByGroupName() {
        Group group = Mockito.mock(Group.class);
        group.setName("testGroup");
        when(mockGroupService.findByName(group.getName())).thenReturn(group);
        ResponseEntity<?> responseEntity = secureController.findByGrouoName(group.getName());
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find by group name if not found.
     */
    @Test
    void testFindByGroupNameIfNotFound() {
        Group group = Mockito.mock(Group.class);
        group.setName("testGroup");
        when(mockGroupService.findByName(group.getName())).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findByGrouoName(group.getName());
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get encrypted license for user.
     */
    @Test
    void testGetEncryptedLicenseForUser() {
        User user = new User();
        user.setEmail("test@kpit.com");
        License license = Mockito.mock(License.class);
        License license2 = Mockito.mock(License.class);
        user.setLicense(license);
        user.setLicense(license2);
        when(mockUserService.findByEmail(user.getEmail())).thenReturn(user);
        Map<String, Object> encryptedLicenseMap = new HashMap<>();
        when(mockLicenseService.getEccEncryptedLicense(user)).thenReturn(encryptedLicenseMap);
        ResponseEntity<?> responseEntity = secureController.getEncryptedLicense(user.getEmail());
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test get encrypted license if user not found.
     */
    @Test
    void testGetEncryptedLicenseIfUserNotFound() {
        User user = new User();
        user.setEmail("test@kpit.com");
        when(mockUserService.findByEmail(user.getEmail())).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.getEncryptedLicense(user.getEmail());
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get encrypted license if user no content.
     */
    @Test
    void testGetEncryptedLicenseIfUserNoContent() {
        User user = new User();
        user.setEmail("test@kpit.com");
        user.setLicenses(new HashSet<License>());
        when(mockUserService.findByEmail(user.getEmail())).thenReturn(user);
        ResponseEntity<?> responseEntity = secureController.getEncryptedLicense(user.getEmail());
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test get un encrypted license for user.
     */
    @Test
    void testGetUnEncryptedLicenseForUser() {
        User user = new User();
        user.setEmail("test@kpit.com");
        License license = Mockito.mock(License.class);
        License license2 = Mockito.mock(License.class);
        user.setLicense(license);
        user.setLicense(license2);
        when(mockUserService.findByEmail(user.getEmail())).thenReturn(user);
        Map<String, Object> encryptedLicenseMap = new HashMap<>();
        when(mockLicenseService.getAesEncryptedLicense(user)).thenReturn(encryptedLicenseMap);
        ResponseEntity<?> responseEntity = secureController.getUnEncryptedLicense(user.getEmail());
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test get un encrypted license if user not found.
     */
    @Test
    void testGetUnEncryptedLicenseIfUserNotFound() {
        User user = new User();
        user.setEmail("test@kpit.com");
        when(mockUserService.findByEmail(user.getEmail())).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.getUnEncryptedLicense(user.getEmail());
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get un encrypted license if user no content.
     */
    @Test
    void testGetUnEncryptedLicenseIfUserNoContent() {
        User user = new User();
        user.setEmail("test@kpit.com");
        user.setLicenses(new HashSet<License>());
        when(mockUserService.findByEmail(user.getEmail())).thenReturn(user);
        ResponseEntity<?> responseEntity = secureController.getUnEncryptedLicense(user.getEmail());
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test find floating license for user.
     */
    @Test
    void testFindFloatingLicenseForUser() {
        List<FloatingLicenseConfig> mockList = new ArrayList<>();
        when(floatingLicenseConfigService.findByUser(1)).thenReturn(mockList);
        ResponseEntity<?> responseEntity = secureController.findFloatingLicense(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find floating license by email id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testFindFloatingLicenseByEmailId() throws LimasException {
        List<FloatingLicense> mockList = new ArrayList<>();
        when(floatingLicenseService.findByUserEmail("test@kpit.com")).thenReturn(mockList);
        ResponseEntity<?> responseEntity = secureController.findFloatingLicenseByEmail("test@kpit.com");
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test create floating license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateFloatingLicense() throws LimasException {
        FloatingLicenseRequestDto dto = Mockito.mock(FloatingLicenseRequestDto.class);
        FloatingLicense floatingLicense = Mockito.mock(FloatingLicense.class);
        when(floatingLicenseService.save(dto)).thenReturn(floatingLicense);
        ResponseEntity<?> responseEntity = secureController.create(dto);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test create floating license bad request.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateFloatingLicenseBadRequest() throws LimasException {
        FloatingLicenseRequestDto dto = Mockito.mock(FloatingLicenseRequestDto.class);
        when(floatingLicenseService.save(dto)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = secureController.create(dto);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }

    /**
     * Test release floating license by id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testReleaseFloatingLicenseById() throws LimasException {
        when(floatingLicenseService.release(1)).thenReturn(true);
        ResponseEntity<?> responseEntity = secureController.releaseFloatingLicense(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test prolong license for user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testProlongLicenseForUser() throws LimasException {
        FlProlongationDto dto = Mockito.mock(FlProlongationDto.class);
        FloatingLicense floatingLicense = Mockito.mock(FloatingLicense.class);
        when(floatingLicenseService.prolong(dto)).thenReturn(floatingLicense);
        ResponseEntity<?> responseEntity = secureController.prolongLicense(dto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test prolong license with ping back time.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testProlongLicenseWithPingBackTime() throws LimasException {
        LicenseProlongationDto dto = Mockito.mock(LicenseProlongationDto.class);
        Map<String, Object> licenseMap = new HashMap<>();
        when(mockLicenseService.prolong(dto)).thenReturn(licenseMap);
        ResponseEntity<?> responseEntity = secureController.prolongLicense(dto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test prolong license with ping back time if not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testProlongLicenseWithPingBackTimeIfNotFound() throws LimasException {
        LicenseProlongationDto dto = Mockito.mock(LicenseProlongationDto.class);
        when(mockLicenseService.prolong(dto)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.prolongLicense(dto);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test prolong un encrypted with ping back time.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testProlongUnEncryptedWithPingBackTime() throws LimasException {
        LicenseProlongationDto dto = Mockito.mock(LicenseProlongationDto.class);
        Map<String, Object> licenseMap = new HashMap<>();
        when(mockLicenseService.prolongUnEncryptedLicense(dto)).thenReturn(licenseMap);
        ResponseEntity<?> responseEntity = secureController.prolongUnEncryptedLicense(dto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test prolong un encrypted license with ping back time if not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testProlongUnEncryptedLicenseWithPingBackTimeIfNotFound() throws LimasException {
        LicenseProlongationDto dto = Mockito.mock(LicenseProlongationDto.class);
        when(mockLicenseService.prolongUnEncryptedLicense(dto)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.prolongUnEncryptedLicense(dto);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test delete gdpr consent for user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testDeleteGdprConsentForUser() throws LimasException {
        GdprConsent consent = Mockito.mock(GdprConsent.class);
        when(mockGdprConsentService.findOne(1)).thenReturn(consent);
        when(mockGdprConsentService.delete(consent)).thenReturn(true);
        ResponseEntity<?> responseEntity = secureController.deleteGdprConsent(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test delete gdpr consent for user server error.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testDeleteGdprConsentForUserServerError() throws LimasException {
        GdprConsent consent = Mockito.mock(GdprConsent.class);
        when(mockGdprConsentService.findOne(1)).thenReturn(consent);
        when(mockGdprConsentService.delete(consent)).thenReturn(false);
        ResponseEntity<?> responseEntity = secureController.deleteGdprConsent(1);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }

    /**
     * Test find gdpr consent by id for user.
     */
    @Test
    void testFindGdprConsentByIdForUser() {
        GdprConsent consent = Mockito.mock(GdprConsent.class);
        when(mockGdprConsentService.findOne(1)).thenReturn(consent);
        ResponseEntity<?> responseEntity = secureController.findGdprConsentById(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find gdpr consent by id no content.
     */
    @Test
    void testFindGdprConsentByIdNoContent() {
        when(mockGdprConsentService.findOne(1)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findGdprConsentById(1);
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test find gdpr consent by user id for user.
     */
    @Test
    void testFindGdprConsentByUserIdForUser() {
        GdprConsent consent = Mockito.mock(GdprConsent.class);
        when(mockGdprConsentService.findByUserId(1)).thenReturn(consent);
        ResponseEntity<?> responseEntity = secureController.findGdprConsentByUserId(1);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find gdpr consent by user id no content.
     */
    @Test
    void testFindGdprConsentByUserIdNoContent() {
        when(mockGdprConsentService.findByUserId(1)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findGdprConsentByUserId(1);
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test find gdpr consent by email id for user.
     */
    @Test
    void testFindGdprConsentByEmailIdForUser() {
        GdprConsent consent = Mockito.mock(GdprConsent.class);
        User user = Mockito.mock(User.class);
        when(mockUserService.findByEmail("test@kpit.com")).thenReturn(user);
        when(mockGdprConsentService.findByUser(user)).thenReturn(consent);
        ResponseEntity<?> responseEntity = secureController.findGdprConsentByEmailId("test@kpit.com");
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find gdpr consent by email id not found.
     */
    @Test
    void testFindGdprConsentByEmailIdNotFound() {
        User user = Mockito.mock(User.class);
        when(mockUserService.findByEmail("test@kpit.com")).thenReturn(user);
        when(mockGdprConsentService.findByUser(user)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findGdprConsentByEmailId("test@kpit.com");
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test revoke gdpr consent by email id internal server error.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testRevokeGdprConsentByEmailIdInternalServerError() throws LimasException {
        GdprConsent consent = Mockito.mock(GdprConsent.class);
        User user = Mockito.mock(User.class);
        when(mockUserService.findByEmail("test@kpit.com")).thenReturn(user);
        when(mockGdprConsentService.delete(consent)).thenReturn(false);
        ResponseEntity<?> responseEntity = secureController.revokeGdprConsentByEmailId("test@kpit.com");
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }

    /**
     * Test find pending license request by email id for user.
     */
    @Test
    void testFindPendingLicenseRequestByEmailIdForUser() {
        LicenseRequest licenseRequest = Mockito.mock(LicenseRequest.class);
        when(mockLicenseRequestService.findByEmailAndProcessedOnIsNull("test@kpit.com")).thenReturn(licenseRequest);
        ResponseEntity<?> responseEntity = secureController.findPendingLicenseRequestByEmailId("test@kpit.com");
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find pending license request by email id not found.
     */
    @Test
    void testFindPendingLicenseRequestByEmailIdNotFound() {
        when(mockLicenseRequestService.findByEmailAndProcessedOnIsNull("test@kpit.com")).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.findPendingLicenseRequestByEmailId("test@kpit.com");
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test find all gdpr config.
     */
    @Test
    void testFindAllGdprConfig() {
        GdprConfig config = Mockito.mock(GdprConfig.class);
        List<GdprConfig> gdprConfigs = new ArrayList<>();
        gdprConfigs.add(config);
        when(mockGdprConfigService.findAll()).thenReturn(gdprConfigs);
        ResponseEntity<?> responseEntity = secureController.findAll();
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test save user and get license for given user.
     *
     * @throws LimasException the limas exception
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws InvalidAlgorithmParameterException the invalid algorithm parameter exception
     */
    @Test
    void testSaveUserAndGetLicenseForGivenUser() throws LimasException, NoSuchAlgorithmException, InvalidAlgorithmParameterException {
        EncryptedUserDto encryptedUserDto = new EncryptedUserDto();
        User user = Mockito.mock(User.class);
        user.setId(1);
        encryptedUserDto.setUser(user);
        encryptedUserDto.setEccEncrypted(true);
        String token = "stringToken";
        String publicKey = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE04txpdcoDgTSgJ1ariLYv7VMNU//gR88ZobkkKLZkCqgp4nyzjSnQ7XEEzJ1RVQAbH4kcQZjwkKrdy6AjhiAwQ==";
        when(mockUserService.findOne(encryptedUserDto.getUser().getId())).thenReturn(user);
        when(mockUserService.generateToken(user.getEmail())).thenReturn(token);
        when(mockUserService.updateUser(user)).thenReturn(user);
        Map<String, Object> encryptedLicenseMap = new HashMap<>();
        KeyPair limassKeyPair = generateKeyPair();
        when(cryptoUtils.generateKeyPair()).thenReturn(limassKeyPair);
        when(mockLicenseService.getEccEncryptedLicense(user)).thenReturn(encryptedLicenseMap);
        when(mockLicenseService.getLicenseEncryptedByClientPublicKey(user, publicKey, limassKeyPair.getPrivate())).thenReturn(encryptedLicenseMap);
        ResponseEntity<?> responseEntity = secureController.saveUserAndGetLicense(encryptedUserDto, publicKey);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
        assertNotNull(responseEntity.getHeaders().get("X-Public-Key"));
    }

    private KeyPair generateKeyPair() {
        try {
            KeyPairGenerator keyGen = KeyPairGenerator.getInstance("EC");
            keyGen.initialize(new ECGenParameterSpec("secp256r1"));
            return keyGen.generateKeyPair();
        } catch (InvalidAlgorithmParameterException | NoSuchAlgorithmException e) {
            LOGGER.error("Exception occured {}", e.getMessage());
        }
        return null;
    }

    /**
     * Test save user and get license by aes encrypted license.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testSaveUserAndGetLicenseByAesEncryptedLicense() throws LimasException {
        EncryptedUserDto encryptedUserDto = new EncryptedUserDto();
        User user = Mockito.mock(User.class);
        user.setId(1);
        encryptedUserDto.setUser(user);
        encryptedUserDto.setEccEncrypted(false);
        when(mockUserService.findOne(encryptedUserDto.getUser().getId())).thenReturn(null);
        when(mockUserService.save(user)).thenReturn(user);
        Map<String, Object> encryptedLicenseMap = new HashMap<>();
        when(mockLicenseService.getAesEncryptedLicense(user)).thenReturn(encryptedLicenseMap);
        ResponseEntity<?> responseEntity = secureController.saveUserAndGetLicense(encryptedUserDto, null);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test save user and get license return internal server error.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testSaveUserAndGetLicenseReturnInternalServerError() throws LimasException {
        EncryptedUserDto encryptedUserDto = new EncryptedUserDto();
        User user = Mockito.mock(User.class);
        user.setId(1);
        encryptedUserDto.setUser(user);
        encryptedUserDto.setEccEncrypted(true);
        String token = "stringToken";
        when(mockUserService.findOne(encryptedUserDto.getUser().getId())).thenReturn(user);
        when(mockUserService.generateToken(user.getEmail())).thenReturn(token);
        when(mockUserService.updateUser(user)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = secureController.saveUserAndGetLicense(encryptedUserDto, null);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }

    /**
     * Test get limas entities dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetLimasEntitiesDto() throws LimasException {
        LimasDataDto limasDataDto = new LimasDataDto();
        limasDataDto.setClientId("testClient");
        limasDataDto.setEmail("test@kpit.com");
        User user = Mockito.mock(User.class);
        when(mockUserService.findByEmailAndClientId(limasDataDto.getEmail(), limasDataDto.getClientId())).thenReturn(user);
        Set<String> groupSet = new HashSet<String>();
        groupSet.add("testGroup");
        limasDataDto.setGroupNames(groupSet);
        Group group = Mockito.mock(Group.class);
        when(mockGroupService.findByName("testGroup")).thenReturn(group);
        Set<String> profileSet = new HashSet<String>();
        profileSet.add("testProfile");
        limasDataDto.setProfileNames(profileSet);
        ProductProfile productProfile = Mockito.mock(ProductProfile.class);
        when(mockProductProfileService.findByName("testProfile")).thenReturn(productProfile);
        ResponseEntity<?> responseEntity = secureController.getLimasEntities(limasDataDto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test get limas entities null value.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetLimasEntitiesNullValue() throws LimasException {
        LimasDataDto limasDataDto = new LimasDataDto();
        limasDataDto.setEmail("test@kpit.com");
        User user = Mockito.mock(User.class);
        when(mockUserService.findByEmail(limasDataDto.getEmail())).thenReturn(user);
        Set<String> groupSet = new HashSet<String>();
        groupSet.add("testGroup");
        limasDataDto.setGroupNames(groupSet);
        when(mockGroupService.findByName("testGroup")).thenReturn(null);
        Set<String> profileSet = new HashSet<String>();
        profileSet.add("testProfile");
        limasDataDto.setProfileNames(profileSet);
        when(mockProductProfileService.findByName("testProfile")).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.getLimasEntities(limasDataDto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test update version for given profile.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUpdateVersionForGivenProfile() throws LimasException {
        ProfileUpdateDto profileUpdateDto = Mockito.mock(ProfileUpdateDto.class);
        ProfileUpdateReportDto profileUpdateReportDto = Mockito.mock(ProfileUpdateReportDto.class);
        profileUpdateReportDto.setStatus(0);
        when(mockProfileAuthorizationService.updateProfileRole(profileUpdateDto)).thenReturn(profileUpdateReportDto);
        ResponseEntity<?> responseEntity = secureController.updateVersion(profileUpdateDto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test update version for given profile retun bad request.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUpdateVersionForGivenProfileRetunBadRequest() throws LimasException {
        ProfileUpdateDto profileUpdateDto = Mockito.mock(ProfileUpdateDto.class);
        ProfileUpdateReportDto profileUpdateReportDto = new ProfileUpdateReportDto();
        profileUpdateReportDto.setStatus(11);
        when(mockProfileAuthorizationService.updateProfileRole(profileUpdateDto)).thenReturn(profileUpdateReportDto);
        ResponseEntity<?> responseEntity = secureController.updateVersion(profileUpdateDto);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }

    /**
     * Test reset password for requested user.
     *
     * @throws LimasException the limas exception
     * @throws MessagingException the messaging exception
     */
    @Test
    void testResetPasswordForRequestedUser() throws LimasException, MessagingException {
        doNothing().when(mockPasswordService).sendPasswordResetToken("test@kpit.com");
        ResponseEntity<?> responseEntity = secureController.resetPassword("test@kpit.com");
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test reset password for requested user retrun exception.
     *
     * @throws LimasException the limas exception
     * @throws MessagingException the messaging exception
     */
    @Test
    void testResetPasswordForRequestedUserRetrunException() throws LimasException, MessagingException {
        doThrow(new LimasException("error")).when(mockPasswordService).sendPasswordResetToken("test@kpit.com");
        ResponseEntity<?> responseEntity = secureController.resetPassword("test@kpit.com");
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }

    /**
     * Test upload updates for given dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUploadUpdatesForGivenDto() throws LimasException {
        MultipartFile multipartFile = Mockito.mock(MultipartFile.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.findFeatureAndUploadUpdates("testUpdateDtoJsonString", multipartFile)).thenReturn("updates");
        ResponseEntity<?> responseEntity = secureController.uploadUpdates("testUpdateDtoJsonString", request, multipartFile);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test upload updates if internal server error.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUploadUpdatesIfInternalServerError() throws LimasException {
        MultipartFile multipartFile = Mockito.mock(MultipartFile.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.findFeatureAndUploadUpdates("testUpdateDtoJsonString", multipartFile)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = secureController.uploadUpdates("testUpdateDtoJsonString", request, multipartFile);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }

    /**
     * Test upload updates if bad request.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUploadUpdatesIfBadRequest() throws LimasException {
        MultipartFile multipartFile = Mockito.mock(MultipartFile.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.findFeatureAndUploadUpdates("testUpdateDtoJsonString", multipartFile)).thenThrow(InvalidInputException.class);
        ResponseEntity<?> responseEntity = secureController.uploadUpdates("testUpdateDtoJsonString", request, multipartFile);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }

    /**
     * Test create feature authorization requested dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateFeatureAuthorizationRequestedDto() throws LimasException {
        FeatureAuthorizationRequestDto authorizationRequestDto = Mockito.mock(FeatureAuthorizationRequestDto.class);
        authorizationRequestDto.setEmail("test@kpit.com");
        List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
        FeatureAuthorization authorization = Mockito.mock(FeatureAuthorization.class);
        featureAuthorizations.add(authorization);
        when(mockLicenseService.createFeatureAuthorization(authorizationRequestDto)).thenReturn(featureAuthorizations);
        ResponseEntity<?> responseEntity = secureController.createFeatureAuthorization(authorizationRequestDto);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test create feature authorization if not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateFeatureAuthorizationIfNotFound() throws LimasException {
        FeatureAuthorizationRequestDto authorizationRequestDto = Mockito.mock(FeatureAuthorizationRequestDto.class);
        authorizationRequestDto.setEmail("test@kpit.com");
        List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
        when(mockLicenseService.createFeatureAuthorization(authorizationRequestDto)).thenReturn(featureAuthorizations);
        ResponseEntity<?> responseEntity = secureController.createFeatureAuthorization(authorizationRequestDto);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test create feature authorization if internal server error.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateFeatureAuthorizationIfInternalServerError() throws LimasException {
        FeatureAuthorizationRequestDto authorizationRequestDto = Mockito.mock(FeatureAuthorizationRequestDto.class);
        authorizationRequestDto.setEmail("test@kpit.com");
        when(mockLicenseService.createFeatureAuthorization(authorizationRequestDto)).thenThrow(new FeatureAuthorizationException("error"));
        ResponseEntity<?> responseEntity = secureController.createFeatureAuthorization(authorizationRequestDto);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, responseEntity.getStatusCode());
    }

    /**
     * Test get delta updates for requestd feature.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetDeltaUpdatesForRequestdFeature() throws LimasException {
        DeltaUpdateDto deltaUpdateDto = Mockito.mock(DeltaUpdateDto.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getDeltaUpdates(deltaUpdateDto)).thenReturn("DataUpdateString");
        ResponseEntity<?> responseEntity = secureController.getDeltaUpdates(deltaUpdateDto, request);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test get delta updates if not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetDeltaUpdatesIfNotFound() throws LimasException {
        DeltaUpdateDto deltaUpdateDto = Mockito.mock(DeltaUpdateDto.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getDeltaUpdates(deltaUpdateDto)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = secureController.getDeltaUpdates(deltaUpdateDto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get delta updates if null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetDeltaUpdatesIfNull() throws LimasException {
        DeltaUpdateDto deltaUpdateDto = Mockito.mock(DeltaUpdateDto.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getDeltaUpdates(deltaUpdateDto)).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.getDeltaUpdates(deltaUpdateDto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get updates if null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetUpdatesIfNull() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getUpdates(updateDto)).thenReturn(null);
        when(mockFeatureVersionService.getFatureVersionOfFeature(updateDto.getFeatureId(), updateDto.getFeatureVersion())).thenReturn("UpdateMessage");
        ResponseEntity<?> responseEntity = secureController.getUpdates(updateDto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get updates if not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetUpdatesIfNotFound() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getUpdates(updateDto)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = secureController.getUpdates(updateDto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get updates for requestd feature.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetUpdatesForRequestdFeature() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getUpdates(updateDto)).thenReturn("UpdateString");
        when(mockFeatureVersionService.getFatureVersionOfFeature(updateDto.getFeatureId(), updateDto.getFeatureVersion())).thenReturn("UpdateMessage");
        ResponseEntity<?> responseEntity = secureController.getUpdates(updateDto, request);
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find all created product profiles.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testFindAllCreatedProductProfiles() throws LimasException {
        List<ProductProfile> productProfiles = new ArrayList<>();
        ProductProfile profile = Mockito.mock(ProductProfile.class);
        ProductProfile profile1 = Mockito.mock(ProductProfile.class);
        productProfiles.add(profile);
        productProfiles.add(profile1);
        when(mockProductProfileService.findAll()).thenReturn(productProfiles);
        ProductProfileContext context = Mockito.mock(ProductProfileContext.class);
        when(mockProductProfileService.getProductProfileContext(profile)).thenReturn(context);
        ResponseEntity<?> responseEntity = secureController.findAllProductProfiles();
        assertEquals(HttpStatus.OK, responseEntity.getStatusCode());
    }

    /**
     * Test find all created product profiles if no content.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testFindAllCreatedProductProfilesIfNoContent() throws LimasException {
        List<ProductProfile> productProfiles = new ArrayList<>();
        when(mockProductProfileService.findAll()).thenReturn(productProfiles);
        ResponseEntity<?> responseEntity = secureController.findAllProductProfiles();
        assertEquals(HttpStatus.NO_CONTENT, responseEntity.getStatusCode());
    }

    /**
     * Test create gdpr consent for user bad request.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateGdprConsentForUserBadRequest() throws LimasException {
        GdprConsent gdprConsent = Mockito.mock(GdprConsent.class);
        GdprConsentDto gdprConsentDto = Mockito.mock(GdprConsentDto.class);
        when(mockGdprConsentService.save(gdprConsent)).thenReturn(gdprConsent);
        ResponseEntity<?> responseEntity = secureController.createGdprConsent(gdprConsentDto);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }

    /**
     * Test create gdpr consent for user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testCreateGdprConsentForUser() throws LimasException {
        GdprConsent gdprConsent = Mockito.mock(GdprConsent.class);
        GdprConsentDto gdprConsentDto = Mockito.mock(GdprConsentDto.class);
        when(mockModelMapper.map(gdprConsentDto, GdprConsent.class)).thenReturn(gdprConsent);
        when(mockGdprConsentService.save(gdprConsent)).thenReturn(gdprConsent);
        ResponseEntity<?> responseEntity = secureController.createGdprConsent(gdprConsentDto);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test update gdpr consent for user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUpdateGdprConsentForUser() throws LimasException {
        GdprConsent gdprConsent = Mockito.mock(GdprConsent.class);
        GdprConsentDto gdprConsentDto = Mockito.mock(GdprConsentDto.class);
        when(mockModelMapper.map(gdprConsentDto, GdprConsent.class)).thenReturn(gdprConsent);
        when(mockGdprConsentService.update(gdprConsent)).thenReturn(gdprConsent);
        ResponseEntity<?> responseEntity = secureController.updateGdprConsent(gdprConsentDto);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Testupdate gdpr consent by user email id.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testupdateGdprConsentByUserEmailId() throws LimasException {
        GdprConsent gdprConsent = Mockito.mock(GdprConsent.class);
        GdprConsentDto gdprConsentDto = Mockito.mock(GdprConsentDto.class);
        User user = Mockito.mock(User.class);
        when(mockModelMapper.map(gdprConsentDto, GdprConsent.class)).thenReturn(gdprConsent);
        when(mockUserService.findByEmail("test@kpit.com")).thenReturn(user);
        when(mockUserService.update(user)).thenReturn(user);
        ResponseEntity<?> responseEntity = secureController.updateGdprConsentByEmailId("test@kpit.com", gdprConsentDto);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Testupdate gdpr consent by user email id bad request.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testupdateGdprConsentByUserEmailIdBadRequest() throws LimasException {
        GdprConsentDto gdprConsentDto = Mockito.mock(GdprConsentDto.class);
        when(mockModelMapper.map(gdprConsentDto, GdprConsent.class)).thenReturn(null);
        when(mockUserService.findByEmail("test@kpit.com")).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.updateGdprConsentByEmailId("test@kpit.com", gdprConsentDto);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }
    
    @Test
    void testEncryptedLicense() throws LimasException {
        GdprConsentDto gdprConsentDto = Mockito.mock(GdprConsentDto.class);
        when(mockModelMapper.map(gdprConsentDto, GdprConsent.class)).thenReturn(null);
        when(mockUserService.findByEmail("test@kpit.com")).thenReturn(null);
        ResponseEntity<?> responseEntity = secureController.updateGdprConsentByEmailId("test@kpit.com", gdprConsentDto);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }
}
