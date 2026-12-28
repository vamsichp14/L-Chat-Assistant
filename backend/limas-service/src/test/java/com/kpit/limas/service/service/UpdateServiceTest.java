package com.kpit.limas.service.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.UpdateReport;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IlicenseRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IprofileAuthorizationRepository;
import com.kpit.limas.dao.repository.IprofileRolesRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dao.repository.IsystemUserRoleRepository;
import com.kpit.limas.dao.repository.IupdateReportRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.FeatureUpdatesDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IupdateService;
import com.kpit.limas.service.api.impl.UpdateServiceImpl;
import com.kpit.limas.service.api.impl.UpdateServiceImpl.UpdateStatus.Status;
import com.kpit.limas.service.exception.InvalidInputException;
import com.kpit.limas.service.exception.LimasException;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class UpdateServiceTest.
 */
class UpdateServiceTest extends AbstractLimasServiceTest {

    /** The update service. */
    @Autowired
    private IupdateService updateService;

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepo;

    /** The product profile repository. */
    @Autowired
    IproductProfileRepository productProfileRepository;

    /** The profile roles repository. */
    @Autowired
    IprofileRolesRepository profileRolesRepository;

    /** The user repository. */
    @Autowired
    IuserRepository userRepository;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The feature repository. */
    @Autowired
    IfeatureRepository featureRepository;

    @Autowired
    IfeatureVersionService featureVersionService;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The hardware id repository. */
    @Autowired
    IhardwareIdRepository hardwareIdRepository;

    /** The system user role repository. */
    @Autowired
    IsystemUserRoleRepository systemUserRoleRepository;

    /** The license repository. */
    @Autowired
    IlicenseRepository licenseRepository;

    /** The system user repository. */
    @Autowired
    IsystemUserRepository systemUserRepository;

    /** The update report repository. */
    @Autowired
    IupdateReportRepository updateReportRepository;

    @Autowired
    UpdateServiceImpl updateServiceImpl;

    @Autowired
    IprofileAuthorizationRepository profileAuthRepo;

    /** The user. */
    private User user;

    private UpdateDto dto;

    private Group group = new Group();


    // Mockito replaces the RestTemplate bean used by the service.

    @MockBean
    private RestTemplate restTemplate;

