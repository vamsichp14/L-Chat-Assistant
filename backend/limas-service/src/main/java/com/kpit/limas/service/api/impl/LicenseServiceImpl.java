package com.kpit.limas.service.api.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicenseHistory;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IlicenseHistoryRepository;
import com.kpit.limas.dao.repository.IlicenseRepository;
import com.kpit.limas.dto.AuthorizationLevel;
import com.kpit.limas.dto.CloudFeatureAuthorizationRequestDto;
import com.kpit.limas.dto.FeatureAuthorization;
import com.kpit.limas.dto.FeatureAuthorizationRequestDto;
import com.kpit.limas.dto.LicenseProlongationDto;
import com.kpit.limas.dto.ReportStandardLicenseDto;
import com.kpit.limas.dto.ReportStandardLicensesQueryDto;
import com.kpit.limas.service.LimasUtils;
import com.kpit.limas.service.api.IemailConfigService;
import com.kpit.limas.service.api.IemailNotificationService;
import com.kpit.limas.service.api.IfloatingLicenseConfigService;
import com.kpit.limas.service.api.IkeyPairService;
import com.kpit.limas.service.api.IlicenseHistoryService;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.enc.AesEcnProvider;
import com.kpit.limas.service.enc.AzureUtility;
import com.kpit.limas.service.enc.CryptoUtils;
import com.kpit.limas.service.enc.EccEncrypt;
import com.kpit.limas.service.enc.EccSignature;
import com.kpit.limas.service.enc.SymmetricKeyEncryptionUtility;
import com.kpit.limas.service.exception.FeatureAuthorizationException;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.export.GenerateExcel;
import com.kpit.limas.service.helper.EmailContext;
import com.kpit.limas.service.helper.LegacyLicenseJson;
import com.kpit.limas.service.helper.LimasConstants;
import com.kpit.limas.service.helper.LimasConstants.NumberEnum;
import com.kpit.limas.service.helper.LimasServiceUtils;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.mail.internet.MimeMessage;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.Security;
import java.security.SignatureException;
import java.security.spec.InvalidKeySpecException;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collection;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import javax.crypto.BadPaddingException;
import javax.crypto.Cipher;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.KeyAgreement;
import javax.crypto.KeyGenerator;
import javax.crypto.NoSuchPaddingException;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.apache.commons.codec.binary.Base64;
import org.apache.commons.collections4.CollectionUtils;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class LicenseServiceImpl.
 *
 * @author amodm1
 */
@Service
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods", "ICAST_QUESTIONABLE_UNSIGNED_RIGHT_SHIFT",
    "PMD.CyclomaticComplexity", "java:S5542" })
@SuppressFBWarnings(value = { "ICAST_QUESTIONABLE_UNSIGNED_RIGHT_SHIFT", "CIPHER_INTEGRITY", "ECB_MODE",
    "FCBL_FIELD_COULD_BE_LOCAL" }, justification = "Justified use of non-authenticated cipher and intentional use of unsigned right shift for specific logic")
