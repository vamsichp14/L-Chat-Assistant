package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.OpenIdProvider;
import com.kpit.limas.service.api.IopenIdProviderService;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class OpenIdProviderController.
 */
@RestController
@RequestMapping("/api/open-id-providers")
public class OpenIdProviderController {

    /** The open id provider service. */
    @Autowired
    private IopenIdProviderService openIdProviderService;

    /**
     * Gets the all.
     *
     * @return the all
     */
    @GetMapping
    @SuppressFBWarnings(value = "ENTITY_LEAK", justification = "This endpoint intentionally exposes the configured OpenID provider model used by current clients")
    public ResponseEntity<List<OpenIdProvider>> getAll() {
        return ResponseEntity.ok(openIdProviderService.getAll());
    }
}