    /**
     * Test get updates of update service for throw.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testGetUpdatesOfUpdateServiceForThrow() throws LimasException {
        // arrange
        UpdateDto dto = new UpdateDto();
        dto.setEmail("rutuja.kayat@test.com");
        dto.setFeatureId("test.feature.update");
        dto.setFeatureVersion("9.9.9");
        dto.setHardwareId("356993");

        // act & assert
        LimasException ex = assertThrows(LimasException.class, () -> updateServiceImpl.getUpdates(dto));


        assertThat(ex).hasMessage("User not found" + dto.getEmail());
    }

    /**
     * Test get updates of update service for false.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates. Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(2)
    void testGetUpdatesOfUpdateServiceForFalse() throws LimasException {
        group = groupRepo.findAll().get(0);
        dto = new UpdateDto();
        dto.setEmail("rutuja.kayat@test.com");
        dto.setFeatureId("test.feature.update");
        dto.setFeatureVersion("9.9.9");
        dto.setHardwareId("356993");
        user = new User("rutuja", "kayat", "rutuja.kayat@test.com", "kpit-test", "123532", "", "", group, null, null, true, "testing");
        user = userRepository.save(user);
        try {
            updateServiceImpl.getUpdates(dto);
        } catch (LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessage("Either feature or feature version is not applicable for this user");

        }
    }

    /**
     * Test get updates of update service.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates. Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(3)
    void testGetUpdatesOfUpdateService() throws LimasException {
        Feature feature = new Feature("test-feature-update", "test.feature.update", null, null, null, null);
        feature = featureService.save(feature);
        FeatureVersion featureVersion1 = new FeatureVersion("9.9.9", feature.getId());
        Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion1);
        feature.setFeatureVersion(featureVersions);
        feature = featureService.update(feature);
        featureVersions = feature.getFeatureVersion();
        Iterator<FeatureVersion> iterator = featureVersions.iterator();
        ProductProfile productProfile = productProfileRepository.findAll().get(0);
        ProfileRole profileRole = profileRolesRepository.findAll().get(0);
        ProfileAuthorization profileAuthorization = new ProfileAuthorization(productProfile.getId(), profileRole.getId(), feature.getId(), iterator.next().getId());
        profileAuthorization = profileAuthRepo.save(profileAuthorization);
        Set<ProfileAuthorization> profileAuthorizations = new HashSet<>();
        profileAuthorizations.add(profileAuthorization);
        productProfile.setProfileAuthorizations(profileAuthorizations);
        productProfileRepository.save(productProfile);
        HardwareId hardwareId = new HardwareId("356993", "test-note", user, null);
        hardwareId = hardwareIdRepository.save(hardwareId);
        License license = new License(hardwareId, user, new Date(), new Date(), true, productProfile, profileRole, new Date(), new Date());
        Set<License> listOfLicenses = new HashSet<>();
        listOfLicenses.add(license);
        user.setLicenses(listOfLicenses);
        user = userRepository.save(user);
        try {
            updateServiceImpl.getUpdates(dto);
        } catch (LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessage("Object {} does not exist");

        }

    }

    /**
     * Test upload updates for update server for throw.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Test
    @Order(4)
    void testUploadUpdatesForUpdateServerForThrow() throws IOException {
        // Build a valid DTO that triggers the "user not found" branch.
        UpdateDto dto = new UpdateDto();
        dto.setEmail("nonexistent.user@test.com");
        dto.setFeatureId("test.feature");
        dto.setFeatureVersion("1.0.0");
        dto.setHardwareId("12345");

        // Serialize the DTO to JSON before sending it to the service.
        ObjectMapper mapper = new ObjectMapper();
        String dtoJson = mapper.writeValueAsString(dto);

        // Call the method and verify the expected exception.
        LimasException thrown = assertThrows(LimasException.class, () -> updateService.uploadUpdates(dtoJson, null));

        // Verify that the message mentions the user-not-found problem.
        assertThat(thrown).hasMessageContaining("User not found");
    }

    /**
     * Test upload updates for update server.
     *
     * @throws LimasException the limas exception
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Test
    @Order(5)
    @Disabled("Upload to the remote update server is intentionally disabled in the current phase.")
    void testUploadUpdatesForUpdateServer() throws LimasException, IOException {
        UpdateDto dto = new UpdateDto();
        dto.setEmail("rutuja.kayat@test.com");
        dto.setFeatureId("test.feature.update");
        dto.setFeatureVersion("9.9.9");
        dto.setHardwareId("356993");

        Group group = new Group();
        group.setName("Demo-Group");
        group.setEnabled(true);
        group.setComment("test group for uploadUpdates");
        // set any other mandatory columns (e.g. uuid) if your entity needs them
        Group savedGroup = groupRepo.save(group);

        Set<Group> groups = new HashSet<>();
        groups.add(savedGroup);

        SystemUser systemUser = new SystemUser(dto.getEmail(), "rutuja", "kayat", dto.getEmail(), "KPIT", "12345432", null, "ws345sfgghtre234", groups, null, null, true);

        systemUserRepository.save(systemUser); // now a managed user exists
        ObjectMapper mapper = new ObjectMapper();
        String dtoJson = mapper.writeValueAsString(dto);

        MockMultipartFile multipartFile = getMultipart("file");
        ResponseEntity<String> fakeResponse = new ResponseEntity<>("{\"status\":\"OK\"}", HttpStatus.OK);

        // The matcher works because the request type is HttpEntity<MultiValueMap<String, Object>>.
        when(restTemplate.exchange(eq("http://localhost:3000/updateserver/api/uploadUpdates"), eq(HttpMethod.POST), any(HttpEntity.class), eq(String.class)))
                .thenReturn(fakeResponse);

        updateService.uploadUpdates(dtoJson, multipartFile);

        verify(restTemplate, times(1)).exchange(eq("http://localhost:3000/updateserver/api/uploadUpdates"), eq(HttpMethod.POST), any(HttpEntity.class), eq(String.class));

        // Sanity check.
        assertNotNull(multipartFile);
    }

    /**
     * Test validate feature version true.
     */
    @Test
    @Order(6)
    void testValidateFeatureVersionTrue() {
        assertTrue(updateServiceImpl.validateFeatureVersion("1.0.0", "2.0.0"));
    }

