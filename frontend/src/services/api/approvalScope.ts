import { apiClient } from "./apiConfig";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface ApprovalScopeGroup {
  id: number;
  name: string;
  comment: string | null;
  enabled: boolean;
}

export interface ApprovalScopeProfileRole {
  id: number;
  name: string;
  value: number;
  productProfileId: number;
}

export interface ApprovalScopeProfile {
  id: number;
  name: string;
  description: string | null;
  profileRoles: ApprovalScopeProfileRole[];
}

export interface ApprovalScope {
  groups: ApprovalScopeGroup[];
  profiles: ApprovalScopeProfile[];
  /** LIMAS internal System User ID — used in place of GET /sysusers for scoped Super Users. */
  systemUserId: number | null;
  /** When true the user has unrestricted access; groups/profiles may still be populated. */
  unrestricted: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// API
// ─────────────────────────────────────────────────────────────────────────────

export const approvalScopeApi = {
  getCurrent: async (): Promise<ApprovalScope> => {
    const response = await apiClient.get<ApprovalScope>(
      "/approval-scope/current"
    );
    return response.data;
  },
};
