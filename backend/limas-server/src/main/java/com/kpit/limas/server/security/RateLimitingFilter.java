package com.kpit.limas.server.security;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * The Class RateLimitingFilter.
 */
@Component
public class RateLimitingFilter implements Filter {
    @Value("${limiter.max-requests-per-minute:30}")
    private int maxRequestsPerMinute;

    @Value("${limiter.time-window-ms:60000}")
    private long timeWindowMs;

    @Value("${limiter.stale-entry-ttl-factor:5}")
    private long staleEntryTtlFactor;

    /* ------------------------------------------------------------------- */
    /* In-memory structures */
    /* ------------------------------------------------------------------- */
    private final Map<String, AtomicInteger> requestCounts = new ConcurrentHashMap<>();
    private final Map<String, Long> lastSeen = new ConcurrentHashMap<>();

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {

        if (!(req instanceof HttpServletRequest) || !(res instanceof HttpServletResponse)) {
            chain.doFilter(req, res);
            return;
        }

        HttpServletRequest request = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;

        // Apply only to the protected API.
        if (!request.getServletPath().startsWith("/secure/limas/api/")) {
            chain.doFilter(request, response);
            return;
        }

        String clientIp = request.getRemoteAddr();

        // Initialize per-IP state if absent.
        requestCounts.computeIfAbsent(clientIp, key -> new AtomicInteger(0));
        lastSeen.computeIfAbsent(clientIp, key -> Instant.now().toEpochMilli());

        long now = Instant.now().toEpochMilli();
        long lastCheck = lastSeen.get(clientIp);

        if (now - lastCheck > timeWindowMs) {
            requestCounts.get(clientIp).set(0);
            lastSeen.put(clientIp, now);
        }

        int current = requestCounts.get(clientIp).incrementAndGet();

        int remaining = Math.max(0, maxRequestsPerMinute - current);
        response.setHeader("X-Rate-Limit-Remaining", String.valueOf(remaining));

        if (current > maxRequestsPerMinute) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Too many requests. Please try again later.\"}");
            response.flushBuffer();
            return;
        }

        chain.doFilter(request, response);
    }

    /**
     * Purge stale entries.
     */
    @Scheduled(fixedDelay = 60_000)
    public void purgeStaleEntries() {
        long now = Instant.now().toEpochMilli();
        long staleEntryTtlMs = timeWindowMs * staleEntryTtlFactor;
        requestCounts.keySet().removeIf(ip -> now - lastSeen.getOrDefault(ip, 0L) > staleEntryTtlMs);
        lastSeen.keySet().removeIf(ip -> now - lastSeen.getOrDefault(ip, 0L) > staleEntryTtlMs);
    }

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        /* no-op */
    }

    @Override
    public void destroy() {
        /* no-op */
    }
}
