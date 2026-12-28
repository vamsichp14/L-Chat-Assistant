package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dto.FeatureContext;
import com.kpit.limas.dto.FeatureDto;
import com.kpit.limas.dto.FeatureDtoNew;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.exception.LimasErrorResponse;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.ObjectUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class FeatureController.
 *
 * @author amodm1
 */
@RestController
@RequestMapping("/limas/api/features")
@OpenAPIDefinition(tags = { @Tag(name = "Feature", description = "Operations pertaining to Features for our diagnostic tools") })
@PreAuthorize("hasRole('ADMIN')")
public class FeatureController {

    /** The Constant API_CRITERIA_ID. */
    private static final String API_CRITERIA_ID = "id";

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The feature version service. */
    @Autowired
    IfeatureVersionService featureVersionService;

    @Value("${limas.entities.select.criteria}")
    private String apiCriteria;

    /**
     * Creates the.
     *
     * @param featureDto the feature
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Operation(summary = "Create a feature")
    public ResponseEntity<FeatureContext> create(@RequestBody @Valid FeatureDtoNew featureDto) throws LimasException {
        Feature feature = new Feature();

        feature.setIsCustomerConfig(false);
        feature.setName(featureDto.getName());
        feature.setParent(featureDto.getParent());
        feature.setProductProfiles(featureDto.getProductProfiles());
        feature.setStringId(featureDto.getStringId());

        Feature persistedFeature = featureService.save(feature);

        Set<AccessLevel> featureAccessLevels = new HashSet<>(featureDto.getAccessLevel().size());

        for (AccessLevel accessLevelitr : featureDto.getAccessLevel()) {
            var accessLevel = new AccessLevel();
            accessLevel.setAccessLevelName(accessLevelitr.getAccessLevelName());
            accessLevel.setAccessLevelId(accessLevelitr.getAccessLevelId());
            accessLevel.setFeatureId(persistedFeature.getId());
            featureAccessLevels.add(accessLevel);
        }

        persistedFeature.setAccessLevel(featureAccessLevels);

        Set<FeatureVersion> featureversions = new HashSet<>(featureDto.getFeatureVersion().size());

        for (FeatureVersion featuVersion : featureDto.getFeatureVersion()) {
            var featureVersion = new FeatureVersion();
            featureVersion.setFeatureVersion(featuVersion.getFeatureVersion());
            featureVersion.setFeatureId(persistedFeature.getId());
            featureversions.add(featureVersion);
        }
        persistedFeature.setFeatureVersion(featureversions);

        var savedFeature = featureService.save(persistedFeature);
        return new ResponseEntity<>(featureService.getFeatureContext(savedFeature), HttpStatus.CREATED);
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @Operation(summary = "List all features")
    public ResponseEntity<List<FeatureContext>> findAll() {
        List<Feature> features = featureService.findAll();
        return new ResponseEntity<>(featureService.getFeatureContext(features), HttpStatus.OK);
    }

    /**
     * Find.
     *
     * @param idString the id
     * @return the response entity
     */
    @GetMapping(value = "{id}")
    @Operation(summary = "Find feature using identity (id)")
    public ResponseEntity<FeatureContext> find(@PathVariable("id") String idString) {
        Feature feature = resolveFeature(idString);
        return new ResponseEntity<>(featureService.getFeatureContext(feature), HttpStatus.OK);
    }

    /**
     * Delete.
     *
     * @param idString the id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete feature using identity (id)")
    public ResponseEntity<Object> delete1(@PathVariable("id") String idString) throws LimasException {
        Feature feature = resolveFeature(idString);
        if (feature.getChildren() != null && !feature.getChildren().isEmpty()) {
            var err = new LimasErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Feature cannot be deleted as it has child features", "");
            return new ResponseEntity<>(err, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        if (featureService.delete(feature)) {
            return new ResponseEntity<>(HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private Feature resolveFeature(String idString) {
        Feature feature;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            long id = Long.parseLong(idString);
            feature = featureService.findOne(id);
        } else {
            feature = featureService.findByUuid(idString);
        }
        return feature;
    }

    /**
     * Delete.
     *
     * @param stringId the string id
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "/featureId/{StringId}")
    @Operation(summary = "Delete feature using StringID ")
    public ResponseEntity<HttpStatus> delete(@PathVariable("StringId") String stringId) throws LimasException {
        Feature feature = featureService.findByStringId(stringId);
        if (feature == null) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else if (!ObjectUtils.isEmpty(feature.getProductProfiles())) {
            // The feature is currently associated with another profile and cannot be
            // deleted until this association is removed
            return new ResponseEntity<>(HttpStatus.CONFLICT);
        } else if (featureService.delete(feature)) {
            featureService.cleanpAuthorization();
            return new ResponseEntity<>(HttpStatus.OK);
        }
        return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    /**
     * Update.
     *
     * @param feature the feature
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update a feature")
    @Transactional
    @SuppressFBWarnings(value = "ENTITY_MASS_ASSIGNMENT", justification = "This endpoint binds the existing validated feature contract used by current clients")
    public ResponseEntity<FeatureContext> update(@RequestBody @Valid Feature feature) throws LimasException {
        for (FeatureVersion featureVersion : feature.getFeatureVersion()) {
            if (featureVersion.getId() != 0) {
                var featureVersion1 = featureVersionService.findOne(featureVersion.getId());
                if (featureVersion1 != null) {
                    featureVersionService.update(featureVersion);
                }
            } else {
                featureVersionService.save(featureVersion);
            }
        }
        Feature persistedFeature = featureService.update(feature);
        if (persistedFeature == null) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        Set<FeatureVersion> featureVersionsNew = new HashSet<>(feature.getFeatureVersion());
        for (FeatureVersion featureVersion : persistedFeature.getFeatureVersion()) {
            if (featureVersionsNew.stream().noneMatch(predicate -> predicate.getId() == featureVersion.getId())) {
                // this mean this version is deleted
                featureVersionService.delete(featureVersion);
            }
        }
        featureService.cleanpAuthorization();
        return new ResponseEntity<>(featureService.getFeatureContext(persistedFeature), HttpStatus.CREATED);
    }

    /**
     * Update.
     *
     * @param featureDto the feature dto
     * @return the response entity
     */
    @PutMapping(value = "/updateList")
    @Operation(summary = "Update List of features")
    public ResponseEntity<LimasException> update(@RequestBody @Valid FeatureDto featureDto) {

        try {
            featureService.updateFeatureList(featureDto);
        } catch (LimasException e) {

            return new ResponseEntity<>(e, HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return new ResponseEntity<>(HttpStatus.CREATED);
    }
}
