package com.kpit.limas.dao.entity;

import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * The Class OpenIdProvider.
 */
@Entity
@Table(name = "open_id_provider")
@Data
@NoArgsConstructor
@AllArgsConstructor

@Builder
@SuppressFBWarnings(value = "CD_CIRCULAR_DEPENDENCY", justification = "Circular dependency is intentional and managed in this specific design context")
public class OpenIdProvider {

    /** The id. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** The provider type. */
    @Column(name = "provider_type", length = 45)
    private String providerType;

    /** The name. */
    @Column(name = "name", length = 45)
    private String name;

    /** The issuer url. */
    @Column(name = "issuer_url", length = 250)
    private String issuerUrl;

    /** The client id. */
    @Column(name = "client_id", length = 45)
    private String clientId;

    /** The domain. */
    @Column(name = "domain", length = 45)
    private String domain;
}
