package com.kpit.limas.service.api.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.UpdateReport;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IupdateReportRepository;
import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.FeatureUpdatesDto;
import com.kpit.limas.dto.FormRequestDto;
import com.kpit.limas.dto.ServerConfigDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.LimasDbInitializer;
import com.kpit.limas.service.api.AzureBlobUtility;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IserverConfigService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IupdateService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.api.impl.UpdateServiceImpl.UpdateStatus.Status;
import com.kpit.limas.service.exception.InvalidInputException;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.helper.UpdateServiceImplUtils;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyManagementException;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.apache.commons.codec.binary.Base64;
import org.apache.commons.collections4.MultiValuedMap;
import org.apache.commons.collections4.multimap.ArrayListValuedHashMap;
import org.apache.commons.io.FilenameUtils;
import org.apache.commons.lang3.StringUtils;
import org.apache.hc.client5.http.classic.HttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.BasicHttpClientConnectionManager;
import org.apache.hc.client5.http.socket.ConnectionSocketFactory;
import org.apache.hc.client5.http.socket.PlainConnectionSocketFactory;
import org.apache.hc.client5.http.ssl.NoopHostnameVerifier;
import org.apache.hc.client5.http.ssl.SSLConnectionSocketFactory;
import org.apache.hc.core5.http.config.Registry;
import org.apache.hc.core5.http.config.RegistryBuilder;
import org.apache.hc.core5.ssl.SSLContexts;
import org.apache.hc.core5.ssl.TrustStrategy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.http.converter.FormHttpMessageConverter;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.ObjectUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class UpdateServiceImpl.
 */
@Service
@SuppressWarnings({ "PMD.GodClass", "PMD.TooManyFields", "PMD.TooManyMethods", "PMD.CyclomaticComplexity", "java:java:S1874", "java:S1192" })
@SuppressFBWarnings({ "NP_NULL_PARAM_DEREF", "NP_LOAD_OF_KNOWN_NULL_VALUE", "WEAK_FILENAMEUTILS", "AFBR_ABNORMAL_FINALLY_BLOCK_RETURN" })
public class UpdateServiceImpl implements IupdateService {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(UpdateServiceImpl.class);

    /** The Constant AZURE. */
    private static final String AZURE = "azure";

    /** The Constant FEATURE_NOT_APPLICABLE. */
    private static final String FEATURE_NOT_APPLICABLE = "Either feature or feature version is not applicable for the user :";

    /** The Constant UPLOAD_UPDATE. */
    public static final String UPLOAD_UPDATE = "upload";

    /** The Constant DOWNLOAD_UPDATE. */
    public static final String DOWNLOAD_UPDATE = "download";

    /** The Constant DELETE_UPDATE. */
    public static final String DELETE_UPDATE = "delete";

    /** The Constant USER_NOT_FOUND. */
    private static final String USER_NOT_FOUND = "User not found";

    /** The Constant JENKINS_UPLOAD. */
    private static final String JENKINS_UPLOAD = "Jenkins upload";

    /** The Constant FEATURE_NOT_FOUND. */
    private static final String FEATURE_NOT_FOUND = "Feature not found";

    /** The Constant INVALID_FEATURE_VERSION. */
    private static final String INVALID_FEATURE_VERSION = "Invalid feature Version";

    /** The Constant SYSTEM_USER_NOT_FOUND. */
    private static final String SYSTEM_USER_NOT_FOUND = "System User not found";

    /** The Constant CLINET_ID. */
    private static final String CLIENT_ID = "clientId";

    /** The Constant VALID_FEATURE_VERSION_REGEX. */
    private static final String VALID_FEATURE_VERSION_REGEX = "^(\\d+)(\\.\\d+)(\\.\\d+)(\\..+)?$";

    /** The update dto json null. */
    private static String updateDtoJsonNull = "updateDtoJson is null";

    /** The invalid filename. */
    private static String invalidFilename = "Invalid filename";

    /** The update report repository. */
    @Autowired
    private IupdateReportRepository updateReportRepository;

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The server config service. */
    @Autowired
    private IserverConfigService serverConfigService;

    /** The feature version service. */
    @Autowired
    private IfeatureVersionService featureVersionService;

    /** The azure blob utility. */
    @Autowired
    AzureBlobUtility azureBlobUtility;

    /** The update service impl utils. */
    @Autowired
    UpdateServiceImplUtils updateServiceImplUtils;

    /** The update server URL. */
    @Value("${limas.update.server}")
    private String updateServerUrl;

    /** The update server download enpoint. */
    @Value("${limas.update.downloadEndpoint}")
    private String updateServerDownloadEnpoint;

    /** The update server upload enpoint. */
    @Value("${limas.update.uploadEndpoint}")
    private String updateServerUploadEnpoint;

    /** The update server delete enpoint. */
    @Value("${limas.update.deleteEndpoint}")
    private String updateServerDeleteEnpoint;

    /** The update file name pattern. */
    @Value("${limas.update.filename.pattern}")
    private String updateFileNamePattern;

