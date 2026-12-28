package com.kpit.limas.service.helper;

/**
 * The Class LimasConstants.
 */
public class LimasConstants {
    private LimasConstants() {
    }

    /** The Constant GROUP. */
    public static final String GROUP = "group";

    /** The Constant PRODUCT_PROFILE. */
    public static final String PRODUCT_PROFILE = "productProfile";

    /** The Constant PROFILE_ROLE. */
    public static final String PROFILE_ROLE = "profileRole";

    /** The Constant EXPIRATION_DATE. */
    public static final String EXPIRATION_DATE = "expirationDate";

    /** The Constant DELETION_DATE. */
    public static final String DELETION_DATE = "deletedOn";

    /** The Constant MAINTENANCE_DATE. */
    public static final String MAINTENANCE_DATE = "maintenanceDate";

    /** The Constant SYSTEM_USER. */
    public static final String SYSTEM_USER = "systemUser";

    /** The Constant DELETED_BY. */
    public static final String DELETED_BY = "deletedBy";

    /** The Constant ENABLED. */
    public static final String ENABLED = "enabled";

    /** The Constant MODIFIED_DATE. */
    public static final String MODIFIED_DATE = "modifiedDate";

    /** The Constant CREATED_DATE. */
    public static final String CREATED_DATE = "createdDate";

    /** The Constant NUMBER_OF_OCCUPIED_LICENSES. */
    public static final String NUMBER_OF_OCCUPIED_LICENSES = "numberOfOccupiedLicenses";

    /** The Constant AVAILABLE_FOR_CHECKOUT. */
    public static final String AVAILABLE_FOR_CHECKOUT = "availableForCheckout";

    /** The Constant FEATURE. */
    public static final String FEATURE = "feature";

    /** The Constant FEATURE_VERSION. */
    public static final String FEATURE_VERSION = "featureVersion";

    /** The Constant CREATED_BY. */
    public static final String CREATED_BY = "createdBy";

    /** The Constant GROUP_NAME. */
    public static final String GROUP_NAME = "groupName";

    /** The Constant INDEX. */
    public static final int INDEX = 0;

    /** The Constant INDEX_HISTORY. */
    public static final int INDEX_HISTORY = 1;

    /** The Constant DELETEDON. */
    public static final String DELETEDON = "deletedOn";

    /** The Constant EMAIL. */
    public static final String EMAIL = "email";

    /** The Constant HARDWARE_ID. */
    public static final String HARDWARE_ID = "hardwareId";

    /** The Constant CONTACT. */
    public static final String CONTACT = "contact";

    /**
     * The Enum NumberEnum.
     */
    public enum NumberEnum {

        /** The zero. */
        ZERO(0),

        /** The one. */
        ONE(1),

        /** The two. */
        TWO(2),

        /** The three. */
        THREE(3);

        /** The value. */
        private int value;

        /**
         * Instantiates a new number enum.
         *
         * @param value the value
         */
        NumberEnum(int value) {
            this.value = value;
        }

        /**
         * Gets the value.
         *
         * @return the value
         */
        public int getValue() {
            return value;
        }
    }

}
