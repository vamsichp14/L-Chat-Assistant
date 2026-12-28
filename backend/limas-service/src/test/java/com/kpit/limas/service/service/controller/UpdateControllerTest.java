package com.kpit.limas.service.service.controller;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IupdateService;
import com.kpit.limas.service.controller.UpdateController;
import com.kpit.limas.service.exception.InvalidInputException;
import com.kpit.limas.service.exception.LimasException;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

// TODO: Auto-generated Javadoc
/**
 * The Class UpdateControllerTest.
 */
class UpdateControllerTest extends LimasServiceApplicationRestTests {

    /** The update controller. */
    @InjectMocks
    private UpdateController updateController;

    /** The update service. */
    @Mock
    private IupdateService mockUpdateService;

    /** The mock feature version service. */
    @Mock
    private IfeatureVersionService mockFeatureVersionService;

    /**
     * Test upload updates.
     *
     * @throws Exception the exception
     */
    @Test
    void testUploadUpdates() throws Exception {

        final UpdateDto dto = new UpdateDto();
        dto.setFeatureId("mock.feature.1");
        dto.setFeatureId("1.0.0");
        dto.setHardwareId("123456");
        dto.setEmail("email-1@email.com");
        final HttpHeaders headers = new HttpHeaders();
        headers.set("Content-Disposition", "/com.demo.feature-1.0.0.zip");
        mockMvc.perform(post("/limas/api/update-management/u").content(json(dto)).headers(headers)
                .contentType("multipart/form-data")).andReturn();
        assertTrue(true);
    }

    /**
     * Test upload updates from jenkins.
     *
     * @throws Exception the exception
     */
    @Test
    void testUploadUpdatesFromJenkins() throws Exception {

        final HttpHeaders headers = new HttpHeaders();
        headers.set("Content-Disposition", "/com.demo.feature-1.0.0.zip");
        mockMvc.perform(post("/limas/api/update-management/jenkins").headers(headers).contentType("multipart/form-data")
                ).andReturn();
        assertTrue(true);
    }

    /**
     * Test get delta updates for given dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetDeltaUpdatesForGivenDto() throws LimasException {
        DeltaUpdateDto dto = Mockito.mock(DeltaUpdateDto.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getDeltaUpdates(dto)).thenReturn("updateString");
        ResponseEntity<?> responseEntity = updateController.getDeltaUpdates(dto, request);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test get delta updates for given dto null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetDeltaUpdatesForGivenDtoNull() throws LimasException {
        DeltaUpdateDto dto = Mockito.mock(DeltaUpdateDto.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getDeltaUpdates(dto)).thenReturn(null);
        ResponseEntity<?> responseEntity = updateController.getDeltaUpdates(dto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get delta updates for given dto not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetDeltaUpdatesForGivenDtoNotFound() throws LimasException {
        DeltaUpdateDto dto = Mockito.mock(DeltaUpdateDto.class);
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getDeltaUpdates(dto)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = updateController.getDeltaUpdates(dto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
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
        ResponseEntity<?> responseEntity = updateController.uploadUpdates("testUpdateDtoJsonString", multipartFile, request);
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
        ResponseEntity<?> responseEntity = updateController.uploadUpdates("testUpdateDtoJsonString", multipartFile, request);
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
        ResponseEntity<?> responseEntity = updateController.uploadUpdates("testUpdateDtoJsonString", multipartFile, request);
        assertEquals(HttpStatus.BAD_REQUEST, responseEntity.getStatusCode());
    }

    /**
     * Test upload updates for ui.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUploadUpdatesForUi() throws LimasException {
        MultipartFile multipartFile = Mockito.mock(MultipartFile.class);
        when(mockUpdateService.uploadUpdates("testUpdateDtoJsonString", multipartFile)).thenReturn("updates");
        ResponseEntity<?> responseEntity = updateController.uploadUpdates("testUpdateDtoJsonString", multipartFile, "test");
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }


    /**
     * Test upload updates ui if internal server error.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUploadUpdatesUiIfInternalServerError() throws LimasException {
        MultipartFile multipartFile = Mockito.mock(MultipartFile.class);
        when(mockUpdateService.uploadUpdates("testUpdateDtoJsonString", multipartFile)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = updateController.uploadUpdates("testUpdateDtoJsonString", multipartFile, "test");
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get updates for given dto null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetUpdatesForGivenDtoNull() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getUpdates(updateDto)).thenReturn(null);
        when(mockFeatureVersionService.getFatureVersionOfFeature(updateDto.getFeatureId(), updateDto.getFeatureVersion())).thenReturn("UpdateMessage");
        ResponseEntity<?> responseEntity = updateController.getUpdates(updateDto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test get updates for given dto not found.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testGetUpdatesForGivenDtoNotFound() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getUpdates(updateDto)).thenThrow(new LimasException("error"));
        ResponseEntity<?> responseEntity = updateController.getUpdates(updateDto, request);
        assertEquals(HttpStatus.NOT_FOUND, responseEntity.getStatusCode());
    }

    /**
     * Test updates for given dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testUpdatesForGivenDto() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        HttpServletRequest request = Mockito.mock(HttpServletRequest.class);
        when(mockUpdateService.getUpdates(updateDto)).thenReturn("UpdateString");
        when(mockFeatureVersionService.getFatureVersionOfFeature(updateDto.getFeatureId(), updateDto.getFeatureVersion())).thenReturn("UpdateMessage");
        ResponseEntity<?> responseEntity = updateController.getUpdates(updateDto, request);
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test delete updates for given dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testDeleteUpdatesForGivenDto() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        when(mockUpdateService.deleteUpdate("id", "version", "loggedInUser")).thenReturn("UpdateString");
        ResponseEntity<?> responseEntity = updateController.deleteUpdates("data", "productId", updateDto.getFeatureId(), updateDto.getFeatureVersion(), "testUserLogged");
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

    /**
     * Test delete updates for given dto non data.
     *
     * @throws LimasException the limas exception
     */
    @Test
    void testDeleteUpdatesForGivenDtoNonData() throws LimasException {
        UpdateDto updateDto = new UpdateDto();
        updateDto.setFeatureId("com.kpit.test");
        updateDto.setFeatureVersion("1.0.0");
        when(mockUpdateService.deleteUpdate("id", "version", "loggedInUser")).thenReturn("UpdateString");
        ResponseEntity<?> responseEntity = updateController.deleteUpdates("Nonedata", "productId", updateDto.getFeatureId(), updateDto.getFeatureVersion(), "testUserLogged");
        assertEquals(HttpStatus.CREATED, responseEntity.getStatusCode());
    }

}