    /** The update server download delta enpoint. */
    @Value("${limas.update.downloadDeltaEndpoint}")
    private String updateServerDownloadDeltaEnpoint;

    /** The default User identifier can be clientId or emailId. */
    @Value("${defaultUserIdentifier}")
    private String defaultUserIdentifier;

    /** The upload via limas. */
    @Value("${file.upload.via.limas}")
    private boolean uploadViaLimas;

    /** The updates are null. */
    private String updatesAreNull = "updates are null";

    /** The failed to delete. */
    private String failedToDelete = "Failed to delete";

    /**
     * Gets the updates.
     *
     * @param dto the dto
     * @return the updates
     * @throws LimasException the limas exception
     */
    @Override
    public String getUpdates(final UpdateDto dto) throws LimasException {
        final User user = CLIENT_ID.equals(defaultUserIdentifier) ? userService.findByClientId(dto.getClientId())
            : userService.findByEmail(dto.getEmail());
        if (null == user) {
            createUpdateReport(null, dto, Status.FAILURE, DOWNLOAD_UPDATE, USER_NOT_FOUND, null, null);
            throw new LimasException(USER_NOT_FOUND + dto.getEmail(), new LimasException(USER_NOT_FOUND + dto.getEmail()));
        }
        if (!checkIfValidRequest(user, dto)) {
            handleInvalidRequest(user, dto);
        }
        return getUpdateUrl(dto, user);
    }

    /**
     * Gets the update url.
     *
     * @param dto the dto
     * @param user the user
     * @return the update url
     */
    private String getUpdateUrl(UpdateDto dto, User user) {
        if (isDirectAzureUploadEnabled()) {
            return getAzureUpdateUrl(dto, user);
        }
        return getUpdateServerUrl(dto, user);
    }

    /**
     * Gets the update server url.
     *
     * @param dto the dto
     * @param user the user
     * @return the update server url
     */
    private String getUpdateServerUrl(UpdateDto dto, User user) {
        final var uriString = updateServerUrl + updateServerDownloadEnpoint;
        final Object object = formRequest(new FormRequestDto<String>(uriString.trim(), String.class, dto.getFeatureId(),
            dto.getFeatureVersion(), null, false, HttpMethod.GET));
        if (object != null) {
            return object.toString();
        }
        createUpdateReport(user, dto, Status.FAILURE, DOWNLOAD_UPDATE, updatesAreNull, null, null);
        return null;
    }

    /**
     * Gets the azure update url.
     *
     * @param dto the dto
     * @param user the user
     * @return the azure update url
     */
    private String getAzureUpdateUrl(UpdateDto dto, User user) {
        try {
            String downloadUrl = azureBlobUtility.getBlobUrl(dto);
            if (!ObjectUtils.isEmpty(downloadUrl)) {
                return downloadUrl;
            }
            createUpdateReport(user, dto, Status.FAILURE, DOWNLOAD_UPDATE, updatesAreNull, null, null);
            return null;
        } catch (LimasException e) {
            createUpdateReport(user, dto, Status.FAILURE, DOWNLOAD_UPDATE, updatesAreNull, null, null);
            return null;
        }
    }

    /**
     * Handle invalid request.
     *
     * @param user the user
     * @param dto the dto
     * @throws LimasException the limas exception
     */
    private void handleInvalidRequest(User user, UpdateDto dto) throws LimasException {
        if (!checkIfValidRequest(user, dto)) {
            createUpdateReport(user, dto, Status.FAILURE, DOWNLOAD_UPDATE, "Invalid feature or feature version request", null, null);
            throw new LimasException(FEATURE_NOT_APPLICABLE + dto.getEmail(), new LimasException(FEATURE_NOT_APPLICABLE + dto.getEmail()));
        }

    }

    /**
     * Checks if is direct azure upload enabled.
     *
     * @return true, if is direct azure upload enabled
     */
    private boolean isDirectAzureUploadEnabled() {
        final ServerConfigDto serverConfigDto = serverConfigService.findAll();
        final UpdateConfig updateConfigDto = serverConfigDto.getUpdateConfig();
        return uploadViaLimas && AZURE.equals(updateConfigDto.getRepositoryType());
    }

    /**
     * Form request.
     *
     * @param <T>            the generic type
     * @param formRequestDto the formRequestDto method
     * @return the object
     */
    @Override
    public <T> Object formRequest(final FormRequestDto<T> formRequestDto) {

        // get repository type
        final ServerConfigDto serverConfigDto = serverConfigService.findAll();
        final UpdateConfig updateConfigDto = serverConfigDto.getUpdateConfig();

        String formattedUrl = null;
        if (formRequestDto.isDelta()) {
            formattedUrl = String.format(formRequestDto.getUrl(), formRequestDto.getFeatureId(), formRequestDto.getFeatureVersion(),
                formRequestDto.getNewFeatureVersion(), updateConfigDto.getRepositoryType());
        } else {
            formattedUrl = String.format(formRequestDto.getUrl(), formRequestDto.getFeatureId(), formRequestDto.getFeatureVersion(),
                updateConfigDto.getRepositoryType());
        }

        ResponseEntity<T> existingObject = null;
        try {
            // Accept all SSL certificates if available for the server.
            final HttpComponentsClientHttpRequestFactory requestFactory = getRequestFactory();
            final var template = new RestTemplate(requestFactory);
            final HttpEntity<?> httpEntity = createHeaders(getSystemUserForUpdateServer().getUserName(),
                getSystemUserForUpdateServer().getPassword(), MediaType.APPLICATION_JSON);
            existingObject = template.exchange(formattedUrl, formRequestDto.getHttpMethod(), httpEntity, formRequestDto.getType());
        } catch (final RestClientException e) {
            logger.error("Object {} does not exist", formRequestDto.getType(), e);
        }

        return existingObject != null ? existingObject.getBody() : null;

    }

