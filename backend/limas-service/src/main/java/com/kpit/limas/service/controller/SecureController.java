package com.kpit.limas.service.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseFileRequestDto;
import com.kpit.limas.dao.entity.LicenseRequest;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.CsrDto;
import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.EncryptedUserDto;
import com.kpit.limas.dto.FeatureAuthorization;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FeatureAuthorizationResponseDto;
import com.kpit.limas.dto.FeatureContext;
import com.kpit.limas.dto.FlProlongationDto;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.dto.LicenseProlongationDto;
import com.kpit.limas.dto.LimasDataDto;
import com.kpit.limas.dto.ProductProfileContext;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.dto.ResponseDto;
import com.kpit.limas.dto.SystemUserDto;
import com.kpit.limas.dto.SystemUserRoleDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.dto.UserDto;
import com.kpit.limas.service.LimasUtils;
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
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IupdateService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.dto.GdprConsentDto;
import com.kpit.limas.service.dto.GroupDto;
import com.kpit.limas.service.dto.ProductProfileDto;
import com.kpit.limas.service.enc.ClientCertificateService;
import com.kpit.limas.service.enc.ClientCertificateUtility;
import com.kpit.limas.service.enc.CryptoUtils;
import com.kpit.limas.service.exception.FeatureAuthorizationException;
import com.kpit.limas.service.exception.InvalidInputException;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.mail.MessagingException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.KeyPair;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.SignatureException;
import java.security.cert.CertificateEncodingException;
import java.security.spec.InvalidKeySpecException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.crypto.BadPaddingException;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import org.bouncycastle.asn1.x500.style.BCStyle;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.ObjectUtils;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class SecureController.
 */
@RestController
@RequestMapping("secure/limas/api")
@OpenAPIDefinition(tags = { @Tag(name = "JWTAuthController", description = "Operations pertaining to API calls that require JWT authentication") })
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods", "PMD.CyclomaticComplexity" })
@SuppressFBWarnings(
        value = {"ENTITY_LEAK", "ENTITY_MASS_ASSIGNMENT"},
        justification = "This controller preserves the existing request and response entity contracts used by current clients")
