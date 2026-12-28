package com.kpit.limas.service.controller;

import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.ResponseDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IupdateService;
import com.kpit.limas.service.exception.InvalidInputException;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.ServletContext;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.Iterator;
import java.util.Map;
import java.util.Map.Entry;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

/**
 * The Class UpdateController.
 */
@RestController
@RequestMapping("/limas/api/update-management")
@OpenAPIDefinition(tags = {
    @Tag(name = "UpdateManagement", description = "Operations pertaining to update management") })
@PreAuthorize("hasRole('ADMIN')")
public class UpdateController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(UpdateController.class);

    /** The Constant INVALID_REQUEST_MESSAGE. */
    public static final String INVALID_REQUEST_MESSAGE = "Invalid request {}";

    /** The update service. */
    @Autowired
    private IupdateService updateService;

    @Autowired
    private IfeatureVersionService featureVersionService;

    /** The context. */
    @Autowired
    ServletContext context;
    
    /** The exception eroor. */
    private String exceptionError = "Invalid request type. Expected MultipartHttpServletRequest";

    /**
     * Gets the updates.
     *
     * @param dto     the dto
     * @param request the request
     * @return the updates
     */
    @PostMapping
    @Operation(summary = "Get updates for the user")
    public ResponseEntity<ResponseDto> getUpdates(@RequestBody UpdateDto dto, HttpServletRequest request) {
        final ResponseDto response = new ResponseDto();
        String updates = null;
        try {
            updates = updateService.getUpdates(dto);
            response.setData(updates);
            response.setMessage(
                    featureVersionService.getFatureVersionOfFeature(dto.getFeatureId(), dto.getFeatureVersion()));
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        if (updates == null) {
            response.setMessage(null);
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Upload updates.
     *
     * @param updateJson the update json
     * @param file       the file
     * @param type       the type
     * @return the response entity
     */
    
    @PostMapping(value = "u/", consumes = {
        MediaType.MULTIPART_FORM_DATA_VALUE }, produces = { MediaType.APPLICATION_JSON_VALUE })
    @Operation(summary = "Upload updates from web UI to the server")
    public ResponseEntity<ResponseDto> uploadUpdates(@RequestParam(value = "updateJsonString") String updateJson,
            @RequestParam(value = "file") MultipartFile file, @RequestParam(value = "type") String type) {
        final ResponseDto response = new ResponseDto();

        try {
            final String updates = updateService.uploadUpdates(updateJson, file);
            response.setData(updates);
        } catch (final LimasException e) {
            response.setMessage(e.getMessage());
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Upload updates.
     *
     * @param updateJson the update json
     * @param file       the file
     * @param request    the request
     * @return the response entity
     */
    @PostMapping(value = "upload/updates", consumes = {
        MediaType.MULTIPART_FORM_DATA_VALUE }, produces = { MediaType.APPLICATION_JSON_VALUE })
    @Operation(summary = "Upload updates to the server")
    public ResponseEntity<ResponseDto> uploadUpdates(@RequestParam(value = "updateJsonString") String updateJson,
            @RequestParam(value = "file") MultipartFile file, HttpServletRequest request) {
        final ResponseDto response = new ResponseDto();

        try {
            final String updates = updateService.findFeatureAndUploadUpdates(updateJson, file);
            response.setData(updates);
        } catch (final LimasException e) {
            if (e.getClass().equals(InvalidInputException.class)) {
                response.setMessage(e.getMessage());
                LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
                return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
            }
            response.setMessage(e.getMessage());
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Upload updates from jenkins.
     *
     * @param request the request
     * @return the response entity
     * @throws ServletException the Servlet Exception
     */
    @SuppressWarnings("rawtypes")
    @PostMapping(value = "jenkins/", consumes = {
        MediaType.MULTIPART_FORM_DATA_VALUE }, produces = { MediaType.APPLICATION_JSON_VALUE })
    @Operation(summary = "Upload updates from Jenkins to the server")
    public ResponseEntity<ResponseDto> uploadUpdatesFromJenkins(final HttpServletRequest request) throws ServletException {
        final ResponseDto response = new ResponseDto();
        // convert HttpServletRequest to MultipartHttpServletRequest
        final MultipartHttpServletRequest multipartRequest;
        if (request instanceof MultipartHttpServletRequest) {
            multipartRequest = (MultipartHttpServletRequest) request;
        } else {
            throw new ServletException(exceptionError);
        }

        final Set<Entry<String, MultipartFile>> entryset = multipartRequest.getFileMap().entrySet();
        final Iterator<Entry<String, MultipartFile>> i = entryset.iterator();

        try {
            while (i.hasNext()) {
                final Map.Entry me = i.next();
                final String fileName = (String) me.getKey();
                if (!updateService.isValidFileName(fileName)) {
                    response.setMessage("File name is not valid");
                    return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
                }
                final var multipartFile = (MultipartFile) me.getValue();
                updateService.extractFeatureAndUploadFile(multipartFile);
            }
        } catch (final IOException io) {
            response.setMessage(io.getMessage());
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, io);
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Delete updates.
     *
     * @param type         the type
     * @param productId    the product id
     * @param featureId    the feature id
     * @param version      the version
     * @param loggedInUser the logged in user
     * @return the response entity
     */
    @SuppressWarnings("PMD.UseObjectForClearerAPI")
    @DeleteMapping(value = "d/{type}/{productId}/{featureId}/{version}/{loggedInUser}")
    @Operation(summary = "Delete updates from the server through web UI")
    public ResponseEntity<ResponseDto> deleteUpdates(@PathVariable("type") String type,
        @PathVariable("productId") String productId, @PathVariable("featureId") String featureId,
            @PathVariable("version") String version, @PathVariable("loggedInUser") String loggedInUser) {
        // Note: all the request parameters are not used as of now. The
        // additional parameters are to keep backward compatibility in the
        // frontend
        final ResponseDto response = new ResponseDto();
        final String id = ("data".equalsIgnoreCase(type)) ? featureId : productId;
        updateService.deleteUpdate(id, version, loggedInUser);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Gets the delta updates.
     *
     * @param dto     the dto
     * @param request the request
     * @return the delta updates
     */
    @PostMapping(value = "delta/")
    @Operation(summary = "Get delta updates for the user")
    public ResponseEntity<ResponseDto> getDeltaUpdates(@RequestBody DeltaUpdateDto dto, HttpServletRequest request) {
        final ResponseDto response = new ResponseDto();
        String updates = null;
        try {
            updates = updateService.getDeltaUpdates(dto);
            response.setData(updates);
        } catch (final LimasException e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            response.setMessage(e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        if (updates == null) {
            return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

}
