package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.service.api.IhardwareIdService;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class HardwareIdController.
 */
@RestController
@RequestMapping("/limas/api/hardwareId")
@OpenAPIDefinition(tags = { @Tag(name = "HardwareIds", description = "Operations pertaining to hardwareIds") })
@PreAuthorize("hasRole('ADMIN')")
public class HardwareIdController {

    /** The Constant logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(HardwareIdController.class);

    /** The Constant INVALID_REQUEST_MESSAGE. */
    private static final String INVALID_REQUEST_MESSAGE = "Invalid request {}";

    /** The hardware service. */
    @Autowired
    IhardwareIdService hardwareService;

    /**
     * Find search hardware ids list.
     *
     * @param searchHardwareIdString the search hardware id string
     * @return the response entity
     */
    @GetMapping(value = "/search")
    @Operation(summary = "Find all the hardrware ids")
    public ResponseEntity<Set<HardwareId>> findSearchHardwareIdsList(
            @RequestParam("searchHardwareIdString") String searchHardwareIdString) {
        try {
            final Set<HardwareId> hardwareId = hardwareService.findSearchHardwareIdsList(searchHardwareIdString);
            if (null == hardwareId || hardwareId.isEmpty()) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            } else {
                return new ResponseEntity<>(hardwareId, HttpStatus.OK);
            }
        } catch (Exception e) {
            LOGGER.error("{}", INVALID_REQUEST_MESSAGE, e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

}
