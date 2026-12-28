package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dto.FeatureContext;
import com.kpit.limas.service.MigrationService;
import io.swagger.v3.oas.annotations.Operation;
import java.util.Collections;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MirationData Class.
 *
 */
@RestController
@RequestMapping("/limas/api/migrator")
public class MirationData {
    
    @Autowired
    MigrationService migService;
    
    @PostMapping
    @Operation(summary = "Insert into migration")
    public ResponseEntity<List<FeatureContext>> insertIntoFeature(List<Feature> flist) {
        migService.saveFeature(flist);
        return new ResponseEntity<>(Collections.emptyList(), HttpStatus.OK);
    }

}
