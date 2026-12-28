package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.repository.IaccessLevelRepository;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dto.FeatureContext;
import com.kpit.limas.dto.FeatureDto;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.IprofileAuthorizationService;
import com.kpit.limas.service.exception.LimasException;

import jakarta.persistence.EntityManager;

import java.sql.SQLException;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import javax.sql.DataSource;

import org.hibernate.Hibernate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * The Class FeatureServiceImpl.
 *
 * @author amodm1
 */
@Service
@Transactional(propagation = Propagation.REQUIRED)
@SuppressWarnings("PMD.TooManyMethods")
public class FeatureServiceImpl implements IfeatureService {

    private static final String EXCEPTION_MSG = "Exception while deleting feature";

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(FeatureServiceImpl.class);

    /** The feautre repository. */
    @Autowired
    IfeatureRepository feautreRepository;

    /** The profile authorization service. */
    @Autowired
    IprofileAuthorizationService profileAuthorizationService;

    /** The product profile repo. */
    @Autowired
    IproductProfileRepository productProfileRepo;

    /** The feature version service. */
    @Autowired
    IfeatureVersionService featureVersionService;

    /** The access level repository. */
    @Autowired
    IaccessLevelRepository accessLevelRepository;

    /** Self-reference for invoking transactional methods through Spring proxy. */
    @Autowired
    private IfeatureService self;
    
    @Autowired
    private DataSource dataSource;
    
    @Autowired
    private EntityManager entityManager;

