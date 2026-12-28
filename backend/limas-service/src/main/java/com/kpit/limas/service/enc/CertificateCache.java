package com.kpit.limas.service.enc;

import com.kpit.limas.dto.CertificateCacheDto;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The Class CertificateCache.
 */
public class CertificateCache {

    /**
     * Instantiates a new certificate cache.
     */
    private CertificateCache() {
    }

    /** The Constant CERTIFICATE_CACHE. */
    static final Map<String, CertificateCacheDto> CERTIFICATE_CACHE = new ConcurrentHashMap<>();
}