    /**
     * Find system user.
     *
     * @return {@link SystemUser}
     */
    private SystemUser getSystemUserForUpdateServer() {
        // fetch update server admin user.
        return systemUserService.findByUserName(LimasDbInitializer.UPDATE_SERVER_ADMIN);
    }

    /**
     * Create headers for the requests.
     *
     * @param username username for the backend basic authentication
     * @param password password for the backend basic authentication
     * @param type     the type
     * @return http headers
     */
    private HttpEntity<?>  createHeaders(final String username, final String password, final MediaType type) {
        final String auth = username + ":" + password;
        final byte[] encodedAuth = Base64.encodeBase64(auth.getBytes(StandardCharsets.US_ASCII));
        final String authHeader = "Basic " + new String(encodedAuth, StandardCharsets.US_ASCII);

        final MultiValueMap<String, String> headerMap = new LinkedMultiValueMap<>();
        headerMap.add(HttpHeaders.AUTHORIZATION, authHeader);
        headerMap.add(HttpHeaders.CONTENT_TYPE, type.toString());
        headerMap.add(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON.toString());

        return new HttpEntity<>(headerMap);
    }

    /**
     * getRequestFactory.
     *
     * @return HttpComponentsClientHttpRequestFactory
     */
    private HttpComponentsClientHttpRequestFactory getRequestFactory() {
        final var rf = new HttpComponentsClientHttpRequestFactory();
        final TrustStrategy trustStrategy = (cert, authType) -> true;
        try {
            final var sslContexts = SSLContexts.custom().loadTrustMaterial(null, trustStrategy).build();
            final var sslsf = new SSLConnectionSocketFactory(sslContexts, NoopHostnameVerifier.INSTANCE);
            final Registry<ConnectionSocketFactory> socketFactoryRegistry = RegistryBuilder.<ConnectionSocketFactory>create()
                .register("https", sslsf).register("http", new PlainConnectionSocketFactory()).build();
            final var connectionManager = new BasicHttpClientConnectionManager(socketFactoryRegistry);
            final HttpClient httpClient = HttpClients.custom().setConnectionManager(connectionManager).build();
            rf.setHttpClient(httpClient);
        } catch (final NoSuchAlgorithmException | KeyStoreException | KeyManagementException e) {
            logger.warn("Exception while configuring for SSL ", e);
        }
        return rf;
    }

    /**
     * Upload updates.
     *
     * @param updateDtoJson the update dto json
     * @param file          the file
     * @return the string
     * @throws LimasException the limas exception
     */
    @Override
    public String uploadUpdates(final String updateDtoJson, final MultipartFile file) throws LimasException {
        UpdateDto dto = null;
        SystemUser systemUser = null;
        try {
            if (updateDtoJson == null) {
                throw new LimasException(updateDtoJsonNull);
            } else {
                dto = new ObjectMapper().readValue(updateDtoJson, UpdateDto.class);
                systemUser = systemUserService.findByUserName(dto.getEmail());
            }
            if (null == systemUser) {
                createUpdateReport(null, dto, Status.FAILURE, UPLOAD_UPDATE, USER_NOT_FOUND, null, StringUtils.EMPTY);
                throw new LimasException(USER_NOT_FOUND + dto.getEmail(), new LimasException(USER_NOT_FOUND + dto.getEmail()));
            }
        } catch (final IOException e) {
            createUpdateReport(null, dto, Status.FAILURE, UPLOAD_UPDATE, e.getMessage(), systemUser, StringUtils.EMPTY);
            throw new LimasException("Exception in parsing your request {}  " + e.getMessage(), e);
        }
        if (file != null) {
            validateFileNames(file);
            if (isDirectAzureUploadEnabled()) {
                return uploadToAzure(dto, file, systemUser);
            }
            return uploadToUpdateServer(dto, file, systemUser);
        }
        return null;
    }