public class LicenseServiceImpl implements IlicenseService {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseServiceImpl.class);
    
    /** The support email address. */
    @Value("${limas.support.email.address}")
    private String supportEmailAddress;

    /** The is key pair encryption enabled. */
    @Value("${keypairs.encryption.enabled}")
    private boolean isKeyPairEncryptionEnabled;

    /** The encryption mode. */
    @Value("${limas.encryption.mode}")
    private String encryptionMode;

    /** The default User identifier can be clientId or emailId. */
    @Value("${defaultUserIdentifier}")
    private String defaultUserIdentifier;
    
    /** The entity manager. */
    @PersistenceContext
    private EntityManager entityManager;

    /** The license repository. */
    @Autowired
    IlicenseRepository licenseRepository;

    /** The license history repository. */
    @Autowired
    IlicenseHistoryRepository licenseHistoryRepository;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The key pair service. */
    @Autowired
    private IkeyPairService keyPairService;

    /** The license history service. */
    @Autowired
    private IlicenseHistoryService licenseHistoryService;

    /** The hardware id repository. */
    @Autowired
    private IhardwareIdRepository hardwareIdRepository;

    /** The floating license config service. */
    @Autowired
    private IfloatingLicenseConfigService floatingLicenseConfigService;

    /** The email config service. */
    @Autowired
    IemailConfigService emailConfigService;

    /** The feature repository. */
    @Autowired
    IfeatureRepository featureRepository;

    /** The email notification service. */
    @Autowired
    IemailNotificationService emailNotificationService;

    /** The AesEcnProvider. */
    @Autowired
    AesEcnProvider aesEcnProvider;

    /** The crypto utils. */
    @Autowired
    CryptoUtils cryptoUtils;

    /** The limas service utils. */
    @Autowired
    LimasServiceUtils limasServiceUtils;

    /** The key vault url. */
    @Value("${azure.key.vault.url}")
    private String keyVaultUrl;

    /** The hex key name. */
    @Value("${azure.hex.key.name}")
    private String hexKeyName;

    
    /** The azure utility. */
    @Autowired
    AzureUtility azureUtility;

    /**
     * Find by product profile.
     *
     * @param productProfile the product profile
     * @return the list
     */
    @Override
    public List<License> findByProductProfile(ProductProfile productProfile) {
        final Set<License> licenses = licenseRepository.findByProductProfile(productProfile);
        return new ArrayList<>(licenses);
    }

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<License> findAll() {
        return licenseRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the license
     */
    @Override
    public License findOne(long id) {
        final Optional<License> value = licenseRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return licenseRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the license
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public License save(final License e) {
        return licenseRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean delete(final License e) {
        var result = false;
        try {
            saveDeletedLicense(e);
            licenseRepository.delete(e);
            result = true;
        } catch (final Exception exception) {
            LOGGER.error("Exception while deleting license file", exception);
        }
        return result;
    }

    /**
     * Save deleted license.
     *
     * @param e the e
     * @throws LimasException the limas exception
     */
    // save the deleted license in history for reports
    @Override
    public void saveDeletedLicense(final License e) throws LimasException {

        final var now = new Date();

        final Map<String, String> returnedValue = floatingLicenseConfigService
                .appendFeatureAndFeatureVersions(e.getProductProfile(), e.getProfileRole());

        final String featureNames = returnedValue.get(LimasConstants.FEATURE);
        final String featureVersion = returnedValue.get(LimasConstants.FEATURE_VERSION);

        final var deletedLicense = new LicenseHistory();
        deletedLicense.setHardwareId(
                e.getHardwareId() != null ? e.getHardwareId().getHardwareId() : null);
        deletedLicense.setEmail(
                e.getUser() != null ? e.getUser().getEmail() : null);
        deletedLicense.setContact(
                e.getUser() != null ? e.getUser().getContact() : null);
        deletedLicense.setExpirationDate(e.getExpirationDate());
        deletedLicense.setMaintenanceDate(e.getMaintenanceDate());
        deletedLicense.setEnabled(e.isEnabled());
        deletedLicense.setProductProfileName(
                e.getProductProfile() != null ? e.getProductProfile().getName() : null);
        deletedLicense.setProfileRoleName(
                e.getProfileRole() != null ? e.getProfileRole().getName() : null);
        deletedLicense.setCreatedDate(e.getCreatedDate());
        deletedLicense.setModifiedDate(e.getModifiedDate());
        deletedLicense.setDeletedOn(now);
        deletedLicense.setGroupName(
                e.getUser() != null
                        && e.getUser().getGroup() != null
                        ? e.getUser().getGroup().getName()
                        : null);
        deletedLicense.setFeatureName(featureNames);
        deletedLicense.setFeatureVersion(featureVersion);
        licenseHistoryService.save(deletedLicense);

    }

    /**
     * Update.
     *
     * @param e the e
     * @return the license
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public License update(final License e) {
        final Optional<License> value = licenseRepository.findById(e.getId());
        final License license = value.orElseThrow();
        if (null == license) {
            return null;

        } else {
            license.setEnabled(e.isEnabled());

            license.setExpirationDate(e.getExpirationDate());
            license.setHardwareId(e.getHardwareId());
            license.setMaintenanceDate(e.getMaintenanceDate());
            license.setProductProfile(e.getProductProfile());
            license.setProfileRole(e.getProfileRole());
            license.setUser(e.getUser());
            license.setModifiedDate(new Date());
            return licenseRepository.save(license);
        }

    }

    /**
     * Find by user.
     *
     * @param user the user
     * @return the list
     */
    @Override
    public List<License> findByUser(User user) {
        return new ArrayList<>(licenseRepository.findByUser(user));
    }

    /**
     * Find by expiry date.
     *
     * @param date the date
     * @return the list
     */
    @Override
    public List<License> findByExpiryDate(Date date) {
        return new ArrayList<>(licenseRepository.findByExpirationDate(date));
    }

    /**
     * Find by maintenance date.
     *
     * @param date the date
     * @return the list
     */
    @Override
    public List<License> findByMaintenanceDate(Date date) {
        return new ArrayList<>(licenseRepository.findByMaintenanceDate(date));
    }

    /**
     * Find by maintenance date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.ILicenseService#findByMaintenanceDate(java.util.Date,
     * long)
     */
    @Override
    public List<License> findByMaintenanceDate(final Date date, final long systemUserId) {
        final Set<User> users = findUsersAssociatedWithSystemUser(systemUserId);

        return CollectionUtils.isEmpty(users) ? new ArrayList<>()
                : licenseRepository.findByMaintenanceDate(date, users);
    }

    /**
     * Find by expiration date.
     *
     * @param date         the date
     * @param systemUserId the system user id
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.ILicenseService#findByExpirationDate(java.util.Date,
     * long)
     */
    @Override
    public List<License> findByExpirationDate(final Date date, final long systemUserId) {
        final Set<User> users = findUsersAssociatedWithSystemUser(systemUserId);

        return CollectionUtils.isEmpty(users) ? new ArrayList<>() : licenseRepository.findByExpirationDate(date, users);
    }

    /**
     * Find by expiration date pagable.
     *
     * @param pageable the pageable
     * @param date     the date
     * @return the page
     */
    @Override
    public Page<License> findByExpirationDatePagable(Pageable pageable, Date date) {
        return licenseRepository.findByExpirationDatePagable(pageable, date);
    }

    /**
     * Find by expiration date pagable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    @Override
    public Page<License> findByExpirationDatePagable(final Pageable pageable, final Date date,
            final long systemUserId) {
        final Set<User> users = findUsersAssociatedWithSystemUser(systemUserId);
        return CollectionUtils.isEmpty(users) ? null
                : licenseRepository.findByExpirationDatePagable(pageable, date, users);
    }

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable the pageable
     * @param date     the date
     * @return the page
     */
    @Override
    public Page<License> findByMaintenanceDatePagable(Pageable pageable, Date date) {
        return licenseRepository.findByMaintenanceDatePagable(pageable, date);
    }

    /**
     * Find by maintenance date pagable.
     *
     * @param pageable     the pageable
     * @param date         the date
     * @param systemUserId the system user id
     * @return the page
     */
    @Override
    public Page<License> findByMaintenanceDatePagable(Pageable pageable, Date date, long systemUserId) {
        final Set<User> users = findUsersAssociatedWithSystemUser(systemUserId);

        return CollectionUtils.isEmpty(users) ? null
                : licenseRepository.findByMaintenanceDatePagable(pageable, date, users);
    }

    /**
     * Find users associated with system user.
     *
     * @param systemUserId the system user id
     * @return the sets the
     */
    private Set<User> findUsersAssociatedWithSystemUser(long systemUserId) {
        final Set<User> users = userService.findUsersAssociatedWithSystemUser(systemUserId);
        if (null == users || users.isEmpty()) {
            return new HashSet<>();
        }
        return users;
    }

    /**
     * Gets the encrypt key pairs.
     *
     * @param set the set
     * @return the encrypt key pairs
     */
    private String getEncryptKeyPairs(Set<License> set) {
        final var mapper = new ObjectMapper();
        String listAsJson = null;
        byte[] unEncryptedBytes = null;
        try {
            listAsJson = mapper.writeValueAsString(keyPairService.findAll());
            unEncryptedBytes = listAsJson.getBytes(StandardCharsets.UTF_8);
        } catch (final IOException e) {
            LOGGER.error(ConstantString.LIC_ENC_ERR_MEG, e);
        }

        final Set<String> hrdwrIdSet = fetchhardwareId(set);
        final List<PublicKey> publicKeys = createPublicKeys(hrdwrIdSet);
        final byte[] an = encrypt(unEncryptedBytes, publicKeys);

        return Base64.encodeBase64String(an);
    }

    /**
     * Concat.
     *
     * @param a the a
     * @param b the b
     * @return the byte[]
     */
    byte[] concat(byte[] a, byte[] b) {
        var c = new byte[a.length + b.length];
        System.arraycopy(a, 0, c, 0, a.length);
        System.arraycopy(b, 0, c, a.length, b.length);

        return c;
    }

    /**
     * Encrypt.
     *
     * @param message the message
     * @param publicKeys the public keys
     * @return the byte[]
     */
    protected byte[] encrypt(byte[] message, List<PublicKey> publicKeys) {
        if (publicKeys == null || publicKeys.isEmpty()) {
            LOGGER.error("No public keys found. Message cannot be encrypted.");

            return message;
        }
        try {
            // Generate the new byte array

            // Generate a symmetric key
            final var keygen = KeyGenerator.getInstance("AES");
            keygen.init(128, new SecureRandom());
            final SecretKey symmetricKey = keygen.generateKey();
            var encryptedMessage = new byte[0];
            // Add the number of symmetric keys
            final var bb = ByteBuffer.allocate(4);
            bb.order(ByteOrder.BIG_ENDIAN); // Integer 1 --> [0,0,0,1]
            bb.putInt(publicKeys.size());
            encryptedMessage = concat(encryptedMessage, bb.array());

            // Add a symmetric key for each public key
            for (final PublicKey publicKey : publicKeys) {
                // Wrap the symmetric key with the public key and add its length and itself to
                // the message
                final var symKeyCipher = Cipher.getInstance("RSA/ECB/PKCS1PADDING");
                symKeyCipher.init(Cipher.WRAP_MODE, publicKey);
                final byte[] wrappedKey = symKeyCipher.wrap(symmetricKey);
                // Add the key length to the message
                encryptedMessage = concat(encryptedMessage, int2ByteArray(wrappedKey.length));
                // Add the symmetric key to the message
                encryptedMessage = concat(encryptedMessage, wrappedKey);
            }

            // Cipher the message with the symmetric key
            final var mesgCipher = Cipher.getInstance("AES");
            mesgCipher.init(Cipher.ENCRYPT_MODE, symmetricKey);
            return concat(encryptedMessage, mesgCipher.doFinal(message));
        } catch (NoSuchAlgorithmException | NoSuchPaddingException | InvalidKeyException | IllegalBlockSizeException
                | BadPaddingException e) {
            LOGGER.error(ConstantString.LIC_ENC_ERR_MEG, e);
        }
        return new byte[0];
    }

    /**
     * Int 2 byte array.
     *
     * @param number the number
     * @return the byte[]
     */
    private byte[] int2ByteArray(int number) {
        var data = new byte[4];

        // int -> byte[]
        for (var i = 0; i < 4; ++i) {
            final int shift = i << 3; // i * 8
            data[3 - i] = (byte) ((number & (0xff << shift)) >>> shift); 
        }
        return data;
    }

    /**
     * Creates the public keys.
     *
     * @param hardwareIds the hardware ids
     * @return the list
     */
    public List<PublicKey> createPublicKeys(Set<String> hardwareIds) {
        final List<PublicKey> result = new ArrayList<>();

        // Generate a public key for each hardwareId
        try {
            final var keyGen = KeyPairGenerator.getInstance("RSA");
            for (final String hardwareId : hardwareIds) {
                final var random = SecureRandom.getInstance("SHA1PRNG");
                random.setSeed(hardwareId.getBytes(StandardCharsets.UTF_8));
                keyGen.initialize(2048, random);
                final var keyPair = keyGen.generateKeyPair();
                result.add(keyPair.getPublic());
            }
        } catch (final NoSuchAlgorithmException e) {
            LOGGER.info(e.getMessage());
        }
        return result;
    }

    /**
     * Fetchhardware id.
     *
     * @param set the set
     * @return the sets the
     */
    public Set<String> fetchhardwareId(Set<License> set) {
        final Set<String> hd = new HashSet<>(set.size(), 1.0F);

        for (final License l : set) {
            hd.add(l.getHardwareId().getHardwareId());
        }
        return hd;
    }

    /**
     * Gets the ecc encrypted license.
     *
     * @param user the user
     * @return the ecc encrypted license
     */
    @Override
    public Map<String, Object> getEccEncryptedLicense(User user) {
        final long t0 = System.currentTimeMillis();
        final User savedUser = userService.removeUnwanteObjects(user);
        if (ConstantString.AES_ENCRYPTION.equalsIgnoreCase(encryptionMode.trim())) {
            return getAesEncryptedLicense(savedUser);
        }

        String licenseString = null;
        final var eccEncrypt = new EccEncrypt();
        final var eccSignature = new EccSignature();
        String encData = null;
        final Map<String, Object> licenseMap = new HashMap<>();
        final Map<String, Object> encryptedLicenseMap = new HashMap<>();
        try {
            licenseMap.put(ConstantString.LICENSE_MAP_KEY, savedUser);
            final long t1 = System.currentTimeMillis();
            if (isKeyPairEncryptionEnabled) {
                licenseMap.put(ConstantString.KEYPAIRS, getEncryptKeyPairs(savedUser.getLicenses()));
            } else {
                licenseMap.put(ConstantString.KEYPAIRS, keyPairService.findAll());
            }
            final long t2 = System.currentTimeMillis();
            var mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule());
            ObjectWriter ow = mapper.writer();
            licenseString = ow.writeValueAsString(licenseMap);
            final long t3 = System.currentTimeMillis();
            String signature = eccSignature.assignSignature("message:" + licenseString, "SHA1withECDSA");
            encData = eccEncrypt.encryptData(signature + "message:" + licenseString);
            final long t4 = System.currentTimeMillis();
            encryptedLicenseMap.put(ConstantString.LICENSE_MAP_KEY, encData);

            LOGGER.info("DIAG download timing — user={} licenses={} keyPairs={}ms serialize={}ms sign+encrypt={}ms total={}ms",
                    savedUser.getId(),
                    savedUser.getLicenses() != null ? savedUser.getLicenses().size() : 0,
                    t2 - t1,
                    t3 - t2,
                    t4 - t3,
                    t4 - t0);
        } catch (final JsonProcessingException e) {
            LOGGER.error(ConstantString.EXCEPTION_MGS, e);
        }

        return encryptedLicenseMap;
    }

    /**
     * Find all standard licenses pagable.
     *
     * @param pageable the pageable
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<ReportStandardLicensesQueryDto> findAllStandardLicensesPagable(final Pageable pageable)
            throws LimasException {
        try {
            final Page<License> standardList = licenseRepository.findAll(pageable);
            final List<ReportStandardLicensesQueryDto> standardqueryDto = convertStandardLicenseToDto(
                    standardList.getContent());
            return new PageImpl<>(standardqueryDto, pageable, standardList.getTotalElements());

        } catch (final Exception e1) {
            throw new LimasException(
                    "Query failed!!Exception while getting standard licenses {} " + pageable.getPageNumber(), e1);

        }
    }

    /**
     * this method gets the license information and appends to DTO the required user
     * information.
     *
     * @param standardList the standard list
     * @return list of ReportStandardLicensesQueryDTO -
     *         {@link ReportStandardLicensesQueryDto} returns DTO of License
     */
    private List<ReportStandardLicensesQueryDto> convertStandardLicenseToDto(Collection<License> standardList) {

        final List<ReportStandardLicensesQueryDto> licenses = new ArrayList<>(standardList.size());

        for (final License license : standardList) {

            final ReportStandardLicensesQueryDto licenseDto = new ReportStandardLicensesQueryDto();

            licenseDto.setGroup(license.getUser().getGroup().getName());
            licenseDto.setProductProfile(license.getProductProfile().getName());
            licenseDto.setExpirationDate(license.getExpirationDate());
            licenseDto.setMaintenanceDate(license.getMaintenanceDate());
            licenseDto.setModifiedDate(license.getModifiedDate());
            licenseDto.setCreatedDate(license.getCreatedDate());
            licenseDto.setEmail(license.getUser().getEmail());
            licenseDto.setHardwareId(license.getHardwareId().getHardwareId());
            licenseDto.setContact(license.getUser().getContact());
            licenseDto.setProfileRole(license.getProfileRole().getName());

            licenses.add(licenseDto);
        }
        return licenses;
    }

    /**
     * Find filtered standard licenses.
     *
     * @param page                     the page
     * @param reportStandardLicensedto the report standard licensedto
     * @return the page
     * @throws LimasException the limas exception
     */
    @Override
    public Page<ReportStandardLicensesQueryDto> findFilteredStandardLicenses(final Pageable page,
            final ReportStandardLicenseDto reportStandardLicensedto) throws LimasException {

        try {
            final var cb = entityManager.getCriteriaBuilder();
            final CriteriaQuery<License> cq = cb.createQuery(License.class);
            final Root<License> license = cq.from(License.class);

            final List<Predicate> predicates = populatePredicates(cb, license, reportStandardLicensedto);

            if (!predicates.isEmpty()) {

                predicates.add(cb.equal(license.get(LimasConstants.ENABLED), Boolean.TRUE));
                cq.select(license).where(predicates.toArray(new Predicate[] {}));
                final TypedQuery<License> query = entityManager.createQuery(cq).setFirstResult((int) page.getOffset())
                        .setMaxResults(page.getPageSize());

                final List<License> licenses = query.getResultList();

                final List<ReportStandardLicensesQueryDto> standardqueryDto = getFilterSearchFeatureAndVersion(
                        licenses);

                // Create Count Query for pagination bar
                final CriteriaQuery<Long> countQuery = cb.createQuery(Long.class);
                final Root<License> licenseRootCount = countQuery.from(License.class);
                final List<Predicate> predicatesList = populatePredicates(cb, licenseRootCount, reportStandardLicensedto);
                countQuery.select(cb.count(licenseRootCount)).where(cb.and(predicatesList.toArray(new Predicate[0])));
                final Long totalLicenses = entityManager.createQuery(countQuery).getSingleResult();

                return new PageImpl<>(standardqueryDto, page, totalLicenses);

            } else {
                final Page<ReportStandardLicensesQueryDto> licenses = findAllStandardLicensesPagable(page);
                final List<ReportStandardLicensesQueryDto> standardqueryDto = licenses.getContent();
                return new PageImpl<>(standardqueryDto, page, licenses.getTotalElements());
            }
        } catch (final Exception e1) {
            throw new LimasException(
                    "Criteria Query failed!!Exception in LicenseSerivceImpl findFilteredStandardLicenses method {} "
                            + page.getPageNumber(),
                    e1);

        }
    }

    /**
     * populates the predicates for criteria query for filter search.
     *
     * @param cb                       -{@link CriteriaBuilder}
     * @param license                  -{@link License}
     * @param reportStandardLicensedto -{@link ReportStandardLicenseDto}
     * @return predicates
     */
    private List<Predicate> populatePredicates(final CriteriaBuilder cb, final Root<License> license,
            final ReportStandardLicenseDto reportStandardLicensedto) {

        final List<Predicate> predicates = new ArrayList<>();
        
        addExpirationDatePredicate(reportStandardLicensedto, cb, license, predicates);  // expirationDate
        addMaintenanceDatePredicate(reportStandardLicensedto, cb, license, predicates);  // maintenanceDate
        addGroupPredicate(reportStandardLicensedto, cb, license, predicates);  // group
        addProductProfilePredicate(reportStandardLicensedto, cb, license, predicates);  // productProfile
        addProfileRolePredicate(reportStandardLicensedto, cb, license, predicates);  // profileRole
        addHardwareIdPredicate(reportStandardLicensedto, cb, license, predicates);  // hardwareId // select * from limas.license LEFT JOIN limas.user_limas ON limas.user_limas.id
        addEmailPredicate(reportStandardLicensedto, cb, license, predicates);  // email
        addModifiedDatePredicate(reportStandardLicensedto, cb, license, predicates);  // modifiedDate
        addCreatedDatePredicate(reportStandardLicensedto, cb, license, predicates);   // createdDate
        
        return predicates;
    }

    /**
     * Adds the created date predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addCreatedDatePredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (reportStandardLicensedto.getCreatedDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(license.get(LimasConstants.CREATED_DATE), reportStandardLicensedto.getCreatedDate()));
        }

    }

    /**
     * Adds the modified date predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addModifiedDatePredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (reportStandardLicensedto.getModifiedDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(license.get(LimasConstants.MODIFIED_DATE), reportStandardLicensedto.getModifiedDate()));
        }

    }

    /**
     * Adds the email predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addEmailPredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        List<Predicate> predicates) {
        if (reportStandardLicensedto.getEmail() != null) {
            Set<User> users = userService.searchEmailByContains(reportStandardLicensedto.getEmail());
            if (!users.isEmpty()) {
                List<Long> userIdlist = new ArrayList<>(users.size());
                final Iterator<User> iteratoru = users.iterator();
                while (iteratoru.hasNext()) {
                    userIdlist.add(iteratoru.next().getId());
                }
                predicates.add(cb.isTrue(license.get(ConstantString.USER).get("id").in(userIdlist)));
            } else {
                predicates.add(cb.isNull(license.get(ConstantString.USER).get("id")));
            }

        }
    }

    /**
     * Adds the hardware id predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addHardwareIdPredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        List<Long> hardwareIdlist = getHardwareId(reportStandardLicensedto);
        if (!hardwareIdlist.isEmpty()) {
            predicates.add(cb.isTrue(license.get(LimasConstants.HARDWARE_ID).get("id").in(hardwareIdlist)));
        }

    }

    /**
     * Adds the profile role predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addProfileRolePredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (!reportStandardLicensedto.getProfileRole().isEmpty()) {
            List<Long> profilerolelist = getProfileRole(reportStandardLicensedto);

            if (!profilerolelist.isEmpty()) {
                predicates.add(cb.isTrue(license.get(LimasConstants.PROFILE_ROLE).get("id").in(profilerolelist)));
            }
        }

    }

    /**
     * Adds the product profile predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addProductProfilePredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (!reportStandardLicensedto.getProductProfile().isEmpty()) {
            List<Long> profilelist = getProductProfile(reportStandardLicensedto);

            if (!profilelist.isEmpty()) {
                predicates.add(cb.isTrue(license.get(LimasConstants.PRODUCT_PROFILE).get("id").in(profilelist)));
            }
        }

    }

    /**
     * Adds the group predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addGroupPredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (!reportStandardLicensedto.getGroup().isEmpty() && reportStandardLicensedto.getEmail() == null) {
            final List<Long> userslist = getUserList(reportStandardLicensedto);
            if (!userslist.isEmpty()) {
                predicates.add(cb.isTrue(license.get(ConstantString.USER).get("id").in(userslist)));
            }
        }

    }

    /**
     * Adds the maintenance date predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addMaintenanceDatePredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (reportStandardLicensedto.getMaintenanceDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(license.get(LimasConstants.MAINTENANCE_DATE),
                addNumberOfDaysToDate(reportStandardLicensedto.getMaintenanceDate(), 1)));
        }
    }

    /**
     * Adds the expiration date predicate.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @param cb the cb
     * @param license the license
     * @param predicates the predicates
     */
    private void addExpirationDatePredicate(ReportStandardLicenseDto reportStandardLicensedto, CriteriaBuilder cb, Root<License> license,
        Collection<Predicate> predicates) {
        if (reportStandardLicensedto.getExpirationDate() != null) {
            predicates.add(cb.lessThanOrEqualTo(license.get(LimasConstants.EXPIRATION_DATE),
                addNumberOfDaysToDate(reportStandardLicensedto.getExpirationDate(), 1)));
        }
    }

    /**
     * Gets all users for the respective group.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @return userslist
     */
    private List<Long> getUserList(final ReportStandardLicenseDto reportStandardLicensedto) {
        final List<Long> userslist = new ArrayList<>();
        if (!reportStandardLicensedto.getGroup().isEmpty() && reportStandardLicensedto.getEmail() == null) {
            final Iterator<Group> iteratorg = reportStandardLicensedto.getGroup().iterator();
            while (iteratorg.hasNext()) {
                final List<User> users = userService.findByGroupId(iteratorg.next().getId());
                for (final User user : users) {
                    userslist.add(user.getId());
                }
            }
        }
        return userslist;
    }

    /**
     * Collects the list of profile ids for criteria query.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @return a list of profile ids from {@link ProductProfile} entities
     */
    private List<Long> getProductProfile(final ReportStandardLicenseDto reportStandardLicensedto) {
        final List<Long> profilelist = new ArrayList<>();
        if (!reportStandardLicensedto.getProductProfile().isEmpty()) {
            final Iterator<ProductProfile> iteratorpp = reportStandardLicensedto.getProductProfile().iterator();
            while (iteratorpp.hasNext()) {
                profilelist.add(iteratorpp.next().getId());
            }
        }
        return profilelist;
    }

    /**
     * Collects the list of profile role ids for criteria query.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @return list of profile role ids from {@link ProfileRole} entities
     */
    private List<Long> getProfileRole(final ReportStandardLicenseDto reportStandardLicensedto) {
        final List<Long> profilerolelist = new ArrayList<>();

        if (!reportStandardLicensedto.getProfileRole().isEmpty()) {
            final Iterator<ProfileRole> iteratorpr = reportStandardLicensedto.getProfileRole().iterator();
            while (iteratorpr.hasNext()) {
                profilerolelist.add(iteratorpr.next().getId());
            }
        }
        return profilerolelist;
    }

    /**
     * gets the collection of all users having hardware Ids.
     *
     * @param reportStandardLicensedto {@link ReportStandardLicenseDto} dto object
     * @return a hardwareId object {@link HardwareId}
     */
    private List<Long> getHardwareId(final ReportStandardLicenseDto reportStandardLicensedto) {

        final List<Long> hardwarelist = new ArrayList<>();
        if (reportStandardLicensedto.getHardwareId() != null) {
            final Iterator<HardwareId> iteratorhd = reportStandardLicensedto.getHardwareId().iterator();
            while (iteratorhd.hasNext()) {
                final Set<HardwareId> hids = hardwareIdRepository
                        .findByHardwareIdString(iteratorhd.next().getHardwareId());
                final Iterator<HardwareId> iteratorhw = hids.iterator();
                while (iteratorhw.hasNext()) {
                    hardwarelist.add(iteratorhw.next().getId());
                }
            }
        }
        return hardwarelist;

    }

    /**
     * getFilterSearchFeatureAndVersion The criteria query execution returns
     * ResultSet, the licenses which are filtered by search parameters, the results
     * are further filter by Feature and Feature Version and the results are stored
     * in DTO.
     *
     * @param licenses list of licenses
     * @return the list of ReportStandardLicensesQueryDto
     */
    private List<ReportStandardLicensesQueryDto> getFilterSearchFeatureAndVersion(final Collection<License> licenses) {
        return convertStandardLicenseToDto(licenses);
    }

    // filtered standard licenses for export to excel without paging
    /**
     * Find filtered licenses.
     *
     * @param reportStandardLicensedto the report standard licensedto
     * @return the list
     * @throws LimasException the limas exception
     */
    // uses criteria builder
    public List<ReportStandardLicensesQueryDto> findFilteredLicenses(
            final ReportStandardLicenseDto reportStandardLicensedto) throws LimasException {
        List<ReportStandardLicensesQueryDto> result = null;
        try {
            final var criteriaBuilder = entityManager.getCriteriaBuilder();
            final CriteriaQuery<License> criteriaQuery = criteriaBuilder.createQuery(License.class);
            final Root<License> license = criteriaQuery.from(License.class);
            final List<Predicate> listOfpredicates = populatePredicates(criteriaBuilder, license, reportStandardLicensedto);
            if (!listOfpredicates.isEmpty()) {
                listOfpredicates.add(criteriaBuilder.equal(license.get(LimasConstants.ENABLED), Boolean.TRUE));
                criteriaQuery.select(license).where(listOfpredicates.toArray(new Predicate[] {}));
                final TypedQuery<License> query = entityManager.createQuery(criteriaQuery);
                final List<License> licenses = query.getResultList();
                final List<ReportStandardLicensesQueryDto> standardqueryDto = getFilterSearchFeatureAndVersion(licenses);
                result = standardqueryDto;
            } else {
                List<License> allLicenses = findAll();
                return getFilterSearchFeatureAndVersion(allLicenses);
            }
        } catch (final Exception e1) {
            throw new LimasException(
                    "Criteria Query failed!!Exception in LicenseSerivceImpl findFilteredConfigs method {} "
                            + e1.getMessage(),
                    e1);
        }
        return result;
    }

    /**
     * Sets properties which need to be excluded in export.
     *
     * @return the excluded props
     */
    private List<String> getExcludedProps() {
        final List<String> excludedProps = new ArrayList<>();
        excludedProps.add(LimasConstants.FEATURE);
        excludedProps.add(LimasConstants.FEATURE_VERSION);
        return excludedProps;
    }

    /**
     * creates a excel format with required data listings received.
     *
     * @param licensesDto the licenses DTO
     * @param workbook    - {@link XSSFWorkbook} workbook
     * @return workbook - {@link XSSFWorkbook} workbook
     * @throws LimasException the limas exception
     */
    @SuppressWarnings("deprecation")
    private XSSFWorkbook createWorkbookStandardLicenses(final List<ReportStandardLicensesQueryDto> licensesDto,
            XSSFWorkbook workbook) throws LimasException {
        try {
            final List<String> stdLicenseHeaders = limasServiceUtils.prepareLicensesHeadersForExport();
            final List<String> excludeProps = getExcludedProps();
            final Sheet sheet = workbook.createSheet();
            workbook.setActiveSheet(LimasConstants.INDEX);
            workbook.setSheetName(LimasConstants.INDEX, "Exported Licenses");
            return GenerateExcel.exportData(stdLicenseHeaders, licensesDto, workbook, sheet, excludeProps);
        } catch (final LimasException e) {
            throw new LimasException(
                    "Workbook not created!!Exception in LicenseSerivceImpl createWorkbookStandardLicenses method  {} "
                            + workbook.getName(ConstantString.LICENSE_FILENAME),
                    e);

        }
    }

    /**
     * Prepare export data from licenses.
     *
     * @param response                 the response
     * @param reportStandardLicensedto the report standard licensedto
     * @throws LimasException the limas exception
     * @throws IOException    the IOException
     */
    @SuppressWarnings("resource")
    @Override
    public void prepareExportDataFromLicenses(final HttpServletResponse response,
            final ReportStandardLicenseDto reportStandardLicensedto) throws LimasException, IOException {
        var workbook = new XSSFWorkbook();
        try {
            final List<ReportStandardLicensesQueryDto> filteredStandardLicenses = findFilteredLicenses(
                    reportStandardLicensedto);
            if (!filteredStandardLicenses.isEmpty()) {
                workbook = createWorkbookStandardLicenses(filteredStandardLicenses, workbook);
            }
            GenerateExcel.sendFileinResponseOutputStream(response, workbook);
        } catch (final RuntimeException ex) {
            throw new LimasException(
                    "Exception in LicenseSerivceImpl prepareExportDataFromLicenses method,Workbook not created {} !!"
                            + ex.getMessage(),
                    ex);
        } catch (final Exception e) {
            throw new LimasException(
                    "Exception in LicenseSerivceImpl prepareExportDataFromLicenses method,Workbook not created {} !!"
                            + e.getMessage(),
                    e);
        } finally {
            workbook.close();
        }

    }

    /**
     * Send license via email.
     *
     * @param user the user
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean sendLicenseViaEmail(final User user) throws LimasException {
        final Map<String, Object> encryptedLicense = getEccEncryptedLicense(user);
        final var encryptedLicenseString = (String) encryptedLicense.get(ConstantString.LICENSE_MAP_KEY);
        final String toEmail = user.getEmail();
        final String fileName = ConstantString.LICENSE_MAP_KEY + "_" + user.getEmail() + ConstantString.LICENSE_FILENAME;
        final JavaMailSender mailSender = emailNotificationService.mailSender();

        try {
            EmailContext emailContext = new EmailContext();
            emailContext.setToEmail(toEmail);
            emailContext.setFileName(user.getFirstName());
            emailContext.setLastName(user.getLastName());
            emailContext.setMessageKey(ConstantString.LICENSE_NOTIFICATION_KEY);
            emailContext.setFromEmail(supportEmailAddress);
            emailContext.setAttachmentMessage(encryptedLicenseString);
            emailContext.setFileName(fileName);
            final MimeMessage msg = emailNotificationService.createMimeMessageWithAttachment(emailContext, mailSender);
            mailSender.send(msg);
            return true;
        } catch (final LimasException e) {
            throw new LimasException("Exception while sending the user license over email " + e.getMessage(), e);
        }
    }

    /**
     * Prolong.
     *
     * @param dto the dto
     * @return the map
     * @throws LimasException the limas exception
     */
    @Override
    public Map<String, Object> prolong(final LicenseProlongationDto dto) throws LimasException {
        Map<String, Object> result = null;
        User user = ConstantString.CLIENT_ID.equals(defaultUserIdentifier) ? userService.findByClientId(dto.getClientId())
                : userService.findByEmail(dto.getEmail());
        LOGGER.info("Received prolongation license request for user {}, {}, {}", dto.getEmail(), dto.getFeatureId(),
                dto.getHardwareId());
        if (user == null) {
            LOGGER.info("Requested prolongation user {} not found!", dto.getEmail());
            return result;
        }

        final Set<License> licenses = user.getLicenses();
        final Iterator<License> licenseIterator = user.getLicenses().iterator();
        while (licenseIterator.hasNext()) {
            final License license = licenseIterator.next();
            if (license.getHardwareId().getHardwareId().equals(dto.getHardwareId())) {
                final ProductProfile profile = license.getProductProfile();
                final Set<Feature> features = profile.getFeatures();
                for (final Feature feature : features) {
                    if (feature.getStringId().equals(dto.getFeatureId()) && profile.isPingbackTimeEnabled()) {
                        final LicensePingBackTime pingbackTime = profile.getLicensePingbackTime();
                        final var cal = Calendar.getInstance();
                        cal.setTime(new Date());
                        cal.add(Calendar.DATE, pingbackTime.getPingbackTime());
                        license.setExpirationDate(cal.getTime());
                        license.setMaintenanceDate(cal.getTime());
                        user.setLicenses(licenses);
                        LOGGER.info("License prolonged for user {} {}", dto.getEmail(), dto.getHardwareId());
                        return getEccEncryptedLicense(userService.save(user));
                    }
                }
            }

        }
        return getEccEncryptedLicense(user);
    }

    /**
     * Prolong un encrypted license.
     *
     * @param dto the dto
     * @return the map
     * @throws LimasException the limas exception
     */
    @Override
    public Map<String, Object> prolongUnEncryptedLicense(final LicenseProlongationDto dto) throws LimasException {
        final Map<String, Object> result = null;
        final User user = userService.findByEmail(dto.getEmail());
        LOGGER.info("Received prolongation unecrypted license request for user {}, {}, {}", dto.getEmail(),
                dto.getFeatureId(), dto.getHardwareId());
        if (user == null) {
            LOGGER.info("Requested prolongation user {} not found!", dto.getEmail());
            return result;
        }

        final Set<License> licenses = user.getLicenses();
        for (final License license : licenses) {
            if (license.getHardwareId().getHardwareId().equals(dto.getHardwareId())) {
                final ProductProfile licenseProfile = license.getProductProfile();
                final Set<Feature> licenseFeatures = licenseProfile.getFeatures();
                for (final Feature feature : licenseFeatures) {
                    if (feature.getStringId().equals(dto.getFeatureId()) && licenseProfile.isPingbackTimeEnabled()) {
                        final LicensePingBackTime pingbackTime = licenseProfile.getLicensePingbackTime();
                        final var calendar = Calendar.getInstance();
                        calendar.setTime(new Date());
                        calendar.add(Calendar.DATE, pingbackTime.getPingbackTime());
                        license.setExpirationDate(calendar.getTime());
                        license.setMaintenanceDate(calendar.getTime());
                        user.setLicenses(licenses);
                        LOGGER.info("Unencrypted license prolonged for user {} {}", dto.getEmail(),
                                dto.getHardwareId());
                        return getAesEncryptedLicense(userService.save(user));
                    }
                }
            }
        }
        return getAesEncryptedLicense(user);
    }

    /**
     * This method creates feature authorization objects from a user license based
     * on the featureId and featureVersion passed in the
     * FeatureAuthorizationRequestDto.
     *
     * @param frequestDto - {@link FeatureAuthorizationRequestDto} - used to store
     *                    all the parameters required to get user license
     * @return the list
     * @throws FeatureAuthorizationException the feature authorization exception
     */
    @Override
    public List<FeatureAuthorization> createFeatureAuthorization(final FeatureAuthorizationRequestDto frequestDto)
            throws FeatureAuthorizationException {

        final User user = userService.findByEmail(frequestDto.getEmail());
        if (LOGGER.isInfoEnabled()) {
            LOGGER.info("Received FeatureAutherization request for user {}, {}, {}", LimasUtils.sanitizeLoggerValue(frequestDto.getEmail()),
                    LimasUtils.sanitizeLoggerValue(frequestDto.getFeatureId()), LimasUtils.sanitizeLoggerValue(frequestDto.getFeatureVersion()));
        }
        if (user == null) {
            throw new FeatureAuthorizationException("User not found for the requested email" + frequestDto);
        }
        final Set<License> userLicenses = user.getLicenses().stream()
                .filter(p -> p.getHardwareId().getHardwareId().equalsIgnoreCase(frequestDto.getHardwareId()))
                .collect(Collectors.toSet());
        if (!userLicenses.isEmpty()) {
            final List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
            for (final License license : userLicenses) {
                final Set<Feature> features = license.getProductProfile().getFeatures();
                final Map<String, Feature> getAllFeaturesMap = new HashMap<>();

                features.stream().forEach(p -> getAllFeaturesMap.putAll(getAllFeaturesMap(p)));

                final Feature featureToBeValidated = getAllFeaturesMap.get(frequestDto.getFeatureId());
                if (featureToBeValidated != null) {
                    featureAuthorizations.addAll(
                            validateLicenseFeature(frequestDto.getFeatureVersion(), license, featureToBeValidated));
                }
            }

            return featureAuthorizations;
        } else {
            throw new FeatureAuthorizationException(
                    "No user licenses are found for the requested email" + userLicenses);
        }
    }

    /**
     * validateLicenseFeature This method returns feature authorization objects from
     * a user license by validating the featureId and featureVersion.
     *
     * @param requestedFeatureVersion the requested feature version
     * @param license                 - {@link License} - user license to validate
     * @param feature                 - {@link Feature} - used to store all
     *                                features(both parent and child features).
     * @return the list
     * @throws FeatureAuthorizationException the feature authorization exception
     */
    public List<FeatureAuthorization> validateLicenseFeature(final String requestedFeatureVersion,
            final License license, final Feature feature) throws FeatureAuthorizationException {
        final List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
        final Set<ProfileAuthorization> profileAuthorizations = license.getProductProfile().getProfileAuthorizations()
                .stream().filter(p -> p.getFeatureId() == feature.getId()
                        && p.getProfileRoleId() == license.getProfileRole().getId())
                .collect(Collectors.toSet());

        for (final ProfileAuthorization profileAuthorization : profileAuthorizations) {
            final List<FeatureVersion> featureVersions = feature.getFeatureVersion().stream()
                    .filter(p -> profileAuthorization.getFeatureVersionId() == p.getId()).collect(Collectors.toList());
            for (final FeatureVersion featureVersion : featureVersions) {
                final boolean isVersionValid = validateFeatureVersion(requestedFeatureVersion,
                        featureVersion.getFeatureVersion());
                if (isVersionValid) {
                    final FeatureAuthorization featureAuthorization = new FeatureAuthorization();
                    featureAuthorization.setFeature(feature);
                    featureAuthorization.setCreationDate(license.getExpirationDate());
                    featureAuthorization.setGrantedVersion(featureVersion.getFeatureVersion());

                    final int authLevelId = license.getProfileRole().getValue();
                    final String authLevelName = license.getProfileRole().getName();
                    final AuthorizationLevel authorizationLevel = new AuthorizationLevel(authLevelId, authLevelName);

                    feature.getAccessLevel().stream().filter(p -> p.getId() == profileAuthorization.getAccessLevelId())
                            .forEach(q -> {
                                authorizationLevel.setId((int) q.getAccessLevelId());
                                authorizationLevel.setName(q.getAccessLevelName());
                            });
                    featureAuthorization.setAuthorizationLevel(authorizationLevel);
                    featureAuthorizations.add(featureAuthorization);
                } else {
                    throw new FeatureAuthorizationException(
                            "Error - License available for a lower feature version than version!!"
                                    + requestedFeatureVersion);
                }
            }

        }
        return featureAuthorizations;
    }

    /**
     * Validate feature version.
     *
     * @param inputFeatureVersion         the input feature version
     * @param featureVersionToBeValidated the feature version to be validated
     * @return true, if successful
     */
    public boolean validateFeatureVersion(final String inputFeatureVersion, final String featureVersionToBeValidated) {
        final String[] inputFeatureVersionArray = inputFeatureVersion.split("\\.");
        final String[] featureVersionToBeValidatedArray = featureVersionToBeValidated.split("\\.");
        var inputFeatureVersionIntArray = new int[inputFeatureVersionArray.length];
        var featureVersionToBeValidatedIntArray = new int[featureVersionToBeValidatedArray.length];
        for (var i = 0; i < 3; i++) {
            try {
                inputFeatureVersionIntArray[i] = Integer.parseInt(inputFeatureVersionArray[i]);
            } catch (final NumberFormatException e) {
                LOGGER.error("Error parsing feature version", e);
                return Boolean.FALSE;
            }
            featureVersionToBeValidatedIntArray[i] = Integer.parseInt(featureVersionToBeValidatedArray[i]);
        }

        if (featureVersionToBeValidatedIntArray[NumberEnum.ZERO
                .getValue()] > inputFeatureVersionIntArray[NumberEnum.ZERO.getValue()]) {
            return Boolean.TRUE;
        } else if ((featureVersionToBeValidatedIntArray[NumberEnum.ZERO
                .getValue()] == inputFeatureVersionIntArray[NumberEnum.ZERO.getValue()])
                && ((featureVersionToBeValidatedIntArray[NumberEnum.ONE
                        .getValue()] > inputFeatureVersionIntArray[NumberEnum.ONE.getValue()])
                        || (featureVersionToBeValidatedIntArray[NumberEnum.ONE
                                .getValue()] == inputFeatureVersionIntArray[NumberEnum.ONE.getValue()]
                                && featureVersionToBeValidatedIntArray[NumberEnum.TWO
                                        .getValue()] >= inputFeatureVersionIntArray[NumberEnum.TWO.getValue()]))) {
            return Boolean.TRUE;
        } else {
            return Boolean.FALSE;
        }
    }

    /**
     * This method creates a Map of featureID and feature for a given feature and
     * its child features.
     *
     * @param feature - {@link Feature} - contains feature information.
     * @return the all features map
     */
    public Map<String, Feature> getAllFeaturesMap(final Feature feature) {

        final Map<String, Feature> allFeaturesMap = new HashMap<>();

        final List<Feature> childFeatures = new ArrayList<>();
        if (feature.getChildren() != null) {
            childFeatures.addAll(feature.getChildren());
        }

        if (!childFeatures.isEmpty()) {
            for (final Feature childFeature : childFeatures) {
                allFeaturesMap.putAll(getAllFeaturesMap(childFeature));
            }
        }

        allFeaturesMap.put(feature.getStringId(), feature);

        return allFeaturesMap;
    }

    /**
     * Gets the aes encrypted license.
     *
     * @param user the user
     * @return the aes encrypted license
     */
    @Override
    public Map<String, Object> getAesEncryptedLicense(User user) {
        final User updateUser = userService.removeUnwanteObjects(user);
        String licenseString = null;
        String encData = null;
        final Map<String, Object> licenseMap = new HashMap<>();
        final Map<String, Object> encryptedLicenseMap = new HashMap<>();
        try {
            licenseMap.put(ConstantString.LICENSE_MAP_KEY, updateUser);
            if (isKeyPairEncryptionEnabled) {
                licenseMap.put(ConstantString.KEYPAIRS, getEncryptKeyPairs(updateUser.getLicenses()));
            } else {
                licenseMap.put(ConstantString.KEYPAIRS, keyPairService.findAll());
            }
            final ObjectWriter ow = LegacyLicenseJson.writer();
            licenseString = ow.writeValueAsString(licenseMap);
            encData = aesEcnProvider.encryptCbc(licenseString);
            encryptedLicenseMap.put(ConstantString.LICENSE_MAP_KEY, encData);
        } catch (final RuntimeException ex) {
            LOGGER.error("Exception occured-", ex);
        } catch (final Exception e) {
            LOGGER.error(ConstantString.EXCEPTION_MGS, e);
        }

        return encryptedLicenseMap;
    }

    /**
     * Creates the feature authorization cloud.
     *
     * @param frequestDto the f request dto
     * @return the list
     * @throws FeatureAuthorizationException the feature authorization exception
     */
    @Override
    public List<FeatureAuthorization> createFeatureAuthorizationCloud(CloudFeatureAuthorizationRequestDto frequestDto)
            throws FeatureAuthorizationException {
        final User user = userService.findByEmail(frequestDto.getEmail());
        if (LOGGER.isInfoEnabled()) {
            LOGGER.info("Received FeatureAutherizationCloud request for user {}, {}, {}", LimasUtils.sanitizeLoggerValue(frequestDto.getEmail()),
                    LimasUtils.sanitizeLoggerValue(frequestDto.getFeatureId()), LimasUtils.sanitizeLoggerValue(frequestDto.getFeatureVersion()));
        }
        if (user == null) {
            throw new FeatureAuthorizationException("User not found for the requested email" + frequestDto);
        }
        
        final Set<License> userLicenses = user.getLicenses();
        if (!userLicenses.isEmpty()) {
            final List<FeatureAuthorization> featureAuthorizations = new ArrayList<>();
            final Map<String, Feature> getAllFeaturesMap = new HashMap<>();
            for (final License license : userLicenses) {
                getAllFeaturesMap.clear();
                final Set<Feature> features = license.getProductProfile().getFeatures();

                for (final Feature feature : features) {
                    getAllFeaturesMap.putAll(getAllFeaturesMap(feature));
                }

                final Feature featureToBeValidated = getAllFeaturesMap.get(frequestDto.getFeatureId());
                if (featureToBeValidated != null) {
                    featureAuthorizations.addAll(validateLicenseFeature(frequestDto.getFeatureVersion(), license, featureToBeValidated));
                }

            }
            return featureAuthorizations;
        } else {
            throw new FeatureAuthorizationException(
                    "No user licenses are found for the requested email" + userLicenses);
        }
    }

    /**
     * Find by expiry.
     *
     * @param yesterday the yesterday
     * @param today     the today
     * @return the list
     */
    @Override
    public List<License> findByExpiry(final Date yesterday, final Date today) {
        return licenseRepository.findByExpiry(yesterday, today);
    }

    /**
     * Adds the number of days to date.
     *
     * @param date the date
     * @param days for days
     * @return the date
     */
    public static Date addNumberOfDaysToDate(final Date date, final int days) {
        final var calender = Calendar.getInstance();
        calender.setTime(date);
        calender.add(Calendar.DATE, days);
        return calender.getTime();
    }

    /**
     * getAesEncryptedLicense creates the encrypted license.
     *
     * @param user       the user
     * @param hardwareId the hardwareId
     * @param requestId  the requestId
     * @return the Map
     * @throws JsonProcessingException      the JsonProcessingException
     * @throws NoSuchAlgorithmException     the NoSuchAlgorithmException
     * @throws InvalidKeySpecException      the InvalidKeySpecException
     * @throws UnsupportedEncodingException the UnsupportedEncodingException
     * @throws NoSuchPaddingException       the NoSuchPaddingException
     * @throws InvalidKeyException          the InvalidKeyException
     * @throws SignatureException           the SignatureException
     * @throws BadPaddingException          the BadPaddingException
     * @throws IllegalBlockSizeException    the IllegalBlockSizeException
     * @throws LimasException               the LimasException
     */
    @Override
    public Map<String, Object> getAesBasedEncryptedLicense(User user, String hardwareId, String requestId)
            throws JsonProcessingException, NoSuchAlgorithmException, InvalidKeySpecException,
            UnsupportedEncodingException, NoSuchPaddingException, InvalidKeyException, SignatureException,
            BadPaddingException, IllegalBlockSizeException, LimasException {
        Map<String, Object> encryptedLicenseMap = new HashMap<>();
        Map<String, Object> licenseData = getLicenseDataMap(user);
        // Here we need to send client certificate to ZF for further verification as per
        // requirement
        Security.addProvider(new BouncyCastleProvider());
        var mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        ObjectWriter ow = mapper.writer();
        var licenseString = ow.writeValueAsString(licenseData);
        byte[] signatureBytes = cryptoUtils.generateSignature(licenseString.getBytes(StandardCharsets.UTF_8));
        String dataToEncrypt = licenseString + ConstantString.DELIMITER + java.util.Base64.getEncoder().encodeToString(signatureBytes);
        // Need to fetch hardwareId from client certificate
        var inputString = requestId.concat(hardwareId);
        SecretKeySpec secretKeyForEncryption = CryptoUtils.generateDerivedSymmetricKey(inputString);
        String encryptedData;
        try {
            encryptedData = aesEcnProvider.encrypt(dataToEncrypt, secretKeyForEncryption, CryptoUtils.fixSecret(requestId, 16));
            encryptedLicenseMap.put(ConstantString.LICENSE_MAP_KEY, encryptedData);
        } catch (InvalidAlgorithmParameterException e) {
            LOGGER.error(ConstantString.EXCEPTION_MGS, e);
        } 
        return encryptedLicenseMap;
    }

    /**
     * Gets the license data map.
     *
     * @param user the user
     * @return the license data map
     */
    private Map<String, Object> getLicenseDataMap(User user) {
        Map<String, Object> licenseData = new HashMap<>();
        licenseData.put(ConstantString.LICENSE_MAP_KEY, user);
        licenseData.put(ConstantString.KEY_PAIRS, keyPairService.findAll());
        return licenseData;
    }

    /**
     * Gets the public key encrypted license.
     *
     * @param user the user
     * @param publicKey the public key
     * @param privateKey the private key
     * @return the public key encrypted license
     * @throws LimasException the limas exception
     */
    @Override
    public Map<String, Object> getLicenseEncryptedByClientPublicKey(User user, String publicKey, PrivateKey privateKey) throws LimasException {
        try {
            SymmetricKeyEncryptionUtility encryptionUtility = new SymmetricKeyEncryptionUtility();
            var externalPublicKey = encryptionUtility.stringToPublicKey(publicKey);
            var keyAgreement = KeyAgreement.getInstance("ECDH");
            keyAgreement.init(privateKey);
            keyAgreement.doPhase(externalPublicKey, true);
            byte[] sharedSecret = keyAgreement.generateSecret();
            byte[] symmetricKeyBytes = encryptionUtility.deriveKey(sharedSecret, null);
            Map<String, Object> encryptedLicenseMap = new HashMap<>();
            Map<String, Object> licenseData = getLicenseDataMap(user);
            var secretKeyAsString = azureUtility.loadKeyFromKeyVault(hexKeyName);
            licenseData.put(ConstantString.HEX_FILE_SYMMETIRC_KEY, secretKeyAsString);
            ObjectWriter ow = new ObjectMapper().writer();
            var licenseString = ow.writeValueAsString(licenseData);
            byte[] encryptedContent = encryptionUtility.encrypt(licenseString.getBytes(StandardCharsets.UTF_8), symmetricKeyBytes);
            var encryptedData = java.util.Base64.getEncoder().encodeToString(encryptedContent);
            encryptedLicenseMap.put(ConstantString.LICENSE_MAP_KEY, encryptedData);
            return encryptedLicenseMap;
        } catch (InvalidKeyException | NoSuchAlgorithmException | InvalidKeySpecException | NoSuchPaddingException | InvalidAlgorithmParameterException | IllegalBlockSizeException
                | BadPaddingException e) {
            throw new LimasException("Error occurred while processing encryption :" + e.getMessage(), e);
        } catch (JsonProcessingException e) {
            throw new LimasException("Error occurred while processing JSON request :" + e.getMessage(), e);
        }
    }
}
