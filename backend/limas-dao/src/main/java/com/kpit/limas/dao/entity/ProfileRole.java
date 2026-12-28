package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import javax.validation.constraints.NotBlank;

/**
 * The Class ProfileRole.
 */
@Entity
@Table(name = "PROFILE_ROLE", uniqueConstraints = {
    @UniqueConstraint(columnNames = { "name", "\"value\"", "PRODUCT_PROFILE_ID" }, name = "UK_PR_NAME_VALUE_PROFILE_ID"),
    @UniqueConstraint(columnNames = { "\"value\"", "PRODUCT_PROFILE_ID" }, name = "UK_PR_VALUE_PROFILE_ID"),
    @UniqueConstraint(columnNames = { "name", "PRODUCT_PROFILE_ID" }, name = "UK_PR_NAME_PROFILE_ID") })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class ProfileRole {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The name. */
    @NotBlank(message = "Profile role name cannot be empty")
    private String name;

    /** The value. */
    @Column(name = "\"value\"")
    private int value;

    /** The product profile id. */
    @Column(name = "PRODUCT_PROFILE_ID")
    private long productProfileId;

    /**
     * Instantiates a new profile role.
     */
    public ProfileRole() {
    }

    /**
     * Instantiates a new profile role.
     *
     * @param name the name
     * @param value the value
     * @param productProfileId the product profile id
     */
    public ProfileRole(final String name, final int value, final Long productProfileId) {
        this.name = name;
        this.value = value;
        if (null != productProfileId) {
            this.productProfileId = productProfileId;
        }
    }

    /**
     * Gets the name.
     *
     * @return the name
     */
    public String getName() {
        return name;
    }

    /**
     * Sets the name.
     *
     * @param name the new name
     */
    public void setName(final String name) {
        this.name = name;
    }

    /**
     * Gets the value.
     *
     * @return the value
     */
    public int getValue() {
        return value;
    }

    /**
     * Sets the value.
     *
     * @param value the new value
     */
    public void setValue(final int value) {
        this.value = value;
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Gets the product profile id.
     *
     * @return the product profile id
     */
    public long getProductProfileId() {
        return productProfileId;
    }

    /**
     * Sets the product profile id.
     *
     * @param productProfileId the new product profile id
     */
    public void setProductProfileId(final long productProfileId) {
        this.productProfileId = productProfileId;
    }

    public void setId(long id) {
        this.id = id;
    }


    /**
     * To string.
     *
     * @return the string
     */
    @Override
    public String toString() {
        return "ProfileRole [id=" + id + ", name=" + name + ", value=" + value + ", productProfileId="
                + productProfileId + "]";
    }

}
