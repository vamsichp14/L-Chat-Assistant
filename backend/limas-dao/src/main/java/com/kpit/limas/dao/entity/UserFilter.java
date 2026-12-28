package com.kpit.limas.dao.entity;

import java.util.List;

/**
 * The Class UserFilter.
 */
public class UserFilter {

    /**
     * The Enum UserState.
     */
    public enum UserState {
        
        /** The all. */
        ALL, 
 /** The enabled only. */
 ENABLED_ONLY, 
 /** The disabled only. */
 DISABLED_ONLY
    }

    /** The user state. */
    private UserState userState;
    
    /** The first name. */
    private String firstName;
    
    /** The last name. */
    private String lastName;
    
    /** The e mail. */
    private String email;
    
    /** The company. */
    private String company;
    
    /** The locale. */
    private String locale;
    
    /** The delivery note. */
    private String deliveryNote;
    
    /** The contact. */
    private String contact;

    /** The expiration date. */
    private String expirationDate;
    
    /** The maintenance date. */
    private String maintenanceDate;

    /** The product profile ids. */
    private List<Long> productProfileIds;
    
    /** The hardware ids. */
    private List<String> hardwareIds;

    /**
     * Gets the first name.
     *
     * @return the first name
     */
    public String getFirstName() {
        return firstName;
    }

    /**
     * Sets the first name.
     *
     * @param firstName the new first name
     */
    public void setFirstName(final String firstName) {
        this.firstName = firstName;
    }

    /**
     * Gets the last name.
     *
     * @return the last name
     */
    public String getLastName() {
        return lastName;
    }

    /**
     * Sets the last name.
     *
     * @param lastName the new last name
     */
    public void setLastName(final String lastName) {
        this.lastName = lastName;
    }

    /**
     * Gets the e mail.
     *
     * @return the e mail
     */
    public String geteMail() {
        return email;
    }

    /**
     * Sets the e mail.
     *
     * @param email the new e mail
     */
    public void seteMail(final String email) {
        this.email = email;
    }

    /**
     * Gets the company.
     *
     * @return the company
     */
    public String getCompany() {
        return company;
    }

    /**
     * Sets the company.
     *
     * @param company the new company
     */
    public void setCompany(final String company) {
        this.company = company;
    }

    /**
     * Gets the locale.
     *
     * @return the locale
     */
    public String getLocale() {
        return locale;
    }

    /**
     * Sets the locale.
     *
     * @param locale the new locale
     */
    public void setLocale(final String locale) {
        this.locale = locale;
    }

    /**
     * Gets the delivery note.
     *
     * @return the delivery note
     */
    public String getDeliveryNote() {
        return deliveryNote;
    }

    /**
     * Sets the delivery note.
     *
     * @param deliveryNote the new delivery note
     */
    public void setDeliveryNote(final String deliveryNote) {
        this.deliveryNote = deliveryNote;
    }

    /**
     * Gets the contact.
     *
     * @return the contact
     */
    public String getContact() {
        return contact;
    }

    /**
     * Sets the contact.
     *
     * @param contact the new contact
     */
    public void setContact(final String contact) {
        this.contact = contact;
    }

    /**
     * Gets the expiration date.
     *
     * @return the expiration date
     */
    public String getExpirationDate() {
        return expirationDate;
    }

    /**
     * Sets the expiration date.
     *
     * @param expirationDate the new expiration date
     */
    public void setExpirationDate(final String expirationDate) {
        this.expirationDate = expirationDate;
    }

    /**
     * Gets the maintenance date.
     *
     * @return the maintenance date
     */
    public String getMaintenanceDate() {
        return maintenanceDate;
    }

    /**
     * Sets the maintenance date.
     *
     * @param maintenanceDate the new maintenance date
     */
    public void setMaintenanceDate(final String maintenanceDate) {
        this.maintenanceDate = maintenanceDate;
    }

    /**
     * Gets the product profile ids.
     *
     * @return the product profile ids
     */
    public List<Long> getProductProfileIds() {
        return productProfileIds;
    }

    /**
     * Sets the product profile ids.
     *
     * @param productProfileIds the new product profile ids
     */
    public void setProductProfileIds(final List<Long> productProfileIds) {
        this.productProfileIds = productProfileIds;
    }

    /**
     * Gets the hardware ids.
     *
     * @return the hardware ids
     */
    public List<String> getHardwareIds() {
        return hardwareIds;
    }

    /**
     * Sets the hardware ids.
     *
     * @param hardwareIds the new hardware ids
     */
    public void setHardwareIds(final List<String> hardwareIds) {
        this.hardwareIds = hardwareIds;
    }

    /**
     * Gets the user state.
     *
     * @return the user state
     */
    public UserState getUserState() {
        return userState;
    }

    /**
     * Sets the user state.
     *
     * @param userStateValue the new user state
     */
    public void setUserState(final int userStateValue) {
        switch (userStateValue) {
            case 0:
                userState = UserState.ALL;
                break;
            case 1:
                userState = UserState.ENABLED_ONLY;
                break;
            default:
                userState = UserState.DISABLED_ONLY;
        }
    }

}