    /**
     * Upload to update server.
     *
     * @param dto  the update dto json
     * @param file  the file
     * @param systemUser the system user
     * @return the string
     * @throws LimasException the limas exception
     */
    private String uploadToUpdateServer(UpdateDto dto, MultipartFile file, SystemUser systemUser) throws LimasException {
        ResponseEntity<String> response;
        try {
            response = prepareRequestAndUpload(dto.getFeatureId(), dto.getFeatureVersion(), file);
        } catch (final IOException e) {
            createUpdateReport(null, dto, Status.FAILURE, UPLOAD_UPDATE, e.getMessage(), systemUser, null);
            throw new LimasException("Exception while parsing your request {} " + e.getMessage(), e);
        }
        if (response.hasBody()) {
            createUpdateReport(null, dto, Status.SUCCESS, UPLOAD_UPDATE, StringUtils.EMPTY, systemUser, null);
            return response.getBody();
        }
        createUpdateReport(null, dto, Status.FAILURE, UPLOAD_UPDATE, "Failed to upload updates ", systemUser, null);
        return null;
    }

    /**
     * Upload to azure.
     *
     * @param dto the dto
     * @param file the file
     * @param systemUser the system user
     * @return the string
     * @throws LimasException the limas exception
     */
    private String uploadToAzure(UpdateDto dto, MultipartFile file, SystemUser systemUser) throws LimasException {
        String repsonseMessage = azureBlobUtility.validateAndUploadFile(file, dto.getFeatureId(), dto.getFeatureVersion());
        if (!repsonseMessage.isEmpty()) {
            createUpdateReport(null, dto, Status.SUCCESS, UPLOAD_UPDATE, StringUtils.EMPTY, systemUser, null);
            return repsonseMessage;
        }
        createUpdateReport(null, dto, Status.FAILURE, UPLOAD_UPDATE, "e.getMessage)(", systemUser, null);
        return null;
    }

    /**
     * Validate file names.
     *
     * @param file the file
     * @throws LimasException the limas exception
     */
    private void validateFileNames(final MultipartFile file) throws LimasException {
        // check if file name is valid
        if (file != null) {
            final String filename = Optional.ofNullable(file.getOriginalFilename()).orElse("");
            if (!isValidFileName(filename)) {
                throw new LimasException("File name is not valid :: " + filename);
            }
        }
    }

    /**
     * Prepares request and and upload file.
     *
     * @param featureId      - feature id of string type
     * @param featureVersion - feature version of string type
     * @param file           - Mutipart file
     * @return {@link ResponseEntity} of type String
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private ResponseEntity<String> prepareRequestAndUpload(final String featureId, final String featureVersion, final MultipartFile file)
        throws IOException {
        final var uriString = updateServerUrl + updateServerUploadEnpoint;

        final MultiValueMap<String, Object> parts = new LinkedMultiValueMap<>();
        parts.add("featureId", featureId);
        parts.add("featureVersion", featureVersion);

        final String originalFilename = file.getOriginalFilename();
        if (originalFilename != null && originalFilename.indexOf('\0') >= 0) {
            throw new IOException(invalidFilename);
        }
        final String extension = FilenameUtils.getExtension(originalFilename);
        final String safeSuffix = extension == null || extension.isBlank()
                ? ".tmp"
                : "." + extension.replaceAll("[^A-Za-z0-9._-]", "");
        final Path tempDirectory = Files.createTempDirectory("limas-upload-");
        final var tempFilePath = tempDirectory.resolve("upload" + safeSuffix);
        try {
            file.transferTo(tempFilePath.toFile());
            parts.add("file", new FileSystemResource(tempFilePath));

            // get repository type
            final ServerConfigDto serverConfigDto = serverConfigService.findAll();
            final UpdateConfig updateConfigDto = serverConfigDto.getUpdateConfig();

            parts.add("repositoryType", updateConfigDto.getRepositoryType());

            return sendUploadRequest(uriString, parts);
        } finally {
            if (!Files.deleteIfExists(tempFilePath)) {
                logger.error("Temporary stored file cannot be deleted :{}", tempFilePath.getFileName());
            }
            if (!Files.deleteIfExists(tempDirectory)) {
                logger.error("Temporary upload directory cannot be deleted :{}", tempDirectory.getFileName());
            }
        }
    }

    /**
     * sendUploadRequest.
     *
     * @param uriString the uriString
     * @param parts     the parts
     * @return ResponseEntity
     */
    private ResponseEntity<String> sendUploadRequest(final String uriString, final MultiValueMap<String, Object> parts) {
        final var restTemplate = new RestTemplate();
        final var formConverter = new FormHttpMessageConverter();
        formConverter.setCharset(StandardCharsets.UTF_8);
        restTemplate.getMessageConverters().add(formConverter);
        restTemplate.getMessageConverters().add(new MappingJackson2HttpMessageConverter());
        restTemplate.setRequestFactory(new HttpComponentsClientHttpRequestFactory());

        final HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(parts,
            (MultiValueMap<String, String>) createHeaders(getSystemUserForUpdateServer().getUserName(),
                getSystemUserForUpdateServer().getPassword(), MediaType.MULTIPART_FORM_DATA).getHeaders());

        return restTemplate.exchange(uriString, HttpMethod.POST, requestEntity, String.class);

    }