    /**
     * Find all.
     *
     * @return the list
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findAll()
     */
    @Override
    public List<Feature> findAll() {
        return feautreRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the feature
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#findOne(long)
     */
    @Override
    public Feature findOne(long id) {
        return feautreRepository.findById(id).orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#count(int)
     */
    @Override
    public long count() {
        return feautreRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the feature
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#save(java.lang.Object)
     */
        @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Feature save(Feature e) {
        e.setUuid();
        if (e.getId() == 0) {
            // New entity: use persist() instead of saveAndFlush() to avoid StaleObjectStateException
            entityManager.persist(e);
            entityManager.flush();
        } else {
            // Existing entity: use saveAndFlush()
            e = feautreRepository.saveAndFlush(e);
        }
        return e;
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IGenericService#delete(java.lang.Object)
     */
    @Override

    public boolean delete(Feature e) {
        var result = false;
        try {
            featureVersionService.deleteByFeatureId(e.getId());
            accessLevelRepository.deleteByFeatureId(e.getId());
            feautreRepository.delete(e);
            result = true;
        } catch (Exception e2) {
            LOGGER.error(EXCEPTION_MSG, e2);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the feature
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Feature update(Feature e) throws LimasException {
    	
    	try {
    	    System.out.println("in update method "+
    	        dataSource.getConnection().getMetaData().getURL()
    	    );
    	} catch (Exception ex) {
    	    ex.printStackTrace();
    	}
    	
    	
    	
    	System.out.println("result of count "+
    	    entityManager.createNativeQuery(
    	        "select count(*) from feature"
    	    ).getSingleResult()
    	);
    	
    	
    
    	System.out.println(
    		    "TX active = " +
    		    TransactionSynchronizationManager
    		        .isActualTransactionActive()
    		);
    	
    	try {
			System.out.println(
				    "Isolation = " +
				    dataSource.getConnection()
				             .getTransactionIsolation()
				);
		} catch (SQLException e1) {
			// TODO Auto-generated catch block
			e1.printStackTrace();
		}
    	    	
    	
    	System.out.println(
    		    "TX active in update: " +
    		    TransactionSynchronizationManager.isActualTransactionActive()
    		);

    		System.out.println(
    		    "TX name in update: " +
    		    TransactionSynchronizationManager.getCurrentTransactionName()
    		);
    		
    		
    	System.out.println("in update method  "+e.getId());
    	System.out.println("count  "+feautreRepository.count());
    	System.out.println("find all "+
    			feautreRepository.findAll()
    		);
        Optional<Feature> value = feautreRepository.findById(e.getId());
        System.out.println("value  "+value);
        Feature feature = value.orElseThrow();
        feature.setChildren(e.getChildren());
        
        /*
         * When a feature version is deleted, its related profile authorizations are
         * delete, too. this means, the feature is disabled in all profiles.
         * Additionally, all the profile authorizations of the child features should be
         * deleted, too. Because a child feature cannot be selected in case its parent
         * is disabled.
         */
        Set<FeatureVersion> featureVersions = new HashSet<>(feature.getFeatureVersion());
        Set<FeatureVersion> featureVersionsNew = new HashSet<>(e.getFeatureVersion());

        // to be used after feature update
        Set<FeatureVersion> removed = new HashSet<>();
        
        for (FeatureVersion featureVersion : featureVersions) {
            if (featureVersionsNew.stream().noneMatch(predicate -> predicate.getId() == featureVersion.getId())) {
                // this mean this version is deleted
                removed.add(featureVersion);
            }
        }
        featureVersionsNew.stream().filter(FeatureVersion::isUploadUpdates).forEach(featureVersion -> featureVersion.setAvailableVersionDate(ZonedDateTime.now()));
        feature.setFeatureVersion(e.getFeatureVersion());
        feature.setAccessLevel(e.getAccessLevel());
        feature.setName(e.getName());
        feature.setParent(e.getParent());
        feature.setStringId(e.getStringId());
        
        System.out.println("========== FEATURE ==========");
        System.out.println("Name = " + feature.getName());
        System.out.println("Id   = " + feature.getId());
        System.out.println("=============================");

        feature = feautreRepository.save(feature);
        if (!feature.getChildren().isEmpty() && !removed.isEmpty()) {
            /*
             * for the deleted version find the associated role in Profile Authorization
             * (PA). If the feature has child features which have associated PA's with the
             * same role then delete the PA's as the root feature version is disabled then
             * child features have to be deleted. Parent feature is irrelevant. we are
             * interested only in the child feature
             */
            List<Long> roleIdsForPaDeletion = new ArrayList<>();
            for (FeatureVersion featureVersion : removed) {
                List<ProfileAuthorization> authorizations = profileAuthorizationService
                        .findByFeatureVersionId(featureVersion.getId());
                for (ProfileAuthorization profileAuthorization : authorizations) {
                    roleIdsForPaDeletion.add(profileAuthorization.getProfileRoleId());
                }
            }
            if (!roleIdsForPaDeletion.isEmpty()) {
                ((FeatureServiceImpl) self).cleanPaOnVersionDelete(feature, roleIdsForPaDeletion);
            }
        }

        return feature;
    }

    /**
     * Fire queries to clean the child features of a feature of all the PA's if a
     * parents version is deleted.
     *
     * @param feature the feature
     * @param roleIds the role ids
     */
    @Transactional(propagation = Propagation.REQUIRED)
    public void cleanPaOnVersionDelete(final Feature feature, List<Long> roleIds) {
        Set<Feature> featureChild = feature.getChildren();
        for (Feature feature2 : featureChild) {
            profileAuthorizationService.deleteByFeatureIdAndProfileRoleId(feature2.getId(), roleIds);
            if (!feature2.getChildren().isEmpty()) {
                cleanPaOnVersionDelete(feature2, roleIds);
            }
        }

    }

    /**
     * Clean P authorization.
     */
    @Override
    public void cleanpAuthorization() {
        profileAuthorizationService.cleanUp();
    }

    /**
     * Gets the feature context.
     *
     * @param feature the feature
     * @return the feature context
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFeatureService#getFeatureContext(com.kpit.limas.
     * entity.Feature)
     */
    @Override
    public FeatureContext getFeatureContext(Feature feature) {
        FeatureContext context = new FeatureContext();
        context.setFeature(feature);
        Set<String> profileStrings = new HashSet<>();
        Set<ProductProfile> productProfiles = feature.getProductProfiles();
        if (!Hibernate.isInitialized(productProfiles)) {
            productProfiles = new HashSet<>(productProfileRepo.findByFeaturesId(feature.getId()));
        } else {
            // Ensure product profiles are initialized before iterating to avoid
            // LazyInitializationException after the transaction scope
            Hibernate.initialize(productProfiles);
        }
        if (null != productProfiles) {
            for (ProductProfile productProfile : productProfiles) {
                profileStrings.add(productProfile.getName());
            }
        }
        context.setAssignedProfiles(profileStrings);
        return context;
    }

    /**
     * Gets the feature context.
     *
     * @param features the features
     * @return the feature context
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFeatureService#getFeatureContext(java.util.List)
     */
    @Override
    public List<FeatureContext> getFeatureContext(List<Feature> features) {
        List<FeatureContext> contexts = new ArrayList<>(features.size());
        for (Feature feature : features) {
            contexts.add(getFeatureContext(feature));
        }
        return contexts;
    }

    /**
     * Find by name.
     *
     * @param name the name
     * @return the feature
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IFeatureService#findByName(java.lang.String)
     */
    @Override
    public Feature findByName(String name) {
        return feautreRepository.findByName(name);
    }

    /**
     * Find by string id.
     *
     * @param stringId the string id
     * @return the feature
     */
    @Override
    public Feature findByStringId(final String stringId) {
        Feature feature = feautreRepository.findByStringId(stringId);
        if (feature != null) {
            Hibernate.initialize(feature.getFeatureVersion());
        }
        return feature;
    }

    /**
     * Update feature list.
     *
     * @param featureDto the feature dto
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public void updateFeatureList(final FeatureDto featureDto) throws LimasException {

        featureDto.getFeatures().stream().forEach(feature -> {
            Feature existingFeature = findByName(feature.getName());
            if (existingFeature == null) {
                createNewFeature(feature);
            } else {
                updateExistingFeature(feature, existingFeature);
            }
        });
    }

    private void updateExistingFeature(Feature feature, Feature existingFeature) {
        Set<FeatureVersion> featureVersionsNew = feature.getFeatureVersion();

        existingFeature.getFeatureVersion().stream().forEach(p -> {
            if (featureVersionsNew.stream()
                    .noneMatch(predicate -> predicate.getFeatureVersion().equalsIgnoreCase(p.getFeatureVersion()))) {
                // this mean this version is deleted
                try {
                    featureVersionService.delete(p);
                } catch (Exception e) {
                    LOGGER.error(EXCEPTION_MSG, e);
                }
            } else {
                featureVersionsNew.forEach(featureV -> {
                    if (featureV.getFeatureVersion().equalsIgnoreCase(p.getFeatureVersion())) {
                        featureVersionsNew.remove(featureV);
                    }
                });
            }
        });

        featureVersionsNew.stream().forEach(p -> {
            try {
                featureVersionService.save(new FeatureVersion(p.getFeatureVersion(), existingFeature.getId()));
            } catch (Exception e) {
                LOGGER.error(EXCEPTION_MSG, e);
            }
        });

        Set<AccessLevel> accessLevelNew = feature.getAccessLevel();
        Set<AccessLevel> listRemove = new HashSet<>();
        Set<AccessLevel> listEx = new HashSet<>();

        existingFeature.getAccessLevel().stream().forEach(p -> {
            if (accessLevelNew.stream().noneMatch(predicate -> predicate.getAccessLevelId() == p.getAccessLevelId())) {
                // this mean this version is deleted
                listEx.add(p);
                accessLevelRepository.delete(p);
            } else {
                listRemove.addAll(accessLevelNew.stream().filter(q -> q.getAccessLevelId() == p.getAccessLevelId())
                        .collect(Collectors.toSet()));
            }
        });

        existingFeature.getAccessLevel().removeAll(listEx);
        accessLevelNew.removeAll(listRemove);

        accessLevelNew.stream().forEach(p -> {
            AccessLevel accessLevelToSave = new AccessLevel();
            accessLevelToSave.setAccessLevelName(p.getAccessLevelName());
            accessLevelToSave.setAccessLevelId(p.getAccessLevelId());
            accessLevelToSave.setFeatureId(existingFeature.getId());
            accessLevelRepository.save(accessLevelToSave);

                });

        feautreRepository.saveAndFlush(existingFeature);
    }

    private void createNewFeature(Feature feature) {
        Feature newFeature = new Feature();
        newFeature.setName(feature.getName());
        newFeature.setStringId(feature.getStringId());
        Feature savedFeature = feautreRepository.save(newFeature);

        Set<FeatureVersion> featureVersionsNew = feature.getFeatureVersion();
        featureVersionsNew.stream().forEach(p -> {
            try {
                featureVersionService.save(new FeatureVersion(p.getFeatureVersion(), savedFeature.getId()));
            } catch (Exception e) {
                LOGGER.error(EXCEPTION_MSG, e);
            }
        });
        
        feature.getAccessLevel().stream().forEach(p -> {
            var accessLevelToSave = new AccessLevel();
            accessLevelToSave.setAccessLevelName(p.getAccessLevelName());
            accessLevelToSave.setAccessLevelId(p.getAccessLevelId());
            accessLevelToSave.setFeatureId(savedFeature.getId());
            accessLevelRepository.save(accessLevelToSave);
        });

    }

    @Override
    public Feature findByUuid(String uuid) {
        return feautreRepository.findByUuid(uuid);
    }
}
