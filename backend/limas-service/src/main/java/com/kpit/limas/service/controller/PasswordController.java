package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.PasswordResetToken;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.PasswordResetDto;
import com.kpit.limas.service.api.IpasswordService;
import com.kpit.limas.service.api.ItokenService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.nio.charset.StandardCharsets;
import org.apache.commons.codec.binary.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.ModelAndView;

/**
 * The Class PasswordController.
 */
@RestController
@RequestMapping("/limas/api/password")
@OpenAPIDefinition(tags = { @Tag(name = "User", description = "Operations pertaining to password management of users") })
@SuppressFBWarnings(value = "SPRING_FILE_DISCLOSURE", justification = "Access is restricted and validated")
public class PasswordController {

    /** The Constant REDIRECT. */
    private static final String REDIRECT = "redirect:";

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(PasswordController.class);
    
    /** The token service. */
    @Autowired
    ItokenService tokenService;

    /** The password service. */
    @Autowired
    IpasswordService passwordService;

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The limas web url. */
    @Value("${limas.web.url}")
    private String limasWebUrl;

    /** The passsword reset web endpoint. */
    @Value("${limas.password.reset.web.endpint}")
    private String passswordResetWebEndpoint;

    /** The passsword reset error web endpoint. */
    @Value("${limas.password.reset.web.error.endpint}")
    private String passswordResetErrorWebEndpoint;
    
    /** The invalid url. */
    private String invalidUrl = "Invalid redirect URL";
    
    /** The error msg. */
    private String errorMsg = "Error while calling update password";

    /**
     * Reset password.
     *
     * @param token the token
     * @return the model and view
     * @throws LimasException the limas exception
     */
    @GetMapping(value = "/reset")
    @Operation(summary = "Check user in limas and send one time link on users email")
    @SuppressWarnings("squid:S2083")
    public ModelAndView resetPassword(@RequestParam String token) throws LimasException {
        final PasswordResetToken exisitingToken = tokenService.findByToken(token);
        if (exisitingToken == null) {
            String redirectUrl = limasWebUrl + passswordResetErrorWebEndpoint;
            if (!redirectUrl.startsWith(limasWebUrl)) {
                throw new LimasException(invalidUrl);
            }
            return new ModelAndView(REDIRECT + redirectUrl);
        } else {
            User user = userService.findByEmail(exisitingToken.getEmail());
            if (null != user) {
                String userEncodedEmail = Base64.encodeBase64String(user.getEmail().getBytes(StandardCharsets.UTF_8));
                String url = limasWebUrl + passswordResetWebEndpoint + userEncodedEmail;
                if (!url.startsWith(limasWebUrl)) {
                    throw new LimasException(invalidUrl);
                }
                return new ModelAndView(REDIRECT + url);
            } else {
                String url = limasWebUrl + passswordResetErrorWebEndpoint;
                if (!url.startsWith(limasWebUrl)) {
                    throw new LimasException(invalidUrl);
                }
                return new ModelAndView(REDIRECT + url);
            }
        }
    }

    /**
     * Update password.
     *
     * @param passwordResetDto the password reset dto
     * @return the response entity
     */
    @PostMapping(value = "/update")
    @Operation(summary = "Check user and token in limas and update the password. ")
    public ResponseEntity<Boolean> updatePassword(@RequestBody PasswordResetDto passwordResetDto) {
        var result = false;
       
        final PasswordResetToken exisitingToken = tokenService.findByEmail(passwordResetDto.getEmail());
        if (exisitingToken == null) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            try {
                // check user is available and update user password return true
                result = passwordService.updatePassword(exisitingToken, passwordResetDto);
            } catch (LimasException e) {
                SLF4JLOGGER.error(errorMsg, e);
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            return new ResponseEntity<>(result, HttpStatus.OK);
        }
    }
}