    /**
     * Check if valid request.
     *
     * @param user the user
     * @param dto  the dto
     * @return true, if successful
     */
    @Override
    public boolean checkIfValidRequest(final User user, final UpdateDto dto) {
        final List<Feature> features = featureService.findAll();
        for (final License license : user.getLicenses()) {
            if (license.getHardwareId().getHardwareId().equals(dto.getHardwareId())) {
                for (final Feature feature : features) {
                    if (feature.getStringId().equals(dto.getFeatureId())) {
                        final MultiValuedMap<Long, Long> map = getFeatureProfileRoleMap(
                            license.getProductProfile().getProfileAuthorizations());
                        if (isRequestValid(map, feature, license, dto)) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    /**
     * Checks if is request valid.
     *
     * @param map     the map
     * @param feature the feature
     * @param license the license
     * @param dto     the dto
     * @return true, if is request valid
     */
    private boolean isRequestValid(MultiValuedMap<Long, Long> map, Feature feature, License license, UpdateDto dto) {
        for (final FeatureVersion version : feature.getFeatureVersion()) {
            if (map.containsKey(license.getProfileRole().getId()) && map.containsValue(version.getId())
                && (dto.getFeatureVersion().equalsIgnoreCase(version.getFeatureVersion())
                    || validateFeatureVersion(dto.getFeatureVersion(), version.getFeatureVersion()))) {
                return true;
            }
        }
        return false;
    }

    /**
     * Validate feature version.
     *
     * @param inputFeatureVersion         the input feature version
     * @param featureVersionToBeValidated the feature version to be validated
     * @return true, if successful
     */
    public boolean validateFeatureVersion(final String inputFeatureVersion, final String featureVersionToBeValidated) {
        var isValid = false;
        try {
            final List<Integer> inputFeatureVersionArray = new ArrayList<>();
            Arrays.asList(inputFeatureVersion.split("\\."))
                .forEach(inputVersion -> inputFeatureVersionArray.add(Integer.valueOf(inputVersion)));
            final List<Integer> featureVersionToBeValidatedArray = new ArrayList<>();
            Arrays.asList(featureVersionToBeValidated.split("\\."))
                .forEach(versionToBeValidated -> featureVersionToBeValidatedArray.add(Integer.valueOf(versionToBeValidated)));
            if (featureVersionToBeValidatedArray.get(0) > inputFeatureVersionArray.get(0)) {
                isValid = true;
            } else if ((featureVersionToBeValidatedArray.get(0).equals(inputFeatureVersionArray.get(0)))
                && ((featureVersionToBeValidatedArray.get(1) > inputFeatureVersionArray.get(1))
                    || (featureVersionToBeValidatedArray.get(1).equals(inputFeatureVersionArray.get(1))
                        && featureVersionToBeValidatedArray.get(2) >= inputFeatureVersionArray.get(2)))) {
                isValid = true;
            } else {
                isValid = false;
            }
            return isValid;
        } catch (final NumberFormatException e) {
            logger.error("Error parsing feature version {} {}", inputFeatureVersion, e);
            return false;
        }
    }

    /**
     * MultiValuedMap.
     *
     * @param authorizations the authorizations
     * @return the MultiValuedMap
     */
    private MultiValuedMap<Long, Long> getFeatureProfileRoleMap(final Set<ProfileAuthorization> authorizations) {
        final MultiValuedMap<Long, Long> map = new ArrayListValuedHashMap<>();
        for (final ProfileAuthorization auth : authorizations) {
            map.put(auth.getProfileRoleId(), auth.getFeatureVersionId());
        }
        return map;
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the update report
     */
    @Override
    public UpdateReport save(final UpdateReport e) {
        return updateReportRepository.save(e);
    }

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<UpdateReport> findAll() {
        return Collections.emptyList();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the update report
     */
    @Override
    public UpdateReport findOne(final long id) {
        return null;
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return 0;
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    public boolean delete(final UpdateReport e) throws LimasException {
        return false;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the update report
     * @throws LimasException the limas exception
     */
    @Override
    public UpdateReport update(final UpdateReport e) throws LimasException {
        return null;
    }

    /**
     * Creates the update report.
     *
     * @param user           the user
     * @param dto            the dto
     * @param status         the status
     * @param type           the type
     * @param causeOfFailure the cause of failure
     * @param systemUser     the system user
     * @param comments       the comments
     * @return the update report
     */
    @Override
    public UpdateReport createUpdateReport(final User user, final UpdateDto dto, final Status status, final String type,
        final String causeOfFailure, final SystemUser systemUser, final String comments) {
        final UpdateReport report = new UpdateReport();
        report.setUser(user);
        report.setFeatureId(dto.getFeatureId());
        report.setFeatureVersion(dto.getFeatureVersion());
        report.setHardwareId(dto.getHardwareId());
        report.setStatus(status.getStatusCode());
        report.setType(type);
        report.setCreatedTime(new Date());
        report.setCauseOfFailure(causeOfFailure);
        report.setSystemUser(systemUser);
        report.setComments(comments);
        return save(report);
    }

    /**
     * Creates the update report.
     *
     * @param dto            the dto
     * @param status         the status
     * @param type           the type
     * @param causeOfFailure the cause of failure
     * @param systemUser     the system user
     * @return the update report
     */
    public UpdateReport createUpdateReport(final FeatureUpdatesDto dto, final Status status, final String type, final String causeOfFailure,
        final SystemUser systemUser) {
        final UpdateReport report = new UpdateReport();

        report.setFeatureId(dto.getFeatureId());
        report.setFeatureVersion(dto.getFeatureVersion());
        report.setStatus(status.getStatusCode());
        report.setType(type);
        report.setCreatedTime(new Date());
        report.setCauseOfFailure(causeOfFailure);
        report.setSystemUser(systemUser);
        return save(report);
    }

    /**
     * Checks if is valid file name.
     *
     * @param fileName the file name
     * @return true, if is valid file name
     */
    @Override
    public boolean isValidFileName(final String fileName) {
        return fileName.matches(updateFileNamePattern);
    }

    /**
     * Extract feature and upload file.
     *
     * @param multipartFile the multipart file
     * @return the string
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public String extractFeatureAndUploadFile(final MultipartFile multipartFile) throws IOException {
        final String filename = multipartFile.getName();
        // remove file extensions such as .zip
        final String fileNameWithoutExtn = FilenameUtils.removeExtension(filename);

        final String[] featureAttributes = fileNameWithoutExtn.split("-");
        final Feature feature = featureService.findByStringId(featureAttributes[0]);
        final Set<FeatureVersion> version = feature.getFeatureVersion();

        for (final FeatureVersion fv : version) {
            final String featureVersion = fv.getFeatureVersion();
            if (featureVersion.equals(featureAttributes[1])) {
                final String featureId = feature.getStringId();
                // upload file
                final ResponseEntity<String> response = prepareRequestAndUpload(featureId, featureVersion, multipartFile);
                final UpdateDto dto = new UpdateDto();

                dto.setFeatureId(featureId);
                dto.setFeatureVersion(featureVersion);

                if (response.hasBody()) {
                    createUpdateReport(null, dto, Status.SUCCESS, UPLOAD_UPDATE, StringUtils.EMPTY, null, JENKINS_UPLOAD);
                    return response.getBody();
                }
                createUpdateReport(null, dto, Status.FAILURE, UPLOAD_UPDATE, "Failed to upload updates ", null, JENKINS_UPLOAD);
                return null;
            }
        }
        return null;
    }

    /**
     * Delete update.
     *
     * @param featureId      the feature id
     * @param featureVersion the feature version
     * @param loggedInUser   the logged in user
     * @return the string
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public String deleteUpdate(final String featureId, final String featureVersion, final String loggedInUser) {
        final SystemUser systemUser = systemUserService.findByUserName(loggedInUser);
        final UpdateDto dto = new UpdateDto();
        dto.setFeatureId(featureId);
        dto.setFeatureVersion(featureVersion);
        if (isDirectAzureUploadEnabled()) {
            try {
                logger.debug("Initiating file deletion from Azure Blob Storage for feature {}", featureId);
                String responseMessage = azureBlobUtility.deleteBlob(featureId, featureVersion);
                if (!ObjectUtils.isEmpty(responseMessage)) {
                    createUpdateReport(null, dto, Status.SUCCESS, DELETE_UPDATE, StringUtils.EMPTY, systemUser, null);
                    return responseMessage;
                }
                createUpdateReport(null, dto, Status.FAILURE, DELETE_UPDATE, failedToDelete, systemUser, null);
                return null;
            } catch (LimasException e) {
                createUpdateReport(null, dto, Status.FAILURE, DELETE_UPDATE, failedToDelete, systemUser, null);
                return null;
            }
        }
        final var uriString = updateServerUrl + updateServerDeleteEnpoint;
        final Object object = formRequest(
            new FormRequestDto<String>(uriString.trim(), String.class, featureId, featureVersion, null, false, HttpMethod.DELETE));
        if (object != null) {
            createUpdateReport(null, dto, Status.SUCCESS, DELETE_UPDATE, StringUtils.EMPTY, systemUser, null);
            return object.toString();
        }
        createUpdateReport(null, dto, Status.FAILURE, DELETE_UPDATE, failedToDelete, systemUser, null);
        return null;
    }

    /**
     * The Class UpdateStatus.
     */
    // Inner class for enum definition
    public static class UpdateStatus {

        /**
         * The Enum Status.
         */
        public enum Status {

            /** The success. */
            SUCCESS(0),
            /** The failure. */
            FAILURE(1);

            /** The status code. */
            private final int statusCode;

            /**
             * Instantiates a new status.
             *
             * @param statusCode the status code
             */
            Status(int statusCode) {
                this.statusCode = statusCode;
            }

            /**
             * Gets the status code.
             *
             * @return the status code
             */
            public int getStatusCode() {
                return this.statusCode;
            }
        }
    }

    /**
     * Gets the delta updates.
     *
     * @param dto the dto
     * @return the delta updates
     * @throws LimasException the limas exception
     */
    @Override
    public String getDeltaUpdates(final DeltaUpdateDto dto) throws LimasException {
        final User user = userService.findByEmail(dto.getEmail());
        final UpdateDto updateDto = new UpdateDto();
        updateDto.setEmail(dto.getEmail());
        updateDto.setHardwareId(dto.getHardwareId());
        updateDto.setFeatureId(dto.getFeatureId());
        updateDto.setFeatureVersion(dto.getNewFeatureVersion());

        if (null == user) {
            createUpdateReport(null, updateDto, Status.FAILURE, DOWNLOAD_UPDATE, USER_NOT_FOUND, null, null);
            throw new LimasException(USER_NOT_FOUND + dto.getEmail());
        }

        if (!checkIfValidRequest(user, updateDto)) {
            createUpdateReport(user, updateDto, Status.FAILURE, DOWNLOAD_UPDATE, "Invalid feature or feature version request", null, null);
            throw new LimasException(FEATURE_NOT_APPLICABLE + dto.getEmail());
        }

        final var uriString = updateServerUrl + updateServerDownloadDeltaEnpoint;
        final Object object = formRequest(new FormRequestDto<String>(uriString.trim(), String.class, dto.getFeatureId(),
            dto.getOldFeatureVersion(), dto.getNewFeatureVersion(), true, HttpMethod.GET));
        if (object != null) {
            createUpdateReport(user, updateDto, Status.SUCCESS, DOWNLOAD_UPDATE, "", null, null);
            return object.toString();
        }
        createUpdateReport(user, updateDto, Status.FAILURE, DOWNLOAD_UPDATE, updatesAreNull, null, null);
        return null;
    }

    /**
     * Find feature and upload updates.
     *
     * @param updateDtoJson the update dto json
     * @param file          the file
     * @return the string
     * @throws LimasException the limas exception
     * @throws DataAccessException the data access exception
     * @throws UsernameNotFoundException the username not found exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public String findFeatureAndUploadUpdates(final String updateDtoJson, final MultipartFile file)
        throws LimasException {

        FeatureUpdatesDto featureUpdateDto = updateServiceImplUtils.getFeatureUpdateDto(updateDtoJson);
        SystemUser systemUser = updateServiceImplUtils.getSystemUser(systemUserService);
        String filename = updateServiceImplUtils.getFileName(file);
        ResponseEntity<String> response = null;
        try {
            validateInput(featureUpdateDto, systemUser, filename);
            Feature feature = featureService.findByStringId(featureUpdateDto.getFeatureId());
            checkFeature(feature, featureUpdateDto, systemUser);

            if (isDirectAzureUploadEnabled()) {
                return handleAzureUpload(featureUpdateDto, file, feature, systemUser, filename);
            }
            if (Objects.nonNull(featureUpdateDto.getFeatureId()) && Objects.nonNull(featureUpdateDto.getFeatureVersion())
                && !ObjectUtils.isEmpty(file)) {
                response = prepareRequestAndUpload(featureUpdateDto.getFeatureId(), featureUpdateDto.getFeatureVersion(), file);
            }

            handleSuccessAndFailUpload(response, featureUpdateDto, feature, filename, systemUser);

        } catch (final IOException e) {
            createUpdateReport(featureUpdateDto, Status.FAILURE, UPLOAD_UPDATE, e.getMessage(), systemUser);
            throw new LimasException("Exception while parsing your request  {} " + e.getMessage(), e);
        }

        createUpdateReport(featureUpdateDto, Status.SUCCESS, UPLOAD_UPDATE, StringUtils.EMPTY, systemUser);
        Objects.requireNonNull(response, "Response is null");
        return response.getBody();

    }

    /**
     * Check feature.
     *
     * @param feature the feature
     * @param featureUpdateDto the feature update dto
     * @param systemUser the system user
     * @throws InvalidInputException the invalid input exception
     */
    private void checkFeature(Feature feature, FeatureUpdatesDto featureUpdateDto, SystemUser systemUser) throws InvalidInputException {
        if (feature == null) {
            createUpdateReport(featureUpdateDto, Status.FAILURE, UPLOAD_UPDATE, FEATURE_NOT_FOUND, systemUser);
            throw new InvalidInputException(FEATURE_NOT_FOUND + featureUpdateDto.getFeatureId());
        }
        if (!featureUpdateDto.getFeatureVersion().matches(VALID_FEATURE_VERSION_REGEX)) {
            createUpdateReport(featureUpdateDto, Status.FAILURE, UPLOAD_UPDATE, INVALID_FEATURE_VERSION, systemUser);
            throw new InvalidInputException(INVALID_FEATURE_VERSION + featureUpdateDto.getFeatureVersion());
        }
    }

    /**
     * Handle success and fail upload.
     *
     * @param response the response
     * @param featureUpdateDto the feature update dto
     * @param feature the feature
     * @param filename the filename
     * @param systemUser the system user
     * @throws LimasException the limas exception
     */
    private void handleSuccessAndFailUpload(ResponseEntity<String> response, FeatureUpdatesDto featureUpdateDto, Feature feature,
        String filename, SystemUser systemUser) throws LimasException {
        if (Optional.ofNullable(response).map(r -> r.getStatusCode() == HttpStatus.OK).orElse(false)) {
            FeatureVersion featureVersion = null;
            featureVersion = findCreateFeatureVersion(featureUpdateDto.getFeatureVersion(), feature, true);
            updateFeatureVersion(feature, featureVersion, filename, systemUser);
        } else {
            createUpdateReport(featureUpdateDto, Status.FAILURE, UPLOAD_UPDATE, null, systemUser);
            throw new LimasException("Error occured while uploading file against feature " + feature.getName(),
                new LimasException("Exception while parsing your request"));
        }

    }

    /**
     * Handle azure upload.
     *
     * @param featureUpdateDto the feature update dto
     * @param file the file
     * @param feature the feature
     * @param systemUser the system user
     * @param filename the filename
     * @return the string
     * @throws LimasException the limas exception
     */
    private String handleAzureUpload(FeatureUpdatesDto featureUpdateDto, MultipartFile file, Feature feature, SystemUser systemUser, String filename) throws LimasException {
        logger.debug("Initiating file upload to Azure Blob Storage via Limas server for file: {}", filename);
        String repsonseMessage = azureBlobUtility.validateAndUploadFile(file, featureUpdateDto.getFeatureId(),
            featureUpdateDto.getFeatureVersion());
        if (!repsonseMessage.isEmpty()) {
            logger.debug("File is uploaded creating/updating feature {}", featureUpdateDto.getFeatureId());
            FeatureVersion featureVersion = findCreateFeatureVersion(featureUpdateDto.getFeatureVersion(), feature, true);
            updateFeatureVersion(feature, featureVersion, filename, systemUser);
            createUpdateReport(featureUpdateDto, Status.SUCCESS, UPLOAD_UPDATE, StringUtils.EMPTY, systemUser);
            logger.debug("Feature created/updated successfull {}", featureUpdateDto.getFeatureId());
            return repsonseMessage;
        }
        logger.debug("Error uploading file to Azure Blob Storage: {}. Upload failed.", filename);
        createUpdateReport(featureUpdateDto, Status.FAILURE, UPLOAD_UPDATE, null, systemUser);
        return null;
    }

    /**
     * Validate input.
     *
     * @param featureUpdateDto the feature update dto
     * @param systemUser the system user
     * @param filename the filename
     * @throws InvalidInputException the invalid input exception
     */
    private void validateInput(FeatureUpdatesDto featureUpdateDto, SystemUser systemUser, String filename) throws InvalidInputException {
        if (!isValidFileName(filename)) {
            throw new InvalidInputException("File name is not valid :: " + filename);
        }
        if (null == systemUser) {
            createUpdateReport(featureUpdateDto, Status.FAILURE, UPLOAD_UPDATE, SYSTEM_USER_NOT_FOUND, null);
            throw new InvalidInputException(USER_NOT_FOUND + SecurityContextHolder.getContext().getAuthentication().getName());
        }

    }




    /**
     * Find create feature version.
     *
     * @param featVersion   the feat version
     * @param feature       the feature
     * @param createVersion the create version
     * @return the feature version
     * @throws LimasException the limas exception
     */
    private FeatureVersion findCreateFeatureVersion(final String featVersion, final Feature feature, final boolean createVersion)
        throws LimasException {
        var isFeatureVersionAvailable = false;
        FeatureVersion featureVersion = null;
        Feature exstingFeature = featureService.findByStringId(feature.getStringId());
        final Set<FeatureVersion> featureVersions = exstingFeature.getFeatureVersion();
        for (final FeatureVersion fv : featureVersions) {
            if (fv.getFeatureVersion().equalsIgnoreCase(featVersion)) {
                isFeatureVersionAvailable = true;
                featureVersion = fv;
                break;
            }
        }

        if ((!isFeatureVersionAvailable) && createVersion) {
            final FeatureVersion fv = new FeatureVersion();
            fv.setFeatureVersion(featVersion);
            fv.setFeatureId(exstingFeature.getId());
            featureVersion = featureVersionService.save(fv);

        }
        return featureVersion;
    }

    /**
     * Update feature version.
     *
     * @param feature        the feature
     * @param featureVersion the feature version
     * @param filename       the filename
     * @param systemUser     the system user
     * @throws LimasException the limas exception
     */
    private void updateFeatureVersion(final Feature feature, final FeatureVersion featureVersion, final String filename,
        final SystemUser systemUser) throws LimasException {
        featureVersion.setSystemUser(systemUser);
        featureVersion.setUpdateFileReference(filename);
        featureVersion.setDataUpdate(feature.getParent() == null ? Boolean.FALSE : Boolean.TRUE);
        try {
            featureVersionService.save(featureVersion);
        } catch (LimasException e) {
            throw new LimasException("File is uploaded but exception while saving feature version {} " + e.getMessage(), e);
        }
    }
}