@PreAuthorize("hasRole('LICENSEUSER')")
public class SecureController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SecureController.class);

    /** The Constant CLIENT_ID. */
    private static final String CLIENT_ID = "clientId";

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The group service. */
    @Autowired
    IgroupService groupService;

    /** The license service. */
    @Autowired
    IlicenseService licenseService;

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The floating license config service. */
    @Autowired
    IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The floating license service. */
    @Autowired
    IfloatingLicenseService floatingLicenseService;

    /** The crypto utils. */
    @Autowired
    CryptoUtils cryptoUtils;

    /** The update service. */
    @Autowired
    private IupdateService updateService;

    /** The gdpr consent service. */
    @Autowired
    IgdprConsentService gdprConsentService;

    /** The license request service. */
    @Autowired
    IlicenserRequestService licenseRequestService;

    /** The gdpr config service. */
    @Autowired
    IgdprConfigService gdprConfigService;

    /** The profile authorization service. */
    @Autowired
    IprofileAuthorizationService profileAuthorizationService;

    /** The password service. */
    @Autowired
    IpasswordService passwordService;

    /** The profile roles service. */
    @Autowired
    IprofileRolesService profileRolesService;

    /** The model mapper. */
    @Autowired
    private ModelMapper modelMapper;

    /** The certificate service. */
    @Autowired
    ClientCertificateService clientCertificateService;

    /** The default user identifier. */
    @Value("${defaultUserIdentifier}")
    String defaultUserIdentifier;

    /** The validation enabled. */
    @Value("${certificate.validation.enabled}")
    Boolean validationEnabled;

    /** The feature version service. */
    @Autowired
    private IfeatureVersionService featureVersionService;

    /** The secure random. */
    private SecureRandom secureRandom = new SecureRandom();

    /**
     * Find by id.
     *
     * @param id the id
     * @return the response entity
     */
    @GetMapping(value = "/users/i/{id}")
    @Operation(summary = "Find user for the given identity (id)")
    public ResponseEntity<UserDto> findById(@PathVariable("id") long id) {
        final User user = userService.findOne(id);
        return (null == user) ? new ResponseEntity<>(HttpStatus.NOT_FOUND) : new ResponseEntity<>(generateUserDto(user), HttpStatus.OK);
    }

    /**
     * User dto generator.
     *
     * @param user object.
     * @return dto.
     */
    private UserDto generateUserDto(User user) {
        return new UserDto(user.getEmail(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getCompany(), user.getContact(), user.getLocal(), user.getPassword(),
                user.getGroup(), user.getHardwareIds(), user.getLicenses(), user.isEnabled());
    }

    /**
     * Find.
     *
     * @param email the email
     * @return the response entity
     */
    @GetMapping(value = "/users/{email:.+}")
    @Operation(summary = "Find user for the given email address")
    public ResponseEntity<UserDto> find(@PathVariable("email") String email) {
        final User user = userService.findByEmail(email);
        return (null == user) ? new ResponseEntity<>(HttpStatus.NOT_FOUND) : new ResponseEntity<>(generateUserDto(user), HttpStatus.OK);
    }

    /**
     * Find.
     *
     * @param userId the user id
     * @return the response entity
     */

    @GetMapping(value = "/license/{userid}")
    @Operation(summary = "List licenses for the given user")
    public ResponseEntity<List<License>> find(final @PathVariable("userid") long userId) {
        final User user = userService.findOne(userId);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            final List<License> licenses = licenseService.findByUser(user);
            return new ResponseEntity<>(licenses, HttpStatus.OK);
        }
    }

    /**
     * Find by user name.
     *
     * @param username the username
     * @return the response entity
     */

    @GetMapping(value = "/sysusers/{username}")
    @Operation(summary = "Find system user for the given email address")
    public ResponseEntity<SystemUserDto> findByUserName(@PathVariable("username") String username) {
        final SystemUser systemUser = systemUserService.findByUserName(username);
        return (null == systemUser) ? new ResponseEntity<>(HttpStatus.NOT_FOUND) : new ResponseEntity<>(generateSystemUserDto(systemUser), HttpStatus.OK);
    }

    /**
     * System user dto generator.
     *
     * @param systemUser the system user
     * @return dto.
     */
    private SystemUserDto generateSystemUserDto(SystemUser systemUser) {
        return new SystemUserDto(systemUser.getId(), systemUser.getEmail(), systemUser.getFirstName(), systemUser.getLastName(), systemUser.getEmail(), systemUser.getCompany(),
                systemUser.getContact(), systemUser.getLocal(), systemUser.getPassword(), systemUser.isEnabled(), systemUser.getId(),
                generateSystemUserRoleDto(systemUser.getSystemUserRole()), systemUser.getGroups(), systemUser.getProfiles());
    }

    /**
     * System user role dto generator.
     *
     * @param systemUserRole object.
     * @return dto.
     */
    private SystemUserRoleDto generateSystemUserRoleDto(SystemUserRole systemUserRole) {
        final SystemUserRoleDto systemUserRoleDto = new SystemUserRoleDto();
        systemUserRoleDto.setId(systemUserRole.getId());
        systemUserRoleDto.setName(systemUserRole.getName());
        return systemUserRoleDto;
    }

    /**
     * Find all features.
     *
     * @return the response entity
     */

    @GetMapping(value = "/features")
    @Operation(summary = "List all the features")
    public ResponseEntity<List<FeatureContext>> findAllFeatures() {
        final List<Feature> features = featureService.findAll();
        return new ResponseEntity<>(featureService.getFeatureContext(features), HttpStatus.OK);
    }

    /**
     * Find by grouo name.
     *
     * @param name the name
     * @return the response entity
     */

    @GetMapping(value = "/usergroups/{name}")
    @Operation(summary = "Find group by name")
    public ResponseEntity<GroupDto> findByGrouoName(@PathVariable("name") String name) {
        final Group group = groupService.findByName(name);
        return (null == group) ? new ResponseEntity<>(HttpStatus.NOT_FOUND) : new ResponseEntity<>(generateGroupDto(group), HttpStatus.OK);
    }

    /**
     * Group dto generator.
     *
     * @param group object
     * @return dto.
     */
    private GroupDto generateGroupDto(Group group) {
        return new GroupDto(group.getId(), group.getName(), group.getComment(), group.getParent(), group.getChildren(), group.isEnabled());
    }

    /**
     * Gets the encrypted license.
     *
     * @param email the email
     * @return the encrypted license
     */
    @GetMapping(value = "/license/enc/i/{email:.+}")
    @Operation(summary = "Fetch encrypted license for the given user")
    public ResponseEntity<Map<String, Object>> getEncryptedLicense(final @PathVariable("email") String email) {
        final User user = userService.findByEmail(email);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (user.getLicenses().isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        final Map<String, Object> encryptedLicense = licenseService.getEccEncryptedLicense(user);
        return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
    }

    /**
     * Gets the un encrypted license.
     *
     * @param email the email
     * @return the un encrypted license
     */

    @GetMapping(value = "/license/i/{email:.+}")
    @Operation(summary = "Fetch UnEncrypted license for the given user")
    public ResponseEntity<Map<String, Object>> getUnEncryptedLicense(final @PathVariable("email") String email) {
        final User user = userService.findByEmail(email);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (user.getLicenses().isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        final Map<String, Object> unEncryptedLicense = licenseService.getAesEncryptedLicense(user);
        return new ResponseEntity<>(unEncryptedLicense, HttpStatus.OK);
    }

    /**
     * Find all product profiles.
     *
     * @return the response entity
     */

    @GetMapping(value = "/profiles")
    @Operation(summary = "List all product profiles")
    public ResponseEntity<List<ProductProfileContext>> findAllProductProfiles() {
        final List<ProductProfile> productProfiles = productProfileService.findAll();
        final List<ProductProfileContext> contexts = new ArrayList<>(productProfiles.size());
        for (final ProductProfile productProfile : productProfiles) {
            contexts.add(productProfileService.getProductProfileContext(productProfile));
        }
        return (productProfiles.isEmpty()) ? new ResponseEntity<>(HttpStatus.NO_CONTENT) : new ResponseEntity<>(contexts, HttpStatus.OK);
    }

    /**
     * Find floating license.
     *
     * @param id the id
     * @return the response entity
     */

    @GetMapping(value = "/flconfig/u/{id}")
    @Operation(summary = "List all floating license configurations for the given system user")
    public ResponseEntity<List<FloatingLicenseConfig>> findFloatingLicense(final @PathVariable("id") long id) {
        final List<FloatingLicenseConfig> config = floatingLicenseConfigService.findByUser(id);
        return new ResponseEntity<>(config, HttpStatus.OK);
    }

    /**
     * Find floating license by email.
     *
     * @param email the email
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @GetMapping({
        "/flicense/u/{email:.+}",
        "/flicense/u/{email:.+}/"
    })    @Operation(summary = "List all floating license for the given user email address")
    public ResponseEntity<List<FloatingLicense>> findFloatingLicenseByEmail(@PathVariable("email") String email) throws LimasException {
        final List<FloatingLicense> licenses = floatingLicenseService.findByUserEmail(email);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Creates the.
     *
     * @param requestDto the request dto
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @PostMapping(value = "/flicense")
    @Operation(summary = "Create floating license")
    public ResponseEntity<FloatingLicense> create(@RequestBody FloatingLicenseRequestDto requestDto) throws LimasException {
        try {
            final FloatingLicense floatingLicense = floatingLicenseService.save(requestDto);
            return new ResponseEntity<>(floatingLicense, HttpStatus.CREATED);
        } catch (final LimasException e) {
            return new ResponseEntity<>(new FloatingLicense(), HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Release floating license.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @DeleteMapping(value = "/flicense/r/{id}")
    @Operation(summary = "Release or delete a floating license")
    public ResponseEntity<Boolean> releaseFloatingLicense(@PathVariable("id") long id) throws LimasException {
        return new ResponseEntity<>((floatingLicenseService.release(id)), HttpStatus.OK);
    }

    /**
     * Prolong license.
     *
     * @param dto the dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/flicense/p")
    @Operation(summary = "Prolong or extend floating license with default checkout time")
    public ResponseEntity<FloatingLicense> prolongLicense(@RequestBody FlProlongationDto dto) throws LimasException {
        final FloatingLicense floatingLicense = floatingLicenseService.prolong(dto);
        return new ResponseEntity<>(floatingLicense, HttpStatus.OK);
    }

    /**
     * Prolong license.
     *
     * @param dto the dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/license/prolong")
    @Operation(summary = "Prolong or extend license with configured ping back time")
    public ResponseEntity<Map<String, Object>> prolongLicense(@RequestBody LicenseProlongationDto dto) throws LimasException {
        final Map<String, Object> encryptedLicense = licenseService.prolong(dto);

        if (null == encryptedLicense) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
    }

    /**
     * Prolong un encrypted license.
     *
     * @param dto the dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/license/unenc/prolong")
    @Operation(summary = "Prolong or extend license with configured ping back time")
    public ResponseEntity<Map<String, Object>> prolongUnEncryptedLicense(@RequestBody LicenseProlongationDto dto) throws LimasException {
        final Map<String, Object> unEncryptedLicense = licenseService.prolongUnEncryptedLicense(dto);

        if (null == unEncryptedLicense) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(unEncryptedLicense, HttpStatus.OK);
    }

    /**
     * Gets the updates.
     *
     * @param dto     the dto
     * @param request the request
     * @return the updates
     */

    @PostMapping(value = "/update-management/")
    @Operation(summary = "Get updates for the user")
    public ResponseEntity<ResponseDto> getUpdates(@RequestBody UpdateDto dto, HttpServletRequest request) {
        final ResponseDto response = new ResponseDto();
        String updates = null;
        try {
            updates = updateService.getUpdates(dto);
            response.setData(updates);
            response.setMessage(featureVersionService.getFatureVersionOfFeature(dto.getFeatureId(), dto.getFeatureVersion()));
        } catch (final LimasException e) {
            LOGGER.error("{}", UpdateController.INVALID_REQUEST_MESSAGE, e);
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        if (updates == null) {
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /**
     * Gets the delta updates.
     *
     * @param dto     the dto
     * @param request the request
     * @return the delta updates
     */

    @PostMapping(value = "/update-management/delta/")
    @Operation(summary = "Get delta updates for the user")
    public ResponseEntity<ResponseDto> getDeltaUpdates(@RequestBody DeltaUpdateDto dto, HttpServletRequest request) {
        final ResponseDto response = new ResponseDto();
        String updates = null;
        try {
            updates = updateService.getDeltaUpdates(dto);
            response.setData(updates);
        } catch (final LimasException e) {
            LOGGER.error("{}", UpdateController.INVALID_REQUEST_MESSAGE, e);
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        if (updates == null) {
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /**
     * Creates the gdpr consent.
     *
     * @param gdprConsentDto the gdpr consent dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping(value = "/gdprconsent")
    @Operation(method = "saveGdprConsent", summary = "Save GDPR details for user")
    public ResponseEntity<GdprConsent> createGdprConsent(@Valid final @RequestBody GdprConsentDto gdprConsentDto) throws LimasException {
        final GdprConsent gdprCnst = modelMapper.map(gdprConsentDto, GdprConsent.class);
        if (gdprCnst != null) {
            final GdprConsent savedGdprConsent = gdprConsentService.save(gdprCnst);
            return new ResponseEntity<>(savedGdprConsent, HttpStatus.CREATED);
        } else {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Find gdpr consent by id.
     *
     * @param id the id
     * @return the response entity
     */

    @GetMapping(value = "/gdprconsent/{id}")
    @Operation(method = "findGdprConsentById", summary = "Find gdpr details using identity (id)")
    public ResponseEntity<GdprConsent> findGdprConsentById(final @PathVariable("id") long id) {
        final GdprConsent gdprConsent = gdprConsentService.findOne(id);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            return new ResponseEntity<>(gdprConsent, HttpStatus.OK);
        }
    }

    /**
     * Update gdpr consent.
     *
     * @param gdprConsentDto the gdpr consent dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/gdprconsent")
    @Operation(method = "updateGdprConsentDetails", summary = "Update a gdpr details")
    public ResponseEntity<GdprConsent> updateGdprConsent(final @RequestBody GdprConsentDto gdprConsentDto) throws LimasException {
        final GdprConsent gdprConst = modelMapper.map(gdprConsentDto, GdprConsent.class);
        final GdprConsent updateGdprConsent = gdprConsentService.update(gdprConst);
        return new ResponseEntity<>(updateGdprConsent, HttpStatus.CREATED);
    }

    /**
     * Delete gdpr consent.
     *
     * @param id the id
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @DeleteMapping(value = "/gdprconsent/{id}")
    @Operation(method = "revokeGdprConsentDetails", summary = "Revoke GDPR consent and delete all the user information")
    public ResponseEntity<HttpStatus> deleteGdprConsent(final @PathVariable("id") long id) throws LimasException {
        final GdprConsent gdprConsent = gdprConsentService.findOne(id);
        if (gdprConsentService.delete(gdprConsent)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Find gdpr consent by user id.
     *
     * @param userId the user id
     * @return the response entity
     */

    @GetMapping(value = "/gdprconsent/u/i/{userid}")
    @Operation(method = "getGdprConsentDetailsByUserId", summary = "Get Gdpr consent details by userid")
    public ResponseEntity<GdprConsent> findGdprConsentByUserId(final @PathVariable("userid") long userId) {
        final GdprConsent gdprConsent = gdprConsentService.findByUserId(userId);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            return new ResponseEntity<>(gdprConsent, HttpStatus.OK);
        }
    }

    /**
     * Find gdpr consent by email id.
     *
     * @param email the email
     * @return the response entity
     */

    @GetMapping(value = "/gdprconsent/u/{email:.+}")
    @Operation(method = "getGdprConsentDetailsByUserId", summary = "Get Gdpr consent details by emailid")
    public ResponseEntity<GdprConsent> findGdprConsentByEmailId(@PathVariable("email") String email) {
        final User user = userService.findByEmail(email);
        final GdprConsent gdprConsent = gdprConsentService.findByUser(user);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(gdprConsent, HttpStatus.OK);
        }
    }

    /**
     * Revoke gdpr consent by email id.
     *
     * @param email the email
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @DeleteMapping(value = "/gdprconsent/u/{email:.+}")
    @Operation(method = "getGdprConsentDetailsByUserId", summary = "revoke Gdpr consent details by emailid")
    public ResponseEntity<HttpStatus> revokeGdprConsentByEmailId(@PathVariable("email") String email) throws LimasException {
        final User user = userService.findByEmail(email);
        final GdprConsent gdprConsent = user.getGdprConsent();
        if (gdprConsentService.delete(gdprConsent)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update gdpr consent by email id.
     *
     * @param email          the email
     * @param gdprConsentDto the gdpr consent dto
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "/gdprconsent/u/{email:.+}")
    @Operation(method = "updateGdprConsentDetails", summary = "Update a gdpr details for a particular user")
    public ResponseEntity<GdprConsent> updateGdprConsentByEmailId(@PathVariable("email") String email, final @RequestBody GdprConsentDto gdprConsentDto) throws LimasException {
        final GdprConsent gdprConsent = modelMapper.map(gdprConsentDto, GdprConsent.class);
        final User user = userService.findByEmail(email);
        if (null == user || null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        } else {
            gdprConsent.setUser(user);
            user.setGdprConsent(gdprConsent);
            final User updatedUser = userService.update(user);
            return new ResponseEntity<>(updatedUser.getGdprConsent(), HttpStatus.CREATED);
        }
    }

    /**
     * Find pending license request by email id.
     *
     * @param email the email
     * @return the response entity
     */

    @GetMapping(value = "/request/pending/{email:.+}")
    @Operation(method = "findPendingLicenseRequestByEmail", summary = "Get pending license request for a given email id which is yet to be approved")
    public ResponseEntity<LicenseRequest> findPendingLicenseRequestByEmailId(@PathVariable("email") String email) {

        final LicenseRequest licenseRequest = licenseRequestService.findByEmailAndProcessedOnIsNull(email);
        if (null == licenseRequest) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            return new ResponseEntity<>(licenseRequest, HttpStatus.OK);
        }
    }

    /**
     * Find all.
     *
     * @return the response entity
     */

    @GetMapping(value = "/gdprconfig")
    @Operation(method = "getGdprConfig", summary = "List all gdpr configs")
    public ResponseEntity<List<GdprConfig>> findAll() {
        final List<GdprConfig> gdprConfigs = gdprConfigService.findAll();
        return new ResponseEntity<>(gdprConfigs, HttpStatus.OK);
    }

    /**
     * Creates the feature authorization.
     *
     * @param frequestDto the f request dto
     * @return the response entity
     */

    @PostMapping(value = "/license/featureauthorization")
    @Operation(summary = "Create a feature authorization")
    public ResponseEntity<FeatureAuthorizationResponseDto> createFeatureAuthorization(@RequestBody FeatureAuthorizationRequestDto frequestDto) {
        final FeatureAuthorizationResponseDto responseDto = new FeatureAuthorizationResponseDto();
        try {
            final List<FeatureAuthorization> featureAuthorizations = licenseService.createFeatureAuthorization(frequestDto);
            if (!featureAuthorizations.isEmpty()) {
                responseDto.setFeatureAuthorizations(featureAuthorizations);
                responseDto.setEmail(frequestDto.getEmail());
                responseDto.setMessage("Successfully obtained feature authorizations for user license");
                return new ResponseEntity<>(responseDto, HttpStatus.OK);
            } else {
                responseDto.setEmail(frequestDto.getEmail());
                responseDto.setMessage("Feature authorizations not found for user license");
                responseDto.setFeatureAuthorizations(featureAuthorizations);
                return new ResponseEntity<>(responseDto, HttpStatus.NOT_FOUND);
            }
        } catch (final FeatureAuthorizationException e) {
            responseDto.setMessage(e.getMessage());
            responseDto.setEmail(frequestDto.getEmail());
            return new ResponseEntity<>(responseDto, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Upload updates.
     *
     * @param updateJson the update json
     * @param request    the request
     * @param file       the file
     * @return the response entity
     */

    @PostMapping(value = "update-management/upload/updates", consumes = { MediaType.MULTIPART_FORM_DATA_VALUE }, produces = { MediaType.APPLICATION_JSON_VALUE })
    @Operation(summary = "Upload updates to the server")
    public ResponseEntity<ResponseDto> uploadUpdates(@RequestParam(value = "updateJsonString") String updateJson, HttpServletRequest request,
            @RequestParam(value = "file") MultipartFile file) {
        final ResponseDto response = new ResponseDto();
        try {
            final String updates = updateService.findFeatureAndUploadUpdates(updateJson, file);
            response.setData(updates);
        } catch (final LimasException e) {
            response.setMessage(e.getMessage());
            if (e.getClass().equals(InvalidInputException.class)) {
                return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
            }
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Update version.
     *
     * @param requestDto the request dto
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @PutMapping(value = "pauth/profile/role")
    @Operation(summary = "Update a profile role with new featureVersion")
    public ResponseEntity<ProfileUpdateReportDto> updateVersion(@RequestBody ProfileUpdateDto requestDto) throws LimasException {
        final ProfileUpdateReportDto profileAuthorization = profileAuthorizationService.updateProfileRole(requestDto);
        if (profileAuthorization.getStatus() != 0) {
            return new ResponseEntity<>(profileAuthorization, HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(profileAuthorization, HttpStatus.OK);
    }

    /**
     * Reset password.
     *
     * @param email the email
     * @return the response entity
     */

    @GetMapping(value = "/password-management/{email}")
    @Operation(summary = "Check user in limas and send one time link on users email")
    public ResponseEntity<ResponseDto> resetPassword(@PathVariable("email") String email) {
        final ResponseDto response = new ResponseDto();
        try {
            passwordService.sendPasswordResetToken(email);
        } catch (final LimasException | MessagingException e) {
            LOGGER.error("Exception during password reset", e);
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Creates the profile.
     *
     * @param profile the profile
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @PutMapping(value = "pauth/profile")
    @Operation(summary = "Update a profile role with new featureVersion")
    public ResponseEntity<ProfileUpdateReportDto> createProfile(@RequestBody ProductProfileDto profile) throws LimasException {
        ProductProfile prProfile = modelMapper.map(profile, ProductProfile.class);
        Boolean isSuccessful;
        final String featureVersion = prProfile.getFeatures().iterator().next().getFeatureVersion().iterator().next().getFeatureVersion();
        final ProductProfile existingProfile = productProfileService.findByName(prProfile.getName());
        if (existingProfile == null) {
            isSuccessful = createNewProfile(prProfile, featureVersion);

        } else {
            isSuccessful = updateExistingProfile(prProfile, featureVersion, existingProfile);
        }
        if (!Boolean.TRUE.equals(isSuccessful)) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * Update existing profile.
     *
     * @param prProfile       the pr profile
     * @param featureVersion  the feature version
     * @param existingProfile the existing profile
     * @return the boolean
     * @throws LimasException the limas exception
     */
    public Boolean updateExistingProfile(ProductProfile prProfile, String featureVersion, ProductProfile existingProfile) throws LimasException {
        final Set<Feature> existingFeatures = getExistingFeatures(prProfile.getFeatures());
        final Map<Long, Long> featureAccessLevel = new HashMap<>();
        for (final Feature feature : prProfile.getFeatures()) {
            final Feature newFeature = featureService.findByStringId(feature.getStringId());
            if (newFeature != null) {
                existingFeatures.add(newFeature);
                for (final AccessLevel accessLevel : newFeature.getAccessLevel()) {
                    if (accessLevel.getAccessLevelName().equalsIgnoreCase(feature.getAccessLevel().iterator().next().getAccessLevelName())) {
                        featureAccessLevel.put(newFeature.getId(), accessLevel.getId());
                    }
                }
            }
        }
        existingProfile.setFeatures(existingFeatures);
        productProfileService.update(existingProfile);
        final Set<ProfileRole> profileRoles = existingProfile.getProfileRoles();
        ProfileRole profileRole = null;
        for (final ProfileRole tempRole : profileRoles) {
            if (tempRole.getName().equalsIgnoreCase(prProfile.getProfileRoles().iterator().next().getName())) {
                profileRole = tempRole;
            }
        }
        if (profileRole == null) {
            profileRole = profileRolesService
                    .save(new ProfileRole(prProfile.getProfileRoles().iterator().next().getName(), 1 + secureRandom.nextInt(999), existingProfile.getId()));
        }
        return profileAuthorizationService.createProfileAuthorization(existingProfile.getId(), profileRole.getId(), featureVersion, featureAccessLevel);
    }

    /**
     * Creates the new profile.
     *
     * @param prProfile      the pr profile
     * @param featureVersion the feature version
     * @return the boolean
     * @throws LimasException the limas exception
     */
    public Boolean createNewProfile(ProductProfile prProfile, String featureVersion) throws LimasException {
        final Set<Feature> fetrsSet = new HashSet<>();
        final Map<Long, Long> featureAccessLevelMap = new HashMap<>();
        for (final Feature feature : prProfile.getFeatures()) {
            final Feature newFeature = featureService.findByStringId(feature.getStringId());
            if (newFeature != null) {
                fetrsSet.add(newFeature);
                for (final AccessLevel accessLevel : newFeature.getAccessLevel()) {
                    if (accessLevel.getAccessLevelName().equalsIgnoreCase(feature.getAccessLevel().iterator().next().getAccessLevelName())) {
                        featureAccessLevelMap.put(newFeature.getId(), accessLevel.getId());
                    }
                }
            }
        }

        ProductProfile productProfile1 = new ProductProfile(0, prProfile.getName(), false);
        productProfile1.setFeatures(fetrsSet);
        productProfile1 = productProfileService.save(productProfile1);

        final var profileRole = new ProfileRole(prProfile.getProfileRoles().iterator().next().getName(), 1 + secureRandom.nextInt(999), productProfile1.getId());
        profileRolesService.save(profileRole);
        return profileAuthorizationService.createProfileAuthorization(productProfile1.getId(), profileRole.getId(), featureVersion, featureAccessLevelMap);
    }

    /**
     * Gets the existing features.
     *
     * @param features the features
     * @return the existing features
     */
    private Set<Feature> getExistingFeatures(final Set<Feature> features) {
        final Set<Feature> newFeaturesSet = new HashSet<>(features.size());
        for (final Feature test : features) {
            final Feature newFeature = featureService.findByStringId(test.getStringId());
            newFeaturesSet.add(newFeature);
        }
        return newFeaturesSet;
    }

    /**
     * Gets the limas entities.
     *
     * @param limasDataDto the limas data dto
     * @return the limas entities
     */

    @PostMapping(value = "/get-limas-entities")
    @Operation(summary = "Get User, Graoup, Profile, etc from LIMAS")
    public ResponseEntity<LimasDataDto> getLimasEntities(@RequestBody LimasDataDto limasDataDto) {
        if (StringUtils.hasLength(limasDataDto.getClientId()) && StringUtils.hasLength(limasDataDto.getEmail())) {
            final User user = userService.findByEmailAndClientId(limasDataDto.getEmail(), limasDataDto.getClientId());
            if (user != null) {
                limasDataDto.setUser(user);
            }
        } else if (StringUtils.hasLength(limasDataDto.getEmail())) {
            final User user = userService.findByEmail(limasDataDto.getEmail());
            if (user != null) {
                limasDataDto.setUser(user);
            }
        }
        limasDataDto.getGroupNames().parallelStream().forEach(groupName -> {
            final Group group = groupService.findByName(groupName);
            if (group != null) {
                limasDataDto.getGroups().add(group);
            }
        });
        limasDataDto.getProfileNames().parallelStream().forEach(profileName -> {
            final ProductProfile profile = productProfileService.findByName(profileName);
            if (profile != null) {
                limasDataDto.getProfiles().add(profile);
            }
        });
        return new ResponseEntity<>(limasDataDto, HttpStatus.OK);
    }

    /**
     * Save user and get license.
     *
     * @param encryptedUserDto the encrypted user dto
     * @param publicKey        the public key
     * @return the response entity
     */
    @PostMapping(value = "/save-user-get-license")
    @Operation(summary = "Save user and return encrypted license")
    public ResponseEntity<EncryptedUserDto> saveUserAndGetLicense(@RequestBody EncryptedUserDto encryptedUserDto,
            @RequestHeader(name = "X-Public-Key", required = false) String publicKey) {
        KeyPair limassKeyPair = null;
        MultiValueMap<String, String> responseHeaders = null;
        try {
            User existingUser = userService.findOne(encryptedUserDto.getUser().getId());
            User persistedUser = existingUser != null
                    ? userService.updateUser(encryptedUserDto.getUser())
                    : userService.save(encryptedUserDto.getUser());
            if (ObjectUtils.isEmpty(publicKey)) {
                if (encryptedUserDto.isEccEncrypted()) {
                    encryptedUserDto.setLicense(licenseService.getEccEncryptedLicense(persistedUser));
                } else {
                    encryptedUserDto.setLicense(licenseService.getAesEncryptedLicense(persistedUser));
                }
            } else {
                limassKeyPair = cryptoUtils.generateKeyPair();
                encryptedUserDto.setLicense(licenseService.getLicenseEncryptedByClientPublicKey(persistedUser, publicKey, limassKeyPair.getPrivate()));
                responseHeaders = new LinkedMultiValueMap<>();
                byte[] keyBytes = limassKeyPair.getPublic().getEncoded();
                responseHeaders.add("X-Public-Key", Base64.getEncoder().encodeToString(keyBytes));
            }

        } catch (final LimasException | NoSuchAlgorithmException | InvalidAlgorithmParameterException e) {
            LOGGER.error("Exception while saving user and getting license", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return ObjectUtils.isEmpty(publicKey) ? new ResponseEntity<>(encryptedUserDto, HttpStatus.OK) : new ResponseEntity<>(encryptedUserDto, responseHeaders, HttpStatus.OK);
    }

    /**
     * Gets the User by client Id.
     *
     * @param clientId the client id
     * @return the user
     * @Param clinetId the clinetId
     */
    @GetMapping("/users/clientid/{clientId:.+}")
    @Operation(summary = "Find user for the given clientId")
    public ResponseEntity<User> findUserByClientId(@PathVariable("clientId") String clientId) {
        User user;
        try {
            user = userService.findByClientId(clientId);
            if (null == user) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            return new ResponseEntity<>(user, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Gets the encrypted license.
     *
     * @param clinetId the clinetId
     * @return the encrypted license
     */
    @GetMapping("/license/enc/i/clientid/{clinetId:.+}")
    @Operation(summary = "Fetch encrypted license for the given user")
    public ResponseEntity<Map<String, Object>> getEncryptedLicenseByClientId(final @PathVariable("clinetId") String clinetId) {
        final User user = userService.findByClientId(clinetId);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (user.getLicenses().isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        final Map<String, Object> encryptedLicense = licenseService.getEccEncryptedLicense(user);
        return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
    }

    /**
     * Find gdpr consent by clientId.
     *
     * @param clientId the clientId
     * @return the response entity
     */
    @GetMapping("/gdprconsent/u/clientid/{clientId:.+}")
    @Operation(method = "getGdprConsentDetailsByUserId", summary = "Get Gdpr consent details by emailid")
    public ResponseEntity<GdprConsent> findGdprConsentByClientId(@PathVariable("clientId") String clientId) {
        final User user = userService.findByClientId(clientId);
        final GdprConsent gdprConsent = gdprConsentService.findByUser(user);
        if (null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(gdprConsent, HttpStatus.OK);
        }
    }

    /**
     * Revoke gdpr consent by clientId.
     *
     * @param clientId the clientId
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping("/gdprconsent/u/clientid/{clientId:.+}")
    @Operation(method = "getGdprConsentDetailsByUserId", summary = "revoke Gdpr consent details by clientId")
    public ResponseEntity<GdprConsentDto> revokeGdprConsentByClientId(@PathVariable("clientId") String clientId) throws LimasException {
        final User user = userService.findByClientId(clientId);
        final GdprConsent gdprConsent = user.getGdprConsent();
        if (gdprConsentService.delete(gdprConsent)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update gdpr consent by email id.
     *
     * @param clientId    the clientId
     * @param gdprConsent the gdpr consent
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping("/gdprconsent/u/clientid/{clientId:.+}")
    @Operation(method = "updateGdprConsentDetails", summary = "Update a gdpr details for a particular user")
    public ResponseEntity<GdprConsent> updateGdprConsentByClientId(@PathVariable("clientId") String clientId, final @RequestBody GdprConsent gdprConsent) throws LimasException {
        final User user = userService.findByClientId(clientId);
        if (null == user || null == gdprConsent) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        } else {
            gdprConsent.setUser(user);
            user.setGdprConsent(gdprConsent);
            User updatedUser = userService.update(user);
            return new ResponseEntity<>(updatedUser.getGdprConsent(), HttpStatus.CREATED);
        }
    }

    /**
     * Find floating license by clientId.
     *
     * @param clientId the clientId
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @GetMapping("/flicense/u/clientid/{clientId:.+}")
    @Operation(summary = "List all floating license for the given user clientId")
    public ResponseEntity<List<FloatingLicense>> findFloatingLicenseByClientId(@PathVariable("clientId") String clientId) throws LimasException {
        final List<FloatingLicense> licenses = floatingLicenseService.findByUserClientId(clientId);
        return new ResponseEntity<>(licenses, HttpStatus.OK);
    }

    /**
     * Gets the encrypted license.
     *
     * @param clientCertificate     the client certificate
     * @param licenseFileRequestDto the licenseFileRequestDto
     * @return the encrypted license
     * @throws InvalidKeyException                the InvalidKeyException
     * @throws NoSuchAlgorithmException           the NoSuchAlgorithmException
     * @throws InvalidKeySpecException            the UnsupportedEncodingException
     * @throws NoSuchPaddingException             the NoSuchPaddingException
     * @throws SignatureException                 the SignatureException
     * @throws BadPaddingException                the BadPaddingException
     * @throws IllegalBlockSizeException          the IllegalBlockSizeException
     * @throws IOException                        the IO Exception
     * @throws InvalidAlgorithmParameterException the Invalid Algorithm Parameter
     * @throws CertificateEncodingException       the CertificateEncodingException
     * @throws LimasException                     the LimasException
     */
    @PostMapping(value = "enc/i")
    @Operation(summary = "Fetch encrypted license for the given user")
    public ResponseEntity<Map<String, Object>> getAesEncryptedLicense(@RequestHeader(name = "javax.servlet.request.X509Certificate") String clientCertificate,
            final @RequestBody LicenseFileRequestDto licenseFileRequestDto) throws InvalidKeyException, NoSuchAlgorithmException, InvalidKeySpecException, NoSuchPaddingException,
            SignatureException, BadPaddingException, IllegalBlockSizeException, IOException, InvalidAlgorithmParameterException, CertificateEncodingException, LimasException {

        if (ObjectUtils.isEmpty(clientCertificate)) {
            return handleInvalidClientCertificate(licenseFileRequestDto);
        }
        var result = String.valueOf(true);
        if (Boolean.TRUE.equals(validationEnabled)) {
            result = clientCertificateService.validateClientCertWithCaCert(clientCertificate);
        }
        if (ObjectUtils.isEmpty(result) || !Boolean.valueOf(result).equals(Boolean.TRUE)) {
            return handleInvalidClientCertificateValidation(result, licenseFileRequestDto);
        }
        String userName = ClientCertificateUtility.getRequestedDetailsFromClientCertificate(clientCertificate, BCStyle.EmailAddress);
        String hardwareId = ClientCertificateUtility.getRequestedDetailsFromClientCertificate(clientCertificate, BCStyle.INITIALS);
        User user = getUserBasedOnIdentifier(userName);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (user.getLicenses().isEmpty() || !hardwareIdCheck(user, hardwareId)) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            return returnEncryptedLicense(user, licenseFileRequestDto, hardwareId);
        }
    }

    /**
     * Return encrypted license.
     *
     * @param user                  the user
     * @param licenseFileRequestDto the license file request dto
     * @param hardwareId            the hardware id
     * @return the response entity
     * @throws JsonProcessingException      the json processing exception
     * @throws InvalidKeyException          the invalid key exception
     * @throws NoSuchAlgorithmException     the no such algorithm exception
     * @throws InvalidKeySpecException      the invalid key spec exception
     * @throws UnsupportedEncodingException the unsupported encoding exception
     * @throws NoSuchPaddingException       the no such padding exception
     * @throws SignatureException           the signature exception
     * @throws BadPaddingException          the bad padding exception
     * @throws IllegalBlockSizeException    the illegal block size exception
     * @throws LimasException               the limas exception
     */
    private ResponseEntity<Map<String, Object>> returnEncryptedLicense(User user, LicenseFileRequestDto licenseFileRequestDto, String hardwareId)
            throws JsonProcessingException, InvalidKeyException, NoSuchAlgorithmException, InvalidKeySpecException, UnsupportedEncodingException, NoSuchPaddingException,
            SignatureException, BadPaddingException, IllegalBlockSizeException, LimasException {
        if (user.getGdprConsent() != null) {
            final Map<String, Object> encryptedLicense = licenseService.getAesBasedEncryptedLicense(user, hardwareId, licenseFileRequestDto.getRequestId());
            return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
        } else {
            try {
                final User savedUser = userService.save(user);
                if (savedUser.getGdprConsent() != null) {
                    final Map<String, Object> encryptedLicense = licenseService.getAesBasedEncryptedLicense(user, hardwareId, licenseFileRequestDto.getRequestId());
                    return new ResponseEntity<>(encryptedLicense, HttpStatus.OK);
                } else {
                    LOGGER.error("Error updating the gdpr for the existing user {}", savedUser.getEmail());
                    return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
                }
            } catch (LimasException e) {
                LOGGER.error("Error updating the gdpr for the existing user", e);
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }

    }

    /**
     * Handle invalid client certificate validation.
     *
     * @param result                the result
     * @param licenseFileRequestDto the license file request dto
     * @return the response entity
     */
    private ResponseEntity<Map<String, Object>> handleInvalidClientCertificateValidation(String result, LicenseFileRequestDto licenseFileRequestDto) {
        String sanitizedClientCertificate = LimasUtils.sanitizeLoggerValue(licenseFileRequestDto.getClientCertificate());
        if (ObjectUtils.isEmpty(result)) {
            LOGGER.error("Error while validating the client certificate. {}", sanitizedClientCertificate);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        } else if (!Boolean.valueOf(result).equals(Boolean.TRUE)) {
            LOGGER.error("The client certificate is invalid {}", sanitizedClientCertificate);
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
        return null;
    }

    /**
     * Handle invalid client certificate.
     *
     * @param licenseFileRequestDto the license file request dto
     * @return the response entity
     */
    private ResponseEntity<Map<String, Object>> handleInvalidClientCertificate(LicenseFileRequestDto licenseFileRequestDto) {
        String sanitizedRequestId = LimasUtils.sanitizeLoggerValue(licenseFileRequestDto.getRequestId());
        LOGGER.error("Received null client certificate {}", sanitizedRequestId);
        return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
    }

    /**
     * Gets the user based on identifier.
     *
     * @param userName the user name
     * @return the user based on identifier
     */
    private User getUserBasedOnIdentifier(String userName) {
        User user;
        if (CLIENT_ID.equals(defaultUserIdentifier)) {
            user = userService.findByClientId(userName);
        } else {
            user = userService.findByEmail(userName);
        }
        return user;
    }

    /**
     * Gets the public key.
     *
     * @return the public key
     */
    @GetMapping(value = "/publickey")
    @Operation(summary = "Return public key of a server")
    public ResponseEntity<String> getPublicKey() {
        var publicKeyString = "";
        try {
            publicKeyString = cryptoUtils.getPublicKey();
            if (ObjectUtils.isEmpty(publicKeyString)) {
                LOGGER.error("Exception while getting the server public key {}", publicKeyString);
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        } catch (Exception e) {
            LOGGER.error("Exception while getting the  server public key", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(publicKeyString, HttpStatus.OK);
    }

    /**
     * Generate client certificate.
     *
     * @param csr the csr
     * @return the response entity
     */
    @PostMapping(value = "/certificate")
    @Operation(summary = "Return client certififcate")
    public ResponseEntity<String> generateClientCertificate(@RequestBody CsrDto csr) {
        String certificate = null;
        try {
            String userName = ClientCertificateUtility.getRequestedDetailsFromCertificateRequest(csr.getCsr(), BCStyle.EmailAddress);
            String hardwareId = ClientCertificateUtility.getRequestedDetailsFromCertificateRequest(csr.getCsr(), BCStyle.INITIALS);
            User user = getUserBasedOnIdentifier(userName);
            if (null == user) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            } else if (user.getLicenses().isEmpty() || !hardwareIdCheck(user, hardwareId)) {
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            }
            certificate = clientCertificateService.getClientCertificate(csr);
            if (ObjectUtils.isEmpty(certificate)) {
                LOGGER.error("Exception while creating a client certificate {}", csr);
                return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        } catch (IOException e) {
            LOGGER.error("Exception while reading a properties file", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        } catch (LimasException e) {
            LOGGER.error("Exception while creating a client certificate", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(certificate, HttpStatus.OK);
    }

    /**
     * Hardware id check.
     *
     * @param user       the user
     * @param hardwareId the hardware id
     * @return true, if successful
     */
    private boolean hardwareIdCheck(User user, String hardwareId) {
        return user.getLicenses().stream().anyMatch(license -> license.getHardwareId().getHardwareId().equals(hardwareId));
    }

    /**
     * Validate client certificate.
     *
     * @param clientCert the client cert
     * @return the response entity
     * @throws LimasException the LimasException
     */
    @PostMapping(value = "/validatecertificate")
    @Operation(summary = "validate client certififcate")
    public ResponseEntity<String> validateClientCertificate(@RequestBody String clientCert) throws LimasException {
        String result = clientCertificateService.validateClientCertWithCaCert(clientCert);
        String sanitizedClientcert = LimasUtils.sanitizeLoggerValue(clientCert);
        if (ObjectUtils.isEmpty(result)) {
            LOGGER.error("Error while validating the client certificate. {}", sanitizedClientcert);
            return new ResponseEntity<>("Error while validating the client certificate.", HttpStatus.INTERNAL_SERVER_ERROR);
        } else if (Boolean.TRUE.equals(Boolean.valueOf(result))) {
            return new ResponseEntity<>("The client certificate is valid", HttpStatus.OK);
        } else {
            LOGGER.error("The client certificate is invalid  {}", sanitizedClientcert);
            return new ResponseEntity<>("The client certificate is invalid", HttpStatus.BAD_REQUEST);
        }
    }
}
