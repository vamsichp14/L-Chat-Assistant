import { useQuery } from "@tanstack/react-query";
import {
  accountScopeApi,
  type AccountProfileSummary,
  type AccountProfileFull,
} from "@/services/api/accountScope";

// ─────────────────────────────────────────────────────────────────────────────
// Options
// ─────────────────────────────────────────────────────────────────────────────

interface UseAccountScopeProfilesOptions {
  enabled?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Summary hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetches the current account's scoped Product Profiles from
 * GET /account-scope/profiles?view=summary.
 *
 * Returns a lightweight AccountProfileSummary[] with id, name, and
 * profileRoles (id, name, value). Suitable for profile selectors,
 * filter dropdowns, role pickers, and any consumer that needs profile
 * identity plus role information.
 *
 * Independent query key — does NOT share the ["profiles", ...] cache with
 * useProfiles().
 */
export const useAccountScopeProfilesSummary = (
  options?: UseAccountScopeProfilesOptions
) => {
  return useQuery({
    queryKey: ["accountScope", "profiles", "summary"],
    queryFn: () => accountScopeApi.getProfilesSummary(),
    staleTime: 30_000,
    refetchOnMount: false,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Full hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetches the current account's scoped Product Profiles from
 * GET /account-scope/profiles?view=full.
 *
 * Returns the complete Profile[] shape for pages that need features,
 * profileAuthorizations, profileRoles, floatingLicenseConfig and all
 * ProductProfile entity fields.
 *
 * Independent query key — does NOT share the ["profiles", ...] cache with
 * useProfiles().
 */
export const useAccountScopeProfilesFull = (
  options?: UseAccountScopeProfilesOptions
) => {
  return useQuery({
    queryKey: ["accountScope", "profiles", "full"],
    queryFn: () => accountScopeApi.getProfilesFull(),
    structuralSharing: false,
    staleTime: 30_000,
    refetchOnMount: false,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
};