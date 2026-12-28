package com.kpit.limas.service.controller;

import com.kpit.limas.dto.ErrorDto;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Optional;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class LoginController for Login.
 */
@RestController
@OpenAPIDefinition(tags = { @Tag(name = "Login", description = "Operations pertaining to user login to Limas") })
public class LoginController {

    /**
     * Login.
     *
     * @param error the error
     * @return the error dto
     */
    @GetMapping(value = "/login")
    @Operation(summary = "login to LIMAS web")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ErrorDto login(@RequestParam Optional<String> error) {
        return new ErrorDto();
    }

}
