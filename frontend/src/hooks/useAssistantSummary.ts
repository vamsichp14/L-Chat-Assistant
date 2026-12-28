import { useQuery } from "@tanstack/react-query";
import { assistantApi } from "@/services/api/assistant";
import { useAuthStore } from "@/stores/authStore";

/**
 * Small TanStack Query cache for read-only assistant summary metrics.
 * Scoped by the active user's role key so caches never bleed across roles.
 */
export function useAssistantSummary() {
  const roles = useAuthStore((state) => state.roles);
  const rolesKey = roles.slice().sort().join(",");

  return useQuery({
    queryKey: ["assistant", "summary", rolesKey],
    queryFn: () => assistantApi.getSummary(),
    enabled: false,
    staleTime: 30_000,
    gcTime: 60_000,
    retry: 0,
  });
}
