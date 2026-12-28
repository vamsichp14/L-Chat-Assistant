package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dto.ProductProfileContext;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;


/**
 * The Interface IProductProfileService.
 */
public interface IproductProfileService extends IgenericService<ProductProfile, Long> {

    /**
     * Gets the product profile context.
     *
     * @param productProfile the product profile
     * @return the product profile context
     */
    public ProductProfileContext getProductProfileContext(ProductProfile productProfile);

    /**
     * Find by name.
     *
     * @param name the name
     * @return the product profile
     */
    public ProductProfile findByName(String name);

    /**
     * Update light.
     *
     * @param productProfile the product profile
     * @return the product profile
     * @throws LimasException the limas exception
     */
    public ProductProfile updateLight(ProductProfile productProfile) throws LimasException;

    /**
     * Find all light weight.
     *
     * @return the list
     */
    public List<ProductProfile> findAllLightWeight();

    /**
     * Adds the feature to profile.
     *
     * @param profileFeatureContext the profile feature context
     * @throws LimasException the limas exception
     */
    public void addFeatureToProfile(ProfileFeatureContext profileFeatureContext) throws LimasException;

    /**
     * Removes the feature from profile.
     *
     * @param profileFeatureContext the profile feature context
     * @throws LimasException the limas exception
     */
    public void removeFeatureFromProfile(ProfileFeatureContext profileFeatureContext) throws LimasException;

    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return the product profile
     */
    public ProductProfile findByUuid(final String uuid);

}
