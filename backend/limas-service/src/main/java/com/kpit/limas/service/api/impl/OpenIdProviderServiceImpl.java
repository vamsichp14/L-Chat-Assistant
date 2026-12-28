package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.OpenIdProvider;
import com.kpit.limas.dao.repository.IopenIdProviderRepository;
import com.kpit.limas.service.api.IopenIdProviderService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * The Class OpenIdProviderServiceImpl.
 */
@Service
@RequiredArgsConstructor
public class OpenIdProviderServiceImpl implements IopenIdProviderService {

    /** The iopen id provider repository. */
    @Autowired
    private final IopenIdProviderRepository iopenIdProviderRepository;

    /**
     * Gets the all.
     *
     * @return the all
     */
    @Override
    public List<OpenIdProvider> getAll() {
        return iopenIdProviderRepository.findAll();
    }
}