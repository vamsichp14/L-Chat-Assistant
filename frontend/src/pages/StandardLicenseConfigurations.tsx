import { useState, memo, useMemo } from "react";
import { Info, KeyRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  useStandardLicenseConfigurations,
  type StandardLicenseConfigView,
} from "@/hooks/useStandardLicenseConfigurations";
import { useThemeStore } from "@/stores/themeStore";


// ─── API-binding status ───────────────────────────────────────────────────────
/*
 *  1.  [bound]   Load Standard License Configuration records  — GET /slconfig
 *  2.  [bound]   Product Profile name
 *  3.  [bound]   Profile Role name
 *  4.  [bound]   Number of licenses
 *  5.  [bound]   Maintenance date
 *  6.  [bound]   Expiration date
 *  7.  [bound]   Associated features (from ProfileAuthorization graph)
 *  8.  [bound]   Feature version
 *  9.  [bound]   Access level
 *  10. [bound]   POST /slconfig — Create Standard License (ServerLicensing page)
 *  11. [bound]   Retry calls refetch()
 *
 *  Out of scope for Phase 2A:
 *  - PUT / DELETE /slconfig
 *  - Details dialog
 *  - Feature expansion
 *  - Filters / Search / Pagination
 */

// ─── Date helper ──────────────────────────────────────────────────────────────

function formatDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── License card ─────────────────────────────────────────────────────────────

interface StandardLicenseCardProps {
  license: StandardLicenseConfigView;
  isDark: boolean;
}

