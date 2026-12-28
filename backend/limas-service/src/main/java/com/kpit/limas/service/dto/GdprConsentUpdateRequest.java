package com.kpit.limas.service.dto;

import com.kpit.limas.dao.entity.GdprConsentStatus;

/**
 * Minimal request body for {@code PUT /users/{id}/gdpr}.
 */
public class GdprConsentUpdateRequest {

    private GdprConsentStatus status;
    private String comments;

    public GdprConsentStatus getStatus() {
        return status;
    }

    public void setStatus(GdprConsentStatus status) {
        this.status = status;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }
}