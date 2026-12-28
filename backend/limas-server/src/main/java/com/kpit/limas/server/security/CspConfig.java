package com.kpit.limas.server.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.web.header.writers.ContentSecurityPolicyHeaderWriter;

/**
 * Central place where the CSP string lives. You can inject it wherever you need
 * it.
 */
@Configuration
public class CspConfig {

    /**
     * Content security policy.
     *
     * @return the string
     */
    @Bean
    public String contentSecurityPolicy() {
        return "default-src 'self'; "
                + "script-src 'self' https://cdn.jsdelivr.net 'nonce-%{nonce}'; "
                + "style-src  'self' 'unsafe-inline'; "
                + "img-src    'self' data:; "
                + "font-src   'self' https://fonts.gstatic.com; "
                + "object-src 'none'; "
                + "frame-ancestors 'none'; "
                + "report-uri /csp-report";
    }

    /**
     * Helper writer that Spring Security can plug into the header chain.
     */
    @Bean
    public ContentSecurityPolicyHeaderWriter cspHeaderWriter(String contentSecurityPolicy) {
        // `setReportOnly(false)` means the policy is enforced.
        // Change to `true` while you are in “report only” mode.
        var writer = new ContentSecurityPolicyHeaderWriter(contentSecurityPolicy);
        writer.setReportOnly(false);
        return writer;
    }
}