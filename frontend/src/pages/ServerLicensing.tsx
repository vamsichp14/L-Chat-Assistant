import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  Building2,
  Check,
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  FilePlus2,
  HardDrive,
  Pencil,
  Plus,
  Search,
  Server,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import {
  useServerLicenses,
  useRawServerLicenses,
  type ServerLicenseConfigView,
  type ServerLicenseGroupView,
  type ServerType,
  SERVER_LICENSES_QUERY_KEY,
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";
import { useServerLicenseSystemUser, serverLicenseSystemUserQueryKey } from "@/hooks/useServerLicenseSystemUser";
import { useUpdateCustomerConfig } from "@/hooks/useUpdateCustomerConfig";
import { useCreateCustomerConfig } from "@/hooks/useCreateCustomerConfig";
import { useDeleteCustomerConfig } from "@/hooks/useDeleteCustomerConfig";
import { useProfiles } from "@/hooks/useProfiles";
import { useCreateStandardLicenseConfig } from "@/hooks/useCreateStandardLicenseConfig";
import { useDeleteStandardLicenseConfig } from "@/hooks/useDeleteStandardLicenseConfig";
import { useDeleteFloatingLicenseConfigAdmin } from "@/hooks/useDeleteFloatingLicenseConfig";
import { useUpdateUserGroup } from "@/hooks/useUpdateUserGroup";
import { useUserGroups } from "@/hooks/useUserGroups";
import { useSystemUsers, useCreateSystemUser, useUpdateSystemUser, useDeleteSystemUser, systemUserQueryKeys } from "@/hooks/useSystemUsers";

import { userGroupsApi } from "@/services/api/userGroups";
import { serverLicensesApi } from "@/services/api/serverLicenses";
import { systemUsersApi } from "@/services/api/systemUsers";
import { floatingLicenseConfigsApi } from "@/services/api/floatingLicenseConfigs";
import { useAuthStore } from "@/stores/authStore";
import type { CustomerConfigGroupRaw, StandardLicenseConfigRaw } from "@/services/api/serverLicenses";
import type { Group, SystemUser } from "@/models/usermodel";
import type { Profile, ProfileRole } from "@/models/apimodel";
// ─── Local types ──────────────────────────────────────────────────────────────

type LicenseCategory = "standard" | "floating";

type DialogKind =
  | "delete-config"
  | "bulk-delete"
  | null;

interface CategoryConfig {
  label: string;
  createLabel: string;
  emptyTitle: string;
  emptyDescription: string;
}

const CATEGORY_CONFIG: Record<LicenseCategory, CategoryConfig> = {
  standard: {
    label: "Standard Licenses",
    createLabel: "Create Standard License",
    emptyTitle: "No Standard Licenses",
    emptyDescription: "No Standard License configurations are assigned to this server.",
  },
  floating: {
    label: "Floating Licenses",
    createLabel: "Create Floating License",
    emptyTitle: "No Floating Licenses",
    emptyDescription: "No Floating License configurations are assigned to this group.",
  },
};

const CATEGORY_ORDER: LicenseCategory[] = ["standard", "floating"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function licenseCountLabel(count: number): string {
  return count === 1 ? "1 license" : `${count} licenses`;
}

// ─── License card ─────────────────────────────────────────────────────────────

interface ServerLicenseCardProps {
  license: ServerLicenseConfigView;
  groups: ServerLicenseGroupView[];
  onEdit?: (e: React.MouseEvent | React.KeyboardEvent) => void;
  onDelete?: (e: React.MouseEvent | React.KeyboardEvent) => void;
  isEditing?: boolean;
}

function ServerLicenseCard({ license, groups, onEdit, onDelete, isEditing = false }: ServerLicenseCardProps) {
  // Resolve the Group from the existing group relation (license.groupId +
  // the already-loaded groups list) — never from page-level selected-group
  // state, and never via an extra API call.
  const groupName =
    license.groupId !== null
      ? (groups.find((g) => g.id === license.groupId)?.name ?? null)
      : null;

  // Standard License configs are never group-scoped (groupId is always null)
  // — always "Not assigned". Floating shows its resolved name, or "Not
  // assigned" when the Group cannot be resolved from already-loaded data.
  const groupDisplay =
    license.kind === "floating" ? (groupName ?? "Not assigned") : "Not assigned";

  const maintenanceDisplay = formatDate(license.maintenanceDate) || "Not set";
  const expirationDisplay = formatDate(license.expirationDate) || "Not set";
  const isStandard = license.kind === "standard";

  // ── Floating card: compact four-row layout ──────────────────────────────
  if (!isStandard) {
    return (
      <Card className={cn(
        "flex h-full min-h-0 flex-col transition-shadow hover:shadow-md",
        isEditing && "ring-2 ring-inset ring-primary"
      )}>
        {isEditing && (
          <span className="sr-only">Currently editing this license configuration</span>
        )}
        <CardContent className="flex flex-col gap-2 px-3 pb-3 pt-3">
          {/* Row 1: badge + product profile + action buttons */}
          <div className="flex flex-col gap-1">
            <div className="flex items-start justify-between gap-1">
              <span className="inline-flex h-5 w-fit items-center rounded border-0 bg-primary px-2 text-[10px] font-bold text-black shadow-none">
                Floating License
              </span>
              {(onEdit || onDelete) && (
                <div className="flex shrink-0 items-center gap-0.5">
                  {onEdit && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Edit Floating License"
                            className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                            onClick={onEdit}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top"><p>Edit Floating License</p></TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  {onDelete && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Delete Floating License"
                            className="flex h-6 w-6 items-center justify-center rounded text-red-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive dark:text-destructive dark:hover:bg-destructive/10"
                            onClick={onDelete}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top"><p>Delete Floating License</p></TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>
              )}
            </div>
            <CardTitle className="line-clamp-2 break-words text-[14px] font-semibold leading-5 text-foreground">
              {license.productProfile || (
                <span className="italic text-black dark:text-white">No profile</span>
              )}
            </CardTitle>
          </div>

          {/* Row 2: two-column metadata grid — row 1: Profile Role / Group, row 2: Licenses / Max Checkout */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <div className="min-w-0">
              <p className="text-[10px] font-medium leading-3 text-black dark:text-white">Profile Role</p>
              <p className="mt-0.5 truncate text-[12px] font-semibold leading-4 text-slate-900 dark:text-slate-50" title={license.profileRole || undefined}>
                {license.profileRole || "—"}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium leading-3 text-black dark:text-white">Group</p>
              <p className="mt-0.5 flex items-center gap-0.5 truncate text-[12px] font-semibold leading-4 text-slate-900 dark:text-slate-50" title={groupDisplay}>
                <Building2 className="h-2.5 w-2.5 shrink-0 text-muted-foreground" />
                {groupDisplay}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium leading-3 text-black dark:text-white">Licenses</p>
              <p className="mt-0.5 text-[12px] font-semibold leading-4 text-slate-900 dark:text-slate-50">
                {license.numberOfLicenses}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium leading-3 text-black dark:text-white">Max Checkout</p>
              <p className="mt-0.5 text-[12px] font-semibold leading-4 text-slate-900 dark:text-slate-50">
                {license.maxCheckoutTimeInHours === null ? "N/A" : `${license.maxCheckoutTimeInHours}h`}
              </p>
            </div>
          </div>

          {/* Row 3: checkout status badge */}
          {license.availableForCheckout !== null && (
            <span
              className={cn(
                "inline-flex h-4 w-fit items-center rounded px-1.5 text-[10px] font-medium",
                license.availableForCheckout
                  ? "border border-lime-400 bg-lime-100 text-lime-900 dark:border-transparent dark:bg-primary/20 dark:text-primary"
                  : "bg-slate-100 text-black dark:bg-slate-800 dark:text-white"
              )}
            >
              {license.availableForCheckout ? "Available for checkout" : "Checkout unavailable"}
            </span>
          )}

          {/* Row 4: dates */}
          <div className="grid grid-cols-2 gap-x-3">
            <div>
              <p className="text-[10px] font-medium leading-3 text-black dark:text-white">Maintenance</p>
              <p className={cn("mt-0.5 text-[12px] leading-4", maintenanceDisplay === "Not set" ? "font-medium text-black dark:text-white" : "font-semibold text-slate-900 dark:text-slate-50")}>
                {maintenanceDisplay}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium leading-3 text-black dark:text-white">Expiration</p>
              <p className={cn("mt-0.5 text-[12px] leading-4", expirationDisplay === "Not set" ? "font-medium text-black dark:text-white" : "font-semibold text-slate-900 dark:text-slate-50")}>
                {expirationDisplay}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ── Standard card: original layout unchanged ─────────────────────────────
  return (
    <Card className={cn(
      "flex h-full min-h-0 flex-col transition-shadow hover:shadow-md",
      isEditing && "ring-2 ring-inset ring-primary"
    )}>
      {isEditing && (
        <span className="sr-only">Currently editing this license configuration</span>
      )}
      <CardContent className="flex flex-col space-y-2 px-3.5 pb-3 pt-3">
        {/* Kind badge + action buttons */}
        <div className="flex items-center justify-between gap-1">
          <span className="inline-flex h-6 w-fit items-center rounded-md border-0 bg-primary px-2.5 text-xs font-bold text-black shadow-none">
            Standard License
          </span>
          {(onEdit || onDelete) && (
            <div className="flex shrink-0 items-center gap-0.5">
              {onEdit && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="Edit Standard License"
                        className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                        onClick={onEdit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top"><p>Edit Standard License</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              {onDelete && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label="Delete Standard License"
                        className="flex h-6 w-6 items-center justify-center rounded text-red-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive dark:text-destructive dark:hover:bg-destructive/10"
                        onClick={onDelete}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top"><p>Delete Standard License</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          )}
        </div>

        {/* Identity */}
        <div className="space-y-1.5">
          <CardTitle className="line-clamp-2 break-words text-[15px] font-semibold leading-5 text-foreground">
            {license.productProfile || (
              <span className="italic text-black dark:text-white">No profile</span>
            )}
          </CardTitle>

          {/* Compact metadata: Profile Role — full width */}
          <div className="min-w-0">
            <p className="text-[11px] font-medium leading-4 text-black dark:text-white">
              Profile Role
            </p>
            <p
              className="mt-0.5 truncate text-[13px] font-semibold leading-5 text-slate-950 dark:text-slate-50"
              title={license.profileRole || undefined}
            >
              {license.profileRole || "—"}
            </p>
          </div>
        </div>

        {/* Capacity */}
        <div className="rounded-md bg-sky-100 px-2.5 py-1.5 dark:bg-sky-950/50">
          <p className="text-[11px] font-medium leading-4 text-black dark:text-white">
            Licenses
          </p>
          <p className="mt-0.5 text-base font-semibold leading-5 text-slate-950 dark:text-slate-50">
            {license.numberOfLicenses}
          </p>
        </div>

        {/* Checkout availability (floating only — never shown for standard) */}
        {license.kind === "floating" && license.availableForCheckout !== null && (
          <span
            className={cn(
              "inline-flex h-5 w-fit items-center rounded-md px-2 text-[11px] font-medium",
              license.availableForCheckout
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                : "bg-slate-100 text-black dark:bg-slate-800 dark:text-white"
            )}
          >
            {license.availableForCheckout
              ? "Available for checkout"
              : "Checkout unavailable"}
          </span>
        )}

        {/* Dates */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <p className="text-[11px] font-medium leading-4 text-black dark:text-white">
              Maintenance
            </p>
            <p
              className={cn(
                "mt-0.5 text-[13px] leading-5",
                maintenanceDisplay === "Not set"
                  ? "font-medium text-black dark:text-white"
                  : "font-semibold text-slate-950 dark:text-slate-50"
              )}
            >
              {maintenanceDisplay}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium leading-4 text-black dark:text-white">
              Expiration
            </p>
            <p
              className={cn(
                "mt-0.5 text-[13px] leading-5",
                expirationDisplay === "Not set"
                  ? "font-medium text-black dark:text-white"
                  : "font-semibold text-slate-950 dark:text-slate-50"
              )}
            >
              {expirationDisplay}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Page skeleton ─────────────────────────────────────────────────────────────

function ServerLicensePageSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-72 rounded-lg" />
      <Skeleton className="h-24 w-full rounded-lg" />
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Skeleton className="h-80 w-full rounded-lg" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Module-level helpers ──────────────────────────────────────────────────────

/**
 * Convert any license date value to YYYY-MM-DD for filter comparison.
 * Handles ISO strings and epoch-ms numbers. Uses local time to match toInputDate.
 * Defined at module level so it is never re-created on every render.
 */
function toLicenseInputDate(value: string | null | undefined): string {
  if (!value) return "";
  const num = Number(value);
  const d = Number.isFinite(num) && !value.includes("-")
    ? new Date(num)
    : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

/** Apply profile, expiration, and maintenance date filters to a license list. */
function filterLicenses(
  licenses: ServerLicenseConfigView[],
  filterProfileIds: ReadonlySet<number>,
  filterExpirationDate: string,
  filterMaintenanceDate: string,
): ServerLicenseConfigView[] {
  const hasProfile = filterProfileIds.size > 0;
  const hasDate = filterExpirationDate !== "" || filterMaintenanceDate !== "";
  if (!hasProfile && !hasDate) return licenses;
  return licenses.filter((l) => {
    if (hasProfile) {
      if (l.productProfileId === null || !filterProfileIds.has(l.productProfileId)) return false;
    }
    if (filterExpirationDate !== "") {
      if (toLicenseInputDate(l.expirationDate) !== filterExpirationDate) return false;
    }
    if (filterMaintenanceDate !== "") {
      if (toLicenseInputDate(l.maintenanceDate) !== filterMaintenanceDate) return false;
    }
    return true;
  });
}

// ─── Local debounce hook ───────────────────────────────────────────────────────

/**
 * Returns a debounced copy of `value` that updates after `delay` ms of
 * inactivity. Keeps text inputs immediately responsive while the expensive
 * large-dataset filter only runs once typing has paused.
 */
function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// ─── Page ──────────────────────────────────────────────────────────────────────

const ServerLicensing = () => {
  const queryClient = useQueryClient();
  const { data: customers, isLoading, isError, refetch } = useServerLicenses();
  // System User name for DELETE /flconfig/{sysUsrName}/{id} — same source used
  // by the working individual Floating License delete flow on the
  // FloatingLicenseConfigurations page (DELETE /flconfig/{systemUserName}/{id}).
  const currentUsername = useAuthStore((s) => s.user?.username ?? "");
  // Raw GET /cust records — used by handleEditApply to build the complete PUT
  // payload without stripping standardLicenseConfigs or userGroups fields.
  const { data: rawCustomers } = useRawServerLicenses();
  // ── Overview manual collapse/expand ──────────────────────────────────────
  // Controlled only by the arrow toggle button. Not connected to scroll,
  // filters, dialogs, panels, or any other state.
  const [isOverviewCollapsed, setIsOverviewCollapsed] = useState(false);
  const overviewContentRef = useRef<HTMLDivElement>(null);
  const overviewToggleRef  = useRef<HTMLButtonElement>(null);

  // Manage inert + aria-hidden on the collapsible content for accessibility.
  useEffect(() => {
    const el = overviewContentRef.current;
    if (!el) return;
    if (isOverviewCollapsed) {
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
    } else {
      el.removeAttribute("inert");
      el.setAttribute("aria-hidden", "false");
    }
  }, [isOverviewCollapsed]);

  // ── Server License selector ────────────────────────────────────────────────
  // null = "All Server Licenses" (default, paginated view).
  // number = specific customer selected (single-customer view).
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  // Multi-selection for the Server License dropdown — empty means "show all".
  // Does not switch to single-customer mode; works in the all-customers view.
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<Set<number>>(new Set());
  // Controls the searchable Server License combobox popover — uses already-
  // loaded customer data only; typing here never triggers a network request.
  const [serverLicensePopoverOpen, setServerLicensePopoverOpen] = useState(false);

  // ── Category ──────────────────────────────────────────────────────────────
  const [activeCategory, setActiveCategory] = useState<LicenseCategory>("standard");
  // Inline error shown next to the Delete action on a failed
  // DELETE /slconfig/{id} — cleared on the next selection change or attempt.
  const [deleteStandardLicenseError, setDeleteStandardLicenseError] = useState<string | null>(null);
  // Inline error shown next to the Delete action on a failed
  // DELETE /flconfig/admin/{id} — cleared on the next selection change or attempt.
  const [deleteFloatingLicenseError, setDeleteFloatingLicenseError] = useState<string | null>(null);
  // Set of customer IDs currently being deleted — disables only the in-flight
  // customer's Delete button without blocking unrelated cards.
  const [deletingCustomerIds, setDeletingCustomerIds] = useState<Set<number>>(new Set());

  // ── UI panel state ────────────────────────────────────────────────────────
  const [openDialog, setOpenDialog] = useState<DialogKind>(null);
  // ── Inline create-license panel ───────────────────────────────────────────
  // "standard" | "floating" | null — only one open at a time; null = closed.
  const [createLicensePanel, setCreateLicensePanel] = useState<"standard" | "floating" | null>(null);
  const [isFilterBarOpen, setIsFilterBarOpen] = useState(false);

  // ── Filter state ───────────────────────────────────────────────────────────
  const [filterProfileIds, setFilterProfileIds] = useState<Set<number>>(new Set());
  const [filterProfileSearch, setFilterProfileSearch] = useState("");
  const [filterProfilePopoverOpen, setFilterProfilePopoverOpen] = useState(false);
  const [filterCustomerName, setFilterCustomerName] = useState("");
  // Debounced value — used for expensive large-dataset filtering only.
  // The input field stays bound to filterCustomerName so it is immediately responsive.
  const debouncedFilterCustomerName = useDebounce(filterCustomerName, 300);
  const [filterExpirationDate, setFilterExpirationDate] = useState("");
  const [filterMaintenanceDate, setFilterMaintenanceDate] = useState("");

  // ── Pagination state (all-customers mode only) ────────────────────────────
  // currentPage is 0-based; reset to 0 on filter or selector changes.
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);

  // ── Per-section expand/collapse (all-customers mode) ──────────────────────
  // Stores IDs of collapsed sections. Default: all Customer sections collapsed.
  // Any Customer ID not yet seen is added to collapsedSections on load so new
  // pages also appear collapsed. User toggles are preserved across refreshes
  // by tracking which IDs the user has already interacted with.
  const [collapsedSections, setCollapsedSections] = useState<Set<number>>(new Set());
  // Tracks IDs the user has explicitly toggled so cache refreshes do not reset them.
  const userToggledSectionIds = useRef<Set<number>>(new Set());

  // ── Per-section license category (all-customers mode) ─────────────────────
  // Stores the active tab per customer section. Defaults to "standard".
  const [sectionCategory, setSectionCategory] = useState<Map<number, LicenseCategory>>(new Map());

  // ── Create Standard License form state ────────────────────────────────────
  // Holds the complete Profile object (productProfile + profileRoles) selected
  // by the user. The full object is forwarded directly to POST /slconfig — no
  // reduction to an ID or UUID reference.
  const [cslSelectedProfile, setCslSelectedProfile] = useState<Profile | null>(null);
  // The selected ProfileRole from the chosen profile's profileRoles array.
  const [cslSelectedRole, setCslSelectedRole] = useState<ProfileRole | null>(null);
  const [cslNumberOfLicenses, setCslNumberOfLicenses] = useState("");
  const [cslMaintenanceDate, setCslMaintenanceDate] = useState("");
  const [cslExpirationDate, setCslExpirationDate] = useState("");
  const [cslSubmitError, setCslSubmitError] = useState<string | null>(null);

  // ── Edit Standard License inline panel state ──────────────────────────────
  // Opens above the Standard License cards when exactly one card is selected
  // and the user clicks the Edit icon.
  //
  // The legacy Edit Standard License flow covers three operations — Expiration
  // Date (with an optional Number of Days offset and a Synchronize checkbox)
  // and Number of Standard Licenses — applied together via a single common
  // Apply button.
  const [eslPanelOpen, setEslPanelOpen] = useState(false);
  // Snapshot of the license being edited — set on panel open, never mutated.
  const [eslSourceLicense, setEslSourceLicense] = useState<ServerLicenseConfigView | null>(null);
  const [eslNumberOfLicenses, setEslNumberOfLicenses] = useState("");
  const [eslMaintenanceDate, setEslMaintenanceDate] = useState("");
  const [eslExpirationDate, setEslExpirationDate] = useState("");
  const [eslError, setEslError] = useState<string | null>(null);
  // Number of Days offset for Maintenance Date — updates displayed date immediately.
  const [eslNumberOfDays, setEslNumberOfDays] = useState("");
  // Baseline for Number of Days calculation: the Maintenance Date before any
  // days offset is applied. Reset to the current displayed date when the user
  // manually edits Maintenance Date, so subsequent Number of Days changes
  // recalculate from that manually chosen date rather than compounding.
  const [eslBaselineMaintenanceDate, setEslBaselineMaintenanceDate] = useState("");
  const [eslSynchronizeDates, setEslSynchronizeDates] = useState(false);

  // ── Create Floating License form state ────────────────────────────────────
  // Mirrors the verified legacy Create Floating License fields.
  // The handler appends a new FloatingLicenseConfig to the selected Group's
  // floatingLicenseConfigs array and sends the complete Group via PUT /usergroups.
  // Group is selected here, inside the panel — there is no page-level Groups
  // browser anymore, so this is the only source of the target Group.
  const [cflSelectedGroupId, setCflSelectedGroupId] = useState<number | null>(null);
  const [cflSelectedProfile, setCflSelectedProfile] = useState<Profile | null>(null);
  const [cflSelectedRole, setCflSelectedRole] = useState<ProfileRole | null>(null);
  const [cflNumberOfLicenses, setCflNumberOfLicenses] = useState("");
  const [cflAvailableForCheckout, setCflAvailableForCheckout] = useState(false);
  // Default / maximum checkout duration (maxCheckoutTimeInHours).
  const [cflDefaultCheckout, setCflDefaultCheckout] = useState("");
  // Checkout Times list — unique positive integers; also seeded from defaultCheckout.
  const [cflCheckoutTimes, setCflCheckoutTimes] = useState<number[]>([]);
  // Input field for adding a new checkout time entry.
  const [cflCheckoutTimeInput, setCflCheckoutTimeInput] = useState("");
  const [cflMaintenanceDate, setCflMaintenanceDate] = useState("");
  const [cflExpirationDate, setCflExpirationDate] = useState("");
  const [cflSubmitError, setCflSubmitError] = useState<string | null>(null);

  // ── Edit Floating License inline panel state ──────────────────────────────
  // Opens above the Floating License cards when exactly one card is selected
  // and the user clicks the Edit icon while the Floating tab is active.
  // Product Profile / Profile Role / User Group / System User / Available for
  // Checkout / Checkout Times are display-only or untouched here.
  const [eflPanelOpen, setEflPanelOpen] = useState(false);
  // Snapshot of the license being edited — set on panel open, never mutated.
  const [eflSourceLicense, setEflSourceLicense] = useState<ServerLicenseConfigView | null>(null);
  const [eflMaintenanceDate, setEflMaintenanceDate] = useState("");
  const [eflExpirationDate, setEflExpirationDate] = useState("");
  // Number of Days offset — updates displayed dates immediately on change.
  const [eflNumberOfDays, setEflNumberOfDays] = useState("");
  // Baselines for Number of Days recalculation — reset when the user manually
  // edits the respective date field so subsequent Days changes start fresh.
  const [eflBaselineMaintenanceDate, setEflBaselineMaintenanceDate] = useState("");
  const [eflBaselineExpirationDate, setEflBaselineExpirationDate] = useState("");
  const [eflSynchronizeDates, setEflSynchronizeDates] = useState(false);
  const [eflNumberOfLicenses, setEflNumberOfLicenses] = useState("");
  const [eflMaxCheckoutTime, setEflMaxCheckoutTime] = useState("");
  // Inline error shown on PUT failure — cleared on the next Apply attempt.
  const [eflError, setEflError] = useState<string | null>(null);

  // ── Create System User inline panel (inside Edit Customer) ──────────────
  const [csuPanelOpen, setCsuPanelOpen] = useState(false);
  const [csuUsername, setCsuUsername] = useState("");
  const [csuFirstName, setCsuFirstName] = useState("");
  const [csuLastName, setCsuLastName] = useState("");
  const [csuCompany, setCsuCompany] = useState("");
  const [csuEmail, setCsuEmail] = useState("");
  const [csuPassword, setCsuPassword] = useState("");
  const [csuRepeatPassword, setCsuRepeatPassword] = useState("");
  // Selected Profile IDs (multi-select via checkboxes).
  const [csuSelectedProfileIds, setCsuSelectedProfileIds] = useState<Set<number>>(new Set());
  // Selected Group IDs from the Customer's existing groups.
  const [csuSelectedGroupIds, setCsuSelectedGroupIds] = useState<Set<number>>(new Set());
  // Inline error shown in the footer of the Create System User panel.
  const [csuError, setCsuError] = useState<string | null>(null);
  // True while PUT /cust is in-flight to assign the newly created System User.
  // Separate from createSystemUser.isPending (POST phase) so the button label
  // can show "Assigning..." after the POST succeeds.
  const [isCsuAssigning, setIsCsuAssigning] = useState(false);

  // ── Edit System User inline panel (inside Edit Customer) ─────────────────
  // Opens below the System User row when the pencil is clicked and a System
  // User is already assigned. Separate from Create System User.
  const [esuPanelOpen, setEsuPanelOpen] = useState(false);
  // Snapshot of the complete raw System User being edited — set on open.
  const [esuRawSource, setEsuRawSource] = useState<SystemUser | null>(null);
  const [esuUsername, setEsuUsername] = useState("");
  const [esuFirstName, setEsuFirstName] = useState("");
  const [esuLastName, setEsuLastName] = useState("");
  const [esuCompany, setEsuCompany] = useState("");
  const [esuEmail, setEsuEmail] = useState("");
  const [esuSelectedProfileIds, setEsuSelectedProfileIds] = useState<Set<number>>(new Set());
  const [esuSelectedGroupIds, setEsuSelectedGroupIds] = useState<Set<number>>(new Set());
  const [esuError, setEsuError] = useState<string | null>(null);

  // ── Delete System User state ──────────────────────────────────────────────
  // True while DELETE /sysusers and the subsequent PUT /cust are in-flight.
  const [isDeletingSystemUser, setIsDeletingSystemUser] = useState(false);
  // Inline error shown near the System User row on failure.
  const [deleteSystemUserError, setDeleteSystemUserError] = useState<string | null>(null);

  // ── Create Server License inline panel ────────────────────────────────────
  const [isCreatePanelOpen, setIsCreatePanelOpen] = useState(false);
  const [createFileName, setCreateFileName] = useState("");
  const createFileNameInputRef = useRef<HTMLInputElement>(null);
  const createTriggerRef = useRef<HTMLButtonElement>(null);
  // True while GET /cust/c/{id} is in-flight.
  const [isExporting, setIsExporting] = useState(false);
  // Inline error shown in the Create panel on export failure.
  const [exportError, setExportError] = useState<string | null>(null);

  // ── Edit Customer inline panel ────────────────────────────────────────────
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  // Local editable copies — pre-filled from selectedCustomer on open.
  const [editName, setEditName] = useState("");
  const [editHardwareId, setEditHardwareId] = useState("");
  const [editServerType, setEditServerType] = useState<ServerType>("Standard");
  // Group sub-editor: null = closed, "add" = adding new, number = editing that group id.
  const [groupSubEditor, setGroupSubEditor] = useState<"add" | number | null>(null);
  const [groupSubName, setGroupSubName] = useState("");
  const editTriggerRef = useRef<HTMLButtonElement>(null);
  const editNameInputRef = useRef<HTMLInputElement>(null);
  // Inline error message shown in the footer when the PUT fails.
  const [editError, setEditError] = useState<string | null>(null);
  // Full persisted Group objects added during this Edit Customer session via
  // POST /usergroups + GET /usergroups refetch. Each entry has a real numeric id > 0.
  // Appended to PUT /cust userGroups payload on Apply.
  const [localNewGroups, setLocalNewGroups] = useState<Group[]>([]);
  // Set of numeric IDs that were added locally this session — used for "(unsaved)" display.
  const [localNewGroupIds, setLocalNewGroupIds] = useState<Set<number>>(new Set());
  // Inline error shown inside the group sub-editor on POST failure or validation.
  const [groupSubError, setGroupSubError] = useState<string | null>(null);
  // True while POST /usergroups + GET /usergroups refetch is in-flight.
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  // True while PUT /usergroups (edit rename) is in-flight.
  const [isUpdatingGroup, setIsUpdatingGroup] = useState(false);
  // IDs of groups deleted from the local Edit Customer state this session.
  // These IDs are excluded from the PUT /cust userGroups payload on Apply.
  const [deletedGroupIds, setDeletedGroupIds] = useState<Set<number>>(new Set());
  // ID of the group whose DELETE /usergroups/{id} is currently in-flight.
  const [deletingGroupId, setDeletingGroupId] = useState<number | null>(null);
  // Inline error shown in the User Groups section on DELETE failure.
  const [editDeleteError, setEditDeleteError] = useState<string | null>(null);
  // True while the full Apply sequence (POST /usergroups × N → PUT /cust) is
  // in-flight. Covers the complete operation so controls stay locked between
  // Group creation and Customer update. Separate from updateCustomerConfig.isPending
  // which only covers the PUT /cust phase.
  const [isEditApplyInProgress, setIsEditApplyInProgress] = useState(false);

  // ── Add Customer inline panel ─────────────────────────────────────────────
  const [isAddCustomerPanelOpen, setIsAddCustomerPanelOpen] = useState(false);
  const [addCustomerName, setAddCustomerName] = useState("");
  const [addCustomerHardwareId, setAddCustomerHardwareId] = useState("");
  // One server-type value in local state — never three independent selections.
  const [addCustomerServerType, setAddCustomerServerType] = useState<ServerType>("Standard");
  const addCustomerTriggerRef = useRef<HTMLButtonElement>(null);
  const addCustomerNameInputRef = useRef<HTMLInputElement>(null);
  // Inline error shown in the footer on POST /cust failure.
  const [addCustomerError, setAddCustomerError] = useState<string | null>(null);

  // ── Derived: selected customer ────────────────────────────────────────────
  // null = "All Server Licenses" mode; number = single-customer mode.
  // effectiveCustomerId is an alias kept for handlers that need a single customer.
  // In "All" mode it is null; actions must call focusSection(id) first to set it.
  const effectiveCustomerId = selectedCustomerId;

  const selectedCustomer = useMemo(
    () => (effectiveCustomerId !== null
      ? (customers?.find((c) => c.id === effectiveCustomerId) ?? null)
      : null),
    [customers, effectiveCustomerId]
  );

  // ── Assigned System User lookup (Edit Customer display only) ─────────────
  // Must be declared after selectedCustomer — references selectedCustomer.systemUserId.
  // Fires GET /sysusers (via useServerLicenseSystemUser) only when:
  //   • Edit Customer is open with Full License/Hybrid server type
  //   • The selected customer has a valid positive numeric systemUserId
  // All other cases produce null which the hook treats as disabled.
  const editShowsSystemUser =
    isEditPanelOpen &&
    (editServerType === "Full License" || editServerType === "Hybrid");

  const systemUserLookupId =
    editShowsSystemUser &&
    typeof selectedCustomer?.systemUserId === "number" &&
    selectedCustomer.systemUserId > 0
      ? selectedCustomer.systemUserId
      : null;

  const {
    data: systemUserData,
    isLoading: isSystemUserLoading,
    isError: isSystemUserError,
  } = useServerLicenseSystemUser(systemUserLookupId);

  // ── System Users — shared cache for all create/edit flows ────────────────
  // useSystemUsers() populates the ["system-users"] cache (key:
  // systemUserQueryKeys.all). Enabled only when the selected customer has a
  // positive systemUserId — the same condition as the previous inline query.
  // staleTime: 5 minutes (from useSystemUsers defaults) prevents repeated
  // GET /sysusers calls across Edit Standard, Edit Floating, and Create flows.
  const cflSystemUserLookupId =
    typeof selectedCustomer?.systemUserId === "number" &&
    selectedCustomer.systemUserId > 0
      ? selectedCustomer.systemUserId
      : null;

  const { data: allSystemUsersData } = useSystemUsers({
    enabled: cflSystemUserLookupId !== null,
  });

  // Derived: the single SystemUser assigned to the selected customer.
  // Read from the shared ["system-users"] cache — no separate API call.
  // Used by handleCreateFloatingApply, handleEflApply, handleEslApply, and
  // handleCreateStandardApply.
  const cflAssignedSystemUser: SystemUser | null = useMemo(() => {
    if (cflSystemUserLookupId === null || !allSystemUsersData) return null;
    return allSystemUsersData.find((u) => u.id === cflSystemUserLookupId) ?? null;
  }, [cflSystemUserLookupId, allSystemUsersData]);

  // ── Derived: groups for selected customer ─────────────────────────────────
  // Group data is retained (never removed) — it still backs Floating License
  // association, Add/Delete User Group, Create/Edit Floating License, and the
  // Group name shown on license cards. Only the separate visible Groups
  // browser UI is removed; there is no page-level Group selection anymore.
  const customerGroups = selectedCustomer?.groups ?? [];

  // Groups shown in the Edit Customer panel: persisted groups assigned to this
  // customer (minus any deleted this session) + locally-added ones (real IDs).
  // editPanelGroups uses { id, name } shape for display.
  const editPanelGroups: { id: number; name: string }[] = useMemo(() => {
    const surviving = customerGroups.filter((g) => !deletedGroupIds.has(g.id));
    const localViews = localNewGroups.map((g) => ({
      id: g.id,
      name: g.name ?? "",
    }));
    return [...surviving, ...localViews];
  }, [customerGroups, localNewGroups, deletedGroupIds]);

  // ── Derived: persisted vs unsaved Group classification ────────────────────
  // Combined source: surviving persisted groups from customerGroups
  // (minus any deleted this session) plus localNewGroups.
  //
  // persistedEditCustomerGroups — groups that already exist on the backend,
  //   identified by a positive integer numeric ID. Deduplicated by numeric ID.
  //
  // unsavedEditCustomerGroups — groups added during this Edit Customer session
  //   that do not yet have a positive persisted numeric ID. Deduplicated by
  //   the existing Group object identity maintained by localNewGroups.
  const persistedEditCustomerGroups: Group[] = useMemo(() => {
    const seen = new Set<number>();
    const survivingPersisted = customerGroups.filter((g) => !deletedGroupIds.has(g.id));
    return survivingPersisted.filter((g) => {
      const n = Number(g.id);
      if (!Number.isInteger(n) || n <= 0) return false;
      if (seen.has(n)) return false;
      seen.add(n);
      return true;
    });
  }, [customerGroups, deletedGroupIds]);

  const unsavedEditCustomerGroups: Group[] = useMemo(() => {
    // localNewGroups are appended by handleAddGroupApply after POST /usergroups
    // confirms a real numeric id, so in the current flow they always have
    // positive IDs — they are classified as unsaved only if that invariant
    // breaks (id missing, zero, or non-integer) so the collection is ready for
    // Part 4 without redesigning the temporary-identity system.
    return localNewGroups.filter((g) => {
      const n = Number(g.id);
      return !(Number.isInteger(n) && n > 0);
    });
  }, [localNewGroups]);

  // ── Derived: licenses ─────────────────────────────────────────────────────
  const allLicenses = selectedCustomer?.licenses ?? [];

  // Standard licenses are customer-level (groupId: null) — shown for the
  // selected customer regardless of any Group.
  const standardLicenses = useMemo(
    () => allLicenses.filter((l) => l.kind === "standard"),
    [allLicenses]
  );

  // Floating licenses are collected from every Group associated with the
  // selected customer — no Group selection is required to display them.
  const floatingLicenses = useMemo(
    () => allLicenses.filter((l) => l.kind === "floating"),
    [allLicenses]
  );

  const categoryLicenses: Record<LicenseCategory, ServerLicenseConfigView[]> = {
    standard: standardLicenses,
    floating: floatingLicenses,
  };

  const activeLicenses = categoryLicenses[activeCategory];
  const activeCategoryConfig = CATEGORY_CONFIG[activeCategory];

  // ── Filter derived values ──────────────────────────────────────────────────

  // Product Profile options from ALL loaded customers (both standard and floating).
  // Deduplicated by numeric productProfileId; sorted alphabetically by name.
  const allFilterProfileOptions = useMemo((): { id: number; name: string }[] => {
    const seen = new Map<number, string>();
    for (const c of customers ?? []) {
      for (const l of c.licenses) {
        if (l.productProfileId !== null && !seen.has(l.productProfileId)) {
          seen.set(l.productProfileId, l.productProfile || `Profile ${l.productProfileId}`);
        }
      }
    }
    return Array.from(seen.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  // Profile options visible in the dropdown after applying search text.
  const visibleFilterProfileOptions = useMemo(() => {
    const term = filterProfileSearch.trim().toLowerCase();
    if (!term) return allFilterProfileOptions;
    return allFilterProfileOptions.filter((p) =>
      p.name.toLowerCase().includes(term)
    );
  }, [allFilterProfileOptions, filterProfileSearch]);

  const filterHasAny =
    filterProfileIds.size > 0 ||
    filterCustomerName.trim() !== "" ||
    filterExpirationDate !== "" ||
    filterMaintenanceDate !== "";

  // Customers that survive all active filters.
  // A customer is included when:
  //   1. Its name matches the Customer Name term (if set).
  //   2. It has at least one Standard or Floating configuration that passes
  //      the Profile ID, Expiration Date, and Maintenance Date filters (if any).
  // When no filters are active, all customers are returned unchanged.
  const filteredCustomers = useMemo(() => {
    const all = customers ?? [];
    // Use the debounced name so a 27 MB dataset is not re-filtered on every keystroke.
    const nameTerm = debouncedFilterCustomerName.trim().toLowerCase();
    const hasProfileFilter = filterProfileIds.size > 0;
    const hasDateFilter = filterExpirationDate !== "" || filterMaintenanceDate !== "";

    if (!nameTerm && !hasProfileFilter && !hasDateFilter) return all;

    return all.filter((c) => {
      // 1. Customer Name
      if (nameTerm && !(c.name ?? "").toLowerCase().includes(nameTerm)) return false;

      // 2. Config-level filters — only apply when a profile or date filter is set
      if (hasProfileFilter || hasDateFilter) {
        const configPasses = (l: ServerLicenseConfigView) => {
          if (hasProfileFilter) {
            if (l.productProfileId === null || !filterProfileIds.has(l.productProfileId)) return false;
          }
          if (filterExpirationDate !== "") {
            if (toLicenseInputDate(l.expirationDate) !== filterExpirationDate) return false;
          }
          if (filterMaintenanceDate !== "") {
            if (toLicenseInputDate(l.maintenanceDate) !== filterMaintenanceDate) return false;
          }
          return true;
        };
        if (!c.licenses.some(configPasses)) return false;
      }

      return true;
    });
  }, [customers, debouncedFilterCustomerName, filterProfileIds, filterExpirationDate, filterMaintenanceDate]);

  // Licensed-first ordering: customers with at least one license (standard or
  // floating) appear before customers with none. Relative order within each
  // group is preserved. The raw query data is never mutated — a new array is
  // built from two filtered slices. Classification uses the total license
  // count from the mapped view, not the active filter results, so filtering
  // never reclassifies a customer that has licenses.
  const orderedCustomers = useMemo(() => {
    const withLicenses    = filteredCustomers.filter((c) => c.licenses.length > 0);
    const withoutLicenses = filteredCustomers.filter((c) => c.licenses.length === 0);
    return [...withLicenses, ...withoutLicenses];
  }, [filteredCustomers]);

  // Apply the Server License multi-selection on top of Filters-panel results.
  // selectedCustomerIds = {} (empty) → show all; otherwise keep only selected IDs.
  const visibleCustomers = useMemo(() => {
    if (selectedCustomerIds.size === 0) return orderedCustomers;
    return orderedCustomers.filter((c) => selectedCustomerIds.has(c.id));
  }, [orderedCustomers, selectedCustomerIds]);

  // Filtered standard / floating licenses for the selected customer (single-customer view).
  // filterLicenses is a module-level pure function — no recreate on render.
  const filteredStandardLicenses = useMemo(
    () => filterLicenses(standardLicenses, filterProfileIds, filterExpirationDate, filterMaintenanceDate),
    [standardLicenses, filterProfileIds, filterExpirationDate, filterMaintenanceDate]
  );

  const filteredFloatingLicenses = useMemo(
    () => filterLicenses(floatingLicenses, filterProfileIds, filterExpirationDate, filterMaintenanceDate),
    [floatingLicenses, filterProfileIds, filterExpirationDate, filterMaintenanceDate]
  );

  const clearAllFilters = () => {
    setFilterProfileIds(new Set());
    setFilterProfileSearch("");
    setFilterCustomerName("");
    setFilterExpirationDate("");
    setFilterMaintenanceDate("");
    setCurrentPage(0);
  };

  const filteredActiveLicenses =
    activeCategory === "standard" ? filteredStandardLicenses : filteredFloatingLicenses;

  // ── Pagination derived values ──────────────────────────────────────────────
  const pagedCustomers = useMemo(
    () => visibleCustomers.slice(currentPage * pageSize, (currentPage + 1) * pageSize),
    [visibleCustomers, currentPage, pageSize]
  );
  const totalPages = Math.max(1, Math.ceil(visibleCustomers.length / pageSize));

  // Reset to page 1 when the debounced customer-name filter settles so the user
  // never lands on an empty page after typing in the Customer Name field.
  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedFilterCustomerName]);

  // ── Per-section helpers ────────────────────────────────────────────────────
  const getSectionCategory = (id: number): LicenseCategory =>
    sectionCategory.get(id) ?? "standard";

  const toggleSectionCollapse = useCallback((customerId: number) => {
    // Record that the user has interacted with this ID so future cache
    // refreshes do not override the user's explicit choice.
    userToggledSectionIds.current.add(customerId);
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(customerId)) next.delete(customerId);
      else next.add(customerId);
      return next;
    });
  }, []);

  const setSectionCategoryFor = useCallback((customerId: number, cat: LicenseCategory) => {
    setSectionCategory((prev) => {
      const next = new Map(prev);
      next.set(customerId, cat);
      return next;
    });
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSelectCustomer = (id: number) => {
    setSelectedCustomerId(id);
    setCurrentPage(0);
    setDeleteStandardLicenseError(null);
    setDeleteFloatingLicenseError(null);
    // Close Create panel — don't retain filename from previous Server License.
    setIsCreatePanelOpen(false);
    setCreateFileName("");
    // Close Edit panel — don't carry previous customer's values.
    setIsEditPanelOpen(false);
    setEditName("");
    setEditHardwareId("");
    setEditServerType("Standard");
    setGroupSubEditor(null);
    setGroupSubName("");
    // Close Edit Standard License panel — don't carry a stale error or
    // System User lookup result from the previous customer.
    closeEslPanel();
    // Close Edit Floating License panel — don't carry the previous
    // customer's selected license into the new context.
    closeEflPanel();
  };

  // focusSection: in all-customers mode, sets selectedCustomerId to the given
  // customer before opening any action panel, causing a switch to single-customer
  // mode for that customer. If already focused on that customer it is a no-op.
  const focusSection = (customerId: number) => {
    if (selectedCustomerId !== customerId) {
      handleSelectCustomer(customerId);
    }
  };

  const handleSelectCategory = (cat: LicenseCategory) => {
    setActiveCategory(cat);
    setDeleteStandardLicenseError(null);
    setDeleteFloatingLicenseError(null);
    // Close create panel when switching categories so stale panel doesn't persist.
    setCreateLicensePanel(null);
    // Close both Edit panels — only one action panel open at a time, and
    // only for the tab it was opened from.
    closeEslPanel();
    closeEflPanel();
  };

  // ── Delete Standard License — immediate DELETE, no confirmation ──────────
  //
  // Required flow:
  //   1. Enabled only when exactly one Standard License is selected.
  //   2. Read the selected id, validate it is a positive number.
  //   3. Call DELETE /slconfig/{id} immediately — no dialog, no body.
  //   4. While pending: Delete is disabled (isPending) and the card stays
  //      visible/selected — no local removal before the server confirms.
  //   5. On success: clear the selection, invalidate the Standard License and
  //      customer caches (handled by the mutation hook) so the cards refresh
  //      from backend data. Selected customer, group, and Standard tab are
  //      untouched.
  //   6. On failure: keep the card and selection, show a compact inline
  //      error (403-specific vs generic).
  const handleDeleteStandardLicense = async (license: ServerLicenseConfigView) => {
    if (deleteStandardLicense.isPending) return;

    setDeleteStandardLicenseError(null);

    const licenseId = Number(license.id);
    if (!Number.isInteger(licenseId) || licenseId <= 0) {
      setDeleteStandardLicenseError("Unable to load the selected Standard License.");
      return;
    }

    try {
      await deleteStandardLicense.mutateAsync(licenseId);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setDeleteStandardLicenseError(
          "You do not have permission to delete a Standard License."
        );
      } else {
        setDeleteStandardLicenseError(
          "Unable to delete the Standard License. Please try again."
        );
      }
    }
  };

  // ── Delete Floating License — immediate DELETE, no confirmation ──────────
  //
  // Required flow:
  //   1. Enabled only when exactly one Floating License is selected.
  //   2. Read the selected persisted Floating License ID, validate it is a
  //      positive integer.
  //   3. Call DELETE /flconfig/admin/{id} immediately — no dialog, no body.
  //   4. While pending: Delete is disabled (isPending) and the card stays
  //      visible/selected — no local removal before the server confirms.
  //   5. On success: clear the selection, close the Edit Floating License
  //      panel if it references the deleted license, and invalidate the User
  //      Groups + Server Licensing caches (handled by the mutation hook) so
  //      the cards refresh from backend data. Selected customer, group, and
  //      Floating tab are untouched.
  //   6. On failure: keep the card and selection, show a compact inline
  //      error (403-specific vs generic). Caches are not invalidated.
  const handleDeleteFloatingLicense = async (license: ServerLicenseConfigView) => {
    if (deleteFloatingLicense.isPending) return;

    setDeleteFloatingLicenseError(null);

    const licenseId = Number(license.id);
    if (!Number.isInteger(licenseId) || licenseId <= 0) {
      setDeleteFloatingLicenseError("Unable to load the selected Floating License.");
      return;
    }

    const deletedKey = license.key;

    try {
      await deleteFloatingLicense.mutateAsync(licenseId);
      // Close Edit Floating License panel if it was showing this license.
      if (eflSourceLicense?.key === deletedKey) {
        closeEflPanel();
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setDeleteFloatingLicenseError(
          "You do not have permission to delete a Floating License."
        );
      } else {
        setDeleteFloatingLicenseError(
          "Unable to delete the Floating License. Please try again."
        );
      }
    }
  };

  // ── Delete Customer — proven legacy flow ─────────────────────────────────
  //
  // Immediately sends DELETE /cust/{id} for the clicked customer.
  // No confirmation dialog. No pre-deletion of User Groups or Floating
  // Licenses — the backend handles cascade cleanup server-side.
  // On success the mutation hook removes the customer from the local cache
  // via setQueryData — no refetch or broad invalidation.
  const handleDeleteCustomer = async (customerIdNum: number) => {
    if (deletingCustomerIds.has(customerIdNum)) return;

    setDeletingCustomerIds((prev) => new Set([...prev, customerIdNum]));

    try {
      await deleteCustomerConfig.mutateAsync(customerIdNum);
    } catch (error: unknown) {
      // Keep customer visible; surface error via toast if available.
      // No cache mutation on failure.
      setDeletingCustomerIds((prev) => {
        const next = new Set(prev);
        next.delete(customerIdNum);
        return next;
      });
      return;
    }

    // Success — cache is already updated by the mutation hook (setQueryData).
    // Clean up local UI state only.
    setDeletingCustomerIds((prev) => {
      const next = new Set(prev);
      next.delete(customerIdNum);
      return next;
    });
    setDeleteStandardLicenseError(null);
    setDeleteFloatingLicenseError(null);
    resetEditPanel();
    resetAddCustomerPanel();
    setIsCreatePanelOpen(false);
    setCreateFileName("");
    setIsExporting(false);
    setExportError(null);
    closeEslPanel();
    closeEflPanel();

    // Remove stale per-section state for the deleted Customer.
    setCollapsedSections((prev) => { const next = new Set(prev); next.delete(customerIdNum); return next; });
    setSectionCategory((prev) => { const next = new Map(prev); next.delete(customerIdNum); return next; });

    // Remove from Server License multi-selection if it was selected.
    setSelectedCustomerIds((prev) => {
      if (!prev.has(customerIdNum)) return prev;
      const next = new Set(prev);
      next.delete(customerIdNum);
      return next;
    });

    // Return to "All Server Licenses" mode; clamp page so no empty page is shown.
    if (selectedCustomerId === customerIdNum) {
      setSelectedCustomerId(null);
    }
    setCurrentPage((prev) => {
      const newTotal = Math.max(0, visibleCustomers.length - 1);
      const newTotalPages = Math.max(1, Math.ceil(newTotal / pageSize));
      return Math.min(prev, newTotalPages - 1);
    });
  };

  const closeDialog = () => {
    setOpenDialog(null);
  };

  const toggleCreateLicensePanel = (kind: "standard" | "floating") => {
    // Reset Create Standard License form when closing or switching.
    if (kind === "standard" || createLicensePanel === "standard") {
      setCslSelectedProfile(null);
      setCslSelectedRole(null);
      setCslNumberOfLicenses("");
      setCslMaintenanceDate("");
      setCslExpirationDate("");
      setCslSubmitError(null);
    }
    // Reset Create Floating License form when closing or switching.
    if (kind === "floating" || createLicensePanel === "floating") {
      setCflSelectedGroupId(null);
      setCflSelectedProfile(null);
      setCflSelectedRole(null);
      setCflNumberOfLicenses("");
      setCflAvailableForCheckout(false);
      setCflDefaultCheckout("");
      setCflCheckoutTimes([]);
      setCflCheckoutTimeInput("");
      setCflMaintenanceDate("");
      setCflExpirationDate("");
      setCflSubmitError(null);
    }
    // Opening the Create Floating License panel fresh — default the Group
    // selector (inside the panel) to the customer's first associated Group.
    if (kind === "floating" && createLicensePanel !== "floating") {
      setCflSelectedGroupId(customerGroups[0]?.id ?? null);
    }
    setCreateLicensePanel((prev) => (prev === kind ? null : kind));
  };



  // ── Profiles for Create Standard License dropdown ─────────────────────────
  // Loaded only while the panel is open — enabled flag prevents a redundant
  // network request when no Standard License panel is shown.
  const {
    data: profilesForCsl = [],
    isLoading: cslProfilesLoading,
  } = useProfiles({ enabled: createLicensePanel === "standard", pageSize: 200 });

  // ── Profiles for Create Floating License dropdown ─────────────────────────
  const {
    data: profilesForCfl = [],
    isLoading: cflProfilesLoading,
  } = useProfiles({ enabled: createLicensePanel === "floating", pageSize: 200 });

  // ── Profiles for Create System User panel ─────────────────────────────────
  // Loaded only while the panel is open.
  const {
    data: profilesForCsu = [],
    isLoading: csuProfilesLoading,
  } = useProfiles({ enabled: csuPanelOpen, pageSize: 200 });

  // ── Profiles for Edit System User panel ───────────────────────────────────
  // Shares the same staleTime as the CSU query; React Query deduplicates
  // the network request when both panels happen to be open.
  const {
    data: profilesForEsu = [],
    isLoading: esuProfilesLoading,
  } = useProfiles({ enabled: esuPanelOpen, pageSize: 200 });

  // ── Mutations ─────────────────────────────────────────────────────────────
  const createCustomerConfig = useCreateCustomerConfig();
  const deleteCustomerConfig = useDeleteCustomerConfig();
  const createStandardLicense = useCreateStandardLicenseConfig();
  const deleteStandardLicense = useDeleteStandardLicenseConfig();
  const deleteFloatingLicense = useDeleteFloatingLicenseConfigAdmin();
  const updateUserGroup = useUpdateUserGroup();
  // Separate useUpdateUserGroup instance for Edit Floating License — keeps its
  // isPending state isolated from the Create panel's updateUserGroup.isPending.
  const updateFloatingLicenseGroup = useUpdateUserGroup();
  // Derived pending flag — drives all disabled states in the Create Floating panel.
  const cflIsPending = updateUserGroup.isPending;
  const createSystemUser = useCreateSystemUser();
  const updateSystemUser = useUpdateSystemUser();
  const deleteSystemUserMutation = useDeleteSystemUser();

  // ── User Groups — already loaded by the page ──────────────────────────────
  // Cached list used to resolve the complete raw User Group for Edit Floating
  // License without a preliminary GET /usergroups request on Apply.
  const { data: allUserGroups } = useUserGroups();

  // Converts a yyyy-MM-dd string to epoch ms at 23:59:59 local time.
  // Matches the verified legacy convention used in ExtendExpiringLicenseDialog.
  const cslToEpochMs = (dateValue: string): number => {
    const [year, month, day] = dateValue.split("-").map(Number);
    return new Date(year, month - 1, day, 23, 59, 59, 0).getTime();
  };

  // Converts an ISO date string (e.g. "2027-10-13T18:29:59.000+00:00") or an
  // epoch-ms number to a yyyy-MM-dd string for <input type="date">.
  // Parses as local date to avoid timezone-induced day shifts.
  const toInputDate = (value: string | null | undefined): string => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // Adds N whole calendar days to a yyyy-MM-dd string and returns yyyy-MM-dd.
  // Uses local-time Date arithmetic to match cslToEpochMs / toInputDate and
  // avoid timezone-induced one-day shifts. Returns "" for blank or invalid input.
  const addDaysToDateString = (dateStr: string, days: number): string => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-").map(Number);
    if (!year || !month || !day) return "";
    const d = new Date(year, month - 1, day);
    if (Number.isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${da}`;
  };

  // ── Edit Standard License — helpers ───────────────────────────────────────

  const openEslPanel = (license: ServerLicenseConfigView) => {
    const maintenanceInput = toInputDate(license.maintenanceDate);
    setEslPanelOpen(true);
    setEslSourceLicense(license);
    setEslNumberOfLicenses(String(license.numberOfLicenses));
    setEslMaintenanceDate(maintenanceInput);
    setEslExpirationDate(toInputDate(license.expirationDate));
    setEslError(null);
    setEslNumberOfDays("");
    setEslBaselineMaintenanceDate(maintenanceInput);
    setEslSynchronizeDates(false);
    // Close Create panel — only one action panel open at a time.
    setCreateLicensePanel(null);
  };

  const closeEslPanel = () => {
    setEslPanelOpen(false);
    setEslSourceLicense(null);
    setEslNumberOfLicenses("");
    setEslMaintenanceDate("");
    setEslExpirationDate("");
    setEslError(null);
    setEslNumberOfDays("");
    setEslBaselineMaintenanceDate("");
    setEslSynchronizeDates(false);
  };

  // ── Edit Floating License — helpers ───────────────────────────────────────
  // Preserves selected customer, User Group, and the Floating tab — only the
  // panel's own state is touched.

  const openEflPanel = (license: ServerLicenseConfigView) => {
    const maintenanceInput = toInputDate(license.maintenanceDate);
    const expirationInput = toInputDate(license.expirationDate);
    setEflPanelOpen(true);
    setEflSourceLicense(license);
    setEflMaintenanceDate(maintenanceInput);
    setEflExpirationDate(expirationInput);
    setEflNumberOfLicenses(String(license.numberOfLicenses));
    setEflMaxCheckoutTime(
      license.maxCheckoutTimeInHours !== null ? String(license.maxCheckoutTimeInHours) : ""
    );
    setEflNumberOfDays("");
    setEflBaselineMaintenanceDate(maintenanceInput);
    setEflBaselineExpirationDate(expirationInput);
    setEflSynchronizeDates(false);
    setEflError(null);
    // Close Create panel — only one action panel open at a time.
    setCreateLicensePanel(null);
  };

  const closeEflPanel = () => {
    setEflPanelOpen(false);
    setEflSourceLicense(null);
    setEflMaintenanceDate("");
    setEflExpirationDate("");
    setEflNumberOfLicenses("");
    setEflMaxCheckoutTime("");
    setEflNumberOfDays("");
    setEflBaselineMaintenanceDate("");
    setEflBaselineExpirationDate("");
    setEflSynchronizeDates(false);
    setEflError(null);
  };

  // While Synchronize is checked, apply the same Number of Days offset to
  // Maintenance Date when expiration changes — preserving the existing date gap.
  // When no days are entered, fall back to mirroring Expiration Date exactly
  // (legacy behavior: both dates become the same when sync is on without days).
  useEffect(() => {
    if (!eflSynchronizeDates || eflExpirationDate === "") return;
    const days = parseInt(eflNumberOfDays, 10);
    if (Number.isInteger(days) && days > 0 && eflBaselineMaintenanceDate) {
      // Days are active — offset maintenance baseline independently.
      const newMaint = addDaysToDateString(eflBaselineMaintenanceDate, days);
      if (newMaint) setEflMaintenanceDate(newMaint);
    } else {
      // No days — mirror expiration (legacy sync behavior).
      setEflMaintenanceDate(eflExpirationDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eflSynchronizeDates, eflExpirationDate]);

  // Derived validation — mirrors the Edit Standard License rules.
  const eflMaintenanceValid = eflMaintenanceDate !== "";
  const eflExpirationValid =
    eflExpirationDate !== "" &&
    (eflMaintenanceDate === "" || eflExpirationDate >= eflMaintenanceDate);
  const eflNumberOfDaysValid =
    eflNumberOfDays.trim() === "" ||
    (Number.isInteger(Number(eflNumberOfDays)) && Number(eflNumberOfDays) > 0);
  const eflLicenseCountValid =
    eflNumberOfLicenses.trim() !== "" &&
    Number.isInteger(Number(eflNumberOfLicenses)) &&
    Number(eflNumberOfLicenses) > 0;
  const eflMaxCheckoutValid =
    eflMaxCheckoutTime.trim() !== "" &&
    Number.isInteger(Number(eflMaxCheckoutTime)) &&
    Number(eflMaxCheckoutTime) > 0;

  // Derived: at least one final value must differ from the source license so
  // a no-op Apply is never sent. Dates are read directly from state — the
  // Number of Days offset is already applied to the display state via onChange.
  const eflHasChanges = useMemo(() => {
    if (!eflSourceLicense) return false;
    if (
      !eflMaintenanceValid ||
      !eflExpirationValid ||
      !eflNumberOfDaysValid ||
      !eflLicenseCountValid ||
      !eflMaxCheckoutValid
    ) {
      return false;
    }

    const sourceMaintenance = toInputDate(eflSourceLicense.maintenanceDate);
    const sourceExpiration = toInputDate(eflSourceLicense.expirationDate);
    const sourceCount = String(eflSourceLicense.numberOfLicenses);
    const sourceCheckout =
      eflSourceLicense.maxCheckoutTimeInHours !== null
        ? String(eflSourceLicense.maxCheckoutTimeInHours)
        : "";

    return (
      eflMaintenanceDate !== sourceMaintenance ||
      eflExpirationDate !== sourceExpiration ||
      eflNumberOfLicenses !== sourceCount ||
      eflMaxCheckoutTime !== sourceCheckout
    );
  }, [
    eflSourceLicense,
    eflMaintenanceValid,
    eflExpirationValid,
    eflNumberOfDaysValid,
    eflLicenseCountValid,
    eflMaxCheckoutValid,
    eflMaintenanceDate,
    eflExpirationDate,
    eflNumberOfLicenses,
    eflMaxCheckoutTime,
  ]);

  // Common Apply enable condition — every field valid, Expiration >= Maintenance
  // (covered by eflExpirationValid), at least one final value differs from the
  // source, and no PUT is currently in flight.
  const eflCanSubmit =
    Boolean(eflSourceLicense) &&
    eflMaintenanceValid &&
    eflExpirationValid &&
    eflNumberOfDaysValid &&
    eflLicenseCountValid &&
    eflMaxCheckoutValid &&
    eflHasChanges &&
    !updateFloatingLicenseGroup.isPending;

  // ── Edit Floating License — common Apply handler ──────────────────────────
  //
  // Edit-as-create using the exact proven Create Floating License operation:
  // PUT /usergroups with the complete Group payload — the original config
  // unchanged plus one new config (id: null) built with the same shape as
  // handleCreateFloatingApply.
  //
  //   1. Validate all fields.
  //   2. Fresh GET /usergroups — same as the Create flow — to get the
  //      authoritative group state including all current floatingLicenseConfigs.
  //   3. Resolve the original raw FloatingLicenseConfig by its persisted id
  //      to carry productProfile, profileRole, systemUser, availableForCheckout,
  //      and floatingLicenseCheckoutConfigs into the new entry.
  //   4. Apply the optional Number of Days offset to Expiration Date.
  //   5. Compute final Maintenance Date (synchronized or independent).
  //   6. Validate finalExpirationDate >= finalMaintenanceDate.
  //   7. Build the new config using the exact same shape as handleCreateFloatingApply:
  //        id: null, versionId: 0, enabled: true
  //        dates as epoch ms (cslToEpochMs), createdDate/modifiedDate = Date.now()
  //        productProfile: complete object from rawFloatingLicense
  //        profileRole:    complete object from rawFloatingLicense
  //        systemUser:     cflAssignedSystemUser (same source as Create)
  //        availableForCheckout: from original config
  //        floatingLicenseCheckoutConfigs: from original config
  //        floatingLicenses: []
  //        group: null
  //   8. APPEND the new config to group.floatingLicenseConfigs and PUT /usergroups
  //      via updateFloatingLicenseGroup.mutateAsync — exactly one request.
  //      The original config is preserved in the array unchanged.
  //   9. On success: invalidate useUserGroups cache + SERVER_LICENSES caches
  //      (already handled by updateFloatingLicenseGroup.onSuccess), close panel,
  //      clear selection.
  //  10. On failure: keep panel open, preserve values, surface the error.
  const handleEflApply = async () => {
    setEflError(null);

    if (!eflSourceLicense) {
      setEflError("Unable to load the complete Floating License configuration.");
      return;
    }

    if (updateFloatingLicenseGroup.isPending) return;

    if (!eflMaintenanceDate) {
      setEflError("Select a Maintenance Date to apply.");
      return;
    }

    if (!eflExpirationDate) {
      setEflError("Select an Expiration Date to apply.");
      return;
    }

    const licenseCount = Number(eflNumberOfLicenses);
    if (!Number.isInteger(licenseCount) || licenseCount <= 0) {
      setEflError("Number of Floating Licenses must be a positive whole number.");
      return;
    }

    const maxCheckout = Number(eflMaxCheckoutTime);
    if (!Number.isInteger(maxCheckout) || maxCheckout <= 0) {
      setEflError("Maximum Checkout Time must be a positive whole number.");
      return;
    }

    // ── Resolve groupId and licenseId from the source card ───────────────────
    const groupId = eflSourceLicense.groupId;
    const licenseId = Number(eflSourceLicense.id);

    if (groupId === null || !Number.isInteger(licenseId) || licenseId <= 0) {
      setEflError("Unable to load the complete Floating License configuration.");
      return;
    }

    // ── Resolve assigned System User — same source as handleCreateFloatingApply.
    // cflAssignedSystemUser is pre-fetched from GET /sysusers using the
    // selected Customer's systemUserId. Null when the Customer has no System User.
    const rawCustomer = rawCustomers?.find((c) => c.id === effectiveCustomerId);
    const assignedSystemUserId =
      typeof rawCustomer?.systemUserId === "number" && rawCustomer.systemUserId > 0
        ? rawCustomer.systemUserId
        : null;

    let resolvedSystemUser: SystemUser | null = null;
    if (assignedSystemUserId !== null) {
      if (
        cflAssignedSystemUser !== null &&
        Number(cflAssignedSystemUser.id) === Number(assignedSystemUserId)
      ) {
        resolvedSystemUser = cflAssignedSystemUser;
      } else {
        setEflError("Unable to load the assigned System User. Please try again.");
        return;
      }
    }

    // ── Resolve the group from the React Query cache — no network request.
    // The ["groups"] cache is populated by useUserGroups (mounted on this page)
    // and stays fresh for 5 minutes. Reading it synchronously mirrors the
    // exact same data that handleCreateFloatingApply fetches live, but avoids
    // the extra GET /usergroups on every Apply.
    const cachedGroups = queryClient.getQueryData<Group[]>(["groups"]);
    const allGroups = cachedGroups ?? [];

    const rawGroup = allGroups.find((g) => g.id === groupId) ?? null;
    if (!rawGroup) {
      setEflError("Unable to load the complete Floating License configuration.");
      return;
    }

    // ── Find the original raw FloatingLicenseConfig ──────────────────────────
    // Used to carry productProfile, profileRole, availableForCheckout, and
    // floatingLicenseCheckoutConfigs into the new entry unchanged.
    const rawFloatingLicense = (rawGroup.floatingLicenseConfigs ?? []).find(
      (f) => Number(f?.id) === licenseId
    ) ?? null;
    if (!rawFloatingLicense) {
      setEflError("Unable to load the complete Floating License configuration.");
      return;
    }

    // Dates are read directly from state — Number of Days has already been
    // applied to the displayed date fields in the input onChange handler.
    const maintenanceMs = cslToEpochMs(eflMaintenanceDate);
    const expirationMs = cslToEpochMs(eflExpirationDate);

    if (expirationMs < maintenanceMs) {
      setEflError("Expiration Date must be on or after Maintenance Date.");
      return;
    }

    const now = Date.now();

    // ── Build the new config — exact same shape as handleCreateFloatingApply ─
    // id: null  → backend assigns a new persisted ID.
    // productProfile and profileRole forwarded verbatim from the original entry.
    // floatingLicenseCheckoutConfigs preserved from original (edit panel has no
    // checkout-time editor; the original list carries over unchanged).
    const newConfig = {
      id: null,
      versionId: 0,
      enabled: true,
      maintenanceDate: maintenanceMs,
      expirationDate: expirationMs,
      createdDate: now,
      modifiedDate: now,
      numberOfLicenses: licenseCount,
      numberOfOccupiedLicenses: 0,
      maxCheckoutTimeInHours: maxCheckout,
      availableForCheckout: rawFloatingLicense.availableForCheckout ?? false,
      productProfile: rawFloatingLicense.productProfile,
      profileRole: rawFloatingLicense.profileRole,
      floatingLicenses: [],
      floatingLicenseCheckoutConfigs: rawFloatingLicense.floatingLicenseCheckoutConfigs ?? [],
      group: null,
      systemUser: resolvedSystemUser,
    };

    // ── APPEND the new config — original array entry stays unchanged ─────────
    const updatedGroup: Group = {
      ...rawGroup,
      floatingLicenseConfigs: [
        ...(rawGroup.floatingLicenseConfigs ?? []),
        newConfig as any,
      ],
    };

    try {
      await updateFloatingLicenseGroup.mutateAsync(updatedGroup);

      // useUpdateUserGroup.onSuccess already invalidates SERVER_LICENSES_QUERY_KEY
      // and SERVER_LICENSES_RAW_QUERY_KEY. Invalidate the shared groups cache
      // so its next read reflects the updated group state from the PUT response.
      await queryClient.invalidateQueries({ queryKey: ["groups"] });

      closeEflPanel();
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setEflError("You do not have permission to create a Floating License.");
        return;
      }
      setEflError("Unable to create the Floating License. Please try again.");
    }
  };

  // Derived: Number of Standard Licenses must be a positive whole number.
  const eslLicenseCountValid =
    eslNumberOfLicenses.trim() !== "" &&
    Number.isInteger(Number(eslNumberOfLicenses)) &&
    Number(eslNumberOfLicenses) > 0;

  // Derived: Number of Days is optional — blank is valid; if entered it must
  // be a positive whole number.
  const eslNumberOfDaysValid =
    eslNumberOfDays.trim() === "" ||
    (Number.isInteger(Number(eslNumberOfDays)) && Number(eslNumberOfDays) > 0);

  // While Synchronize is checked, Maintenance Date visibly follows Expiration
  // Date as soon as it changes — not only when Apply is clicked. The input is
  // also disabled (see JSX) to make the automatic behavior clear.
  useEffect(() => {
    if (eslSynchronizeDates && eslExpirationDate !== "") {
      setEslMaintenanceDate(eslExpirationDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eslSynchronizeDates, eslExpirationDate]);

  // Apply enabled when the form is valid, a source license is selected, and
  // no request is pending. Loading is a normal disabled state — never
  // surfaced as an error.
  const eslCanSubmit =
    Boolean(eslSourceLicense) &&
    eslLicenseCountValid &&
    eslMaintenanceDate !== "" &&
    eslExpirationDate !== "" &&
    eslNumberOfDaysValid &&
    !createStandardLicense.isPending;

  // ── Edit Standard License — common Apply handler ──────────────────────────
  //
  // Edit-as-create: applies edits by creating a new Standard License
  // Configuration (POST /slconfig) built from the original card values plus
  // the user's changes. The original card is never modified.
  //
  //   1. Validate Maintenance Date, Expiration Date, Number of Days offset
  //      (optional), and Number of Standard Licenses.
  //   2. Resolve the complete raw CustomerConfig and the original
  //      StandardLicenseConfig entry from rawCustomers.
  //   3. Resolve the assigned SystemUser (when the Customer has one).
  //   4. Apply the optional Number of Days offset to Expiration Date.
  //   5. Compute final Maintenance Date (synchronized or independent).
  //   6. Require finalExpirationDate >= finalMaintenanceDate.
  //   7. Build a SlcCreateRequest:
  //        id: null                       — backend assigns the new ID
  //        customerConfig: rawCustomer    — same customer, same server
  //        productProfile: from rawRecord — unchanged from original
  //        profileRole:    from rawRecord — unchanged from original
  //        systemUser:     resolved above — unchanged from original
  //        numberOfLicenses: entered value
  //        maintenanceDate, expirationDate: computed epoch ms
  //        createdDate, modifiedDate: Date.now()
  //        enabled: true, versionId: 0, numberOfOccupiedLicenses: 0
  //   8. POST /slconfig via createStandardLicense.mutateAsync.
  //        On success: cache invalidation handled by the hook, close panel,
  //        clear selection. The original card stays unchanged; the new card
  //        appears in the refreshed GET /cust response.
  //        On failure: keep panel open, preserve entered values, surface error.
  const handleEslApply = async () => {
    setEslError(null);

    if (!eslSourceLicense) {
      setEslError("Unable to load the selected Standard License.");
      return;
    }

    const licenseId = Number(eslSourceLicense.id);
    if (!Number.isInteger(licenseId) || licenseId <= 0) {
      setEslError("Unable to load the selected Standard License.");
      return;
    }

    if (createStandardLicense.isPending) return;

    if (!eslMaintenanceDate) {
      setEslError("Select a Maintenance Date to apply.");
      return;
    }

    if (!eslExpirationDate) {
      setEslError("Select an Expiration Date to apply.");
      return;
    }

    const licenseCount = Number(eslNumberOfLicenses);
    if (!Number.isInteger(licenseCount) || licenseCount <= 0) {
      setEslError("Number of Standard Licenses must be a positive whole number.");
      return;
    }

    // Resolve the complete raw CustomerConfig.
    const rawCustomer = rawCustomers?.find(
      (c) => Number(c.id) === Number(effectiveCustomerId)
    );
    if (!rawCustomer || typeof rawCustomer.id !== "number" || rawCustomer.id <= 0) {
      setEslError("Unable to load the selected customer configuration.");
      return;
    }

    // Resolve the original raw StandardLicenseConfig to carry productProfile,
    // profileRole, and all other unchanged fields into the create payload.
    const rawRecord =
      rawCustomer.standardLicenseConfigs?.find(
        (record): record is StandardLicenseConfigRaw =>
          typeof record === "object" &&
          record !== null &&
          Number(record.id) === licenseId
      ) ?? null;

    if (!rawRecord) {
      setEslError("Unable to load the complete Standard License configuration.");
      return;
    }

    // Resolve the assigned SystemUser from the shared ["system-users"] cache —
    // no network request. useSystemUsers() pre-loads the cache whenever the
    // selected customer has a positive systemUserId. cflAssignedSystemUser is
    // derived from that same cache synchronously.
    const assignedSystemUserId = rawCustomer.systemUserId;
    let resolvedSystemUser: SystemUser | null = null;
    if (typeof assignedSystemUserId === "number" && assignedSystemUserId > 0) {
      if (
        cflAssignedSystemUser !== null &&
        Number(cflAssignedSystemUser.id) === assignedSystemUserId
      ) {
        resolvedSystemUser = cflAssignedSystemUser;
      } else {
        setEslError("Unable to load the assigned System User. Please try again.");
        return;
      }
    }

    // Dates are read directly from state — Number of Days has already been
    // applied to Maintenance Date in the input onChange handler.
    const maintenanceMs = cslToEpochMs(eslMaintenanceDate);
    const expirationMs = cslToEpochMs(eslExpirationDate);

    if (expirationMs < maintenanceMs) {
      setEslError("Expiration Date must be on or after Maintenance Date.");
      return;
    }

    const now = Date.now();

    // Build the create payload — id: null so the backend assigns a new ID.
    // productProfile and profileRole are forwarded verbatim from the original
    // raw record; the global serializeJacksonIdentity transformer handles @id
    // deduplication exactly as it does for the Create Standard License flow.
    const productProfile = rawRecord.productProfile as unknown as Record<string, unknown>;
    const profileRole = rawRecord.profileRole as unknown as Record<string, unknown>;

    try {
      await createStandardLicense.mutateAsync({
        id: null,
        enabled: true,
        versionId: 0,
        numberOfLicenses: licenseCount,
        numberOfOccupiedLicenses: 0,
        maintenanceDate: maintenanceMs,
        expirationDate: expirationMs,
        createdDate: now,
        modifiedDate: now,
        customerConfig: rawCustomer,
        productProfile,
        profileRole,
        systemUser: resolvedSystemUser,
      });

      // Cache invalidation handled by the hook. The original card remains
      // unchanged and the new card appears in the refreshed GET /cust response.
      closeEslPanel();
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 403) {
          setEslError("You do not have permission to create a Standard License.");
          return;
        }
        if (status === 409) {
          setEslError(
            "A Standard License with these values already exists."
          );
          return;
        }
        if (status === 400) {
          setEslError(
            "Unable to create the Standard License because the request data is invalid."
          );
          return;
        }
        if (!error.response) {
          setEslError(
            "Unable to prepare the Standard License create request."
          );
          return;
        }
      }
      setEslError("Unable to create the Standard License. Please try again.");
    }
  };

  // Derived: roles available for the selected profile.
  const cslAvailableRoles: ProfileRole[] = useMemo(
    () => cslSelectedProfile?.productProfile?.profileRoles ?? [],
    [cslSelectedProfile]
  );

  // Derived: whether the Apply button should be enabled.
  const cslCanSubmit =
    cslSelectedProfile !== null &&
    cslSelectedRole !== null &&
    cslNumberOfLicenses.trim() !== "" &&
    Number(cslNumberOfLicenses) > 0 &&
    cslMaintenanceDate !== "" &&
    cslExpirationDate !== "" &&
    !createStandardLicense.isPending;

  // ── Create Floating License — derived values ──────────────────────────────

  const cflAvailableRoles: ProfileRole[] = useMemo(
    () => cflSelectedProfile?.productProfile?.profileRoles ?? [],
    [cflSelectedProfile]
  );

  const cflCanSubmit =
    cflSelectedProfile !== null &&
    cflSelectedRole !== null &&
    cflNumberOfLicenses.trim() !== "" &&
    Number(cflNumberOfLicenses) > 0 &&
    cflDefaultCheckout.trim() !== "" &&
    Number(cflDefaultCheckout) > 0 &&
    cflCheckoutTimes.length > 0 &&
    cflMaintenanceDate !== "" &&
    cflExpirationDate !== "" &&
    cflSelectedGroupId !== null &&
    !cflIsPending;

  // ── Add Checkout Time ──────────────────────────────────────────────────────
  // Parses the input, validates it is a unique positive integer, adds it to
  // the checkout-times list, and clears the input. Triggered by the Add button
  // or Enter keydown in the input.
  const handleCflAddCheckoutTime = () => {
    const val = parseInt(cflCheckoutTimeInput.trim(), 10);
    if (!Number.isInteger(val) || val <= 0) {
      setCflSubmitError("Checkout time must be a positive integer (hours).");
      return;
    }
    if (cflCheckoutTimes.includes(val)) {
      setCflSubmitError(`Checkout time ${val}h is already in the list.`);
      return;
    }
    setCflCheckoutTimes((prev) => [...prev, val].sort((a, b) => a - b));
    setCflCheckoutTimeInput("");
    setCflSubmitError(null);
  };

  const handleCflRemoveCheckoutTime = (val: number) => {
    setCflCheckoutTimes((prev) => prev.filter((t) => t !== val));
  };

  // ── Create Floating License — Apply handler ───────────────────────────────
  //
  // Verified legacy flow:
  //   1. Validate all fields.
  //   2. Resolve the assigned System User from the pre-fetched cache
  //      (cflAssignedSystemUser). When the selected Customer has a positive
  //      systemUserId but the complete SystemUser object is unavailable,
  //      block Apply — the backend requires a non-null systemUser on the new
  //      FloatingLicenseConfig or getSystemUser() throws at delete time.
  //   3. Fetch the complete raw Group from GET /usergroups — the legacy payload
  //      is the full Group object (not the stripped CustomerConfigGroupRaw).
  //   4. Build the new FloatingLicenseConfig entry (id: null) and append it to
  //      group.floatingLicenseConfigs. systemUser is set to the complete
  //      assigned SystemUser object; never null when the Customer has one.
  //   5. PUT /usergroups with the complete modified Group → expect 201.
  //   6. Invalidate GET /cust caches so the new card appears.
  //   7. Close and reset the panel.
  const handleCreateFloatingApply = async () => {
    if (!cflSelectedProfile || !cflSelectedRole) {
      setCflSubmitError("Select a Product Profile and Profile Role.");
      return;
    }
    const licenseCount = Number(cflNumberOfLicenses);
    if (!Number.isInteger(licenseCount) || licenseCount <= 0) {
      setCflSubmitError("Number of Licenses must be a positive integer.");
      return;
    }
    const maxCheckout = Number(cflDefaultCheckout);
    if (!Number.isInteger(maxCheckout) || maxCheckout <= 0) {
      setCflSubmitError("Default checkout time must be a positive integer (hours).");
      return;
    }
    if (cflCheckoutTimes.length === 0) {
      setCflSubmitError("Add at least one checkout time.");
      return;
    }
    if (!cflMaintenanceDate) {
      setCflSubmitError("Maintenance Date is required.");
      return;
    }
    if (!cflExpirationDate) {
      setCflSubmitError("Expiration Date is required.");
      return;
    }
    if (cflExpirationDate < cflMaintenanceDate) {
      setCflSubmitError("Expiration Date must be on or after Maintenance Date.");
      return;
    }
    if (cflSelectedGroupId === null) {
      setCflSubmitError("No group is selected.");
      return;
    }

    // ── Resolve assigned System User ──────────────────────────────────────────
    // rawCustomer.systemUserId is the authoritative source. When positive, the
    // complete SystemUser must be available in the pre-fetched cache. Do not
    // send systemUser: null when the Customer has a positive systemUserId —
    // the backend calls getSystemUser() during delete and throws if null.
    const rawCustomer = rawCustomers?.find((c) => c.id === effectiveCustomerId);
    const assignedSystemUserId =
      typeof rawCustomer?.systemUserId === "number" && rawCustomer.systemUserId > 0
        ? rawCustomer.systemUserId
        : null;

    let resolvedSystemUser: SystemUser | null = null;
    if (assignedSystemUserId !== null) {
      // Confirm the cached user's ID matches the Customer's systemUserId.
      if (
        cflAssignedSystemUser !== null &&
        Number(cflAssignedSystemUser.id) === Number(assignedSystemUserId)
      ) {
        resolvedSystemUser = cflAssignedSystemUser;
      } else {
        // Customer has a positive systemUserId but the complete object is not
        // yet available — block Apply rather than persisting a null systemUser.
        setCflSubmitError("Unable to load the assigned System User.");
        return;
      }
    }

    setCflSubmitError(null);

    // Resolve the complete raw Group from the React Query cache — no network
    // request. The ["groups"] cache is populated by useUserGroups (mounted on
    // this page) and stays fresh for 5 minutes. The full Group object including
    // all existing floatingLicenseConfigs is available from the cache.
    const cachedGroupsForCreate = queryClient.getQueryData<Group[]>(["groups"]);
    const rawGroup = (cachedGroupsForCreate ?? []).find((g) => g.id === cflSelectedGroupId) ?? null;
    if (!rawGroup) {
      setCflSubmitError("The selected group could not be found.");
      return;
    }

    const now = Date.now();
    const maintenanceMs = cslToEpochMs(cflMaintenanceDate);
    const expirationMs = cslToEpochMs(cflExpirationDate);

    // Build the new Floating License config entry.
    // id: null — backend assigns the persisted id.
    // systemUser: complete assigned SystemUser object (or null when the
    //   Customer has no assigned System User — systemUserId is 0/null).
    // floatingLicenseCheckoutConfigs: each checkoutTime entry as { checkoutTime }.
    // The complete productProfile and profileRole objects are sent verbatim.
    const newConfig = {
      id: null,
      versionId: 0,
      enabled: true,
      maintenanceDate: maintenanceMs,
      expirationDate: expirationMs,
      createdDate: now,
      modifiedDate: now,
      numberOfLicenses: licenseCount,
      numberOfOccupiedLicenses: 0,
      maxCheckoutTimeInHours: maxCheckout,
      availableForCheckout: cflAvailableForCheckout,
      productProfile: cflSelectedProfile.productProfile,
      profileRole: cflSelectedRole,
      floatingLicenses: [],
      floatingLicenseCheckoutConfigs: cflCheckoutTimes.map((t) => ({ checkoutTime: t })),
      group: null,
      systemUser: resolvedSystemUser,
    };

    // Append the new config to the group's existing list and PUT the whole Group.
    const updatedGroup: Group = {
      ...rawGroup,
      floatingLicenseConfigs: [
        ...(rawGroup.floatingLicenseConfigs ?? []),
        newConfig as any,
      ],
    };

    // Cache invalidation (SERVER_LICENSES_QUERY_KEY + SERVER_LICENSES_RAW_QUERY_KEY)
    // is handled by useUpdateUserGroup.onSuccess.
    updateUserGroup.mutate(updatedGroup, {
      onSuccess: () => {
        setCflSelectedGroupId(null);
        setCflSelectedProfile(null);
        setCflSelectedRole(null);
        setCflNumberOfLicenses("");
        setCflAvailableForCheckout(false);
        setCflDefaultCheckout("");
        setCflCheckoutTimes([]);
        setCflCheckoutTimeInput("");
        setCflMaintenanceDate("");
        setCflExpirationDate("");
        setCflSubmitError(null);
        setCreateLicensePanel(null);
      },
      onError: (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 403) {
          setCflSubmitError("You do not have permission to create a Floating License.");
          return;
        }
        setCflSubmitError("Unable to create the Floating License. Please try again.");
      },
    });
  };

  // ── Create Standard License — Apply handler ───────────────────────────────
  //
  // Verified legacy flow:
  //   1. Validate all fields including rawCustomer and (when assigned) systemUser.
  //   2. Build the full payload:
  //      - id: null (new record)
  //      - customerConfig: complete raw CustomerConfigRaw from GET /cust
  //      - productProfile: complete object from GET /profiles
  //      - profileRole: complete object belonging to the chosen profile
  //      - systemUser: complete raw SystemUser from GET /sysusers when assigned
  //      - createdDate / modifiedDate: single Date.now() timestamp
  //      - dates: epoch ms at 23:59:59 local time
  //   3. POST /slconfig → expect HTTP 201.
  //   4. Invalidate GET /slconfig and GET /cust caches (handled by the hook).
  //   5. Close and reset the panel.
  const handleCreateStandardApply = async () => {
    // ── Field validation ──────────────────────────────────────────────────────
    if (!cslSelectedProfile || !cslSelectedRole) {
      setCslSubmitError("Select a Product Profile and Profile Role.");
      return;
    }
    const licenseCount = Number(cslNumberOfLicenses);
    if (!Number.isInteger(licenseCount) || licenseCount <= 0) {
      setCslSubmitError("Number of Licenses must be a positive integer.");
      return;
    }
    if (!cslMaintenanceDate) {
      setCslSubmitError("Maintenance Date is required.");
      return;
    }
    if (!cslExpirationDate) {
      setCslSubmitError("Expiration Date is required.");
      return;
    }
    // Expiration must not be before maintenance.
    if (cslExpirationDate < cslMaintenanceDate) {
      setCslSubmitError("Expiration Date must be on or after Maintenance Date.");
      return;
    }

    // ── Resolve complete raw CustomerConfig ───────────────────────────────────
    const rawCustomer = rawCustomers?.find((c) => c.id === effectiveCustomerId);
    if (!rawCustomer || typeof rawCustomer.id !== "number" || rawCustomer.id <= 0) {
      setCslSubmitError("Unable to load the selected customer configuration.");
      return;
    }

    // ── Resolve complete raw SystemUser (when assigned) — from shared cache ──
    // customerConfig.systemUserId is the authoritative source. When positive,
    // cflAssignedSystemUser holds the full SystemUser object derived from the
    // ["system-users"] cache (populated by useSystemUsers). No network call.
    const assignedSystemUserId = rawCustomer.systemUserId;
    let resolvedSystemUser: SystemUser | null = null;

    if (typeof assignedSystemUserId === "number" && assignedSystemUserId > 0) {
      if (
        cflAssignedSystemUser !== null &&
        Number(cflAssignedSystemUser.id) === assignedSystemUserId
      ) {
        resolvedSystemUser = cflAssignedSystemUser;
      } else {
        setCslSubmitError(
          "Unable to load the assigned System User. Please try again."
        );
        return;
      }
    }

    // ── Timestamps ────────────────────────────────────────────────────────────
    // Single value used for both createdDate and modifiedDate — internally
    // consistent and non-null, which the backend requires to serialize the
    // returned StandardLicenseConfig.
    const now = Date.now();
    if (!Number.isFinite(now)) {
      setCslSubmitError("Unable to generate a valid timestamp. Please try again.");
      return;
    }

    const maintenanceMs = cslToEpochMs(cslMaintenanceDate);
    const expirationMs = cslToEpochMs(cslExpirationDate);

    setCslSubmitError(null);

    // The complete ProductProfile object — forwarded verbatim to the backend.
    // Includes profileRoles, features, profileAuthorizations, and all nested
    // fields; serializeJacksonIdentity handles @id deduplication.
    const productProfile = cslSelectedProfile.productProfile as unknown as Record<string, unknown>;
    // The complete ProfileRole object — forwarded verbatim.
    const profileRole = cslSelectedRole as unknown as Record<string, unknown>;

    createStandardLicense.mutate(
      {
        id: null,
        enabled: true,
        versionId: 0,
        numberOfLicenses: licenseCount,
        numberOfOccupiedLicenses: 0,
        maintenanceDate: maintenanceMs,
        expirationDate: expirationMs,
        createdDate: now,
        modifiedDate: now,
        customerConfig: rawCustomer,
        productProfile,
        profileRole,
        systemUser: resolvedSystemUser,
      },
      {
        onSuccess: () => {
          // Reset form and close panel — cache invalidation handled by the hook.
          setCslSelectedProfile(null);
          setCslSelectedRole(null);
          setCslNumberOfLicenses("");
          setCslMaintenanceDate("");
          setCslExpirationDate("");
          setCslSubmitError(null);
          setCreateLicensePanel(null);
        },
        onError: (error: unknown) => {
          if (axios.isAxiosError(error) && error.response?.status === 403) {
            setCslSubmitError(
              "You do not have permission to create a Standard License."
            );
            return;
          }
          setCslSubmitError(
            "Unable to create the Standard License. Please try again."
          );
        },
      }
    );
  };

  // ── Scroll-into-view for inline panels ────────────────────────────────────
  // After a panel opens (next render), scroll it into view only when part of
  // it is outside the visible content area.  block:"nearest" avoids forcing
  // the panel to the top when it is already partially visible.

  useEffect(() => {
    if (!isCreatePanelOpen) return;
    const id = "create-server-license-panel";
    // Defer one frame so the panel is in the DOM before querying.
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isCreatePanelOpen]);

  useEffect(() => {
    if (!isEditPanelOpen) return;
    const id = "edit-customer-panel";
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isEditPanelOpen]);

  useEffect(() => {
    if (!createLicensePanel) return;
    const id =
      createLicensePanel === "standard"
        ? "create-standard-license-panel"
        : "create-floating-license-panel";
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [createLicensePanel]);

  useEffect(() => {
    if (!eflPanelOpen) return;
    const id = "edit-floating-license-panel";
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [eflPanelOpen]);

  useEffect(() => {
    if (!isAddCustomerPanelOpen) return;
    const id = "add-customer-panel";
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isAddCustomerPanelOpen]);

  // ── Seed new Customer IDs as collapsed ────────────────────────────────────
  // Runs whenever the customer list changes. Adds any Customer ID not yet seen
  // to collapsedSections so every section begins collapsed. IDs the user has
  // already toggled (tracked in userToggledSectionIds) are left untouched so
  // the user's explicit expand/collapse choices survive cache refreshes.
  useEffect(() => {
    if (!customers || customers.length === 0) return;
    setCollapsedSections((prev) => {
      const toggled = userToggledSectionIds.current;
      let changed = false;
      const next = new Set(prev);
      for (const c of customers) {
        if (!toggled.has(c.id) && !next.has(c.id)) {
          next.add(c.id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [customers]);

  // ── Prune stale selectedCustomerIds on data refresh ──────────────────────
  // Removes IDs that no longer exist in the latest customer list so the
  // multi-selection never shows a section that was deleted.
  useEffect(() => {
    if (!customers) return;
    const existingIds = new Set(customers.map((c) => c.id));
    setSelectedCustomerIds((prev) => {
      if (prev.size === 0) return prev;
      const next = new Set([...prev].filter((id) => existingIds.has(id)));
      if (next.size === prev.size) return prev;
      return next;
    });
  }, [customers]);

  // ── Create Server License panel helpers ───────────────────────────────────

  const defaultCreateFileName = (customerName: string | null | undefined): string => {
    const base = customerName?.trim();
    return base ? `${base}_server_license.txt` : "server_license.txt";
  };

  const openCreatePanel = () => {
    setIsFilterBarOpen(false);

    resetEditPanel();
    resetAddCustomerPanel();
    if (isCreatePanelOpen) {
      // Toggle off
      setIsCreatePanelOpen(false);
      setCreateFileName("");
      setIsExporting(false);
      setExportError(null);
      return;
    }
    setIsCreatePanelOpen(true);
    setCreateFileName(defaultCreateFileName(selectedCustomer?.name));
    // Move focus to the input on next render
    setTimeout(() => { createFileNameInputRef.current?.focus(); }, 0);
  };

  const closeCreatePanel = () => {
    setIsCreatePanelOpen(false);
    setCreateFileName("");
    setIsExporting(false);
    setExportError(null);
    createTriggerRef.current?.focus();
  };

  // ── Create Server License — filename builder ───────────────────────────────
  // Rules (verified legacy):
  //   "LicenseTest"                  → "LicenseTest_server_license.txt"
  //   "LicenseTest.txt"              → "LicenseTest_server_license.txt"
  //   "LicenseTest_server_license.txt" → "LicenseTest_server_license.txt"
  const buildDownloadFileName = (raw: string): string => {
    const SUFFIX = "_server_license.txt";
    const trimmed = raw.trim();
    if (trimmed.endsWith(SUFFIX)) return trimmed;
    // Strip a bare ".txt" extension (but not the full suffix) before appending.
    const base = trimmed.endsWith(".txt")
      ? trimmed.slice(0, trimmed.length - 4)
      : trimmed;
    return `${base}${SUFFIX}`;
  };

  // ── Create Server License — Apply handler ────────────────────────────────
  //
  // Legacy export endpoint: GET /cust/c/{numericId}
  //
  // Local behavior (limas.entities.select.criteria=uuid):
  //   The numeric ID is resolved as a UUID string → findByUuid returns null →
  //   the endpoint responds HTTP 200 with an empty body (Content-Length: 0).
  //
  // Frontend resolution order:
  //   1. GET /cust/c/{id} — response.data may be an object, a plain string,
  //      or empty (null / "" / undefined).
  //   2. If response.data is an object and .customerLicense is a non-empty
  //      string → use it.
  //   3. If response.data itself is a non-empty string → use it directly.
  //   4. If both are empty → fall back to the raw GET /cust record already
  //      cached for this customer and read .customerLicense from there.
  //      The raw record carries customerLicense at runtime even though
  //      CustomerConfigRaw deliberately excludes it from the TypeScript type
  //      (to prevent it reaching the view model).
  //   5. If the fallback value is also empty → show an error, no file created.
  //
  // On a genuine HTTP error → show the error, no fallback, no file.
  const handleCreateApply = async () => {
    if (!selectedCustomer || isExporting) return;
    const trimmedName = createFileName.trim();
    if (!trimmedName) return;

    setExportError(null);
    setIsExporting(true);

    try {
      const data = await serverLicensesApi.exportServerLicense(selectedCustomer.id);

      // ── Resolve license value from export response ──────────────────────
      let license: string | null = null;

      if (data !== null && data !== undefined && typeof data === "object") {
        // Shape 1: JSON object with customerLicense field (production).
        const cl = (data as Record<string, unknown>).customerLicense;
        if (typeof cl === "string" && cl.length > 0) {
          license = cl;
        }
      } else if (typeof data === "string" && data.length > 0) {
        // Shape 2: plain string response.
        license = data;
      }

      // ── Fallback: raw GET /cust record (uuid-criteria local environment) ─
      // GET /cust/c/{numericId} returns HTTP 200 with an empty body when the
      // backend resolves the numeric ID as a UUID and finds no match.
      // The raw GET /cust cache already holds the complete CustomerConfig
      // including customerLicense for all customers — use it as the source.
      if (!license) {
        const rawRecord = rawCustomers?.find((r) => r.id === selectedCustomer.id);
        // customerLicense is intentionally absent from the CustomerConfigRaw
        // TypeScript type but present at runtime. Access it safely via cast.
        const rawLicense = (rawRecord as Record<string, unknown> | undefined)?.customerLicense;
        if (typeof rawLicense === "string" && rawLicense.length > 0) {
          license = rawLicense;
        }
      }

      // ── Validate resolved value ─────────────────────────────────────────
      if (!license) {
        setExportError("The server returned an empty license. Please try again.");
        return;
      }

      // ── Trigger download: plain-text Blob, exact content, no transformation ─
      const fileName = buildDownloadFileName(trimmedName);
      const blob = new Blob([license], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);

      // Success — close the panel. Do not refetch GET /cust.
      closeCreatePanel();
    } catch (err) {
      // Genuine HTTP or network error — do not fall back to stale data.
      const message =
        err instanceof Error
          ? err.message
          : "Failed to export the server license. Please try again.";
      setExportError(message);
    } finally {
      setIsExporting(false);
    }
  };

  // ── Edit Customer panel helpers ────────────────────────────────────────────

  const resetCsuPanel = () => {
    setCsuPanelOpen(false);
    setCsuUsername("");
    setCsuFirstName("");
    setCsuLastName("");
    setCsuCompany("");
    setCsuEmail("");
    setCsuPassword("");
    setCsuRepeatPassword("");
    setCsuSelectedProfileIds(new Set());
    setCsuSelectedGroupIds(new Set());
    setCsuError(null);
    setIsCsuAssigning(false);
  };

  // ── Shared helper: resolve the complete raw System User assigned to the
  // selected Customer. Used by both openEsuPanel and handleDeleteSystemUser
  // so both code-paths use the same matching logic.
  //
  // Reads the already-loaded System User list from the React Query cache
  // (queryKey: systemUserQueryKeys.all) and falls back to a live fetch only
  // when the cache is empty. Matches by Number(u.id) === sysUserId so the
  // comparison is resilient to the Jackson resolver occasionally returning
  // the id field as a numeric-string or a reference-resolved value.
  const resolveAssignedRawSystemUser = async (
    sysUserId: number
  ): Promise<SystemUser | null> => {
    let allUsers: SystemUser[] | undefined =
      queryClient.getQueryData<SystemUser[]>(systemUserQueryKeys.all);

    if (!allUsers || allUsers.length === 0) {
      try {
        allUsers = await systemUsersApi.getAll();
      } catch {
        return null;
      }
    }

    return (
      allUsers.find((u) => Number(u.id) === sysUserId) ?? null
    );
  };

  const resetEsuPanel = () => {
    setEsuPanelOpen(false);
    setEsuRawSource(null);
    setEsuUsername("");
    setEsuFirstName("");
    setEsuLastName("");
    setEsuCompany("");
    setEsuEmail("");
    setEsuSelectedProfileIds(new Set());
    setEsuSelectedGroupIds(new Set());
    setEsuError(null);
  };

  // ── Delete System User — immediate DELETE /sysusers → PUT /cust ─────────
  //
  // Confirmed sequence (do not reverse):
  //   1. DELETE /sysusers/{numericSystemUserId} — no request body.
  //   2. Only on 200: PUT /cust with systemUserId: 0.
  //
  // The numeric ID comes directly from rawCustomer.systemUserId — no System
  // User lookup or UUID resolution is required.
  const handleDeleteSystemUser = async () => {
    if (isDeletingSystemUser) return;

    setDeleteSystemUserError(null);

    // ── Resolve raw Customer ──────────────────────────────────────────────
    const rawCustomer = rawCustomers?.find((r) => r.id === effectiveCustomerId);
    if (!rawCustomer || typeof rawCustomer.id !== "number" || rawCustomer.id <= 0) {
      setDeleteSystemUserError("Unable to load the complete Customer information.");
      return;
    }

    // Read the persisted numeric System User ID from the Customer record.
    const systemUserId = Number(rawCustomer.systemUserId);
    if (!Number.isInteger(systemUserId) || systemUserId <= 0) {
      setDeleteSystemUserError("Unable to load the assigned System User ID.");
      return;
    }

    setIsDeletingSystemUser(true);

    // ── Step 1: DELETE /sysusers/{numericSystemUserId} ────────────────────
    // Called directly via the API service (not the mutation hook) so the
    // hook's generic onError toast does not fire for the orchestrated flow.
    // A 409 whose response body identifies the user as not found means the
    // assignment is stale — treat the user as already gone and continue to
    // clear the Customer assignment without showing an error.
    try {
      await systemUsersApi.delete(systemUserId);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 403) {
          setDeleteSystemUserError("You do not have permission to delete this System User.");
          setIsDeletingSystemUser(false);
          return;
        }
        if (status === 409) {
          // Classify the 409: "not found" means stale assignment — continue.
          const responseData = error.response?.data;
          const backendMessage =
            typeof responseData === "object" &&
            responseData !== null &&
            "message" in responseData &&
            typeof (responseData as any).message === "string"
              ? (responseData as any).message as string
              : null;
          const isNotFound =
            backendMessage === null // no message body — assume gone
            || backendMessage.toLowerCase().includes("not found")
            || backendMessage.toLowerCase().includes("could not be found");
          if (!isNotFound) {
            // A 409 for a different reason — stop, do not call PUT /cust.
            setDeleteSystemUserError(backendMessage ?? "Unable to delete the System User. Please try again.");
            setIsDeletingSystemUser(false);
            return;
          }
          // isNotFound === true: fall through to Step 2 — no error shown.
        } else {
          setDeleteSystemUserError("Unable to delete the System User. Please try again.");
          setIsDeletingSystemUser(false);
          return;
        }
      } else {
        setDeleteSystemUserError("Unable to delete the System User. Please try again.");
        setIsDeletingSystemUser(false);
        return;
      }
    }

    // ── Step 2: PUT /cust — clear systemUserId to 0 ──────────────────────
    // Reached whether DELETE returned 200 or 409-not-found.
    const isStandard    = rawCustomer.isStandard    ?? false;
    const isHybrid      = rawCustomer.isHybrid      ?? false;
    const isFullLicense = rawCustomer.isFullLicense  ?? false;

    try {
      await updateCustomerConfig.mutateAsync({
        id:               rawCustomer.id,
        uuid:             rawCustomer.uuid,
        name:             rawCustomer.name             ?? "",
        serverHardwareId: rawCustomer.serverHardwareId ?? "",
        systemUserId:     0,   // only field changed
        isStandard,
        isHybrid,
        isFullLicense,
        userGroups:             rawCustomer.userGroups             ?? [],
        standardLicenseConfigs: rawCustomer.standardLicenseConfigs ?? [],
      });
    } catch (error: unknown) {
      // DELETE succeeded (or user was already gone) but PUT failed.
      // Do not retry DELETE. Refresh System User caches.
      setDeleteSystemUserError(
        "The System User is no longer available, but the Customer assignment could not be cleared."
      );
      await queryClient.invalidateQueries({ queryKey: systemUserQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: serverLicenseSystemUserQueryKey(systemUserId) });
      setIsDeletingSystemUser(false);
      return;
    }

    // ── Success: refresh caches once, close Edit System User panel ────────
    // useUpdateCustomerConfig.onSuccess already invalidated SERVER_LICENSES_*
    // keys. Invalidate System User caches here.
    resetEsuPanel();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: systemUserQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: serverLicenseSystemUserQueryKey(systemUserId) }),
    ]);

    setIsDeletingSystemUser(false);
  };

  // ── Edit System User — open helper ────────────────────────────────────────
  // Called when the pencil beside the assigned System User is clicked.
  // Resolves the complete raw System User from allUserGroups-adjacent cache
  // (GET /sysusers via systemUserQueryKeys.all) and pre-fills the form.
  const openEsuPanel = async () => {
    if (esuPanelOpen) {
      resetEsuPanel();
      return;
    }

    // Close Create System User panel if open.
    resetCsuPanel();

    // The systemUserId comes from the selected customer's raw record.
    const rawCustomer = rawCustomers?.find((r) => r.id === effectiveCustomerId);
    const sysUserId = typeof rawCustomer?.systemUserId === "number" && rawCustomer.systemUserId > 0
      ? rawCustomer.systemUserId
      : null;

    if (!sysUserId) {
      setEsuError("Unable to load the complete System User information.");
      setEsuPanelOpen(true);
      return;
    }

    // Resolve via the shared helper — reads the RQ cache first, falls back
    // to a live GET /sysusers only when the cache is empty. Matches by
    // Number(u.id) === sysUserId for resilience against Jackson resolver
    // returning id as a numeric-string in some environments.
    const rawSysUser = await resolveAssignedRawSystemUser(sysUserId);

    if (!rawSysUser) {
      setEsuError("Unable to load the complete System User information.");
      setEsuPanelOpen(true);
      return;
    }

    // Pre-fill from raw System User.
    setEsuRawSource(rawSysUser);
    setEsuUsername(rawSysUser.userName ?? "");
    setEsuFirstName(rawSysUser.firstName ?? "");
    setEsuLastName(rawSysUser.lastName ?? "");
    setEsuCompany(rawSysUser.company ?? "");
    setEsuEmail(rawSysUser.email ?? "");

    // Resolve selected profile IDs from existing profiles list.
    // The profiles field on SystemUser may contain expanded objects or Jackson
    // back-references; extract by numeric id where possible.
    const initialProfileIds = new Set<number>(
      (rawSysUser.profiles ?? [])
        .map((p) => (typeof p === "object" && p !== null && typeof (p as any).id === "number"
          ? (p as any).id as number
          : null))
        .filter((id): id is number => id !== null && id > 0)
    );
    setEsuSelectedProfileIds(initialProfileIds);

    // Resolve selected group IDs from Customer's existing groups.
    const initialGroupIds = new Set<number>(
      (rawSysUser.groups ?? [])
        .map((g) => {
          if (typeof g === "string") return null;
          if (typeof g === "object" && g !== null && typeof (g as any).id === "number")
            return (g as any).id as number;
          return null;
        })
        .filter((id): id is number => id !== null && id > 0)
    );
    setEsuSelectedGroupIds(initialGroupIds);

    setEsuError(null);
    setEsuPanelOpen(true);
  };

  // ── Edit System User — Apply handler ──────────────────────────────────────
  //
  // Validation: all text fields required, valid email, ≥1 profile, ≥1 group.
  // Apply enabled only when at least one field differs from the source.
  // Spreads the complete raw System User and overwrites only the edited fields.
  // No PUT /cust. No PUT /usergroups. Exactly one PUT /sysusers.
  const handleEsuApply = async () => {
    if (updateSystemUser.isPending) return;
    if (!esuRawSource) return;

    setEsuError(null);

    const username  = esuUsername.trim();
    const firstName = esuFirstName.trim();
    const lastName  = esuLastName.trim();
    const company   = esuCompany.trim();
    const email     = esuEmail.trim();

    if (!username || !firstName || !lastName || !company || !email) {
      setEsuError("All fields are required.");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      setEsuError("Enter a valid email address.");
      return;
    }

    if (esuSelectedProfileIds.size === 0) {
      setEsuError("No Profile is selected.");
      return;
    }

    if (esuSelectedGroupIds.size === 0) {
      setEsuError("Select at least one User Group.");
      return;
    }

    // ── Resolve complete Profile objects ──────────────────────────────────
    const resolvedProfiles = profilesForEsu.filter(
      (p) => p.productProfile?.id != null && esuSelectedProfileIds.has(p.productProfile.id)
    );
    if (resolvedProfiles.length !== esuSelectedProfileIds.size) {
      setEsuError("Unable to load the complete Profile or User Group information.");
      return;
    }

    // ── Resolve complete Group objects from allUserGroups ─────────────────
    const resolvedGroups = (allUserGroups ?? []).filter((g) => esuSelectedGroupIds.has(g.id));
    if (resolvedGroups.length !== esuSelectedGroupIds.size) {
      setEsuError("Unable to load the complete Profile or User Group information.");
      return;
    }

    // ── Build the update request ──────────────────────────────────────────
    // Spread the complete raw System User, overwrite only the edited fields.
    // Password, id, @id, enabled, systemUserRole, isCustomerConfig, isPrivate,
    // isDefault, contact, local — all forwarded unchanged from esuRawSource.
    const updateRequest = {
      ...esuRawSource,
      userName:  username,
      firstName,
      lastName,
      company,
      email,
      profiles:  resolvedProfiles.map((p) => ({
        id:   p.productProfile.id,
        name: p.productProfile.name,
      })),
      groups: resolvedGroups.map((g) => ({ id: g.id, name: g.name })),
    };

    // ── PUT /sysusers exactly once ────────────────────────────────────────
    try {
      await updateSystemUser.mutateAsync(updateRequest as any);

      // useUpdateSystemUser.onSuccess updates the System User cache optimistically.
      // Also invalidate Customer caches so the Edit Customer System User row
      // reflects any userName change, and invalidate the narrow lookup cache.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: SERVER_LICENSES_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SERVER_LICENSES_RAW_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: systemUserQueryKeys.all }),
        ...(typeof esuRawSource.id === "number" && esuRawSource.id > 0
          ? [queryClient.invalidateQueries({
              queryKey: serverLicenseSystemUserQueryKey(esuRawSource.id),
            })]
          : []),
      ]);

      resetEsuPanel();
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setEsuError("You do not have permission to edit this System User.");
      } else if (axios.isAxiosError(error) && error.response?.status === 409) {
        setEsuError("A System User with this username or email already exists.");
      } else {
        setEsuError("Unable to update the System User. Please try again.");
      }
    }
  };

  // ── Create System User — Apply handler ────────────────────────────────────
  //
  // Validation order:
  //   1. All required text fields non-blank (trim, except passwords).
  //   2. Passwords match.
  //   3. Valid email shape.
  //   4. At least one Profile selected.
  //   5. At least one User Group selected.
  //   6. All selected objects resolvable from already-loaded data.
  //
  // On success: close CSU panel, keep Edit Customer open, refresh caches.
  // On failure: keep both panels open, preserve all entered values.
  // No extra GETs are made inside this handler.
  const handleCsuApply = async () => {
    if (createSystemUser.isPending) return;

    setCsuError(null);

    // ── Text validation ───────────────────────────────────────────────────
    const username  = csuUsername.trim();
    const firstName = csuFirstName.trim();
    const lastName  = csuLastName.trim();
    const company   = csuCompany.trim();
    const email     = csuEmail.trim();

    if (!username || !firstName || !lastName || !company || !email ||
        !csuPassword || !csuRepeatPassword) {
      setCsuError("All fields are required.");
      return;
    }

    // ── Password match ────────────────────────────────────────────────────
    if (csuPassword !== csuRepeatPassword) {
      setCsuError("Passwords do not match.");
      return;
    }

    // ── Email format ──────────────────────────────────────────────────────
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      setCsuError("Enter a valid email address.");
      return;
    }

    // ── Profile selection ─────────────────────────────────────────────────
    if (csuSelectedProfileIds.size === 0) {
      setCsuError("Select at least one Profile.");
      return;
    }

    // ── Group selection ───────────────────────────────────────────────────
    if (csuSelectedGroupIds.size === 0) {
      setCsuError("Select at least one User Group.");
      return;
    }

    // ── Resolve complete Profile objects ──────────────────────────────────
    // profilesForCsu is already loaded (Apply is only enabled when loaded).
    const resolvedProfiles = profilesForCsu.filter(
      (p) => p.productProfile?.id != null && csuSelectedProfileIds.has(p.productProfile.id)
    );
    if (resolvedProfiles.length !== csuSelectedProfileIds.size) {
      setCsuError("Unable to load the complete Profile or User Group information.");
      return;
    }

    // ── Resolve complete Group objects ────────────────────────────────────
    // customerGroups comes from the already-loaded selected Customer data.
    const resolvedGroups = customerGroups.filter(
      (g) => csuSelectedGroupIds.has(g.id)
    );
    if (resolvedGroups.length !== csuSelectedGroupIds.size) {
      setCsuError("Unable to load the complete Profile or User Group information.");
      return;
    }

    // ── Build request using the existing CreateSystemUserRequest contract ─
    // Fields mirror the established System User creation flow on the
    // System User Dashboard page. Repeat Password is UI validation only.
    const request = {
      userName:   username,
      firstName,
      lastName,
      email,
      company,
      contact:    null,
      local:      null,
      password:   csuPassword,
      enabled:    true,
      groups:     resolvedGroups.map((g) => ({ id: g.id, name: g.name })),
      profiles:   resolvedProfiles.map((p) => ({
        id:   p.productProfile.id,
        name: p.productProfile.name,
      })),
      systemUserRole: { id: 2, name: "SUPER_USER" as const },
      isCustomerConfig: true,
      isPrivate:  false,
      isDefault:  false,
    };

    // ── Step 1: POST /sysusers ────────────────────────────────────────────
    let createdSystemUserId: number;
    try {
      const created = await createSystemUser.mutateAsync(request);

      // Validate the response carries a persisted ID.
      const id = Number(created?.id);
      if (!Number.isInteger(id) || id <= 0) {
        setCsuError("Unable to create the System User. Please try again.");
        return;
      }
      createdSystemUserId = id;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setCsuError("You do not have permission to create a System User.");
      } else if (axios.isAxiosError(error) && error.response?.status === 409) {
        setCsuError("A System User with this username or email already exists.");
      } else {
        setCsuError("Unable to create the System User. Please try again.");
      }
      return; // Do not proceed to PUT /cust — System User was not created.
    }

    // ── Step 2: PUT /cust — assign the new System User to the Customer ────
    // Resolve the complete raw CustomerConfig. Every other field is forwarded
    // verbatim; only systemUserId is overwritten.
    setIsCsuAssigning(true);
    const rawCustomer = rawCustomers?.find((r) => r.id === effectiveCustomerId);
    if (!rawCustomer || typeof rawCustomer.id !== "number" || rawCustomer.id <= 0) {
      setCsuError(
        "The System User was created, but could not be assigned to the Customer."
      );
      setIsCsuAssigning(false);
      return;
    }

    const isStandard    = rawCustomer.isStandard    ?? false;
    const isHybrid      = rawCustomer.isHybrid      ?? false;
    const isFullLicense = rawCustomer.isFullLicense  ?? false;

    try {
      await updateCustomerConfig.mutateAsync({
        id:               rawCustomer.id,
        uuid:             rawCustomer.uuid,
        name:             rawCustomer.name             ?? "",
        serverHardwareId: rawCustomer.serverHardwareId ?? "",
        systemUserId:     createdSystemUserId,  // only field changed
        isStandard,
        isHybrid,
        isFullLicense,
        userGroups:           rawCustomer.userGroups           ?? [],
        standardLicenseConfigs: rawCustomer.standardLicenseConfigs ?? [],
      });
    } catch (error: unknown) {
      // POST succeeded, PUT failed — user was created but not assigned.
      // Do not retry POST. Keep both panels open so the operator can retry.
      setCsuError(
        "The System User was created, but could not be assigned to the Customer."
      );
      setIsCsuAssigning(false);
      return;
    }

    // ── Step 3: Refresh caches once, then close CSU panel ─────────────────
    // useUpdateCustomerConfig.onSuccess already invalidated SERVER_LICENSES_QUERY_KEY
    // and SERVER_LICENSES_RAW_QUERY_KEY. Invalidate System User caches here so
    // the Edit Customer System User row shows the assigned name.
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: systemUserQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: ["userGroups"] }),
      queryClient.invalidateQueries({
        queryKey: serverLicenseSystemUserQueryKey(createdSystemUserId),
      }),
    ]);

    setIsCsuAssigning(false);
    resetCsuPanel();
  };

  const resetEditPanel = () => {
    setIsEditPanelOpen(false);
    setEditName("");
    setEditHardwareId("");
    setEditServerType("Standard");
    setGroupSubEditor(null);
    setGroupSubName("");
    setEditError(null);
    setLocalNewGroups([]);
    setLocalNewGroupIds(new Set());
    setGroupSubError(null);
    setIsCreatingGroup(false);
    setIsUpdatingGroup(false);
    setDeletedGroupIds(new Set());
    setDeletingGroupId(null);
    setEditDeleteError(null);
    setIsEditApplyInProgress(false);
    setIsDeletingSystemUser(false);
    setDeleteSystemUserError(null);
    resetCsuPanel();
    resetEsuPanel();
  };

  const openEditPanel = () => {
    setIsFilterBarOpen(false);

    setIsCreatePanelOpen(false);
    setCreateFileName("");
    resetAddCustomerPanel();
    if (isEditPanelOpen) {
      resetEditPanel();
      return;
    }
    // Pre-fill from currently selected customer
    setEditName(selectedCustomer?.name ?? "");
    setEditHardwareId(selectedCustomer?.hardwareId ?? "");
    setEditServerType(selectedCustomer?.serverType ?? "Standard");
    setGroupSubEditor(null);
    setGroupSubName("");
    setLocalNewGroups([]);
    setLocalNewGroupIds(new Set());
    setGroupSubError(null);
    setIsCreatingGroup(false);
    setDeletedGroupIds(new Set());
    setDeletingGroupId(null);
    setEditDeleteError(null);
    setIsEditPanelOpen(true);
    setTimeout(() => { editNameInputRef.current?.focus(); }, 0);
  };

  const closeEditPanel = () => {
    resetEditPanel();
    editTriggerRef.current?.focus();
  };

  // ── Add Customer panel helpers ─────────────────────────────────────────────
  // Mirrors the Create Server License / Edit Customer inline-panel pattern.

  const resetAddCustomerPanel = () => {
    setIsAddCustomerPanelOpen(false);
    setAddCustomerName("");
    setAddCustomerHardwareId("");
    setAddCustomerServerType("Standard");
    setAddCustomerError(null);
  };

  const openAddCustomerPanel = () => {
    setIsFilterBarOpen(false);

    // Only one customer-level inline panel open at a time — close and reset
    // Create Server License and Edit Customer before opening this one.
    setIsCreatePanelOpen(false);
    setCreateFileName("");
    setIsExporting(false);
    setExportError(null);
    resetEditPanel();
    if (isAddCustomerPanelOpen) {
      // Toggle off
      resetAddCustomerPanel();
      return;
    }
    setAddCustomerName("");
    setAddCustomerHardwareId("");
    setAddCustomerServerType("Standard");
    setAddCustomerError(null);
    setIsAddCustomerPanelOpen(true);
    setTimeout(() => { addCustomerNameInputRef.current?.focus(); }, 0);
  };

  const closeAddCustomerPanel = () => {
    if (createCustomerConfig.isPending) return;
    resetAddCustomerPanel();
    addCustomerTriggerRef.current?.focus();
  };

  // Derived: Customer Name and Server Hardware ID are required, trimmed, and
  // must not be only whitespace. Server Type always has exactly one value
  // selected (local state default is "Standard").
  const addCustomerNameValid = addCustomerName.trim() !== "";
  const addCustomerHardwareIdValid = addCustomerHardwareId.trim() !== "";

  // Apply enabled when both required fields are valid and no create request
  // is currently pending.
  const addCustomerCanSubmit =
    addCustomerNameValid &&
    addCustomerHardwareIdValid &&
    !createCustomerConfig.isPending;

  // ── Add Customer — Apply handler ──────────────────────────────────────────
  //
  // Flow:
  //   1. Trim Customer Name and Server Hardware ID.
  //   2. Validate both are non-empty.
  //   3. Convert the selected Server Type into the three boolean flags —
  //      exactly one true.
  //   4. POST /cust exactly once via mutateAsync.
  //   5. On success: validate response.id > 0 and the returned flags match
  //      the selected type, invalidate caches (handled by the hook), close
  //      and reset the panel, and select the newly created customer by its
  //      returned id. Overview collapse state is independent and untouched.
  //   6. On failure: keep the panel open, preserve all entered values, show
  //      the 403-specific or generic inline error. Caches are not invalidated.
  const handleAddCustomerApply = async () => {
    if (createCustomerConfig.isPending) return;

    const trimmedName = addCustomerName.trim();
    const trimmedHardwareId = addCustomerHardwareId.trim();

    if (!trimmedName) {
      setAddCustomerError("Customer Name is required.");
      return;
    }
    if (!trimmedHardwareId) {
      setAddCustomerError("Server Hardware ID is required.");
      return;
    }

    setAddCustomerError(null);

    // Server-type flags — exactly one is true.
    const isStandard = addCustomerServerType === "Standard";
    const isFullLicense = addCustomerServerType === "Full License";
    const isHybrid = addCustomerServerType === "Hybrid";

    try {
      const created = await createCustomerConfig.mutateAsync({
        name: trimmedName,
        serverHardwareId: trimmedHardwareId,
        isStandard,
        isHybrid,
        isFullLicense,
      });

      if (!Number.isInteger(created.id) || created.id <= 0) {
        setAddCustomerError("Unable to add the Customer. Please try again.");
        return;
      }

      // Sanity-check the returned server-type flags match the selection —
      // does not block success, but guards against a silently divergent
      // backend response.
      const returnedFlagsMatch =
        Boolean(created.isStandard) === isStandard &&
        Boolean(created.isHybrid) === isHybrid &&
        Boolean(created.isFullLicense) === isFullLicense;
      if (!returnedFlagsMatch) {
        // Log-only — the record was still created; caches are invalidated
        // below so the page reflects whatever the backend actually persisted.
        console.warn(
          "[Add Customer] Returned server-type flags do not match the selected type.",
          { selected: addCustomerServerType, created }
        );
      }

      // Close and reset the panel, then select the new customer by its
      // returned id — reuses the same selection-switch logic as the Server
      // License selector. Selection is independent of the caches invalidated
      // by the mutation hook — GET /cust refetch will include the new record.
      resetAddCustomerPanel();
      handleSelectCustomer(created.id);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setAddCustomerError("You do not have permission to add a Customer.");
        return;
      }
      setAddCustomerError("Unable to add the Customer. Please try again.");
    }
  };

  // ── Edit Customer mutation ────────────────────────────────────────────────
  const updateCustomerConfig = useUpdateCustomerConfig();

  // Derived: whether the form differs from the original selected customer,
  // or staged Edit System User fields differ from the loaded raw source.
  // Deletions and Group additions are persisted immediately (on click) so they
  // do not contribute to the main Apply dirty state.
  //
  // Server Type is compared against the three raw boolean flags (isStandard,
  // isFullLicense, isHybrid) from the raw record rather than the derived
  // serverType string.  This ensures that changing only Server Type reliably
  // enables Apply regardless of the raw flag combination stored on the server.
  const editFormDirty = (() => {
    if (selectedCustomer === null) return false;
    const rawRecord = rawCustomers?.find((r) => r.id === selectedCustomer.id);
    const rawIsStandard    = rawRecord?.isStandard    === true;
    const rawIsFullLicense = rawRecord?.isFullLicense === true;
    const rawIsHybrid      = rawRecord?.isHybrid      === true;
    const customerDirty =
      editName.trim() !== selectedCustomer.name ||
      editHardwareId.trim() !== (selectedCustomer.hardwareId ?? "") ||
      (editServerType === "Standard"    ) !== rawIsStandard    ||
      (editServerType === "Full License") !== rawIsFullLicense ||
      (editServerType === "Hybrid"      ) !== rawIsHybrid;
    // Staged Edit System User changes — dirty when any field differs from source.
    const esuDirty =
      esuPanelOpen &&
      esuRawSource !== null && (
        esuUsername.trim()   !== (esuRawSource.userName  ?? "") ||
        esuFirstName.trim()  !== (esuRawSource.firstName ?? "") ||
        esuLastName.trim()   !== (esuRawSource.lastName  ?? "") ||
        esuCompany.trim()    !== (esuRawSource.company   ?? "") ||
        esuEmail.trim()      !== (esuRawSource.email     ?? "") ||
        esuSelectedProfileIds.size > 0 ||
        esuSelectedGroupIds.size > 0
      );
    return customerDirty || esuDirty;
  })();

  // Apply is enabled when: non-empty name, non-empty hardwareId, form is
  // dirty, and no operation is currently running.
  const editApplyEnabled =
    selectedCustomer !== null &&
    editName.trim().length > 0 &&
    editHardwareId.trim().length > 0 &&
    editFormDirty &&
    !isEditApplyInProgress &&
    !updateCustomerConfig.isPending &&
    !updateSystemUser.isPending;

  const handleEditApply = async () => {
    if (!selectedCustomer || !editApplyEnabled) return;

    // Look up the complete raw CustomerConfigRaw for this customer.
    // The raw record contains standardLicenseConfigs and userGroups with all
    // their nested fields (expirationDate, maintenanceDate, productProfile,
    // etc.) that CustomerLicenseGenerator requires on the backend.
    const rawRecord = rawCustomers?.find((r) => r.id === selectedCustomer.id);

    if (!rawRecord) {
      setEditError("Customer data not yet loaded. Please wait and try again.");
      return;
    }

    setEditError(null);
    setIsEditApplyInProgress(true);

    // ── Build final Group collection for PUT /cust ────────────────────────────
    // Groups are now persisted immediately by handleAddGroupApply (POST + PUT on
    // click), so persistedEditCustomerGroups already reflects the current state.
    // No unsaved Group staging remains to flush here.
    const seenIds = new Set<number>();
    const finalGroups: CustomerConfigGroupRaw[] = [];
    const addToFinal = (g: { id: number; name?: string | null; enabled?: boolean | null }) => {
      const n = Number(g.id);
      if (!Number.isInteger(n) || n <= 0) return;
      if (seenIds.has(n)) return;
      seenIds.add(n);
      finalGroups.push({ id: n, name: g.name ?? null, enabled: g.enabled ?? null });
    };
    for (const g of persistedEditCustomerGroups) addToFinal(g);

    // Server-type flags — exactly one is true (Part 2 mappings).
    const isStandard    = editServerType === "Standard";
    const isFullLicense = editServerType === "Full License";
    const isHybrid      = editServerType === "Hybrid";

    // ── PUT /cust ─────────────────────────────────────────────────────────────
    try {
      await updateCustomerConfig.mutateAsync({
        // Spread-equivalent: all raw fields forwarded, only editable fields
        // overwritten. customerLicense is absent from rawRecord (intentionally
        // excluded from CustomerConfigRaw) and is regenerated server-side.
        id: rawRecord.id,
        uuid: rawRecord.uuid,
        name: editName.trim(),
        serverHardwareId: editHardwareId.trim(),
        systemUserId: rawRecord.systemUserId ?? 0,
        isStandard,
        isHybrid,
        isFullLicense,
        userGroups: finalGroups,
        standardLicenseConfigs: rawRecord.standardLicenseConfigs ?? [],
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save. Please try again.";
      setEditError(message);
      setIsEditApplyInProgress(false);
      return;
    }

    // ── PUT /sysusers — flush staged Edit System User changes ─────────────────
    // Only when the ESU panel is open and has a loaded raw source.
    // Reuses handleEsuApply's validation and payload builder.
    if (esuPanelOpen && esuRawSource !== null) {
      const username  = esuUsername.trim();
      const firstName = esuFirstName.trim();
      const lastName  = esuLastName.trim();
      const company   = esuCompany.trim();
      const email     = esuEmail.trim();

      // Validate required fields.
      if (!username || !firstName || !lastName || !company || !email) {
        setEditError("System User: all fields are required.");
        setIsEditApplyInProgress(false);
        return;
      }
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        setEditError("System User: enter a valid email address.");
        setIsEditApplyInProgress(false);
        return;
      }
      if (esuSelectedProfileIds.size === 0) {
        setEditError("System User: select at least one Profile.");
        setIsEditApplyInProgress(false);
        return;
      }
      if (esuSelectedGroupIds.size === 0) {
        setEditError("System User: select at least one User Group.");
        setIsEditApplyInProgress(false);
        return;
      }

      const resolvedProfiles = profilesForEsu.filter(
        (p) => p.productProfile?.id != null && esuSelectedProfileIds.has(p.productProfile.id)
      );
      const resolvedGroups = (allUserGroups ?? []).filter((g) => esuSelectedGroupIds.has(g.id));

      if (resolvedProfiles.length !== esuSelectedProfileIds.size ||
          resolvedGroups.length   !== esuSelectedGroupIds.size) {
        setEditError("System User: unable to load complete Profile or User Group data.");
        setIsEditApplyInProgress(false);
        return;
      }

      const esuRequest = {
        ...esuRawSource,
        userName:  username,
        firstName,
        lastName,
        company,
        email,
        profiles: resolvedProfiles.map((p) => ({
          id:   p.productProfile.id,
          name: p.productProfile.name,
        })),
        groups: resolvedGroups.map((g) => ({ id: g.id, name: g.name })),
      };

      try {
        await updateSystemUser.mutateAsync(esuRequest as any);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: systemUserQueryKeys.all }),
          ...(typeof esuRawSource.id === "number" && esuRawSource.id > 0
            ? [queryClient.invalidateQueries({
                queryKey: serverLicenseSystemUserQueryKey(esuRawSource.id),
              })]
            : []),
        ]);
      } catch (err) {
        // Customer was already updated. ESU failed — keep panel open for retry.
        if (axios.isAxiosError(err) && err.response?.status === 403) {
          setEditError("Customer updated. System User: permission denied.");
        } else if (axios.isAxiosError(err) && err.response?.status === 409) {
          setEditError("Customer updated. System User: username or email already in use.");
        } else {
          setEditError("Customer updated. System User could not be saved — please try again.");
        }
        setIsEditApplyInProgress(false);
        return;
      }
    }

    // Both GET /cust caches invalidated by the mutation hook on success.
    closeEditPanel();
  };

  // ── Create Group (POST /usergroups → PUT /cust) ──────────────────────────
  // Fires when the user clicks Add in the "add" sub-editor inside Edit Customer.
  // Only active for Full License and Hybrid server types.
  //
  // Flow:
  //   1. Validate non-empty trimmed name.
  //   2. GET /usergroups — check for duplicate name (case-insensitive).
  //   3. POST /usergroups — exact legacy payload.
  //   4. GET /usergroups — find the newly created group by exact trimmed name.
  //   5. Confirm the found group has a valid numeric id > 0.
  //   6. PUT /cust — assign the new Group to the Customer immediately.
  //      Spreads the complete raw Customer record; adds the new Group to userGroups.
  //   7. Caches invalidated by PUT /cust mutation on success.
  //   8. Close the sub-editor.
  //   On any failure: keep the sub-editor open, preserve the name, show inline error.
  const handleAddGroupApply = async () => {
    if (!selectedCustomer) return;
    const trimmedName = groupSubName.trim();

    // 1. Require a non-empty name.
    if (!trimmedName) {
      setGroupSubError("Group name is required.");
      return;
    }

    setGroupSubError(null);
    setIsCreatingGroup(true);

    try {
      // 2. Fetch global user groups list for duplicate check.
      let allGroups: Group[];
      try {
        allGroups = await userGroupsApi.getAll();
      } catch {
        setGroupSubError("Unable to verify group names. Please try again.");
        return;
      }

      const nameLower = trimmedName.toLowerCase();

      // Global duplicate check — case-insensitive.
      const existsGlobally = allGroups.some(
        (g) => (g.name ?? "").toLowerCase() === nameLower
      );
      if (existsGlobally) {
        setGroupSubError("A user group with this name already exists.");
        return;
      }

      // 3. POST /usergroups — exact legacy payload.
      await userGroupsApi.create({
        name: trimmedName,
        comment: "",
        numberOfUsers: 0,
        children: [],
        parent: null,
        enabled: true,
      });

      // 4. Refetch GET /usergroups to find the newly created group by name.
      let refreshed: Group[];
      try {
        refreshed = await userGroupsApi.getAll();
      } catch {
        setGroupSubError("Group was created but could not be confirmed. Please refresh and try again.");
        return;
      }

      const persisted = refreshed.find(
        (g) => (g.name ?? "").toLowerCase() === nameLower
      );

      // 5. Confirm a valid numeric id > 0.
      if (!persisted || typeof persisted.id !== "number" || persisted.id <= 0) {
        setGroupSubError("Unable to load the created group. Please refresh and try again.");
        return;
      }

      // 6. PUT /cust — assign the new Group immediately.
      // Resolve the complete raw Customer record for the spread.
      const rawRecord = rawCustomers?.find((r) => r.id === selectedCustomer.id);
      if (!rawRecord) {
        setGroupSubError("Customer data not yet loaded. Please try again.");
        return;
      }

      // Build the final userGroups: existing persisted groups + the new one.
      const existingGroups: CustomerConfigGroupRaw[] = (rawRecord.userGroups ?? []).filter(
        (g) => typeof g.id === "number" && g.id > 0
      );
      const newGroupRaw: CustomerConfigGroupRaw = {
        id: persisted.id,
        name: persisted.name,
        enabled: persisted.enabled ?? null,
      };
      const seenPut = new Set<number>();
      const mergedForPut: CustomerConfigGroupRaw[] = [];
      for (const g of [...existingGroups, newGroupRaw]) {
        const n = Number(g.id);
        if (!Number.isInteger(n) || n <= 0 || seenPut.has(n)) continue;
        seenPut.add(n);
        mergedForPut.push(g);
      }

      const isStandard    = editServerType === "Standard";
      const isFullLicense = editServerType === "Full License";
      const isHybrid      = editServerType === "Hybrid";

      try {
        await updateCustomerConfig.mutateAsync({
          id: rawRecord.id,
          uuid: rawRecord.uuid,
          name: editName.trim() || (rawRecord.name ?? ""),
          serverHardwareId: editHardwareId.trim(),
          systemUserId: rawRecord.systemUserId ?? 0,
          isStandard,
          isHybrid,
          isFullLicense,
          userGroups: mergedForPut,
          standardLicenseConfigs: rawRecord.standardLicenseConfigs ?? [],
        });
      } catch (err) {
        // Group was created on the server but Customer update failed.
        // The group will appear in the list after cache refresh via invalidation
        // triggered by the failed mutation (onError does not invalidate, so the
        // user must apply or refresh to see it). Show an actionable message.
        const message =
          axios.isAxiosError(err) && err.response?.status === 403
            ? "You do not have permission to update this Customer."
            : "Group was created but could not be assigned to the Customer. Please apply again.";
        setGroupSubError(message);
        return;
      }

      // 7. Caches invalidated by PUT /cust mutation hook on success.
      // 8. Close the sub-editor and clear the input.
      setGroupSubEditor(null);
      setGroupSubName("");
      setGroupSubError(null);
    } catch (err) {
      // POST /usergroups failed — keep the sub-editor open, preserve name.
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setGroupSubError("You do not have permission to create this User Group.");
      } else {
        const message =
          err instanceof Error ? err.message : "Failed to create group. Please try again.";
        setGroupSubError(message);
      }
    } finally {
      setIsCreatingGroup(false);
    }
  };

  // ── Edit Group — rename via PUT /usergroups ───────────────────────────────
  //
  // groupSubEditor holds the numeric Group ID when editing.
  // Only the Group name is changed; all other fields are forwarded verbatim
  // from the complete raw Group already loaded by useUserGroups().
  const handleEditGroupApply = async () => {
    if (typeof groupSubEditor !== "number") return;
    if (isUpdatingGroup) return;

    const trimmedName = groupSubName.trim();
    if (!trimmedName) {
      setGroupSubError("Group name is required.");
      return;
    }

    // Resolve the complete raw Group from the already-loaded cache.
    const rawGroup = (allUserGroups ?? []).find((g) => g.id === groupSubEditor) ?? null;
    if (!rawGroup) {
      setGroupSubError("Unable to load the complete User Group information.");
      return;
    }

    // Nothing to do if the name is identical.
    if ((rawGroup.name ?? "") === trimmedName) {
      setGroupSubEditor(null);
      setGroupSubName("");
      setGroupSubError(null);
      return;
    }

    setGroupSubError(null);
    setIsUpdatingGroup(true);

    try {
      // Spread the complete raw Group and overwrite only name.
      await updateUserGroup.mutateAsync({
        ...rawGroup,
        name: trimmedName,
      });

      // useUpdateUserGroup.onSuccess invalidates SERVER_LICENSES_QUERY_KEY and
      // SERVER_LICENSES_RAW_QUERY_KEY. Also invalidate User Groups so the row
      // reflects the new name immediately after refetch.
      await queryClient.invalidateQueries({ queryKey: ["userGroups"] });

      setGroupSubEditor(null);
      setGroupSubName("");
      setGroupSubError(null);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setGroupSubError("You do not have permission to edit this User Group.");
      } else {
        setGroupSubError("Unable to update the User Group. Please try again.");
      }
    } finally {
      setIsUpdatingGroup(false);
    }
  };

  // ── Delete Group (DELETE /usergroups/{id} → PUT /cust) ───────────────────
  // Fires immediately when the Trash button is clicked — no confirmation dialog.
  // Only available for Full License and Hybrid; never for Standard.
  //
  // Flow:
  //   1. DELETE /usergroups/{id} — no request body.
  //      On failure: keep group visible, show inline error, stop — no PUT.
  //   2. Optimistically hide the group (add to deletedGroupIds) so it disappears
  //      from editPanelGroups before the PUT completes.
  //   3. Build the PUT /cust payload from the complete raw CustomerConfigRaw:
  //      - Use current edit-panel values for name / serverHardwareId / server type.
  //      - Exclude the deleted group and any invalid entries from userGroups.
  //      - Append remaining localNewGroups with valid IDs.
  //   4. PUT /cust (mutateAsync) — invalidates both GET /cust caches on success.
  //      On failure: refetch GET /cust to restore authoritative state, show inline
  //      error. Do NOT restore the locally-removed group object.
  //   5. On full success: clear local tracking state, keep Edit Customer open.
  const handleDeleteGroup = async (id: number, name: string) => {
    if (!selectedCustomer) return;

    setEditDeleteError(null);
    setDeletingGroupId(id);

    // Step 1 — DELETE /usergroups/{id}
    try {
      await userGroupsApi.delete(id);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : `Failed to delete group "${name}". Please try again.`;
      setEditDeleteError(message);
      setDeletingGroupId(null);
      return; // stop — do not call PUT
    }

    // Step 2 — Optimistically remove from display before PUT completes.
    setDeletedGroupIds((prev) => new Set([...prev, id]));

    // Step 3 — Build PUT /cust payload from the complete raw record.
    const rawRecord = rawCustomers?.find((r) => r.id === selectedCustomer.id);
    if (!rawRecord) {
      // Raw data unavailable — the caches will refetch via invalidation below.
      // Show a recoverable error; the group is already deleted on the server.
      setEditDeleteError(
        `Group "${name}" was deleted but customer data is not yet loaded. ` +
        "Refresh the page to see the updated state."
      );
      setDeletingGroupId(null);
      return;
    }

    const isStandard    = editServerType === "Standard";
    const isFullLicense = editServerType === "Full License";
    const isHybrid      = editServerType === "Hybrid";

    // Remaining persisted groups: exclude the just-deleted ID and any invalid entries.
    // rawRecord reflects the last GET /cust — the deleted group is still in it until
    // the PUT succeeds and caches are invalidated, so we explicitly exclude it here.
    const remainingRaw: CustomerConfigGroupRaw[] = (rawRecord.userGroups ?? []).filter(
      (g) => typeof g.id === "number" && g.id > 0 && g.id !== id
    );

    // Also include locally-created groups that have a valid persisted ID.
    const localValid: CustomerConfigGroupRaw[] = localNewGroups
      .filter((g) => typeof g.id === "number" && g.id > 0 && g.id !== id)
      .map((g): CustomerConfigGroupRaw => ({ id: g.id, name: g.name, enabled: g.enabled }));

    const finalGroups: CustomerConfigGroupRaw[] = [...remainingRaw, ...localValid];

    // Step 4 — PUT /cust
    try {
      await updateCustomerConfig.mutateAsync({
        id: rawRecord.id,
        uuid: rawRecord.uuid,
        name: editName.trim(),
        serverHardwareId: editHardwareId.trim(),
        systemUserId: rawRecord.systemUserId ?? 0,
        isStandard,
        isHybrid,
        isFullLicense,
        userGroups: finalGroups,
        standardLicenseConfigs: rawRecord.standardLicenseConfigs ?? [],
      });
    } catch (err) {
      // PUT failed — group is already deleted on server but customer record could
      // not be updated. Refetch GET /cust to restore authoritative state.
      // Do NOT restore the local group object or clear deletedGroupIds.
      const message =
        err instanceof Error
          ? err.message
          : `Group "${name}" was deleted but the customer could not be updated. ` +
            "Please refresh and try applying your changes again.";
      setEditDeleteError(message);
      setDeletingGroupId(null);
      return;
    }

    // Step 5 — Full success. Clean up local tracking state.
    // Both GET /cust caches are invalidated by mutateAsync (via useUpdateCustomerConfig).
    setDeletedGroupIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    // If this group was in localNewGroups (created then deleted same session), remove it.
    setLocalNewGroups((prev) => prev.filter((g) => g.id !== id));
    setLocalNewGroupIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setDeletingGroupId(null);
    // Keep Edit Customer open — user may have other pending changes.
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-foreground">
            Server License Management
          </h1>
          <p className="text-sm text-black dark:text-white">
            View and manage server license information.
          </p>
        </div>
        <ServerLicensePageSkeleton />
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-foreground">
            Server License Management
          </h1>
          <p className="text-sm text-black dark:text-white">
            View and manage server license information.
          </p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-medium text-foreground">
              Unable to load Server License information.
            </p>
            <p className="text-sm text-black dark:text-white">Try loading the page again.</p>
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => { void refetch(); }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Empty (HTTP 200, []) ───────────────────────────────────────────────────
  if (!customers || customers.length === 0) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-foreground">
            Server License Management
          </h1>
          <p className="text-sm text-black dark:text-white">
            View and manage server license information.
          </p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Server className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              No Server License configurations found.
            </p>
            <p className="text-sm text-black dark:text-white">
              No Customer Configurations are available. Use Add Customer to create one.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Loaded ─────────────────────────────────────────────────────────────────
  // Normal document flow — the page grows with its content and scrolls via
  // AppLayout's <main className="flex-1 overflow-y-auto">. No fixed height,
  // no overflow-hidden here: those clipped the license cards and disabled
  // the page's vertical scrollbar.
  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-full space-y-4 pb-6">

        {/* ── Server License overview — manual collapse/expand ─────────────────
            Outer wrapper is a zero-gap flex column so the shell and toggle row
            are treated as one unit by the parent space-y-4 layout.
            Shell: grid-row transition collapses layout space when collapsed.
            Clip:  overflow-hidden clips translated content during animation.
            Content: heading, actions, selector, and summary card.
        */}
        <div className="flex flex-col">
        <div
          className={isOverviewCollapsed
            ? "server-license-overview-shell server-license-overview-collapsed"
            : "server-license-overview-shell"}
        >
          <div className="server-license-overview-clip">
            <div
              id="server-license-overview"
              ref={overviewContentRef}
              className="server-license-overview-content"
            >

        {/* ── Page header ─────────────────────────────────────────────────── */}
        <header className="shrink-0 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-0.5">
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-foreground">
                Server License Management
              </h1>
              <p className="text-sm text-black dark:text-white">
                View and manage server license information.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {/* Filters */}
              <Button
                type="button"
                size="sm"
                className={cn(
                  "h-8 shrink-0 gap-1.5 px-3 text-xs font-semibold",
                  isFilterBarOpen
                    ? "bg-primary/90 text-black"
                    : "bg-primary text-black hover:bg-primary/90"
                )}
                aria-expanded={isFilterBarOpen}
                onClick={() => {
                  setIsCreatePanelOpen(false);
                  setCreateFileName("");
                  resetEditPanel();
                  resetAddCustomerPanel();
                  setIsFilterBarOpen((o) => !o);
                }}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {isFilterBarOpen ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </Button>

              {/* Add Customer */}
              <Button
                ref={addCustomerTriggerRef}
                type="button"
                size="sm"
                className={cn(
                  "h-8 shrink-0 gap-1.5 px-3 text-xs font-semibold",
                  isAddCustomerPanelOpen
                    ? "bg-primary/90 text-black"
                    : "bg-primary text-black hover:bg-primary/90"
                )}
                aria-expanded={isAddCustomerPanelOpen}
                aria-controls="add-customer-panel"
                onClick={openAddCustomerPanel}
              >
                <UserPlus className="h-4 w-4" />
                Add Customer
              </Button>
            </div>
          </div>

          {/* Inline filter bar */}
          {isFilterBarOpen && (() => {
            const allSelected = allFilterProfileOptions.length > 0 &&
              filterProfileIds.size === allFilterProfileOptions.length;
            const profileLabel =
              filterProfileIds.size === 0
                ? "Filter by profile..."
                : allSelected
                  ? "All profiles selected"
                  : filterProfileIds.size === 1
                    ? (allFilterProfileOptions.find((p) => filterProfileIds.has(p.id))?.name ?? "1 profile selected")
                    : `${filterProfileIds.size} profiles selected`;
            return (
            <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border/60 bg-muted/30 px-4 py-3">

              {/* Product Profile multi-select */}
              <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                <Label className="text-[11px] font-medium text-black dark:text-white">
                  Product Profiles
                </Label>
                <Popover open={filterProfilePopoverOpen} onOpenChange={setFilterProfilePopoverOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label="Select product profiles"
                      aria-expanded={filterProfilePopoverOpen}
                      className={cn(
                        "flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-2.5 text-xs ring-offset-background",
                        "hover:bg-accent hover:text-accent-foreground",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      )}
                    >
                      <span className={cn("truncate", filterProfileIds.size === 0 && "text-black dark:text-white")}>
                        {profileLabel}
                      </span>
                      <ChevronsUpDown className="ml-1 h-3.5 w-3.5 shrink-0 opacity-50" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Search profiles..."
                        value={filterProfileSearch}
                        onValueChange={setFilterProfileSearch}
                      />
                      <div className="flex items-center justify-between border-b border-border px-2 py-1">
                        <button
                          type="button"
                          className="text-[11px] font-medium text-primary disabled:opacity-40"
                          disabled={allSelected}
                          onClick={() => {
                            setFilterProfileIds(new Set(allFilterProfileOptions.map((p) => p.id)));
                          }}
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          className="text-[11px] font-medium text-black dark:text-white disabled:opacity-40"
                          disabled={filterProfileIds.size === 0}
                          onClick={() => setFilterProfileIds(new Set())}
                        >
                          Clear All
                        </button>
                      </div>
                      <CommandList className="max-h-52 overflow-y-auto">
                        {visibleFilterProfileOptions.length === 0 ? (
                          <CommandEmpty>No matching Product Profiles found.</CommandEmpty>
                        ) : (
                          <CommandGroup>
                            {visibleFilterProfileOptions.map((p) => {
                              const checked = filterProfileIds.has(p.id);
                              return (
                                <CommandItem
                                  key={p.id}
                                  value={p.name}
                                  onSelect={() => {
                                    setFilterProfileIds((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(p.id)) next.delete(p.id); else next.add(p.id);
                                      return next;
                                    });
                                  }}
                                >
                                  <Checkbox
                                    checked={checked}
                                    aria-label={p.name}
                                    className="mr-2 shrink-0 pointer-events-none"
                                    tabIndex={-1}
                                  />
                                  <span className="truncate text-xs">{p.name}</span>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Customer Name */}
              <div className="flex min-w-[160px] flex-1 flex-col gap-1">
                <Label htmlFor="filter-customer" className="text-[11px] font-medium text-black dark:text-white">
                  Customer Name
                </Label>
                <Input
                  id="filter-customer"
                  value={filterCustomerName}
                  onChange={(e) => setFilterCustomerName(e.target.value)}
                  placeholder="Filter by customer..."
                  className="h-8 text-xs"
                />
              </div>

              {/* Expiration Date */}
              <div className="flex min-w-[130px] flex-col gap-1">
                <Label htmlFor="filter-expiry" className="text-[11px] font-medium text-black dark:text-white">
                  Expiration Date
                </Label>
                <Input
                  id="filter-expiry"
                  type="date"
                  value={filterExpirationDate}
                  onChange={(e) => setFilterExpirationDate(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>

              {/* Maintenance Date */}
              <div className="flex min-w-[130px] flex-col gap-1">
                <Label htmlFor="filter-maint" className="text-[11px] font-medium text-black dark:text-white">
                  Maintenance Date
                </Label>
                <Input
                  id="filter-maint"
                  type="date"
                  value={filterMaintenanceDate}
                  onChange={(e) => setFilterMaintenanceDate(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>

              {/* Clear + Close */}
              <div className="flex items-end gap-2 pb-0.5">
                <button
                  type="button"
                  disabled={!filterHasAny}
                  className="h-8 rounded-md px-2.5 text-xs font-medium text-black dark:text-white hover:bg-muted hover:text-foreground disabled:opacity-40"
                  onClick={clearAllFilters}
                >
                  Clear
                </button>
                <button
                  type="button"
                  aria-label="Close filters"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => setIsFilterBarOpen(false)}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            );
          })()}

        </header>

        {/* ── Add Customer inline panel ─────────────────────────────────────── */}
        {isAddCustomerPanelOpen && (() => {
          const SERVER_TYPES: ServerType[] = ["Standard", "Full License", "Hybrid"];
          return (
            <div
              id="add-customer-panel"
              role="region"
              aria-label="Add Customer"
              className="shrink-0 rounded-lg border border-border/60 bg-muted/30 px-4 py-3"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Add Customer
                </h2>
                <button
                  type="button"
                  aria-label="Close Add Customer"
                  disabled={createCustomerConfig.isPending}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                  onClick={closeAddCustomerPanel}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Row 1: Customer Name + Server Hardware ID */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="add-cust-name" className="text-xs font-medium text-foreground">
                      Customer Name
                    </Label>
                    <Input
                      ref={addCustomerNameInputRef}
                      id="add-cust-name"
                      value={addCustomerName}
                      onChange={(e) => {
                        setAddCustomerName(e.target.value);
                        setAddCustomerError(null);
                      }}
                      className="h-9 bg-background text-sm text-foreground"
                      autoComplete="off"
                      disabled={createCustomerConfig.isPending}
                      aria-invalid={!addCustomerNameValid}
                      aria-describedby={!addCustomerNameValid ? "add-cust-name-error" : undefined}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") { e.preventDefault(); closeAddCustomerPanel(); }
                        if (e.key === "Enter" && addCustomerCanSubmit) { e.preventDefault(); void handleAddCustomerApply(); }
                      }}
                    />
                    {!addCustomerNameValid && (
                      <p id="add-cust-name-error" role="alert" className="text-[11px] font-medium text-destructive">
                        Customer Name is required.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <Label htmlFor="add-cust-hwid" className="text-xs font-medium text-foreground">
                      Server Hardware ID
                    </Label>
                    <Input
                      id="add-cust-hwid"
                      value={addCustomerHardwareId}
                      onChange={(e) => {
                        setAddCustomerHardwareId(e.target.value);
                        setAddCustomerError(null);
                      }}
                      className="h-9 bg-background font-mono text-sm text-foreground"
                      autoComplete="off"
                      spellCheck={false}
                      disabled={createCustomerConfig.isPending}
                      aria-invalid={!addCustomerHardwareIdValid}
                      aria-describedby={!addCustomerHardwareIdValid ? "add-cust-hwid-error" : undefined}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") { e.preventDefault(); closeAddCustomerPanel(); }
                        if (e.key === "Enter" && addCustomerCanSubmit) { e.preventDefault(); void handleAddCustomerApply(); }
                      }}
                    />
                    {!addCustomerHardwareIdValid && (
                      <p id="add-cust-hwid-error" role="alert" className="text-[11px] font-medium text-destructive">
                        Server Hardware ID is required.
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 2: Server Type radio group */}
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-foreground">Server Type</span>
                  <div
                    role="radiogroup"
                    aria-label="Server Type"
                    className="inline-flex h-9 w-fit flex-wrap items-center gap-0.5 rounded-md border border-border bg-muted/40 p-0.5"
                  >
                    {SERVER_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={addCustomerServerType === t}
                        disabled={createCustomerConfig.isPending}
                        onClick={() => {
                          setAddCustomerServerType(t);
                          setAddCustomerError(null);
                        }}
                        className={cn(
                          "whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                          "disabled:pointer-events-none disabled:opacity-50",
                          addCustomerServerType === t
                            ? "bg-background text-foreground shadow-sm"
                            : "text-black dark:text-white hover:text-foreground"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Inline request error — 403-specific or generic */}
                {addCustomerError !== null && (
                  <p role="alert" className="text-[11px] font-medium text-destructive">
                    {addCustomerError}
                  </p>
                )}
              </div>

              {/* Footer */}
              <div className="mt-3 flex items-center justify-end gap-2 border-t border-border/40 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs"
                  disabled={createCustomerConfig.isPending}
                  onClick={closeAddCustomerPanel}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="h-8 px-3 text-xs"
                  disabled={!addCustomerCanSubmit}
                  aria-disabled={!addCustomerCanSubmit}
                  aria-label="Apply Add Customer"
                  onClick={() => void handleAddCustomerApply()}
                >
                  {createCustomerConfig.isPending ? "Creating..." : "Apply"}
                </Button>
              </div>
            </div>
          );
        })()}

        {/* ── Server License selector — searchable combobox ────────────────── */}
        {/* Uses already-loaded customer data only: no network request is made
            while typing. "All Server Licenses" (null) = paginated all-customer view.
            A specific customer selection = single-customer view. */}
        {(customers?.length ?? 0) >= 1 && (
          <div className="shrink-0">
            <div className="flex items-center gap-3">
              <Label className="shrink-0 text-sm font-medium text-foreground">
                Server License
              </Label>
              {(() => {
                const allCustomers = customers ?? [];
                const allSelected = allCustomers.length > 0 && selectedCustomerIds.size === allCustomers.length;
                const selectorLabel =
                  selectedCustomerIds.size === 0
                    ? "All Server Licenses"
                    : selectedCustomerIds.size === 1
                    ? (allCustomers.find((c) => selectedCustomerIds.has(c.id))?.name ?? "1 Server License Selected")
                    : `${selectedCustomerIds.size} Server Licenses Selected`;
                return (
                  <Popover
                    open={serverLicensePopoverOpen}
                    onOpenChange={(open) => {
                      setServerLicensePopoverOpen(open);
                    }}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-label="Filter by Server License"
                        aria-expanded={serverLicensePopoverOpen}
                        className="h-9 w-full max-w-xs justify-between text-sm font-normal"
                      >
                        <span className={cn("truncate", selectedCustomerIds.size === 0 && "text-black dark:text-white")}>
                          {selectorLabel}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[320px] p-0" align="start">
                      <Command
                        filter={(value, search) => {
                          const term = search.trim().toLowerCase();
                          if (!term) return 1;
                          return value.toLowerCase().includes(term) ? 1 : 0;
                        }}
                      >
                        <CommandInput placeholder="Search by name, hardware ID, or type…" />
                        {/* Select All / Clear All */}
                        <div className="flex items-center justify-between border-b border-border px-2 py-1">
                          <button
                            type="button"
                            className="text-[11px] font-medium text-primary disabled:opacity-40"
                            disabled={allSelected}
                            onClick={() => {
                              setSelectedCustomerIds(new Set(allCustomers.map((c) => c.id)));
                              setCurrentPage(0);
                            }}
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            className="text-[11px] font-medium text-black dark:text-white disabled:opacity-40"
                            disabled={selectedCustomerIds.size === 0}
                            onClick={() => {
                              setSelectedCustomerIds(new Set());
                              setCurrentPage(0);
                            }}
                          >
                            Clear All
                          </button>
                        </div>
                        <CommandList className="max-h-64 overflow-y-auto">
                          <CommandEmpty className="py-6 text-center text-sm text-black dark:text-white">
                            No matching Server Licenses found.
                          </CommandEmpty>
                          <CommandGroup>
                            {allCustomers.map((c) => {
                              const searchValue = [c.name, c.hardwareId ?? "", c.serverType]
                                .filter(Boolean)
                                .join(" ");
                              const checked = selectedCustomerIds.has(c.id);
                              return (
                                <CommandItem
                                  key={c.id}
                                  value={searchValue || `Customer ${c.id}`}
                                  onSelect={() => {
                                    setSelectedCustomerIds((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(c.id)) next.delete(c.id); else next.add(c.id);
                                      return next;
                                    });
                                    setCurrentPage(0);
                                  }}
                                >
                                  <Checkbox
                                    checked={checked}
                                    aria-label={c.name || `Customer ${c.id}`}
                                    className="mr-2 shrink-0 pointer-events-none"
                                    tabIndex={-1}
                                  />
                                  <div className="flex min-w-0 flex-col">
                                    <span className="truncate text-sm">
                                      {c.name || `Customer ${c.id}`}
                                    </span>
                                    <span className="flex items-center gap-2 truncate text-xs text-black dark:text-white">
                                      <span>{c.serverType}</span>
                                      {c.hardwareId && (
                                        <span className="flex items-center gap-1">
                                          <HardDrive className="h-3 w-3 shrink-0" />
                                          {c.hardwareId}
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                );
              })()}
            </div>
          </div>
        )}

        {/* ── Selected server summary ──────────────────────────────────────── */}
        {selectedCustomer && (
          <Card className="shrink-0 border border-lime-300 bg-lime-50 shadow-sm dark:border-primary/30 dark:bg-primary/10 dark:shadow-none">
            <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Left: icon + name */}
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-lime-300 bg-lime-100 text-lime-800 dark:border-transparent dark:bg-primary/20 dark:text-primary">
                  <Server className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-950 dark:text-foreground">
                    {selectedCustomer.name || (
                      <span className="italic text-black dark:text-white">Unnamed customer</span>
                    )}
                  </p>
                  <p className="text-xs text-black dark:text-white">
                    Server license information
                  </p>
                </div>
              </div>

              {/* Middle: metadata */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <div>
                  <p className="text-xs font-medium text-black dark:text-white">
                    Server Type
                  </p>
                  <span className="inline-flex h-5 items-center rounded-md border border-lime-400 bg-lime-100 px-2 text-[11px] font-semibold text-lime-900 dark:border-transparent dark:bg-primary/20 dark:text-primary">
                    {selectedCustomer.serverType}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-medium text-black dark:text-white">
                    User Groups
                  </p>
                  {customerGroups.length === 0 ? (
                    <span className="text-[11px] text-black dark:text-white">
                      No groups assigned
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {customerGroups.map((g) => (
                        <span
                          key={g.id}
                          className="inline-flex h-5 items-center rounded-md border border-slate-300 bg-slate-100 px-2 text-[11px] font-medium text-black dark:border-transparent dark:bg-slate-700 dark:text-white"
                        >
                          {g.name || <span className="italic">Unnamed</span>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Right: Server-level actions — Create / Edit Customer / Delete Customer */}
              <div className="flex shrink-0 items-center gap-1">
                {/* 1. Create Server License */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      ref={createTriggerRef}
                      type="button"
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-8 w-8 rounded-md",
                        isCreatePanelOpen
                          ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                          : "text-black hover:bg-lime-50 hover:text-slate-900 dark:text-black dark:hover:bg-muted dark:hover:text-foreground"
                      )}
                      aria-label="Create Server License"
                      aria-expanded={isCreatePanelOpen}
                      aria-controls="create-server-license-panel"
                      onClick={openCreatePanel}
                    >
                      <FilePlus2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Create Server License</p>
                  </TooltipContent>
                </Tooltip>

                {/* 2. Edit Customer */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      ref={editTriggerRef}
                      type="button"
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-8 w-8 rounded-md",
                        isEditPanelOpen
                          ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                          : "text-black hover:bg-lime-50 hover:text-slate-900 dark:text-black dark:hover:bg-muted dark:hover:text-foreground"
                      )}
                      aria-label="Edit Customer"
                      aria-expanded={isEditPanelOpen}
                      aria-controls="edit-customer-panel"
                      onClick={openEditPanel}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Edit Customer</p>
                  </TooltipContent>
                </Tooltip>

                {/* 3. Delete Customer */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={!selectedCustomer || (selectedCustomer ? deletingCustomerIds.has(selectedCustomer.id) : false)}
                      className={cn(
                        "h-8 w-8 rounded-md",
                        !selectedCustomer || (selectedCustomer && deletingCustomerIds.has(selectedCustomer.id))
                          ? "text-destructive/40"
                          : "text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-destructive/70 dark:hover:bg-destructive/10 dark:hover:text-destructive"
                      )}
                      aria-label="Delete Customer"
                      onClick={() => {
                        if (selectedCustomer) {
                          void handleDeleteCustomer(selectedCustomer.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>{selectedCustomer && deletingCustomerIds.has(selectedCustomer.id) ? "Deleting Customer…" : "Delete Customer"}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </CardContent>
            
          </Card>
        )}

            </div>{/* /server-license-overview-content */}
          </div>{/* /server-license-overview-clip */}
        </div>{/* /server-license-overview-shell */}

        {/* ── Overview toggle button ────────────────────────────────────────── */}
        <div className="server-license-overview-toggle-row">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                ref={overviewToggleRef}
                type="button"
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-expanded={!isOverviewCollapsed}
                aria-controls="server-license-overview"
                aria-label={
                  isOverviewCollapsed
                    ? "Expand server license overview"
                    : "Collapse server license overview"
                }
                onClick={() => setIsOverviewCollapsed((v) => !v)}
              >
                {isOverviewCollapsed
                  ? <ChevronDown className="h-4 w-4" />
                  : <ChevronUp className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>{isOverviewCollapsed ? "Expand server license overview" : "Collapse server license overview"}</p>
            </TooltipContent>
          </Tooltip>
        </div>
        </div>{/* /overview outer wrapper */}

        {/* ── Create Server License inline panel ──────────────────────────── */}
        {selectedCustomer && isCreatePanelOpen && (() => {
          const trimmed = createFileName.trim();
          const isEmpty = trimmed === "";
          return (
            <div
              id="create-server-license-panel"
              role="region"
              aria-label="Create Server License"
              className="shrink-0 rounded-lg border border-border/60 bg-muted/30 px-4 py-3"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Create Server License
                </h2>
                <button
                  type="button"
                  aria-label="Close Create Server License"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={closeCreatePanel}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                {/* File name field */}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Label
                    htmlFor="create-sl-filename"
                    className="text-[11px] font-medium text-black dark:text-white"
                  >
                    File name
                  </Label>
                  <Input
                    ref={createFileNameInputRef}
                    id="create-sl-filename"
                    value={createFileName}
                    onChange={(e) => {
                      setCreateFileName(e.target.value);
                      if (exportError) setExportError(null);
                    }}
                    className="h-8 text-xs"
                    aria-invalid={isEmpty}
                    spellCheck={false}
                    autoComplete="off"
                    disabled={isExporting}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        e.preventDefault();
                        closeCreatePanel();
                      }
                      if (e.key === "Enter" && !isEmpty && !isExporting) {
                        e.preventDefault();
                        void handleCreateApply();
                      }
                    }}
                  />
                  {/* Inline export error */}
                  {exportError && (
                    <p
                      role="alert"
                      className="text-[11px] text-destructive"
                    >
                      {exportError}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-2 pb-0.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    disabled={isExporting}
                    onClick={closeCreatePanel}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    disabled={isEmpty || isExporting}
                    onClick={() => void handleCreateApply()}
                  >
                    {isExporting ? "Exporting…" : "Apply"}
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── Edit Customer inline panel ──────────────────────────────────── */}
        {selectedCustomer && isEditPanelOpen && (() => {
          // Standard → basic fields only.
          // Full License / Hybrid → also show User Groups and System User management.
          const showGroupsAndUser =
            editServerType === "Full License" || editServerType === "Hybrid";
          const SERVER_TYPES: ServerType[] = ["Standard", "Full License", "Hybrid"];

          const handleServerTypeChange = (t: ServerType) => {
            setEditServerType(t);
            // Switching to Standard closes the group sub-editor.
            if (t === "Standard") {
              setGroupSubEditor(null);
              setGroupSubName("");
            }
          };

          return (
            <div
              id="edit-customer-panel"
              role="region"
              aria-label="Edit Customer"
              className="rounded-lg border border-border/60 bg-card px-4 py-3"
            >
              {/* ── Header ── */}
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">Edit Customer</h2>
                <button
                  type="button"
                  aria-label="Close Edit Customer"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={closeEditPanel}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* ── Basic fields: Name + Hardware ID + Server type in one compact row ── */}
              <div className="mb-2.5 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
                {/* Customer name */}
                <div className="flex flex-col gap-1">
                  <Label htmlFor="edit-cust-name" className="text-xs font-medium text-foreground">
                    Customer name
                  </Label>
                  <Input
                    ref={editNameInputRef}
                    id="edit-cust-name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-9 bg-background text-sm text-foreground"
                    autoComplete="off"
                    disabled={updateCustomerConfig.isPending}
                    onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); closeEditPanel(); } }}
                  />
                </div>

                {/* Hardware ID */}
                <div className="flex flex-col gap-1">
                  <Label htmlFor="edit-hwid" className="text-xs font-medium text-foreground">
                    Hardware ID
                  </Label>
                  <Input
                    id="edit-hwid"
                    value={editHardwareId}
                    onChange={(e) => setEditHardwareId(e.target.value)}
                    className="h-9 bg-background font-mono text-sm text-foreground"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={updateCustomerConfig.isPending}
                    onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); closeEditPanel(); } }}
                  />
                </div>

                {/* Server type segmented control */}
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-foreground">Server type</span>
                  <div
                    role="radiogroup"
                    aria-label="Server type"
                    className="inline-flex h-9 items-center rounded-md border border-border bg-muted/40 p-0.5 gap-0.5"
                  >
                    {SERVER_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={editServerType === t}
                        disabled={updateCustomerConfig.isPending}
                        onClick={() => handleServerTypeChange(t)}
                        className={cn(
                          "whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors",
                          editServerType === t
                            ? "bg-background text-foreground shadow-sm"
                            : "text-black dark:text-white hover:text-foreground",
                          updateCustomerConfig.isPending && "cursor-not-allowed opacity-50"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── Conditional: User Groups + System User (Full License / Hybrid only) ── */}
              {showGroupsAndUser && (
                <div className="mb-2.5 space-y-2.5">

                  {/* ── User Groups ── */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground">User Groups</span>
                      <button
                        type="button"
                        disabled={isEditApplyInProgress || updateCustomerConfig.isPending}
                        className="flex h-6 items-center gap-1 rounded px-1.5 text-xs text-black dark:text-white hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={() => {
                          setGroupSubEditor("add");
                          setGroupSubName("");
                          setGroupSubError(null);
                        }}
                      >
                        <Plus className="h-3 w-3" />
                        Add Group
                      </button>
                    </div>

                    {/* Group management rows — capped height, scrolls for long lists */}
                    {editPanelGroups.length === 0 ? (
                      <p className="text-xs text-black dark:text-white">No groups assigned.</p>
                    ) : (
                      <div className="max-h-40 overflow-y-auto overscroll-contain divide-y divide-border/40 rounded border border-border bg-background">
                        {editPanelGroups.map((g) => {
                          const isLocal = localNewGroupIds.has(g.id);
                          // ── Inline edit mode for this row ─────────────────────
                          if (groupSubEditor === g.id) {
                            const subPending = isUpdatingGroup;
                            const trimmed = groupSubName.trim();
                            const canApply =
                              !subPending &&
                              trimmed !== "" &&
                              trimmed !== (g.name ?? "");
                            return (
                              <div key={g.id} className="flex flex-col">
                                <div className="flex items-center gap-2 px-2.5 py-1">
                                  <Input
                                    id="group-sub-name"
                                    value={groupSubName}
                                    onChange={(e) => {
                                      setGroupSubName(e.target.value);
                                      if (groupSubError) setGroupSubError(null);
                                    }}
                                    className="h-7 min-w-0 flex-1 bg-background text-xs text-foreground"
                                    autoComplete="off"
                                    disabled={subPending}
                                    autoFocus
                                    onKeyDown={(e) => {
                                      if (e.key === "Escape") {
                                        e.preventDefault();
                                        setGroupSubEditor(null);
                                        setGroupSubName("");
                                        setGroupSubError(null);
                                      }
                                      if (e.key === "Enter" && canApply) {
                                        e.preventDefault();
                                        void handleEditGroupApply();
                                      }
                                    }}
                                  />
                                  <div className="flex shrink-0 items-center gap-1">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="h-7 px-2 text-xs"
                                      disabled={subPending}
                                      onClick={() => {
                                        setGroupSubEditor(null);
                                        setGroupSubName("");
                                        setGroupSubError(null);
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      className="h-7 px-2 text-xs"
                                      disabled={!canApply}
                                      aria-disabled={!canApply}
                                      onClick={() => void handleEditGroupApply()}
                                    >
                                      {subPending ? "Updating..." : "Apply"}
                                    </Button>
                                  </div>
                                </div>
                                {groupSubError && (
                                  <p role="alert" className="px-2.5 pb-1 text-[10px] text-destructive">
                                    {groupSubError}
                                  </p>
                                )}
                              </div>
                            );
                          }
                          // ── Normal display row ────────────────────────────────
                          return (
                            <div
                              key={g.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1"
                            >
                              <span className="min-w-0 truncate text-xs font-medium text-foreground">
                                {g.name || "—"}
                              </span>
                              {/* Edit / Delete only available for persisted groups */}
                              {!isLocal && (
                                <div className="flex shrink-0 items-center gap-0.5">
                                  {/* Edit Group — switches this row to inline edit mode */}
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        type="button"
                                        aria-label={`Edit group ${g.name}`}
                                        disabled={isEditApplyInProgress || updateCustomerConfig.isPending || deletingGroupId !== null || isUpdatingGroup}
                                        className={cn(
                                          "flex h-6 w-6 items-center justify-center rounded transition-colors",
                                          isEditApplyInProgress || updateCustomerConfig.isPending || deletingGroupId !== null || isUpdatingGroup
                                            ? "text-muted-foreground/30"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}
                                        onClick={() => {
                                          setGroupSubEditor(g.id);
                                          setGroupSubName(g.name ?? "");
                                          setGroupSubError(null);
                                        }}
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent side="left">
                                      <p>Edit group name</p>
                                    </TooltipContent>
                                  </Tooltip>
                                  {/* Delete Group */}
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        type="button"
                                        aria-label={`Delete group ${g.name}`}
                                        disabled={isEditApplyInProgress || updateCustomerConfig.isPending || deletingGroupId !== null}
                                        className={cn(
                                          "flex h-6 w-6 items-center justify-center rounded transition-colors",
                                          deletingGroupId === g.id
                                            ? "text-destructive/40"
                                            : isEditApplyInProgress || updateCustomerConfig.isPending || deletingGroupId !== null
                                              ? "text-destructive/30"
                                              : "text-destructive/70 hover:bg-destructive/10 hover:text-destructive"
                                        )}
                                        onClick={() => void handleDeleteGroup(g.id, g.name)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent side="left">
                                      <p>Delete group</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Inline error from DELETE /usergroups/{id} failure */}
                    {editDeleteError && (
                      <p role="alert" className="mt-1 text-xs text-destructive">
                        {editDeleteError}
                      </p>
                    )}

                    {/* Add Group sub-editor — only for groupSubEditor === "add" */}
                    {groupSubEditor === "add" && (() => {
                      const subPending = isCreatingGroup;
                      return (
                      <div className="mt-1.5 flex flex-col gap-2 rounded border border-border bg-background px-2.5 py-2">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-end">
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <Label htmlFor="group-sub-name" className="text-xs font-medium text-foreground">
                              New group name
                            </Label>
                            <Input
                              id="group-sub-name"
                              value={groupSubName}
                              onChange={(e) => {
                                setGroupSubName(e.target.value);
                                if (groupSubError) setGroupSubError(null);
                              }}
                              className="h-8 bg-background text-sm text-foreground"
                              autoComplete="off"
                              disabled={subPending}
                              onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                  e.preventDefault();
                                  setGroupSubEditor(null);
                                  setGroupSubName("");
                                  setGroupSubError(null);
                                }
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleAddGroupApply();
                                }
                              }}
                            />
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-3 text-xs"
                              disabled={subPending}
                              onClick={() => {
                                setGroupSubEditor(null);
                                setGroupSubName("");
                                setGroupSubError(null);
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className="h-8 px-3 text-xs"
                              disabled={isCreatingGroup}
                              onClick={() => void handleAddGroupApply()}
                            >
                              {isCreatingGroup ? "Adding..." : "Add"}
                            </Button>
                          </div>
                        </div>
                        {/* Inline error — shown on validation failure or POST error */}
                        {groupSubError && (
                          <p role="alert" className="text-xs text-destructive">
                            {groupSubError}
                          </p>
                        )}
                      </div>
                      );
                    })()}
                  </div>

                  {/* ── System User ──
                      Endpoint: GET /sysusers/i/{systemUserId}
                      Enabled : Edit Customer open + Full License or Hybrid + valid systemUserId > 0
                      Note    : The endpoint branches on limas.entities.select.criteria.
                                criteria=uuid (production) → findByUuid(numericString) → 404.
                                criteria=id   (test env)   → findById(long) → 200.
                                404 is displayed as "Unavailable" — no frontend workaround applied.
                  ── */}
                  <div>
                    <span className="mb-1 block text-xs font-medium text-foreground">System User</span>
                    <div className="flex items-center justify-between gap-2 rounded border border-border bg-background px-2.5 py-1">
                      {/* Four display states */}
                      {!systemUserLookupId ? (
                        // No valid systemUserId — no request made
                        <span className="min-w-0 truncate text-xs text-black dark:text-white">
                          Not assigned
                        </span>
                      ) : isSystemUserLoading ? (
                        <span className="min-w-0 truncate text-xs text-black dark:text-white">
                          Loading...
                        </span>
                      ) : isSystemUserError ? (
                        <span className="min-w-0 truncate text-xs text-black dark:text-white">
                          Unable to load
                        </span>
                      ) : systemUserData?.userName ? (
                        <span className="min-w-0 truncate text-xs font-medium text-foreground">
                          {systemUserData.userName}
                        </span>
                      ) : (
                        // 404 (null) or blank userName
                        <span className="min-w-0 truncate text-xs text-black dark:text-white">
                          Unavailable
                        </span>
                      )}
                      <div className="flex shrink-0 items-center gap-0.5">
                        {/* Create System User — enabled only when no System User is assigned */}
                        {!systemUserLookupId && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label="Create System User"
                                aria-expanded={csuPanelOpen}
                                disabled={isEditApplyInProgress || updateCustomerConfig.isPending}
                                className={cn(
                                  "flex h-6 w-6 items-center justify-center rounded",
                                  isEditApplyInProgress || updateCustomerConfig.isPending
                                    ? "text-muted-foreground/30"
                                    : csuPanelOpen
                                      ? "bg-primary/10 text-primary"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                                onClick={() => setCsuPanelOpen((prev) => !prev)}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                              <p>Create System User</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {/* Edit System User — enabled when a System User is assigned */}
                        {systemUserLookupId ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label="Edit System User"
                                aria-expanded={esuPanelOpen}
                                disabled={isEditApplyInProgress || updateCustomerConfig.isPending || isDeletingSystemUser}
                                className={cn(
                                  "flex h-6 w-6 items-center justify-center rounded",
                                  isEditApplyInProgress || updateCustomerConfig.isPending || isDeletingSystemUser
                                    ? "text-muted-foreground/30"
                                    : esuPanelOpen
                                      ? "bg-primary/10 text-primary"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                                onClick={() => void openEsuPanel()}
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                              <p>Edit System User</p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span tabIndex={0}>
                                <button
                                  type="button"
                                  aria-label="Edit System User — no System User assigned"
                                  aria-disabled="true"
                                  disabled
                                  className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground/40"
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                              <p>No System User is assigned</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {/* Delete System User — enabled when a System User is assigned */}
                        {systemUserLookupId ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                aria-label="Delete System User"
                                disabled={isEditApplyInProgress || updateCustomerConfig.isPending || isDeletingSystemUser}
                                className={cn(
                                  "flex h-6 w-6 items-center justify-center rounded transition-colors",
                                  isEditApplyInProgress || updateCustomerConfig.isPending || isDeletingSystemUser
                                    ? "text-destructive/30"
                                    : "text-destructive/70 hover:bg-destructive/10 hover:text-destructive"
                                )}
                                onClick={() => void handleDeleteSystemUser()}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                              <p>{isDeletingSystemUser ? "Deleting…" : "Delete System User"}</p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span tabIndex={0}>
                                <button
                                  type="button"
                                  aria-label="Delete System User — none assigned"
                                  aria-disabled="true"
                                  disabled
                                  className="flex h-6 w-6 items-center justify-center rounded text-destructive/40"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                              <p>No System User is assigned</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </div>
                    {/* Delete System User inline error */}
                    {deleteSystemUserError && (
                      <p role="alert" className="mt-1 text-xs text-destructive">
                        {deleteSystemUserError}
                      </p>
                    )}

                    {/* ── Inline Create System User panel ─────────────────── */}
                    {csuPanelOpen && (() => {
                      const csuPending = createSystemUser.isPending || isCsuAssigning;
                      const csuCanApply =
                        !csuPending &&
                        !csuProfilesLoading &&
                        csuUsername.trim() !== "" &&
                        csuFirstName.trim() !== "" &&
                        csuLastName.trim() !== "" &&
                        csuCompany.trim() !== "" &&
                        csuEmail.trim() !== "" &&
                        csuPassword !== "" &&
                        csuRepeatPassword !== "" &&
                        csuSelectedProfileIds.size > 0 &&
                        csuSelectedGroupIds.size > 0 &&
                        customerGroups.length > 0;

                      return (
                      <div className="mt-2 flex flex-col gap-3 rounded border border-border bg-muted/30 px-3 py-3">
                        <p className="text-xs font-semibold text-foreground">
                          Create System User
                        </p>

                        {/* Row 1: Username / First name / Last name */}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-username" className="text-xs font-medium text-foreground">
                              Username <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-username"
                              value={csuUsername}
                              onChange={(e) => { setCsuUsername(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="username"
                              disabled={csuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-first-name" className="text-xs font-medium text-foreground">
                              First name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-first-name"
                              value={csuFirstName}
                              onChange={(e) => { setCsuFirstName(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="First name"
                              disabled={csuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-last-name" className="text-xs font-medium text-foreground">
                              Last name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-last-name"
                              value={csuLastName}
                              onChange={(e) => { setCsuLastName(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="Last name"
                              disabled={csuPending}
                            />
                          </div>
                        </div>

                        {/* Row 2: Company / Email */}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-company" className="text-xs font-medium text-foreground">
                              Company <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-company"
                              value={csuCompany}
                              onChange={(e) => { setCsuCompany(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="Company"
                              disabled={csuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-email" className="text-xs font-medium text-foreground">
                              Email <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-email"
                              type="email"
                              value={csuEmail}
                              onChange={(e) => { setCsuEmail(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="email@example.com"
                              disabled={csuPending}
                            />
                          </div>
                        </div>

                        {/* Row 3: Password / Repeat Password */}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-password" className="text-xs font-medium text-foreground">
                              Password <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-password"
                              type="password"
                              value={csuPassword}
                              onChange={(e) => { setCsuPassword(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="new-password"
                              placeholder="Password"
                              disabled={csuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="csu-repeat-password" className="text-xs font-medium text-foreground">
                              Repeat Password <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="csu-repeat-password"
                              type="password"
                              value={csuRepeatPassword}
                              onChange={(e) => { setCsuRepeatPassword(e.target.value); setCsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="new-password"
                              placeholder="Repeat password"
                              disabled={csuPending}
                            />
                          </div>
                        </div>

                        {/* Row 4: Profiles */}
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-foreground">
                            Profiles <span className="text-destructive">*</span>
                          </span>
                          {csuProfilesLoading ? (
                            <span className="text-xs text-black dark:text-white">Loading profiles…</span>
                          ) : profilesForCsu.length === 0 ? (
                            <span className="text-xs text-black dark:text-white">No profiles available.</span>
                          ) : (
                            <div className="flex max-h-32 flex-col gap-1 overflow-y-auto rounded border border-border bg-background px-2 py-1.5">
                              {profilesForCsu.map((p) => {
                                const pid = p.productProfile?.id;
                                if (pid == null) return null;
                                const checked = csuSelectedProfileIds.has(pid);
                                return (
                                  <label
                                    key={pid}
                                    className={cn(
                                      "flex items-center gap-2 text-xs",
                                      csuPending ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                                    )}
                                  >
                                    <Checkbox
                                      checked={checked}
                                      disabled={csuPending}
                                      onCheckedChange={(v) => {
                                        setCsuSelectedProfileIds((prev) => {
                                          const next = new Set(prev);
                                          if (v) next.add(pid); else next.delete(pid);
                                          return next;
                                        });
                                        setCsuError(null);
                                      }}
                                    />
                                    <span className="truncate text-foreground">
                                      {p.productProfile?.name ?? `Profile ${pid}`}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Row 5: User Groups */}
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-foreground">
                            User Groups <span className="text-destructive">*</span>
                          </span>
                          {customerGroups.length === 0 ? (
                            <span className="text-xs text-amber-600 dark:text-amber-400">
                              Add a User Group before creating a System User.
                            </span>
                          ) : (
                            <div className="flex max-h-32 flex-col gap-1 overflow-y-auto rounded border border-border bg-background px-2 py-1.5">
                              {customerGroups.map((g) => {
                                const checked = csuSelectedGroupIds.has(g.id);
                                return (
                                  <label
                                    key={g.id}
                                    className={cn(
                                      "flex items-center gap-2 text-xs",
                                      csuPending ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                                    )}
                                  >
                                    <Checkbox
                                      checked={checked}
                                      disabled={csuPending}
                                      onCheckedChange={(v) => {
                                        setCsuSelectedGroupIds((prev) => {
                                          const next = new Set(prev);
                                          if (v) next.add(g.id); else next.delete(g.id);
                                          return next;
                                        });
                                        setCsuError(null);
                                      }}
                                    />
                                    <span className="truncate text-foreground">
                                      {g.name || <span className="italic text-black dark:text-white">Unnamed</span>}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Footer: error + Cancel / Apply */}
                        {csuError && (
                          <p role="alert" className="text-xs text-destructive">{csuError}</p>
                        )}
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 text-xs"
                            onClick={resetCsuPanel}
                            disabled={csuPending}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 px-3 text-xs"
                            disabled={!csuCanApply}
                            aria-disabled={!csuCanApply}
                            onClick={() => void handleCsuApply()}
                          >
                            {isCsuAssigning ? "Assigning..." : createSystemUser.isPending ? "Creating..." : "Apply"}
                          </Button>
                        </div>
                      </div>
                      );
                    })()}

                    {/* ── Inline Edit System User panel ─────────────────── */}
                    {esuPanelOpen && (() => {
                      const esuPending = updateSystemUser.isPending;

                      // Derive has-changes: any field differs from source or
                      // selections differ from initial.
                      const esuCanApply =
                        !esuPending &&
                        !esuProfilesLoading &&
                        esuRawSource !== null &&
                        esuUsername.trim() !== "" &&
                        esuFirstName.trim() !== "" &&
                        esuLastName.trim() !== "" &&
                        esuCompany.trim() !== "" &&
                        esuEmail.trim() !== "" &&
                        esuSelectedProfileIds.size > 0 &&
                        esuSelectedGroupIds.size > 0;

                      return (
                      <div className="mt-2 flex flex-col gap-3 rounded border border-border bg-muted/30 px-3 py-3">
                        <p className="text-xs font-semibold text-foreground">
                          Edit System User
                        </p>

                        {/* Row 1: Username / First name / Last name */}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="esu-username" className="text-xs font-medium text-foreground">
                              Username <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="esu-username"
                              value={esuUsername}
                              onChange={(e) => { setEsuUsername(e.target.value); setEsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="username"
                              disabled={esuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="esu-first-name" className="text-xs font-medium text-foreground">
                              First name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="esu-first-name"
                              value={esuFirstName}
                              onChange={(e) => { setEsuFirstName(e.target.value); setEsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="First name"
                              disabled={esuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="esu-last-name" className="text-xs font-medium text-foreground">
                              Last name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="esu-last-name"
                              value={esuLastName}
                              onChange={(e) => { setEsuLastName(e.target.value); setEsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="Last name"
                              disabled={esuPending}
                            />
                          </div>
                        </div>

                        {/* Row 2: Company / Email */}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="esu-company" className="text-xs font-medium text-foreground">
                              Company <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="esu-company"
                              value={esuCompany}
                              onChange={(e) => { setEsuCompany(e.target.value); setEsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="Company"
                              disabled={esuPending}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="esu-email" className="text-xs font-medium text-foreground">
                              Email <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id="esu-email"
                              type="email"
                              value={esuEmail}
                              onChange={(e) => { setEsuEmail(e.target.value); setEsuError(null); }}
                              className="h-8 bg-background text-xs"
                              autoComplete="off"
                              placeholder="email@example.com"
                              disabled={esuPending}
                            />
                          </div>
                        </div>

                        {/* Row 3+4: Profiles and User Groups side by side */}
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                          {/* Profiles column */}
                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-medium text-foreground">
                              Profiles <span className="text-destructive">*</span>
                            </span>
                            {esuProfilesLoading ? (
                              <span className="text-xs text-black dark:text-white">Loading profiles…</span>
                            ) : profilesForEsu.length === 0 ? (
                              <span className="text-xs text-black dark:text-white">No profiles available.</span>
                            ) : (
                              <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto rounded border border-border bg-background px-2 py-1.5">
                                {profilesForEsu.map((p) => {
                                  const pid = p.productProfile?.id;
                                  if (pid == null) return null;
                                  const checked = esuSelectedProfileIds.has(pid);
                                  return (
                                    <label
                                      key={pid}
                                      className={cn(
                                        "flex items-center gap-2 py-1 text-xs",
                                        esuPending ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                                      )}
                                    >
                                      <Checkbox
                                        checked={checked}
                                        disabled={esuPending}
                                        onCheckedChange={(v) => {
                                          setEsuSelectedProfileIds((prev) => {
                                            const next = new Set(prev);
                                            if (v) next.add(pid); else next.delete(pid);
                                            return next;
                                          });
                                          setEsuError(null);
                                        }}
                                      />
                                      <span className="min-w-0 break-words text-foreground">
                                        {p.productProfile?.name ?? `Profile ${pid}`}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* User Groups column */}
                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-medium text-foreground">
                              User Groups <span className="text-destructive">*</span>
                            </span>
                            {customerGroups.length === 0 ? (
                              <span className="text-xs text-amber-600 dark:text-amber-400">
                                No groups are assigned to this Customer.
                              </span>
                            ) : (
                              <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto rounded border border-border bg-background px-2 py-1.5">
                                {customerGroups.map((g) => {
                                  const checked = esuSelectedGroupIds.has(g.id);
                                  return (
                                    <label
                                      key={g.id}
                                      className={cn(
                                        "flex items-center gap-2 py-1 text-xs",
                                        esuPending ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                                      )}
                                    >
                                      <Checkbox
                                        checked={checked}
                                        disabled={esuPending}
                                        onCheckedChange={(v) => {
                                          setEsuSelectedGroupIds((prev) => {
                                            const next = new Set(prev);
                                            if (v) next.add(g.id); else next.delete(g.id);
                                            return next;
                                          });
                                          setEsuError(null);
                                        }}
                                      />
                                      <span className="min-w-0 break-words text-foreground">
                                        {g.name || <span className="italic text-black dark:text-white">Unnamed</span>}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Footer: error + Close — Apply is the main Edit Customer Apply */}
                        {esuError && (
                          <p role="alert" className="text-xs text-destructive">{esuError}</p>
                        )}
                        <p className="text-[10px] text-black dark:text-white">
                          Changes are saved when you click Apply below.
                        </p>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 text-xs"
                            onClick={resetEsuPanel}
                            disabled={esuPending}
                          >
                            Close
                          </Button>
                        </div>
                      </div>
                      );
                    })()}
                  </div>

                </div>
              )}

              {/* ── Footer ── */}
              <div className="border-t border-border/40 pt-2.5">
                {/* Inline error — shown only on PUT failure */}
                {editError && (
                  <p role="alert" className="mb-2 text-xs text-destructive">
                    {editError}
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    onClick={closeEditPanel}
                    disabled={isEditApplyInProgress || updateCustomerConfig.isPending || updateSystemUser.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    disabled={!editApplyEnabled}
                    aria-disabled={!editApplyEnabled}
                    onClick={() => void handleEditApply()}
                  >
                    {(isEditApplyInProgress || updateCustomerConfig.isPending || updateSystemUser.isPending) ? "Updating..." : "Apply"}
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── License area — full width (separate Groups browser removed) ──── */}
        {selectedCustomer && (
          <div className="server-license-data-section">

            {/* ── License area ──────────────────────────────────────────────── */}
            {/* Plain container, not a nested <main> — AppLayout already owns the
                single scrolling <main>. Normal flow, no overflow/height here. */}
            <div className="min-w-0 w-full">

              {/* License area always renders so + actions are available even at zero configs. */}
              {(
                <div className="space-y-4">
                  {activeCategory === "standard" && (
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-foreground">
                          Standard Licenses
                        </h2>
                        <p className="text-sm text-black dark:text-white">
                          Standard licenses assigned to this server.
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {licenseCountLabel(filteredStandardLicenses.length)}
                      </Badge>
                    </div>
                  )}

                  {/* Category switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 gap-0.5 dark:border-border/60 dark:bg-muted/40">
                      {CATEGORY_ORDER.map((cat) => {
                        const config = CATEGORY_CONFIG[cat];
                        const count = cat === "standard"
                          ? filteredStandardLicenses.length
                          : filteredFloatingLicenses.length;
                        const isActive = activeCategory === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleSelectCategory(cat)}
                            className={cn(
                              "flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-white text-slate-900 shadow-sm dark:bg-background dark:text-foreground"
                                : "text-black hover:text-slate-900 dark:text-black dark:hover:text-foreground"
                            )}
                          >
                            {config.label.replace(" Licenses", "")}
                            <span
                              className={cn(
                                "inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-semibold",
                                isActive
                                  ? "bg-primary text-black"
                                  : "bg-slate-300 text-black dark:bg-muted/80 dark:text-white"
                              )}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Config-level actions: Create only — Edit and Delete are on each card */}
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={activeCategory === "floating" && customerGroups.length === 0}
                            className={cn(
                              "h-8 w-8 rounded-md",
                              activeCategory === "floating" && customerGroups.length === 0
                                ? "opacity-40"
                                : "text-black hover:bg-slate-100 hover:text-slate-900 dark:text-black dark:hover:bg-muted dark:hover:text-foreground"
                            )}
                            aria-label={activeCategoryConfig.createLabel}
                            onClick={() => toggleCreateLicensePanel(activeCategory)}
                            aria-expanded={createLicensePanel === activeCategory}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          <p>{activeCategoryConfig.createLabel}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Delete Standard License — inline error (compact, no dialog) */}
                  {activeCategory === "standard" && deleteStandardLicenseError !== null && (
                    <p className="text-[11px] font-medium text-destructive">
                      {deleteStandardLicenseError}
                    </p>
                  )}

                  {/* Delete Floating License — inline error (compact, no dialog) */}
                  {activeCategory === "floating" && deleteFloatingLicenseError !== null && (
                    <p className="text-[11px] font-medium text-destructive">
                      {deleteFloatingLicenseError}
                    </p>
                  )}

                  {/* ── Inline Edit Standard License panel ───────────────────── */}
                  {eslPanelOpen && activeCategory === "standard" && eslSourceLicense !== null && (
                    <div
                      id="edit-standard-license-panel"
                      role="region"
                      aria-label="Edit Standard License"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-3 shadow-sm dark:border-border/80 dark:bg-card"
                    >
                      {/* Header */}
                      <div className="mb-2.5 flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground">
                            Edit Standard License
                          </h3>
                          <p className="mt-0.5 text-[11px] text-black dark:text-white">
                            {eslSourceLicense.productProfile}{" "}
                            {eslSourceLicense.profileRole ? `· ${eslSourceLicense.profileRole}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label="Close Edit Standard License"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                          onClick={closeEslPanel}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Maintenance Date + Expiration Date + Number of Days +
                          Number of Standard Licenses in one row; Synchronize on
                          its own compact line below; one Apply button in the footer. */}
                      <div>

                        {/* ── Four-field row ── */}
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(190px,1fr)_minmax(190px,1fr)_minmax(130px,180px)_minmax(170px,220px)]">
                          <div className="flex flex-col gap-1.5">
                            <Label htmlFor="esl-maint" className="text-xs font-medium text-black dark:text-white">
                              Maintenance Date
                            </Label>
                            <Input
                              id="esl-maint"
                              type="date"
                              value={eslMaintenanceDate}
                              onChange={(e) => {
                                const next = e.target.value;
                                setEslMaintenanceDate(next);
                                // Manual date change resets the baseline so
                                // the next Number of Days change starts from here.
                                setEslBaselineMaintenanceDate(next);
                                setEslError(null);
                              }}
                              disabled={eslSynchronizeDates}
                              aria-disabled={eslSynchronizeDates}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <Label htmlFor="esl-exp" className="text-xs font-medium text-black dark:text-white">
                              Expiration Date
                            </Label>
                            <Input
                              id="esl-exp"
                              type="date"
                              value={eslExpirationDate}
                              onChange={(e) => {
                                setEslExpirationDate(e.target.value);
                                setEslError(null);
                              }}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <Label htmlFor="esl-days" className="text-xs font-medium text-black dark:text-white">
                              Number of Days
                            </Label>
                            <Input
                              id="esl-days"
                              type="number"
                              min={1}
                              step={1}
                              placeholder="Number of days"
                              value={eslNumberOfDays}
                              onChange={(e) => {
                                const raw = e.target.value;
                                setEslNumberOfDays(raw);
                                setEslError(null);
                                // Standard: Number of Days offsets Maintenance Date.
                                // Recalculate from the stored baseline (not the
                                // already-offset display value) to prevent compounding.
                                const days = parseInt(raw, 10);
                                if (Number.isInteger(days) && days > 0 && eslBaselineMaintenanceDate) {
                                  const computed = addDaysToDateString(eslBaselineMaintenanceDate, days);
                                  if (computed) setEslMaintenanceDate(computed);
                                } else if (!raw.trim() || isNaN(days)) {
                                  // Empty or invalid — restore baseline.
                                  setEslMaintenanceDate(eslBaselineMaintenanceDate);
                                }
                              }}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <Label htmlFor="esl-count" className="text-xs font-medium text-black dark:text-white">
                              Number of Standard Licenses
                            </Label>
                            <Input
                              id="esl-count"
                              type="number"
                              min={1}
                              step={1}
                              placeholder="Number of standard licenses"
                              value={eslNumberOfLicenses}
                              onChange={(e) => {
                                setEslNumberOfLicenses(e.target.value);
                                setEslError(null);
                              }}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                        </div>

                        {/* ── Synchronize checkbox — separate compact line ── */}
                        <label className="mt-3 flex items-center gap-2 text-xs font-medium text-black dark:text-white">
                          <Checkbox
                            checked={eslSynchronizeDates}
                            onCheckedChange={(checked) => setEslSynchronizeDates(checked === true)}
                            aria-label="Synchronize Maintenance and Expiration dates"
                          />
                          Synchronize Maintenance and Expiration dates
                        </label>

                        {/* Inline validation messages */}
                        {!eslLicenseCountValid && eslNumberOfLicenses !== "" && (
                          <p className="text-[11px] font-medium text-destructive">
                            Number of Standard Licenses must be a positive whole number.
                          </p>
                        )}
                        {!eslNumberOfDaysValid && (
                          <p className="text-[11px] font-medium text-destructive">
                            Number of Days must be a positive whole number.
                          </p>
                        )}
                        {eslError !== null && (
                          <p className="text-[11px] font-medium text-destructive">{eslError}</p>
                        )}
                      </div>

                      {/* Footer — one common Apply button for all fields above */}
                      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-200 pt-3 dark:border-border/40">
                        <div className="flex shrink-0 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={createStandardLicense.isPending}
                            onClick={closeEslPanel}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={!eslCanSubmit}
                            aria-disabled={!eslCanSubmit}
                            aria-label="Apply Standard License changes"
                            onClick={() => void handleEslApply()}
                          >
                            {createStandardLicense.isPending ? "Creating..." : "Apply"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Inline Create Standard License panel ─────────────────── */}
                  {createLicensePanel === "standard" && activeCategory === "standard" && (
                    <div
                      id="create-standard-license-panel"
                      role="region"
                      aria-label="Create Standard License"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-3 shadow-sm dark:border-border/80 dark:bg-card"
                    >
                      {/* Header */}
                      <div className="mb-2.5 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground">
                          Create Standard License
                        </h3>
                        <button
                          type="button"
                          aria-label="Close Create Standard License"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                          onClick={() => setCreateLicensePanel(null)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Fields */}
                      <div className="space-y-2.5">
                        {/* Row 1: Profile + Role */}
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label htmlFor="csl-std-profile" className="text-xs font-medium text-black dark:text-white">
                              Product Profile
                            </Label>
                            <Select
                              value={cslSelectedProfile ? String(cslSelectedProfile.productProfile.id) : ""}
                              onValueChange={(val) => {
                                const found = profilesForCsl.find(
                                  (p) => String(p.productProfile.id) === val
                                ) ?? null;
                                setCslSelectedProfile(found);
                                setCslSelectedRole(null);
                                setCslSubmitError(null);
                              }}
                              disabled={cslProfilesLoading || createStandardLicense.isPending}
                            >
                              <SelectTrigger
                                id="csl-std-profile"
                                className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                              >
                                <SelectValue
                                  placeholder={
                                    cslProfilesLoading ? "Loading profiles…" : "Select a product profile"
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {profilesForCsl.map((p) => (
                                  <SelectItem
                                    key={p.productProfile.id}
                                    value={String(p.productProfile.id)}
                                    className="text-xs"
                                  >
                                    {p.productProfile.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="csl-std-role" className="text-xs font-medium text-black dark:text-white">
                              Profile Role
                            </Label>
                            <Select
                              value={cslSelectedRole ? String(cslSelectedRole.id) : ""}
                              onValueChange={(val) => {
                                const found = cslAvailableRoles.find(
                                  (r) => String(r.id) === val
                                ) ?? null;
                                setCslSelectedRole(found);
                                setCslSubmitError(null);
                              }}
                              disabled={
                                cslSelectedProfile === null ||
                                cslAvailableRoles.length === 0 ||
                                createStandardLicense.isPending
                              }
                            >
                              <SelectTrigger
                                id="csl-std-role"
                                className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                              >
                                <SelectValue placeholder="Select a profile role" />
                              </SelectTrigger>
                              <SelectContent>
                                {cslAvailableRoles.map((r) => (
                                  <SelectItem
                                    key={r.id}
                                    value={String(r.id)}
                                    className="text-xs"
                                  >
                                    {r.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Row 2: Count + Maintenance + Expiration */}
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          <div className="space-y-1">
                            <Label htmlFor="csl-std-count" className="text-xs font-medium text-black dark:text-white">
                              Number of Licenses
                            </Label>
                            <Input
                              id="csl-std-count"
                              type="number"
                              min={1}
                              step={1}
                              value={cslNumberOfLicenses}
                              onChange={(e) => {
                                setCslNumberOfLicenses(e.target.value);
                                setCslSubmitError(null);
                              }}
                              placeholder="Enter number"
                              disabled={createStandardLicense.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="csl-std-maint" className="text-xs font-medium text-black dark:text-white">
                              Maintenance Date
                            </Label>
                            <Input
                              id="csl-std-maint"
                              type="date"
                              value={cslMaintenanceDate}
                              onChange={(e) => {
                                setCslMaintenanceDate(e.target.value);
                                setCslSubmitError(null);
                              }}
                              disabled={createStandardLicense.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="csl-std-exp" className="text-xs font-medium text-black dark:text-white">
                              Expiration Date
                            </Label>
                            <Input
                              id="csl-std-exp"
                              type="date"
                              value={cslExpirationDate}
                              onChange={(e) => {
                                setCslExpirationDate(e.target.value);
                                setCslSubmitError(null);
                              }}
                              disabled={createStandardLicense.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                        </div>

                        {/* Inline error */}
                        {cslSubmitError !== null && (
                          <p className="text-[11px] font-medium text-destructive">
                            {cslSubmitError}
                          </p>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-slate-200 pt-2.5 dark:border-border/40">
                        <div className="flex shrink-0 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={createStandardLicense.isPending}
                            onClick={() => toggleCreateLicensePanel("standard")}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={!cslCanSubmit}
                            onClick={handleCreateStandardApply}
                          >
                            {createStandardLicense.isPending ? "Creating…" : "Apply"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Inline Edit Floating License panel ───────────────────── */}
                  {eflPanelOpen && activeCategory === "floating" && eflSourceLicense !== null && (
                    <div
                      id="edit-floating-license-panel"
                      role="region"
                      aria-label="Edit Floating License"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-3 shadow-sm dark:border-border/80 dark:bg-card"
                    >
                      {/* Header */}
                      <div className="mb-2.5 flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground">
                            Edit Floating License
                          </h3>
                          <p className="mt-0.5 text-[11px] text-black dark:text-white">
                            {eflSourceLicense.productProfile}{" "}
                            {eflSourceLicense.profileRole ? `· ${eflSourceLicense.profileRole}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label="Close Edit Floating License"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                          onClick={closeEflPanel}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Fields — compact flat grid, no nested bordered containers */}
                      <div className="space-y-2">

                        {/* Five fields in one responsive row: Maint / Exp / Days / Licenses / Max Checkout */}
                        <div className="flex flex-wrap gap-3">
                          <div className="flex flex-col gap-1.5 w-[190px]">
                            <Label htmlFor="efl-maint" className="text-xs font-medium text-black dark:text-white">
                              Maintenance Date
                            </Label>
                            <Input
                              id="efl-maint"
                              type="date"
                              value={eflMaintenanceDate}
                              onChange={(e) => {
                                const next = e.target.value;
                                setEflMaintenanceDate(next);
                                // Manual change resets the maintenance baseline.
                                setEflBaselineMaintenanceDate(next);
                                setEflError(null);
                              }}
                              disabled={eflSynchronizeDates || updateFloatingLicenseGroup.isPending}
                              aria-disabled={eflSynchronizeDates || updateFloatingLicenseGroup.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 w-[190px]">
                            <Label htmlFor="efl-exp" className="text-xs font-medium text-black dark:text-white">
                              Expiration Date
                            </Label>
                            <Input
                              id="efl-exp"
                              type="date"
                              value={eflExpirationDate}
                              onChange={(e) => {
                                const next = e.target.value;
                                setEflExpirationDate(next);
                                // Manual change resets the expiration baseline.
                                setEflBaselineExpirationDate(next);
                                setEflError(null);
                              }}
                              disabled={updateFloatingLicenseGroup.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 w-[140px]">
                            <Label htmlFor="efl-days" className="text-xs font-medium text-black dark:text-white">
                              Number of Days
                            </Label>
                            <Input
                              id="efl-days"
                              type="number"
                              min={1}
                              step={1}
                              placeholder="Days"
                              value={eflNumberOfDays}
                              onChange={(e) => {
                                const raw = e.target.value;
                                setEflNumberOfDays(raw);
                                setEflError(null);
                                const days = parseInt(raw, 10);
                                if (Number.isInteger(days) && days > 0) {
                                  // Without synchronization: offset Expiration only.
                                  // With synchronization: offset both dates independently,
                                  // preserving the existing gap between them.
                                  if (eflBaselineExpirationDate) {
                                    const newExp = addDaysToDateString(eflBaselineExpirationDate, days);
                                    if (newExp) setEflExpirationDate(newExp);
                                  }
                                  if (eflSynchronizeDates && eflBaselineMaintenanceDate) {
                                    const newMaint = addDaysToDateString(eflBaselineMaintenanceDate, days);
                                    if (newMaint) setEflMaintenanceDate(newMaint);
                                  }
                                } else if (!raw.trim() || isNaN(days)) {
                                  // Empty or invalid — restore baselines.
                                  setEflExpirationDate(eflBaselineExpirationDate);
                                  if (eflSynchronizeDates) {
                                    setEflMaintenanceDate(eflBaselineMaintenanceDate);
                                  }
                                }
                              }}
                              disabled={updateFloatingLicenseGroup.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 w-[160px]">
                            <Label htmlFor="efl-count" className="text-xs font-medium text-black dark:text-white">
                              Floating Licenses
                            </Label>
                            <Input
                              id="efl-count"
                              type="number"
                              min={1}
                              step={1}
                              placeholder="Count"
                              value={eflNumberOfLicenses}
                              onChange={(e) => {
                                setEflNumberOfLicenses(e.target.value);
                                setEflError(null);
                              }}
                              disabled={updateFloatingLicenseGroup.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 w-[180px]">
                            <Label htmlFor="efl-checkout" className="text-xs font-medium text-black dark:text-white">
                              Max Checkout (hours)
                            </Label>
                            <Input
                              id="efl-checkout"
                              type="number"
                              min={1}
                              step={1}
                              placeholder="Hours"
                              value={eflMaxCheckoutTime}
                              onChange={(e) => {
                                setEflMaxCheckoutTime(e.target.value);
                                setEflError(null);
                              }}
                              disabled={updateFloatingLicenseGroup.isPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                        </div>

                        {/* Synchronize checkbox — compact line below the input grid */}
                        <label className="mt-3 flex items-center gap-2 text-xs font-medium text-black dark:text-white">
                          <Checkbox
                            checked={eflSynchronizeDates}
                            onCheckedChange={(checked) => setEflSynchronizeDates(checked === true)}
                            disabled={updateFloatingLicenseGroup.isPending}
                            aria-label="Synchronize Maintenance and Expiration dates"
                          />
                          Synchronize Maintenance and Expiration dates
                        </label>

                        {/* Validation messages */}
                        {!eflExpirationValid && eflExpirationDate !== "" && (
                          <p className="text-[11px] font-medium text-destructive">
                            Expiration Date must be on or after Maintenance Date.
                          </p>
                        )}
                        {!eflNumberOfDaysValid && (
                          <p className="text-[11px] font-medium text-destructive">
                            Number of Days must be a positive whole number.
                          </p>
                        )}
                        {!eflLicenseCountValid && eflNumberOfLicenses !== "" && (
                          <p className="text-[11px] font-medium text-destructive">
                            Number of Floating Licenses must be a positive whole number.
                          </p>
                        )}
                        {!eflMaxCheckoutValid && eflMaxCheckoutTime !== "" && (
                          <p className="text-[11px] font-medium text-destructive">
                            Maximum Checkout Time must be a positive whole number.
                          </p>
                        )}
                        {eflError !== null && (
                          <p className="text-[11px] font-medium text-destructive">{eflError}</p>
                        )}
                      </div>

                      {/* Footer — one common Apply button for all fields above */}
                      <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-slate-200 pt-2.5 dark:border-border/40">
                        <div className="flex shrink-0 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={updateFloatingLicenseGroup.isPending}
                            onClick={closeEflPanel}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={!eflCanSubmit}
                            aria-disabled={!eflCanSubmit}
                            aria-label="Apply Floating License changes"
                            onClick={() => void handleEflApply()}
                          >
                            {updateFloatingLicenseGroup.isPending ? "Creating..." : "Apply"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Inline Create Floating License panel ──────────────────── */}
                  {createLicensePanel === "floating" && activeCategory === "floating" && (
                    <div
                      id="create-floating-license-panel"
                      role="region"
                      aria-label="Create Floating License"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-3 shadow-sm dark:border-border/80 dark:bg-card"
                    >
                      {/* Header */}
                      <div className="mb-2.5 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground">
                          Create Floating License
                        </h3>
                        <button
                          type="button"
                          aria-label="Close Create Floating License"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                          onClick={() => setCreateLicensePanel(null)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Fields — compact responsive grid */}
                      <div className="space-y-2.5">

                        {/* Row 1: Group / Product Profile / Profile Role */}
                        <div className="flex flex-wrap gap-2.5">
                          {/* Group */}
                          <div className="flex flex-col gap-1.5 min-w-[160px] max-w-[240px] flex-1">
                            <Label htmlFor="cfl-group" className="text-xs font-medium text-black dark:text-white">
                              Group
                            </Label>
                            <Select
                              value={cflSelectedGroupId !== null ? String(cflSelectedGroupId) : ""}
                              onValueChange={(val) => {
                                setCflSelectedGroupId(Number(val));
                                setCflSubmitError(null);
                              }}
                              disabled={cflIsPending || customerGroups.length === 0}
                            >
                              <SelectTrigger
                                id="cfl-group"
                                className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                              >
                                <SelectValue
                                  placeholder={
                                    customerGroups.length === 0 ? "No groups available" : "Select a group"
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {customerGroups.map((g) => (
                                  <SelectItem key={g.id} value={String(g.id)} className="text-xs">
                                    {g.name || `Group ${g.id}`}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          {/* Product Profile */}
                          <div className="flex flex-col gap-1.5 min-w-[200px] max-w-[300px] flex-[2]">
                            <Label htmlFor="cfl-profile" className="text-xs font-medium text-black dark:text-white">
                              Product Profile
                            </Label>
                            <Select
                              value={cflSelectedProfile ? String(cflSelectedProfile.productProfile.id) : ""}
                              onValueChange={(val) => {
                                const found = profilesForCfl.find(
                                  (p) => String(p.productProfile.id) === val
                                ) ?? null;
                                setCflSelectedProfile(found);
                                setCflSelectedRole(null);
                                setCflSubmitError(null);
                              }}
                              disabled={cflProfilesLoading || cflIsPending}
                            >
                              <SelectTrigger
                                id="cfl-profile"
                                className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                              >
                                <SelectValue
                                  placeholder={
                                    cflProfilesLoading ? "Loading profiles…" : "Select a product profile"
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {profilesForCfl.map((p) => (
                                  <SelectItem
                                    key={p.productProfile.id}
                                    value={String(p.productProfile.id)}
                                    className="text-xs"
                                  >
                                    {p.productProfile.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          {/* Profile Role */}
                          <div className="flex flex-col gap-1.5 min-w-[180px] max-w-[260px] flex-[2]">
                            <Label htmlFor="cfl-role" className="text-xs font-medium text-black dark:text-white">
                              Profile Role
                            </Label>
                            <Select
                              value={cflSelectedRole ? String(cflSelectedRole.id) : ""}
                              onValueChange={(val) => {
                                const found = cflAvailableRoles.find(
                                  (r) => String(r.id) === val
                                ) ?? null;
                                setCflSelectedRole(found);
                                setCflSubmitError(null);
                              }}
                              disabled={
                                cflSelectedProfile === null ||
                                cflAvailableRoles.length === 0 ||
                                cflIsPending
                              }
                            >
                              <SelectTrigger
                                id="cfl-role"
                                className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                              >
                                <SelectValue placeholder="Select a profile role" />
                              </SelectTrigger>
                              <SelectContent>
                                {cflAvailableRoles.map((r) => (
                                  <SelectItem
                                    key={r.id}
                                    value={String(r.id)}
                                    className="text-xs"
                                  >
                                    {r.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Row 2: Licenses / Default Checkout / Checkout Time + Add / Available checkbox */}
                        <div className="flex flex-wrap items-end gap-2.5">
                          {/* Number of Licenses */}
                          <div className="flex flex-col gap-1.5 w-[140px]">
                            <Label htmlFor="cfl-count" className="text-xs font-medium text-black dark:text-white">
                              Licenses
                            </Label>
                            <Input
                              id="cfl-count"
                              type="number"
                              min={1}
                              step={1}
                              value={cflNumberOfLicenses}
                              onChange={(e) => {
                                setCflNumberOfLicenses(e.target.value);
                                setCflSubmitError(null);
                              }}
                              placeholder="Count"
                              disabled={cflIsPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          {/* Default Checkout */}
                          <div className="flex flex-col gap-1.5 w-[160px]">
                            <Label htmlFor="cfl-default-checkout" className="text-xs font-medium text-black dark:text-white">
                              Default Checkout (h)
                            </Label>
                            <Input
                              id="cfl-default-checkout"
                              type="number"
                              min={1}
                              step={1}
                              value={cflDefaultCheckout}
                              onChange={(e) => {
                                setCflDefaultCheckout(e.target.value);
                                setCflSubmitError(null);
                              }}
                              placeholder="e.g. 6"
                              disabled={cflIsPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          {/* Checkout Time input + Add button inline */}
                          <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-medium text-black dark:text-white">
                              Checkout Times (h)
                            </Label>
                            <div className="flex items-center gap-1.5">
                              <Input
                                id="cfl-checkout-time-input"
                                type="number"
                                min={1}
                                step={1}
                                value={cflCheckoutTimeInput}
                                onChange={(e) => {
                                  setCflCheckoutTimeInput(e.target.value);
                                  setCflSubmitError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleCflAddCheckoutTime();
                                  }
                                }}
                                placeholder="e.g. 6"
                                disabled={cflIsPending}
                                className="h-8 w-24 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs"
                                disabled={cflCheckoutTimeInput.trim() === "" || cflIsPending}
                                onClick={handleCflAddCheckoutTime}
                              >
                                Add
                              </Button>
                            </div>
                          </div>
                          {/* Available for checkout checkbox — inline with other row 2 controls */}
                          <div className="flex items-center gap-1.5 pb-1">
                            <input
                              id="cfl-available"
                              type="checkbox"
                              checked={cflAvailableForCheckout}
                              onChange={(e) => setCflAvailableForCheckout(e.target.checked)}
                              disabled={cflIsPending}
                              className="h-4 w-4 rounded border-slate-300 accent-primary"
                            />
                            <Label htmlFor="cfl-available" className="cursor-pointer text-xs font-medium text-black dark:text-white">
                              Available for checkout
                            </Label>
                          </div>
                        </div>

                        {/* Checkout time tags */}
                        {cflCheckoutTimes.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {cflCheckoutTimes.map((t) => (
                              <span
                                key={t}
                                className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground"
                              >
                                {t}h
                                <button
                                  type="button"
                                  aria-label={`Remove ${t}h checkout time`}
                                  className="ml-0.5 text-muted-foreground hover:text-destructive"
                                  disabled={cflIsPending}
                                  onClick={() => handleCflRemoveCheckoutTime(t)}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Row 3: Maintenance Date / Expiration Date */}
                        <div className="flex flex-wrap gap-2.5">
                          <div className="flex flex-col gap-1.5 w-[200px]">
                            <Label htmlFor="cfl-maint" className="text-xs font-medium text-black dark:text-white">
                              Maintenance Date
                            </Label>
                            <Input
                              id="cfl-maint"
                              type="date"
                              value={cflMaintenanceDate}
                              onChange={(e) => {
                                setCflMaintenanceDate(e.target.value);
                                setCflSubmitError(null);
                              }}
                              disabled={cflIsPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 w-[200px]">
                            <Label htmlFor="cfl-exp" className="text-xs font-medium text-black dark:text-white">
                              Expiration Date
                            </Label>
                            <Input
                              id="cfl-exp"
                              type="date"
                              value={cflExpirationDate}
                              onChange={(e) => {
                                setCflExpirationDate(e.target.value);
                                setCflSubmitError(null);
                              }}
                              disabled={cflIsPending}
                              className="h-8 border-slate-300 bg-white text-xs dark:border-border dark:bg-background"
                            />
                          </div>
                        </div>

                        {/* Inline error */}
                        {cflSubmitError !== null && (
                          <p className="text-[11px] font-medium text-destructive">
                            {cflSubmitError}
                          </p>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-slate-200 pt-2.5 dark:border-border/40">
                        <div className="flex shrink-0 gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={cflIsPending}
                            onClick={() => toggleCreateLicensePanel("floating")}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="h-7 px-3 text-xs"
                            disabled={!cflCanSubmit}
                            onClick={handleCreateFloatingApply}
                          >
                            {cflIsPending ? "Creating…" : "Apply"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card grid or empty state */}
                  {(() => {
                    const filteredActive =
                      activeCategory === "standard" ? filteredStandardLicenses : filteredFloatingLicenses;
                    const rawActive = activeCategory === "standard" ? standardLicenses : floatingLicenses;
                    // Floating with no groups — compact inline message, no large panel.
                    if (activeCategory === "floating" && customerGroups.length === 0) {
                      return (
                        <p className="py-1 text-xs text-black dark:text-white">
                          Add a User Group before creating a Floating License.
                        </p>
                      );
                    }
                    if (rawActive.length === 0) {
                      return (
                        <p className="py-1 text-xs text-black dark:text-white">
                          {activeCategoryConfig.emptyTitle}
                        </p>
                      );
                    }
                    if (filteredActive.length === 0) {
                      return (
                        <p className="py-1 text-xs text-black dark:text-white">
                          {activeCategory === "standard"
                            ? "No Standard Licenses match the active filters."
                            : "No Floating Licenses match the active filters."}
                        </p>
                      );
                    }
                    return (
                    <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                      {filteredActive.map((license) => {
                        const isEditing =
                          (license.kind === "standard" && eslPanelOpen && eslSourceLicense?.id === license.id) ||
                          (license.kind === "floating" && eflPanelOpen && eflSourceLicense?.id === license.id);
                        return (
                          <div key={license.key} className="rounded-xl ring-1 ring-inset ring-slate-200 dark:ring-border/40">
                            <ServerLicenseCard
                              license={license}
                              groups={customerGroups}
                              isEditing={isEditing}
                              onEdit={(e) => {
                                e.stopPropagation();
                                if (license.kind === "standard") {
                                  if (eslPanelOpen && eslSourceLicense?.key === license.key) {
                                    closeEslPanel();
                                  } else {
                                    openEslPanel(license);
                                  }
                                } else {
                                  if (eflPanelOpen && eflSourceLicense?.key === license.key) {
                                    closeEflPanel();
                                  } else {
                                    openEflPanel(license);
                                  }
                                }
                              }}
                              onDelete={(e) => {
                                e.stopPropagation();
                                if (license.kind === "standard") {
                                  void handleDeleteStandardLicense(license);
                                } else {
                                  void handleDeleteFloatingLicense(license);
                                }
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

                {/* ── All-customers paginated view ─────────────────────────────────── */}
        {selectedCustomerId === null && (
          <div className="space-y-4">
            {visibleCustomers.length === 0 ? (
              <div className="rounded-md bg-muted/30 px-4 py-10 text-center">
                <p className="text-sm font-medium text-slate-800 dark:text-foreground">
                  No matching Server Licenses found.
                </p>
                <p className="mt-1 text-xs text-black dark:text-white">
                  {filterHasAny || selectedCustomerIds.size > 0
                    ? "Adjust or clear the active filters to see customers."
                    : "No customers are available."}
                </p>
              </div>
            ) : (
              <>
                {/* ── Customer section list ── */}
                <div>
                  {pagedCustomers.map((c) => {
                  if (!c) return null;
                  const isCollapsed = collapsedSections.has(c.id);
                  const secCat = getSectionCategory(c.id);
                  const secGroups = c.groups ?? [];
                  const secStdLicenses = c.licenses.filter((l) => l.kind === "standard");
                  const secFlLicenses  = c.licenses.filter((l) => l.kind === "floating");

                  // filterLicenses is a module-level pure function — no IIFE needed.
                  const secFilteredStd = filterLicenses(secStdLicenses, filterProfileIds, filterExpirationDate, filterMaintenanceDate);
                  const secFilteredFl  = filterLicenses(secFlLicenses,  filterProfileIds, filterExpirationDate, filterMaintenanceDate);

                  const secActiveLicenses = secCat === "standard" ? secFilteredStd : secFilteredFl;

                  // Hide this section entirely when filters are active and no
                  // configuration in either tab passes the active filters.
                  if (filterHasAny && secFilteredStd.length === 0 && secFilteredFl.length === 0) {
                    return null;
                  }

                  return (
                    <div
                      key={c.id}
                    >
                    <div
                      className="rounded-lg border border-slate-300 bg-white shadow-sm dark:border-border dark:bg-card mt-4 first:mt-0"
                    >
                      {/* ── Section summary card ── */}
                      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                        {/* Left: icon + name */}
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-lime-300 bg-lime-100 text-lime-800 dark:border-transparent dark:bg-primary/20 dark:text-primary">
                            <Server className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-950 dark:text-foreground">
                              {c.name || <span className="italic text-black dark:text-white">Unnamed customer</span>}
                            </p>
                            <p className="text-xs text-black dark:text-white">
                              Server license information
                            </p>
                          </div>
                        </div>

                        {/* Middle: metadata — Server Type only */}
                        <div className="flex items-center">
                          <span className="inline-flex h-5 items-center rounded-md border border-lime-400 bg-lime-100 px-2 text-[11px] font-semibold text-lime-900 dark:border-transparent dark:bg-primary/20 dark:text-primary">
                            {c.serverType}
                          </span>
                        </div>

                        {/* Right: actions + collapse */}
                        <div className="flex shrink-0 items-center gap-1">
                          {/* Create Server License */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                                aria-label="Create Server License"
                                onClick={() => {
                                  focusSection(c.id);
                                  setTimeout(() => openCreatePanel(), 0);
                                }}
                              >
                                <FilePlus2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>Create Server License</p></TooltipContent>
                          </Tooltip>

                          {/* Edit Customer */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                                aria-label="Edit Customer"
                                onClick={() => {
                                  focusSection(c.id);
                                  setTimeout(() => openEditPanel(), 0);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>Edit Customer</p></TooltipContent>
                          </Tooltip>

                          {/* Delete Customer */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={deletingCustomerIds.has(c.id)}
                                className={cn(
                                  "h-8 w-8 rounded-md",
                                  deletingCustomerIds.has(c.id)
                                    ? "text-destructive/40"
                                    : "text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-destructive/70 dark:hover:bg-destructive/10 dark:hover:text-destructive"
                                )}
                                aria-label="Delete Customer"
                                onClick={() => { void handleDeleteCustomer(c.id); }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                              <p>Delete Customer</p>
                            </TooltipContent>
                          </Tooltip>

                          {/* Collapse / Expand */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
                                aria-label={isCollapsed ? "Expand section" : "Collapse section"}
                                aria-expanded={!isCollapsed}
                                onClick={() => toggleSectionCollapse(c.id)}
                              >
                                {isCollapsed
                                  ? <ChevronDown className="h-4 w-4" />
                                  : <ChevronUp className="h-4 w-4" />}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                              <p>{isCollapsed ? "Expand" : "Collapse"}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </div>

                      {/* ── Expandable detail content ── */}
                      {!isCollapsed && (
                        <div className="border-t border-slate-200 px-4 pb-4 pt-3 space-y-4 dark:border-border/40">

                          {/* License category switcher */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 gap-0.5 dark:border-border/60 dark:bg-muted/40">
                              {CATEGORY_ORDER.map((cat) => {
                                const config = CATEGORY_CONFIG[cat];
                                const count = cat === "standard"
                                  ? secFilteredStd.length
                                  : secFilteredFl.length;
                                const isActive = secCat === cat;
                                return (
                                  <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSectionCategoryFor(c.id, cat)}
                                    className={cn(
                                      "flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                                      isActive
                                        ? "bg-white text-slate-900 shadow-sm dark:bg-background dark:text-foreground"
                                        : "text-black hover:text-slate-900 dark:text-black dark:hover:text-foreground"
                                    )}
                                  >
                                    {config.label.replace(" Licenses", "")}
                                    <span
                                      className={cn(
                                        "inline-flex h-4 min-w-4 items-center justify-center rounded px-1 text-[10px] font-semibold",
                                        isActive
                                          ? "bg-primary text-black"
                                          : "bg-slate-300 text-black dark:bg-muted/80 dark:text-white"
                                      )}
                                    >
                                      {count}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Per-section license actions */}
                            <div className="flex items-center gap-1">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={secCat === "floating" && secGroups.length === 0}
                                    className={cn(
                                      "h-8 w-8 rounded-md",
                                      secCat === "floating" && secGroups.length === 0
                                        ? "opacity-40"
                                        : "text-black hover:bg-slate-100 hover:text-slate-900 dark:text-black dark:hover:bg-muted dark:hover:text-foreground"
                                    )}
                                    aria-label={CATEGORY_CONFIG[secCat].createLabel}
                                    onClick={() => {
                                      focusSection(c.id);
                                      setTimeout(() => toggleCreateLicensePanel(secCat), 0);
                                    }}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">
                                  <p>{CATEGORY_CONFIG[secCat].createLabel}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </div>

                          {/* License cards */}
                          {secActiveLicenses.length === 0 ? (
                            <p className="py-1 text-xs text-black dark:text-white">
                              {secCat === "floating" && secGroups.length === 0
                                ? "Add a User Group before creating a Floating License."
                                : secCat === "standard"
                                  ? (secStdLicenses.length === 0
                                    ? CATEGORY_CONFIG.standard.emptyTitle
                                    : "No Standard Licenses match the active filters.")
                                  : (secFlLicenses.length === 0
                                    ? CATEGORY_CONFIG.floating.emptyTitle
                                    : "No Floating Licenses match the active filters.")}
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                              {secActiveLicenses.map((license) => {
                                const isEditing =
                                  (license.kind === "standard" && eslPanelOpen && eslSourceLicense?.id === license.id) ||
                                  (license.kind === "floating" && eflPanelOpen && eflSourceLicense?.id === license.id);
                                return (
                                  <div key={license.key} className="rounded-xl ring-1 ring-inset ring-slate-200 dark:ring-border/40">
                                    <ServerLicenseCard
                                      license={license}
                                      groups={secGroups}
                                      isEditing={isEditing}
                                      onEdit={(e) => {
                                        e.stopPropagation();
                                        focusSection(c.id);
                                        setTimeout(() => {
                                          if (license.kind === "standard") {
                                            if (eslPanelOpen && eslSourceLicense?.key === license.key) {
                                              closeEslPanel();
                                            } else {
                                              openEslPanel(license);
                                            }
                                          } else {
                                            if (eflPanelOpen && eflSourceLicense?.key === license.key) {
                                              closeEflPanel();
                                                                                        } else {
                                              openEflPanel(license);
                                            }
                                          }
                                        }, 0);
                                      }}
                                      onDelete={(e) => {
                                        e.stopPropagation();
                                        focusSection(c.id);
                                        setTimeout(() => {
                                          if (license.kind === "standard") {
                                            void handleDeleteStandardLicense(license);
                                          } else {
                                            void handleDeleteFloatingLicense(license);
                                          }
                                        }, 0);
                                      }}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    </div>
                  );
                })}
                </div>

                {/* ── Pagination bar ── */}
                {visibleCustomers.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm dark:border-border/40 dark:bg-muted/20">
                    <p className="text-xs text-black dark:text-white">
                      Showing {currentPage * pageSize + 1}–{Math.min((currentPage + 1) * pageSize, visibleCustomers.length)} of {visibleCustomers.length} Server {visibleCustomers.length === 1 ? "License" : "Licenses"}
                    </p>

                    <div className="flex items-center gap-1">
                      {/* Previous */}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs"
                        disabled={currentPage === 0}
                        onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                      >
                        Previous
                      </Button>

                      {/* Page numbers */}
                      {Array.from({ length: totalPages }, (_, i) => i).map((i) => {
                        const show =
                          totalPages <= 7 ||
                          i === 0 ||
                          i === totalPages - 1 ||
                          Math.abs(i - currentPage) <= 2;
                        const showEllipsisBefore = i === currentPage - 3 && i > 1;
                        const showEllipsisAfter  = i === currentPage + 3 && i < totalPages - 2;
                        if (showEllipsisBefore || showEllipsisAfter) {
                          return (
                            <span key={`ellipsis-${i}`} className="px-1 text-xs text-black dark:text-white">…</span>
                          );
                        }
                        if (!show) return null;
                        return (
                          <Button
                            key={i}
                            type="button"
                            variant={i === currentPage ? "default" : "outline"}
                            size="sm"
                            className="h-7 min-w-7 px-2 text-xs"
                            onClick={() => setCurrentPage(i)}
                          >
                            {i + 1}
                          </Button>
                        );
                      })}

                      {/* Next */}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs"
                        disabled={currentPage >= totalPages - 1}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                      >
                        Next
                      </Button>
                    </div>

                    {/* Page size selector */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-black dark:text-white">Page size:</span>
                      <Select
                        value={String(pageSize)}
                        onValueChange={(v) => {
                          setPageSize(Number(v));
                          setCurrentPage(0);
                        }}
                      >
                        <SelectTrigger className="h-7 w-16 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[5, 10, 25].map((n) => (
                            <SelectItem key={n} value={String(n)} className="text-xs">
                              {n}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

    </TooltipProvider>
  );
};

export default ServerLicensing;
