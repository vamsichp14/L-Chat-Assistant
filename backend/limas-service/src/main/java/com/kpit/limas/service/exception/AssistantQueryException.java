package com.kpit.limas.service.exception;

import org.springframework.http.HttpStatus;

/**
 * Lightweight exception used by the read-only Assistant endpoints to map
 * lookup outcomes to explicit HTTP status codes (400, 404, 409) without
 * leaking stack traces or unrelated records.
 */
public class AssistantQueryException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    private final HttpStatus status;
    private final String code;

    public AssistantQueryException(final HttpStatus status, final String code, final String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }
}
