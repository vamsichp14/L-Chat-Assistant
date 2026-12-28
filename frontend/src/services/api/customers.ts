import { apiClient } from "./apiConfig";

// ─── Response types ───────────────────────────────────────────────────────────
// Minimal shape from GET /customer — retains only the fields required for
// the Standard License Configuration customer context display.
// The full Customer entity contains nested relationships that are not needed here.

export interface CustomerRaw {
  id: number;
  name?: string | null;
  serverHardwareId?: string | null;
  isStandard?: boolean | null;
  isHybrid?: boolean | null;
  isFullLicense?: boolean | null;
  isManipulated?: boolean | null;
}

// ─── Page view model ──────────────────────────────────────────────────────────

export interface CustomerContext {
  id: number;
  name: string;
  serverHardwareId: string | null;
  isStandard: boolean;
  isHybrid: boolean;
  isFullLicense: boolean;
  isManipulated: boolean;
}

// ─── Mapper ──────────────────────────────────────────────────────────────────

export function mapCustomerRawToContext(raw: CustomerRaw): CustomerContext {
  return {
    id: raw.id,
    name: raw.name ?? "",
    serverHardwareId: raw.serverHardwareId ?? null,
    isStandard: raw.isStandard ?? false,
    isHybrid: raw.isHybrid ?? false,
    isFullLicense: raw.isFullLicense ?? false,
    isManipulated: raw.isManipulated ?? false,
  };
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const customersApi = {
  /** GET /customer — returns all Customer records for the current user scope. */
  getAll: async (): Promise<CustomerRaw[]> => {
    const response = await apiClient.get<CustomerRaw[]>("/customer");
    return Array.isArray(response.data) ? response.data : [];
  },
};
