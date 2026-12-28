package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dto.ProductProfileContext;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileAuthorizationService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.dto.ProductProfileDto;
import com.kpit.limas.service.exception.LimasException;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class ProductProfileController.
 *
 * @author amodm1
 */
@RestController
@RequestMapping("/limas/api/profiles")
@OpenAPIDefinition(tags = {@Tag(name = "ProductProfile", description = "Operations pertaining to product profiles") })
@PreAuthorize("hasRole('ADMIN')")
public class ProductProfileController {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ProductProfileController.class);

    /** The Constant API_CRITERIA_ID. */
    private static final String API_CRITERIA_ID = "id";

    /** The ModelMapper Object. */
    @Autowired
    private ModelMapper modelMapper;

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The api criteria. */
    @Value("${limas.entities.select.criteria}")
    private String apiCriteria;

    /** The secure controller. */
    @Autowired
    SecureController secureController;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The profile roles service. */
    @Autowired
    IprofileRolesService profileRolesService;

    /** The profile authorization service. */
    @Autowired
    IprofileAuthorizationService profileAuthorizationService;

    /** The secure random. */
    private SecureRandom secureRandom = new SecureRandom();

    /**
     * Creates the.
     *
     * @param profile the profile
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PostMapping
    @Operation(summary = "Create a produt profile")
    public ResponseEntity<ProductProfileContext> create(@Valid @RequestBody ProductProfileDto profile) throws LimasException {
        if (0 != profile.getId()) {
            return new ResponseEntity<>(HttpStatus.CONFLICT);
        }
        ProductProfile productProfile = modelMapper.map(profile, ProductProfile.class);
        ProductProfile product = productProfileService.save(productProfile);
        return new ResponseEntity<>(productProfileService.getProductProfileContext(product), HttpStatus.CREATED);
    }

    /**
     * Update.
     *
     * @param profile the profile
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping
    @Operation(summary = "Update a produt profile")
    public ResponseEntity<ProductProfileContext> update(@Valid @RequestBody ProductProfileDto profile) throws LimasException {
        if (0 == profile.getId()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        ProductProfile productProfile = modelMapper.map(profile, ProductProfile.class);
        ProductProfile product = productProfileService.update(productProfile);
        return new ResponseEntity<>(productProfileService.getProductProfileContext(product), HttpStatus.OK);
    }

    /**
     * Adds the feature to profile.
     *
     * @param profileFeatureContext the profile feature context
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "f/a")
    @Operation(summary = "Add Feature to produt profile")
    public ResponseEntity<ProductProfileContext> addFeatureToProfile(@RequestBody ProfileFeatureContext profileFeatureContext) throws LimasException {

        productProfileService.addFeatureToProfile(profileFeatureContext);
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * Removes the feature from profile.
     *
     * @param profileFeatureContext the profile feature context
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "f/r")
    @Operation(summary = "Remove Feature from produt profile")
    public ResponseEntity<ProductProfileContext> removeFeatureFromProfile(@RequestBody ProfileFeatureContext profileFeatureContext) throws LimasException {

        productProfileService.removeFeatureFromProfile(profileFeatureContext);
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * This is a lighter way of updating a profile.
     *
     * @param profile the profile
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @PutMapping(value = "l")
    @Operation(summary = "Partial update of product profile")
    public ResponseEntity<ProductProfileContext> updateLight(@RequestBody ProductProfileDto profile) throws LimasException {
        if (0 == profile.getId()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        ProductProfile productProfile = modelMapper.map(profile, ProductProfile.class);
        ProductProfile product = productProfileService.updateLight(productProfile);
        return new ResponseEntity<>(productProfileService.getProductProfileContext(product), HttpStatus.OK);
    }

    /**
     * Find all.
     *
     * @return the response entity
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")
    @Operation(summary = "List all product profiles")
    public ResponseEntity<List<ProductProfileContext>> findAll() {
        List<ProductProfile> productProfiles = productProfileService.findAll();
        List<ProductProfileContext> contexts = new ArrayList<>(productProfiles.size());
        for (ProductProfile productProfile : productProfiles) {
            contexts.add(productProfileService.getProductProfileContext(productProfile));
        }
        if (productProfiles.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            return new ResponseEntity<>(contexts, HttpStatus.OK);
        }
    }

    /**
     * Find all light.
     *
     * @return the response entity.
     */
    @GetMapping(value = "l")
    @Operation(summary = "List all product profiles for only certain data such as profile name, is customer config")
    public ResponseEntity<List<ProductProfileContext>> findAllLight() {
        List<ProductProfile> productProfiles = productProfileService.findAllLightWeight();
        List<ProductProfileContext> contexts = new ArrayList<>(productProfiles.size());
        for (ProductProfile productProfile : productProfiles) {
            contexts.add(productProfileService.getProductProfileContext(productProfile));
        }
        if (productProfiles.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } else {
            return new ResponseEntity<>(contexts, HttpStatus.OK);
        }
    }

    /**
     * Find.
     *
     * @param idString the id string
     * @return the response entity
     */
    @GetMapping(value = "{id}")
    @Operation(summary = "Find a product profile using identity (id)")
    public ResponseEntity<ProductProfileContext> find(@PathVariable("id") String idString) {
        ProductProfile productProfile = resolveProductProfile(idString);

        if (null == productProfile) {
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        ProductProfileContext context = productProfileService.getProductProfileContext(productProfile);
        return new ResponseEntity<>(context, HttpStatus.OK);
    }

    /**
     * Delete.
     *
     * @param idString the id
     * @return the response entity
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a product profile")
    public ResponseEntity<ProductProfileContext> delete(@PathVariable("id") String idString) {
        try {
            ProductProfile productProfile = resolveProductProfile(idString);

            if (null == productProfile) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            } else {
                productProfileService.delete(productProfile);
            }
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            LOGGER.error("Exception while deleting product profile", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Resolve product profile.
     *
     * @param idString the id string
     * @return the product profile
     */
    private ProductProfile resolveProductProfile(String idString) {
        ProductProfile productProfile;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            long id = Long.parseLong(idString);
            productProfile = productProfileService.findOne(id);
        } else {
            productProfile = productProfileService.findByUuid(idString);
        }
        return productProfile;
    }

    /**
     * Creates the profile. ZF Connector Use Only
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
        final var existingProfile = productProfileService.findByName(prProfile.getName());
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
     * @param prProfile the pr profile
     * @param featureVersion the feature version
     * @param existingProfile the existing profile
     * @return the boolean
     * @throws LimasException the limas exception
     */
    public Boolean updateExistingProfile(ProductProfile prProfile, String featureVersion, ProductProfile existingProfile) throws LimasException {
        final Set<Feature> existingFeatures = getExistingFeatures(prProfile.getFeatures());
        final Map<Long, Long> featureAccessLevel = new HashMap<>();
        for (final Feature feature : prProfile.getFeatures()) {
            final var newFeature = featureService.findByStringId(feature.getStringId());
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
     * Gets the existing features.
     *
     * @param features the features
     * @return the existing features
     */
    private Set<Feature> getExistingFeatures(final Set<Feature> features) {
        final Set<Feature> newFeaturesSet = new HashSet<>(features.size());
        for (final Feature test : features) {
            final var newFeature = featureService.findByStringId(test.getStringId());
            newFeaturesSet.add(newFeature);
        }
        return newFeaturesSet;
    }

    /**
     * Creates the new profile.
     *
     * @param prProfile the pr profile
     * @param featureVersion the feature version
     * @return the boolean
     * @throws LimasException the limas exception
     */
    public Boolean createNewProfile(ProductProfile prProfile, String featureVersion) throws LimasException {
        final Set<Feature> fetrsSet = new HashSet<>();
        final Map<Long, Long> featureAccessLevelMap = new HashMap<>();
        for (final Feature feature : prProfile.getFeatures()) {
            final var newFeature = featureService.findByStringId(feature.getStringId());
            if (newFeature != null) {
                fetrsSet.add(newFeature);
                for (final AccessLevel accessLevel : newFeature.getAccessLevel()) {
                    if (accessLevel.getAccessLevelName().equalsIgnoreCase(feature.getAccessLevel().iterator().next().getAccessLevelName())) {
                        featureAccessLevelMap.put(newFeature.getId(), accessLevel.getId());
                    }
                }
            }
        }

        var finalProductProfile = new ProductProfile(0, prProfile.getName(), false);
        finalProductProfile.setFeatures(fetrsSet);
        finalProductProfile = productProfileService.save(finalProductProfile);

        final var profileRole = new ProfileRole(prProfile.getProfileRoles().iterator().next().getName(), 1 + secureRandom.nextInt(999), finalProductProfile.getId());
        profileRolesService.save(profileRole);
        return profileAuthorizationService.createProfileAuthorization(finalProductProfile.getId(), profileRole.getId(), featureVersion, featureAccessLevelMap);
    }
}
