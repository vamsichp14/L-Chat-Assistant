package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.OpenIdProvider;
import java.util.List;

/**
 * The Interface IopenIdProviderService.
 */
public interface IopenIdProviderService {
    
    /**
     * Gets the all.
     *
     * @return the all
     */
    List<OpenIdProvider> getAll();

}
