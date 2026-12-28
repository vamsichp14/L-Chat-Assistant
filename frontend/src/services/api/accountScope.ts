import { apiClient } from "./apiConfig";

// ─────────────────────────────────────────────────────────────────────────────
// Lightweight types for the account-scoped APIs.
//
// These are intentionally separate from the existing Group and Profile models.
// The summary view returns only the fields documented below; the full view
// returns the complete Group / Profile entity shapes from the existing models.
// ─────────────────────────────────────────────────────────────────────────────

/** Summary Group returned by GET /account-scope/usergroups?view=summary */
export interface AccountGroupSummary {
  id: number;
  name: string;
  parentId: number | null;
  childIds: number[];
}

/** A single Profile Role within an account-scoped summary Profile. */
export interface AccountProfileRole {
  id: number;
  name: string;
  value: number;
}

/** Summary Profile returned by GET /account-scope/profiles?view=summary */
export interface AccountProfileSummary {
  id: number;
  name: string;
  profileRoles: AccountProfileRole[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Full-view types re-export the existing domain models so callers of the
// full-view hooks receive the same shapes they expect today.
// ─────────────────────────────────────────────────────────────────────────────

import type { Group } from "@/models/usermodel";
import type { Profile } from "@/models/apimodel";

export type AccountGroupFull = Group;
export type AccountProfileFull = Profile;

// ─────────────────────────────────────────────────────────────────────────────
// API
// ─────────────────────────────────────────────────────────────────────────────

export const accountScopeApi = {
  /** GET /account-scope/usergroups?view=summary */
  getUserGroupsSummary: async (): Promise<AccountGroupSummary[]> => {
    const response = await apiClient.get<AccountGroupSummary[]>(
      "/account-scope/usergroups",
      { params: { view: "summary" } }
    );
    return response.data;
  },

  /** GET /account-scope/usergroups?view=full */
  getUserGroupsFull: async (): Promise<AccountGroupFull[]> => {
    const response = await apiClient.get<AccountGroupFull[]>(
      "/account-scope/usergroups",
      { params: { view: "full" } }
    );
    return response.data;
  },

  /** GET /account-scope/profiles?view=summary */
  getProfilesSummary: async (): Promise<AccountProfileSummary[]> => {
    const response = await apiClient.get<AccountProfileSummary[]>(
      "/account-scope/profiles",
      { params: { view: "summary" } }
    );
    return response.data;
  },

  /** GET /account-scope/profiles?view=full */
  getProfilesFull: async (): Promise<AccountProfileFull[]> => {
    const response = await apiClient.get<AccountProfileFull[]>(
      "/account-scope/profiles",
      { params: { view: "full" } }
    );
    return response.data;
  },
};