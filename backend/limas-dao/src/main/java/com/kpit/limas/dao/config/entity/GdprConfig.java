package com.kpit.limas.dao.config.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class GdprConfig.
 */
@Entity
@NoArgsConstructor
@Getter
@Setter
@AllArgsConstructor
public class GdprConfig {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public boolean isGdprComplianceRequired() {
        return isGdprComplianceRequired;
    }

    public void setGdprComplianceRequired(boolean isGdprComplianceRequired) {
        this.isGdprComplianceRequired = isGdprComplianceRequired;
    }

    public String getGdprLicense() {
        return gdprLicense;
    }

    public void setGdprLicense(String gdprLicense) {
        this.gdprLicense = gdprLicense;
    }

    /** The is gdpr compliance required. */
    private boolean isGdprComplianceRequired;

    /** The gdpr license. */
    @Lob
    @Column(nullable = false)
    private String gdprLicense;
}