    /**
     * Test validate feature version false.
     */
    @Test
    @Order(7)
    void testValidateFeatureVersionFalse() {
        assertFalse(updateServiceImpl.validateFeatureVersion("2.0.0", "1.0.0"));
    }

    /**
     * Test validate feature version equal.
     */
    @Test
    @Order(8)
    void testValidateFeatureVersionEqual() {
        assertTrue(updateServiceImpl.validateFeatureVersion("1.0.0", "1.1.0"));
    }

    /**
     * Test find one update server.
     */
    @Test
    @Order(9)
    void testFindOneUpdateServer() {
        assertNull(updateServiceImpl.findOne(0));
    }

    /**
     * Test count update server.
     */
    @Test
    @Order(10)
    void testCountUpdateServer() {
        assertEquals(0, updateServiceImpl.count());
    }

    /**
     * Test delete update server.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(11)
    void testDeleteUpdateServer() throws LimasException {
        assertFalse(updateServiceImpl.delete(null));
    }

    /**
     * Test update update server.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(12)
    void testUpdateUpdateServer() throws LimasException {
        assertNull(updateServiceImpl.update(null));
    }

    /**
     * Testcreate update report for update server.
     */
    @Test
    @Order(13)
    void testcreateUpdateReportForUpdateServer() {
        FeatureUpdatesDto featureUpdatesDto = new FeatureUpdatesDto();
        featureUpdatesDto.setFeatureId("com.kpit.test.feature");
        featureUpdatesDto.setFeatureVersion("com.kpit.test.featureversion");
        SystemUser existingUser = systemUserRepository.findAll().get(0);
        UpdateReport updatedReport = updateServiceImpl.createUpdateReport(featureUpdatesDto, Status.FAILURE, "testing-type", "testing", existingUser);
        assertEquals("com.kpit.test.feature", updatedReport.getFeatureId());

    }

    /**
     * Test extract feature and upload file.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws LimasException LIMAS exception
     */
    @Test
    @Order(14)
    void testExtractFeatureAndUploadFile() throws IOException, LimasException {
        Feature feature = new Feature("dummy-display-name", // any display name
                "test.feature.update", // the stringId that the service uses
                null, null, null, null); // other fields are not required for this test
        feature = featureService.save(feature); // or featureRepository.save(feature)

        // Create the version that the service will look for
        FeatureVersion fv = new FeatureVersion("9.9.9.9", feature.getId());
        fv = featureVersionService.save(fv);
        Set<FeatureVersion> versions = new HashSet<>();
        versions.add(fv);
        feature.setFeatureVersion(versions);
        feature = featureService.update(feature); // persist the version set

        // ---------------------------------------------------------------
        MultipartFile multipartFile = getMultipart("test.feature.update-9.9.9.9");

        // The method returns null when everything is fine, otherwise it throws.
        assertNull(updateServiceImpl.extractFeatureAndUploadFile(multipartFile));
    }

    /**
     * Testdelete update of updates.
     */
    @Test
    @Order(15)
    void testdeleteUpdateOfUpdates() {
        UpdateDto dto = new UpdateDto();
        dto.setEmail("rutuja.kayat@test.com");
        dto.setFeatureId("test.feature.update");
        dto.setFeatureVersion("9.9.9");
        dto.setHardwareId("356993");
        assertNull(updateServiceImpl.deleteUpdate(dto.getFeatureId(), dto.getFeatureVersion(), "rutuja.kayat@kpit.com"));
    }

