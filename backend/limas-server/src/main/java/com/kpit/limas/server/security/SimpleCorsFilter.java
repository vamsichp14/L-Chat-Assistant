
package com.kpit.limas.server.security;

import com.kpit.limas.server.elasticsearch.ElasticSearchInterceptor;
import com.kpit.limas.server.elasticsearch.MultiReadHttpServletRequest;
import com.kpit.limas.server.elasticsearch.ResponseWrapper;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;

/**
 * The Class SimpleCORSFilter.
 */
@Component @SuppressFBWarnings(value = { "SERVLET_HEADER",
        "PERMISSIVE_CORS" }, justification = "CORS handling is restricted to the configured allowlist and rejects unknown origins")
public class SimpleCorsFilter implements Filter {

    /** The Constant LOGGER. */
    private static final Logger LOGGER = LoggerFactory.getLogger(SimpleCorsFilter.class);
    private static final String INVALID_REQUEST_RESPONSE = "Invalid request or response type";

    /** The option. */
    private static final String OPTION = "OPTIONS";

    /** The allowed origins. */
    private final Set<String> allowedOrigins = new HashSet<>();

    /** The domain name. */
    @Value("#{'${domain.name:}'.split(',')}")
    private List<String> domainNames;

    /** The elastic search interceptor. */
    @Autowired
    private ElasticSearchInterceptor elasticSearchInterceptor;

    /**
     * Inits the.
     */
    @PostConstruct
    public void init() {
        if (domainNames != null && !domainNames.isEmpty()) {
            domainNames.stream().map(String::trim).filter(name -> !name.isBlank()).forEach(allowedOrigins::add);
        }
    }

    /**
     * Inits the.
     *
     * @param filterConfig the filter config
     * @throws ServletException the servlet exception
     */
    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // Auto-generated method stub
    }

    /**
     * Do filter.
     *
     * @param request the request
     * @param response the response
     * @param filterChain the filter chain
     * @throws ServletException the servlet exception
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public void doFilter(final ServletRequest request, final ServletResponse response, final FilterChain filterChain) throws ServletException, IOException {
        // Check if request and response are instances of HttpServletRequest and
        // HttpServletResponse
        if (!(request instanceof HttpServletRequest) || !(response instanceof HttpServletResponse)) {
            throw new ServletException(INVALID_REQUEST_RESPONSE + ": " + request.getClass().getName() + ", " + response.getClass().getName());
        }

        final HttpServletRequest req = (HttpServletRequest) request;
        final HttpServletResponse res = (HttpServletResponse) response;

        // Handle CORS headers
        handleCorsHeaders(req, res);

        // If this is a CORS pre‑flight request we are done – no further processing.
        if (OPTION.equalsIgnoreCase(req.getMethod())) {
            // According to the spec a 200 (or 204) with the CORS headers is sufficient.
            res.setStatus(HttpServletResponse.SC_OK);
            return;
        }

        // Create a multi-read HTTP request
        MultiReadHttpServletRequest multiReadHttpServletRequest = new MultiReadHttpServletRequest(req);

        // Check if Elasticsearch analytics is enabled
        var props = elasticSearchInterceptor.getElasticSearchProperties();
        final boolean elasticSearchAnalyticsSwitch = "true".equals(props.getProperty("analytics.switch"));

        // Create an HTTP request Elasticsearch object if analytics is enabled
        if (elasticSearchAnalyticsSwitch) {
            elasticSearchInterceptor.createHttpRequestElasticSearchObject(multiReadHttpServletRequest);
        }

        // Create a response wrapper
        var responseWrapper = new ResponseWrapper(res);

        try {
            // Call the filter chain
            filterChain.doFilter(multiReadHttpServletRequest, responseWrapper);
        } finally {
            try {
                // Create an HTTP response Elasticsearch object if analytics is enabled
                if (elasticSearchAnalyticsSwitch) {
                    elasticSearchInterceptor.createHttpResponseElasticSearchObject(responseWrapper, multiReadHttpServletRequest);
                }

                // Flush the response buffer
                responseWrapper.flushBuffer();
            } catch (IOException e) {
                LOGGER.error("Error flushing buffer", e);
                // Consider propagating the exception or taking alternative actions
            }
        }
    }

    /**
     * Handle cors headers.
     *
     * @param req the req
     * @param res the res
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private void handleCorsHeaders(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String originHeader = req.getHeader(HttpHeaders.ORIGIN); // "Origin" header

        // Only process CORS if an Origin header is present
        if (originHeader != null && !originHeader.isBlank()) {
            // Check if origin is in the whitelist (if whitelist is configured)
            if (allowedOrigins.size() > 0) {
                if (!allowedOrigins.contains(originHeader)) {
                    // Origin present but not allowed → reject early
                    LOGGER.warn("CORS request from unauthorized origin: {}", originHeader);
                    res.sendError(HttpServletResponse.SC_FORBIDDEN, "Forbidden origin");
                    return;
                }
                // Origin is allowed → echo it back (required when credentials are used)
                res.setHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, originHeader);
                res.setHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true");
            } else {
                // No whitelist configured → log warning and reject to enforce configuration
                LOGGER.warn("No allowed origins configured. CORS request from {} is rejected.", originHeader);
                res.sendError(HttpServletResponse.SC_FORBIDDEN, "CORS not configured");
                return;
            }
        }
        // If no Origin header, no CORS response headers are added

        // Define which request‑headers the client may send
        res.setHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS, "Authorization, Content-Type, X-Requested-With, Accept, Origin, Cache-Control");

        // Define which HTTP methods are allowed
        res.setHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, PUT, DELETE, OPTIONS, PATCH");

        // How long the pre‑flight result can be cached (seconds)
        res.setHeader(HttpHeaders.ACCESS_CONTROL_MAX_AGE, "1800");
    }

    /**
     * Destroy.
     */
    @Override
    public void destroy() {
        // Auto-generated method stub
    }
}
