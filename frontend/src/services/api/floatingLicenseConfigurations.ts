import { apiClient } from "./apiConfig";

// ─── API ──────────────────────────────────────────────────────────────────────
//
// Admin-scoped Floating License Configuration operations used by the
// ServerLicensing page (Delete Floating License).
//
// Distinct from floatingLicenseConfigsApi (src/services/api/floatingLicenseConfigs.ts),
// which backs the FloatingLicenseConfigurations page and its
// DELETE /flconfig/{systemUserName}/{id} endpoint. Do not conflate the two —
// removeAdmin() below targets a different, ID-only admin endpoint.

export const floatingLicenseConfigurationsApi = {
  /**
   * DELETE /flconfig/admin/{floatingLicenseId} — deletes an existing Floating
   * License Configuration by its persisted ID.
   *
   * No request body is sent. Expects HTTP 200 on success.
   * Throws for 403, other failures, and network errors — the caller decides
   * how to surface the error; caches must not be invalidated on failure.
   */
  removeAdmin: (id: number) => {
    return apiClient.delete(`/flconfig/admin/${id}`);
  },
};