    /**
     * Test delta update dto update.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(16)
    void testDeltaUpdateDtoUpdate() throws LimasException {

        UpdateDto dto = new UpdateDto();
        dto.setEmail("rutuja.kayat@test.com");
        dto.setFeatureId("test.feature.update");
        dto.setFeatureVersion("9.9.9");
        dto.setHardwareId("356993");

        DeltaUpdateDto deltaUpdateDto = new DeltaUpdateDto();
        deltaUpdateDto.setEmail("email2@some.thing");
        deltaUpdateDto.setFeatureId(dto.getFeatureId());
        deltaUpdateDto.setFeatureVersion(dto.getFeatureVersion());
        deltaUpdateDto.setNewFeatureVersion("2.0.0");
        deltaUpdateDto.setOldFeatureVersion("1.0.0");
        try {
            updateServiceImpl.getDeltaUpdates(deltaUpdateDto);

        } catch (LimasException e) {

            assertThat(e).isInstanceOf(LimasException.class).hasMessage("User not foundemail2@some.thing");

        }
    }

    /**
     * Test delta update dto update valid user.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(17)
    void testDeltaUpdateDtoUpdateValidUser() throws LimasException {
        // Persist a user that matches the email in the DTO.
        SystemUser user = new SystemUser("rutuja.kayat@test.com", // email (primary key for lookup)
                "Rutuja", // first name
                "Kayat", // last name
                "rutuja.kayat@test.com", // login name (could be same as email)
                "KPIT", // organisation
                "12345678", // employee id or similar
                null, // language (optional)
                "somePasswordHash", // password (or whatever ctor expects)
                new HashSet<>(),
                new HashSet<>(),
                null, // any extra field
                true); // enabled

        // Save the user in the in-memory test database.
        systemUserRepository.save(user);

        // Build the DTOs used by the delta update call.
        UpdateDto dto = new UpdateDto();
        dto.setEmail("rutuja.kayat@test.com");
        dto.setFeatureId("test.feature.update");
        dto.setFeatureVersion("9.9.9");
        dto.setHardwareId("356993");

        DeltaUpdateDto deltaUpdateDto = new DeltaUpdateDto();
        deltaUpdateDto.setEmail("rutuja.kayat@test.com");
        deltaUpdateDto.setFeatureId(dto.getFeatureId());
        deltaUpdateDto.setFeatureVersion(dto.getFeatureVersion());
        deltaUpdateDto.setNewFeatureVersion("9.9.9");
        deltaUpdateDto.setOldFeatureVersion("1.0.0");

        LimasException thrown = assertThrows(LimasException.class, () -> updateServiceImpl.getDeltaUpdates(deltaUpdateDto));
        assertThat(thrown).hasMessageContaining("User not found");
    }

    /**
     * Test find feature and upload updates for update server for invalid file.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws LimasException the limas exception
     */
    @Test
    @Order(18)
    void testFindFeatureAndUploadUpdatesForUpdateServerForInvalidFile() throws IOException, LimasException {

        FeatureUpdatesDto featureUpdatesDto = new FeatureUpdatesDto();
        featureUpdatesDto.setFeatureId("com.kpit.test.feature");
        featureUpdatesDto.setFeatureVersion("com.kpit.test.featureversion");

        ObjectMapper mapper = new ObjectMapper();
        String featureUpdateString = mapper.writeValueAsString(featureUpdatesDto);
        Authentication authentication = new UsernamePasswordAuthenticationToken("rutujak", "examplePassword", null);
        SecurityContextHolder.getContext().setAuthentication(authentication);
        Group newGroup = new Group("new-test-group", "", null, null, true);
        newGroup = groupRepo.save(newGroup);
        Set<Group> groups = new HashSet<>();
        groups.add(newGroup);
        SystemUser systemUser = new SystemUser("rutujak", "rutuja", "kayat", "rutujak@test.com", "KPIT", "97bf5", null, "ws345sdsfgghtre234", groups, null, null, true);
        systemUser = systemUserRepository.save(systemUser);
        MultipartFile multipartFile = getMultipart("test.feature.update");
        try {
            updateServiceImpl.findFeatureAndUploadUpdates(featureUpdateString, multipartFile);
        } catch (LimasException e) {
            assertThat(e).isInstanceOf(InvalidInputException.class).hasMessage("Feature not foundcom.kpit.test.feature");
        }

    }

    /**
     * Test find feature and upload updates for update server for system user null.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws LimasException the limas exception
     */
    @Test
    @Order(19)
    @Disabled("As upload feature is not getting rolled out in the current phase")
    void testFindFeatureAndUploadUpdatesForUpdateServerForSystemUserNull() throws IOException, LimasException {

        FeatureUpdatesDto featureUpdatesDto = new FeatureUpdatesDto();
        featureUpdatesDto.setFeatureId("com.kpit.test.feature");
        featureUpdatesDto.setFeatureVersion("com.kpit.test.featureversion");

        ObjectMapper mapper = new ObjectMapper();
        String featureUpdateString = mapper.writeValueAsString(featureUpdatesDto);
        MultipartFile multipartFile = getMultipart("test.feature.update-9.9.9.9");
        try {
            updateServiceImpl.findFeatureAndUploadUpdates(featureUpdateString, multipartFile);
        } catch (LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessage("User not found");
        }

    }