function StandardLicenseCard({
  license,
  isDark,
}: StandardLicenseCardProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  const firstFeature = useMemo(() => license.features[0] ?? null, [license.features]);
  const hiddenCount = useMemo(() => Math.max(0, license.features.length - 1), [license.features]);

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-lg border shadow-sm bg-card transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-[rgba(168,230,0,0.08)] hover:shadow-md"
      style={{ borderColor: isDark ? "#6B7280" : "#1F2937" }}
    >
      {/* Primary accent line */}
      <div className="h-[3px] w-full shrink-0" style={{ backgroundColor: "#A8E600" }} />

      {/* Header row */}
      <div className="flex min-w-0 items-center justify-between gap-3 bg-primary/[0.03] px-3.5 pb-3 pt-3">
        <p
          className="min-w-0 text-sm font-semibold leading-5"
          style={{ color: isDark ? "#F3F4F6" : "#111827" }}
          title={license.productProfileName}
        >
          {license.productProfileName || "—"}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          {license.profileRoleName && (
            <Badge
              variant="outline"
              className="h-5 w-fit shrink-0 px-2 text-[11px] font-semibold"
              style={isDark
                ? { borderColor: "rgba(196,181,253,0.70)", backgroundColor: "rgba(109,69,217,0.35)", color: "#EDE9FE" }
                : { borderColor: "rgba(109,69,217,0.28)", backgroundColor: "rgba(109,69,217,0.08)", color: "#4C2AAE" }
              }
            >
              {license.profileRoleName}
            </Badge>
          )}

          {firstFeature !== null && (
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-expanded={detailsOpen}
                    aria-label={detailsOpen ? "Hide feature details" : "Show feature details"}
                    onClick={() => {
                      setDetailsOpen((prev) => !prev);
                    }}
                    className={cn(
                      "h-6 w-6 shrink-0 rounded-full border transition-colors duration-150",
                      detailsOpen
                        ? "bg-violet-500/10 text-violet-300 hover:bg-violet-500/20 hover:text-violet-200"
                        : "hover:bg-primary/15 hover:text-foreground"
                    )}
                    style={detailsOpen
                      ? {}
                      : isDark
                        ? { borderColor: "rgba(196,181,253,0.65)", backgroundColor: "rgba(109,69,217,0.30)", color: "#C4B5FD" }
                        : { borderColor: "rgba(109,69,217,0.45)", backgroundColor: "rgba(109,69,217,0.10)", color: "#6D45D9" }
                    }
                  >
                    <Info className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  {detailsOpen ? "Hide feature details" : "Show feature details"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col space-y-2.5 px-3.5 pb-3.5 pt-2">
        {/* License count row */}
        <div className="flex items-center justify-between rounded-md border px-3 py-2 transition-colors duration-150"
          style={isDark
            ? { borderColor: "rgba(196,181,253,0.75)", backgroundColor: "rgba(109,69,217,0.38)" }
            : { borderColor: "rgba(109,69,217,0.35)", backgroundColor: "rgba(109,69,217,0.10)" }
          }>
          <span className="text-xs font-medium" style={{ color: isDark ? "#DDD6FE" : "#4C2AAE" }}>Licenses</span>
          <span className="text-base font-bold" style={{ color: isDark ? "#FFFFFF" : "#6D45D9" }}>
            {license.numberOfLicenses}
          </span>
        </div>

        {/* Feature details panel — shown only when the ⓘ icon is toggled on */}
        {detailsOpen && firstFeature !== null && (
          <div className="rounded-md border border-l-2 p-3" style={{ borderColor: isDark ? "rgba(196,181,253,0.65)" : "rgba(109,69,217,0.55)", backgroundColor: isDark ? "rgba(109,69,217,0.28)" : "rgba(109,69,217,0.08)" }}>
            <div className="space-y-2">
              {/* Version */}
              {firstFeature.version && (
                <div className="grid grid-cols-[1fr_auto] items-center gap-3">
                  <span className="min-w-0 truncate text-xs font-medium" style={{ color: isDark ? "#D1D5DB" : "#4B5563" }}>Version</span>
                  <span className="text-xs font-semibold" style={{ color: isDark ? "#F3F4F6" : "#111827" }}>
                    {firstFeature.version}
                  </span>
                </div>
              )}

              {/* Access Level */}
              <div className="grid grid-cols-[1fr_auto] items-center gap-3">
                <span className="min-w-0 truncate text-xs font-medium" style={{ color: isDark ? "#D1D5DB" : "#4B5563" }}>Access Level</span>
                <Badge
                  variant="outline"
                  className="h-5 shrink-0 px-2 text-[10px] font-semibold"
                  style={{ borderColor: "rgba(109,69,217,0.45)", backgroundColor: "rgba(109,69,217,0.12)", color: isDark ? "#F3F4F6" : "#111827" }}
                >
                  {firstFeature.accessLevel}
                </Badge>
              </div>

              {/* Child features — flat, no indentation, no divider */}
              {firstFeature.children.map((child) => (
                <div key={child.id} className="grid grid-cols-[1fr_auto] items-center gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium" style={{ color: isDark ? "#F3F4F6" : "#111827" }}>{child.name}</p>
                    {child.version && (
                      <p className="text-[11px] font-medium" style={{ color: isDark ? "#D1D5DB" : "#4B5563" }}>{child.version}</p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className="h-5 shrink-0 px-2 text-[10px] font-semibold"
                    style={{ borderColor: "rgba(109,69,217,0.45)", backgroundColor: "rgba(109,69,217,0.12)", color: isDark ? "#F3F4F6" : "#111827" }}
                  >
                    {child.accessLevel}
                  </Badge>
                </div>
              ))}

              {hiddenCount > 0 && (
                <p className="text-[11px] font-medium" style={{ color: isDark ? "#D1D5DB" : "#4B5563" }}>
                  +{hiddenCount} more {hiddenCount === 1 ? "feature" : "features"}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Date row */}
        <div className="grid grid-cols-2 gap-3 border-t pt-2.5" style={{ borderColor: isDark ? "#4B5563" : "#D1D5DB" }}>
          <div className="min-w-0">
            <p className="text-[11px] font-medium" style={{ color: isDark ? "#D1D5DB" : "#4B5563" }}>Maintenance</p>
            <p className="truncate text-xs font-semibold" style={{ color: isDark ? "#F3F4F6" : "#111827" }}>
              {formatDate(license.maintenanceDate) || "Not set"}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium" style={{ color: isDark ? "#D1D5DB" : "#4B5563" }}>Expiration</p>
            <p className="truncate text-xs font-semibold" style={{ color: isDark ? "#F3F4F6" : "#111827" }}>
              {formatDate(license.expirationDate) || "Not set"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const MemoizedStandardLicenseCard = memo(StandardLicenseCard);

// ─── Page ─────────────────────────────────────────────────────────────────────

const StandardLicenseConfigurations = () => {
  const isDark = useThemeStore((state) => state.theme) === "dark";
  const { data = [], isLoading, isError, refetch } =
    useStandardLicenseConfigurations();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2"
          style={isDark
            ? { backgroundColor: "rgba(168,230,0,0.20)", borderColor: "rgba(132,204,22,0.70)", color: "#A8E600" }
            : { backgroundColor: "rgba(168,230,0,0.20)", borderColor: "rgba(132,204,22,0.70)", color: "#65A30D" }
          }
        >
          <KeyRound className="h-5 w-5" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-foreground">
            Standard License Configurations
          </h1>

          {/* Customer context — fetched for access control; not displayed in the header */}
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-[220px] w-full rounded-lg" />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-medium text-foreground">
              Unable to load Standard License Configurations.
            </p>
            <p className="text-sm text-black dark:text-white">
              Try loading the page again.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !isError && data.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <KeyRound className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm font-medium text-foreground">
              No Standard License Configurations
            </p>
            <p className="mt-1 text-sm text-black dark:text-white">
              No standard license configurations are currently available.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Loaded state */}
      {!isLoading && !isError && data.length > 0 && (
        <>
          {/* Section header */}
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-foreground">
              Standard License Configurations
            </h2>
            <Badge
              variant="outline"
              className="font-semibold"
              style={isDark
                ? { borderColor: "#A8E600", backgroundColor: "rgba(168,230,0,0.70)", color: "#111111" }
                : { borderColor: "rgba(132,204,22,0.70)", backgroundColor: "rgba(168,230,0,0.22)", color: "#111111" }
              }
            >
              {data.length}{" "}
              {data.length === 1 ? "configuration" : "configurations"}
            </Badge>
          </div>

          {/* Card grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((license) => (
              <MemoizedStandardLicenseCard
                key={license.id}
                license={license}
                isDark={isDark}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default StandardLicenseConfigurations;