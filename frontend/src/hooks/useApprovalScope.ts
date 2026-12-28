import { useQuery } from "@tanstack/react-query";
import { approvalScopeApi, type ApprovalScope } from "@/services/api/approvalScope";
import { useAuthStore } from "@/stores/authStore";

// ─────────────────────────────────────────────────────────────────────────────
// Query Key Factory
// ─────────────────────────────────────────────────────────────────────────────

export const approvalScopeQueryKeys = {
  current: (preferredUsername: string) =>
    ["approval-scope", "current", preferredUsername] as const,
};

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export function useApprovalScope() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const preferredUsername = useAuthStore((s) => s.user?.username ?? "");

  return useQuery<ApprovalScope, Error>({
    queryKey: approvalScopeQueryKeys.current(preferredUsername),

    queryFn: () => approvalScopeApi.getCurrent(),

    enabled: isAuthenticated && preferredUsername.length > 0,

    staleTime: 2 * 60 * 1000,

    refetchOnMount: false,

    refetchOnWindowFocus: false,

    retry: (failureCount, error) => {
      const status = (error as any)?.response?.status;
      if (status === 401 || status === 403) {
        return false;
      }
      return failureCount < 1;
    },
  });
}