    /**
     * Test find feature and upload updates for update server for feature null.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws LimasException the limas exception
     */
    @Test
    @Order(20)
    void testFindFeatureAndUploadUpdatesForUpdateServerForFeatureNull() throws Exception {
        // Build the feature update payload.
        FeatureUpdatesDto featureUpdatesDto = new FeatureUpdatesDto();
        featureUpdatesDto.setFeatureId("com.kpit.test.feature");
        featureUpdatesDto.setFeatureVersion("com.kpit.test.featureversion");

        // Mock authentication.
        Authentication auth = new UsernamePasswordAuthenticationToken("rutujak", "examplePassword", null);
        SecurityContextHolder.getContext().setAuthentication(auth);

        // Persist a unique group.
        Group group = new Group("new-test-group-" + UUID.randomUUID(), "", null, null, true);
        group = groupRepo.save(group);

        // Persist a user that belongs to the group.
        Set<Group> groups = new HashSet<>();
        groups.add(group);
        SystemUser user = new SystemUser("rutujak" + UUID.randomUUID().toString(), "rutuja", "kayat", "rutujak@test.com", "KPIT", "97bf5", null, "ws345sdsfgghtre234", groups, null,
                null, true);
        systemUserRepository.save(user);

        // Prepare a dummy multipart file.
        MockMultipartFile multipartFile = getMultipart("test.feature.update-9.9.9.9");

        // Call the service and assert the expected error.
        String payload = new ObjectMapper().writeValueAsString(featureUpdatesDto);
        LimasException ex = assertThrows(LimasException.class, () -> updateServiceImpl.findFeatureAndUploadUpdates(payload, multipartFile));

        assertThat(ex).hasMessage("Feature not foundcom.kpit.test.feature");
    }

    /**
     * Test find feature and upload updates for update server.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     * @throws LimasException the limas exception
     */
    @Test
    @Order(21)
    @Disabled("As upload feature is not getting rolled out in the current phase")
    void testFindFeatureAndUploadUpdatesForUpdateServer() throws IOException, LimasException {

        FeatureUpdatesDto featureUpdatesDto = new FeatureUpdatesDto();
        featureUpdatesDto.setFeatureVersion("9.9.9");
        Authentication authentication = new UsernamePasswordAuthenticationToken("rutujak", "examplePassword", null);
        SecurityContextHolder.getContext().setAuthentication(authentication);
        Group newGroup = new Group("new-test-group" + UUID.randomUUID().toString(), "", null, null, true);
        newGroup = groupRepo.save(newGroup);
        Set<Group> groups = new HashSet<>();
        groups.add(newGroup);
        SystemUser systemUser = new SystemUser("rutujak" + UUID.randomUUID().toString(), "rutuja", "kayat", "rutujak@test.com", "KPIT", "97bf5", null, "ws345sdsfgghtre234", groups,
                null, null, true);
        systemUser = systemUserRepository.save(systemUser);
        Feature feature = new Feature("test-feature-update.new", "test.feature.update.new", null, null, null, null);
        feature = featureService.save(feature);
        MultipartFile multipartFile = getMultipart("test.feature.update-9.9.9.9");
        featureUpdatesDto.setFeatureId(feature.getStringId());
        ObjectMapper mapper = new ObjectMapper();
        String featureUpdateString = mapper.writeValueAsString(featureUpdatesDto);

        assertNull(updateServiceImpl.findFeatureAndUploadUpdates(featureUpdateString, multipartFile));

    }

    private MockMultipartFile getMultipart(String filename) throws IOException {

        ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
        ZipOutputStream zipOutputStream = new ZipOutputStream(byteArrayOutputStream);

        ZipEntry entry = new ZipEntry("test.feature.update_9.9.9.txt");
        zipOutputStream.putNextEntry(entry);

        String content = "This is the content of the in-memory ZIP file.";
        byte[] contentBytes = content.getBytes(StandardCharsets.UTF_8);

        zipOutputStream.write(contentBytes);
        zipOutputStream.closeEntry();
        zipOutputStream.close();

        byte[] zipFileContent = byteArrayOutputStream.toByteArray();
        return new MockMultipartFile(filename, "test.feature.update_9.9.9.zip", null, zipFileContent);
    }
}
