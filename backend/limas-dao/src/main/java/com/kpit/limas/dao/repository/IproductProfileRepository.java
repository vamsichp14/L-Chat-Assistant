package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.ProductProfile;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


/**
 * The Interface IProductProfileRepository.
 */
public interface IproductProfileRepository extends JpaRepository<ProductProfile, Long> {

    /**
     * Find by name.
     *
     * @param name the name
     * @return the product profile
     */
    ProductProfile findByName(String name);

    /**
     * Find by id.
     *
     * @param id the id
     * @return the product profile
     */
    ProductProfile findById(@Param("id") long id);

    /**
     * Find all light weight.
     *
     * @return the list
     */
    @Query("select p.id, p.name, p.isCustomerConfig from ProductProfile p")
    List<ProductProfile> findAllLightWeight();

    /**
     * Find by id light weight.
     *
     * @param id the id
     * @return the product profile
     */
    @Query("select p.id, p.name, p.isCustomerConfig from ProductProfile p where p.id=:id")
    ProductProfile findByIdLightWeight(@Param("id") long id);

    /**
     * Count disctinct users with profile.
     *
     * @param productProfile the product profile
     * @return the integer
     */
    @Query("select count(distinct l.user) from License l where l.productProfile = :productProfile")
    Integer countDisctinctUsersWithProfile(@Param("productProfile") ProductProfile productProfile);

    /**
     * Adds the feature to profile.
     *
     * @param profileId the profile id
     * @param featureId the feature id
     */
    @Modifying
    @Query(value = "insert into product_profle_feature_join values (?1,?2)", nativeQuery = true)
    public void addFeatureToProfile(long profileId, long featureId);

    /**
     * Removes the feature from profile.
     *
     * @param profileId the profile id
     * @param featureId the feature id
     */
    @Modifying
    @Query(value = "delete from product_profle_feature_join where product_profile_id = ?1 and feature_id = ?2", nativeQuery = true)
    public void removeFeatureFromProfile(long profileId, long featureId);
    
    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return the produc
     */
    public ProductProfile findByUuid(final String uuid); 

    /**
     * Fetch profiles associated to a feature id.
     *
     * @param featureId the feature id
     * @return product profiles
     */
    List<ProductProfile> findByFeaturesId(long featureId);
}
