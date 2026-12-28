package com.kpit.limas.service.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Represents a standard error response payload.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class LimasErrorResponse {

    /** HTTP status code (e.g., 500). */
    private int status;

    /** Short, human-readable error description. */
    private String message;

    /** Optional field that can hold a more detailed description or stack trace. */
    private String details;
}
