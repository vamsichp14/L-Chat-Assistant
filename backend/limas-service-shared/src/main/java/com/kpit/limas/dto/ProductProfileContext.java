package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.ProductProfile;

/**
 * The Class ProductProfileContext.
 */
public class ProductProfileContext {

    /** The product profile. */
    private ProductProfile productProfile;
    
    /** The assigned user count. */
    private long assignedUserCount;
    
    /** The assigned license count. */
    private long assignedLicenseCount;
    
    /** The assigned floating license count. */
    private long assignedFloatingLicenseCount;
    
    /** The assigned system users. */
    private long assignedSystemUsers;

    /**
     * Gets the product profile.
     *
     * @return the product profile
     */
    public ProductProfile getProductProfile() {
        return productProfile;
    }

    /**
     * Sets the product profile.
     *
     * @param productProfile the new product profile
     */
    public void setProductProfile(ProductProfile productProfile) {
        this.productProfile = productProfile;
    }

    /**
     * Gets the assigned user count.
     *
     * @return the assigned user count
     */
    public long getAssignedUserCount() {
        return assignedUserCount;
    }

    /**
     * Sets the assigned user count.
     *
     * @param assignedUserCount the new assigned user count
     */
    public void setAssignedUserCount(long assignedUserCount) {
        this.assignedUserCount = assignedUserCount;
    }

    /**
     * Gets the assigned license count.
     *
     * @return the assigned license count
     */
    public long getAssignedLicenseCount() {
        return assignedLicenseCount;
    }

    /**
     * Sets the assigned license count.
     *
     * @param assignedLicenseCount the new assigned license count
     */
    public void setAssignedLicenseCount(long assignedLicenseCount) {
        this.assignedLicenseCount = assignedLicenseCount;
    }

    /**
     * Gets the assigned floating license count.
     *
     * @return the assigned floating license count
     */
    public long getAssignedFloatingLicenseCount() {
        return assignedFloatingLicenseCount;
    }

    /**
     * Sets the assigned floating license count.
     *
     * @param assignedFloatingLicenseCount the new assigned floating license count
     */
    public void setAssignedFloatingLicenseCount(long assignedFloatingLicenseCount) {
        this.assignedFloatingLicenseCount = assignedFloatingLicenseCount;
    }

    /**
     * Gets the assigned system users.
     *
     * @return the assigned system users
     */
    public long getAssignedSystemUsers() {
        return assignedSystemUsers;
    }

    /**
     * Sets the assigned system users.
     *
     * @param assignedSystemUsers the new assigned system users
     */
    public void setAssignedSystemUsers(long assignedSystemUsers) {
        this.assignedSystemUsers = assignedSystemUsers;
    }

}
