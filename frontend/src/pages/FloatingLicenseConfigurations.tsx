// FLC-API register — PDMAINT-1755.
// Checkpoint A: Group hierarchy bound (FLC-API-001/002/003). Config list: not started.
// FLC-API-001 Current-user scope  ✓  FLC-API-002 Global Group hierarchy    ✓
// FLC-API-003 Scoped SU groups    ✓  FLC-API-006 Config list by Group      pending
// FLC-API-007 Filtered config list   FLC-API-008 Config details
// FLC-API-009 Create config          FLC-API-010 Update config
// FLC-API-011 Delete one config      FLC-API-012 Bulk delete
// FLC-API-013 Expiration update      FLC-API-014 Maintenance update
// FLC-API-015 Capacity update        FLC-API-016 Checkout-time update
// FLC-API-017 Capacity counts        FLC-API-018 Group counts
// FLC-API-019 Feature/Version list   FLC-API-020 License Matrix (DEFERRED — structure unknown)
// FLC-API-021–024 View/Edit/Delete/Bulk permissions (NEEDS TESTING)

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";
import { hasAdminRole } from "@/lib/authRoles";
import { useGroups } from "@/hooks/useGroups";
import { groupsApi } from "@/services/api/groups";
import { apiClient } from "@/services/api/apiConfig";
import { useApprovalScope } from "@/hooks/useApprovalScope";
import { useProfiles } from "@/hooks/useProfiles";
import { useDeleteFloatingLicenseConfig } from "@/hooks/useDeleteFloatingLicenseConfig";
import { floatingLicenseConfigsApi } from "@/services/api/floatingLicenseConfigs";
import {
  mapGroupToView,
  mapApprovalScopeGroupToView,
  mapGroupConfigToView,
} from "./floating-license-configurations/mappers";
import {
    ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock3,
  Folder,
  Gauge,
  Layers3,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  Wrench,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  EMPTY_FLOATING_CONFIGURATION_FILTERS,
  MOCK_CONFIGURATIONS,
  type FloatingConfigGroupView,
  type FloatingConfigurationFilters,
  type FloatingConfigurationView,
} from "./floating-license-configurations/mockData";
import { ConfigurationEditor } from "./floating-license-configurations/ConfigurationEditor";
import {
  BulkDatePanel,
  BulkCapacityPanel,
  type BulkDateUpdate,
  type BulkCapacityUpdate,
} from "./floating-license-configurations/ConfigurationBulkActions";

// ─── Local state types ────────────────────────────────────────────────────────

type EditorMode = "closed" | "create" | "edit";

type BulkActionMode = "closed" | "dates" | "capacity";

// ─── Formatting helpers ───────────────────────────────────────────────────────

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Group tree helpers ───────────────────────────────────────────────────────

function collectDescendantIds(
  group: FloatingConfigGroupView,
  out: Set<number> = new Set()
): Set<number> {
  for (const child of group.children) {
    out.add(child.id);
    collectDescendantIds(child, out);
  }
  return out;
}

function findGroupById(
  groups: FloatingConfigGroupView[],
  id: number
): FloatingConfigGroupView | null {
  for (const g of groups) {
    if (g.id === id) return g;
    const found = findGroupById(g.children, id);
    if (found) return found;
  }
  return null;
}

function collectAllIds(
  nodes: FloatingConfigGroupView[],
  out: Set<number> = new Set()
): Set<number> {
  for (const node of nodes) {
    out.add(node.id);
    collectAllIds(node.children, out);
  }
  return out;
}

function filterGroupTree(
  nodes: FloatingConfigGroupView[],
  term: string
): FloatingConfigGroupView[] {
  return nodes.flatMap((node) => {
    const childMatches = filterGroupTree(node.children, term);
    const selfMatches = node.name.toLowerCase().includes(term);
    if (selfMatches || childMatches.length > 0) {
      return [{ ...node, children: childMatches }];
    }
    return [];
  });
}

function collectFilteredExpandIds(
  nodes: FloatingConfigGroupView[],
  out: Set<number> = new Set()
): Set<number> {
  for (const node of nodes) {
    if (node.children.length > 0) {
      out.add(node.id);
      collectFilteredExpandIds(node.children, out);
    }
  }
  return out;
}

// ─── Group classification filter ─────────────────────────────────────────────
// FLC-API: groupClassification is client-side derived from direct config count.
// Production: NEEDS INVESTIGATION — may need a Group summary endpoint.

function applyGroupClassification(
  nodes: FloatingConfigGroupView[],
  classification: FloatingConfigurationFilters["groupClassification"]
): FloatingConfigGroupView[] {
  if (classification === "all") return nodes;

  return nodes.flatMap((node) => {
    const childMatches = applyGroupClassification(node.children, classification);
    // null = count unknown (real API group before Checkpoint B); treat as no match
    // for both "with" and "without" so unbound groups are never mis-classified.
    if (node.configurationCount === null) {
      return childMatches.length > 0 ? [{ ...node, children: childMatches }] : [];
    }
    const hasDirect = node.configurationCount > 0;
    const selfMatches =
      classification === "with-configurations" ? hasDirect : !hasDirect;

    if (selfMatches || childMatches.length > 0) {
      return [{ ...node, children: childMatches }];
    }
    return [];
  });
}

// ─── Stable sort ──────────────────────────────────────────────────────────────
// FLC-API-012: local stable sort only. Production sort contract: NEEDS MAPPING.

function sortConfigurations(
  records: FloatingConfigurationView[]
): FloatingConfigurationView[] {
  return [...records].sort((a, b) => {
    const p = a.productProfileName.localeCompare(b.productProfileName);
    if (p !== 0) return p;
    const r = a.profileRoleName.localeCompare(b.profileRoleName);
    if (r !== 0) return r;
    return a.groupName.localeCompare(b.groupName);
  });
}

// ─── Applied filter logic ─────────────────────────────────────────────────────
// FLC-API-007: filtered list. UI fields: Profile IDs, Role IDs, group name,
// expiration date, maintenance date, checkout availability, include subgroups.
// Status: NEEDS MAPPING.
//
// FLC-API-017: Available count derivation: max(licenses - occupied, 0).
// Production must confirm: returned directly or safe to derive. NEEDS CONFIRMATION.
//
// Date mock behavior: on or before selected date. Production contract: NEEDS CONFIRMATION.

function applyOptionalFilters(
  records: FloatingConfigurationView[],
  f: FloatingConfigurationFilters
): FloatingConfigurationView[] {
  return records.filter((cfg) => {
    // Product Profile (OR within multi-select)
    if (f.productProfileIds.length > 0) {
      if (!f.productProfileIds.includes(cfg.productProfileId)) return false;
    }
    // Profile Role (OR within multi-select)
    if (f.profileRoleIds.length > 0) {
      if (!f.profileRoleIds.includes(cfg.profileRoleId)) return false;
    }
    // Group name contains (case-insensitive)
    if (f.groupName.trim()) {
      if (
        !cfg.groupName.toLowerCase().includes(f.groupName.trim().toLowerCase())
      )
        return false;
    }
    // Expiration date: on or before; null dates do not match
    if (f.expirationDate) {
      if (!cfg.expirationDate) return false;
      if (cfg.expirationDate > f.expirationDate) return false;
    }
    // Maintenance date: on or before; null dates do not match
    if (f.maintenanceDate) {
      if (!cfg.maintenanceDate) return false;
      if (cfg.maintenanceDate > f.maintenanceDate) return false;
    }
    // Checkout availability
    if (f.checkoutAvailability === "available" && !cfg.availableForCheckout)
      return false;
    if (f.checkoutAvailability === "unavailable" && cfg.availableForCheckout)
      return false;

    return true;
  });
}

function hasActiveFilters(f: FloatingConfigurationFilters): boolean {
  return (
    f.productProfileIds.length > 0 ||
    f.profileRoleIds.length > 0 ||
    f.expirationDate !== "" ||
    f.maintenanceDate !== "" ||
    f.checkoutAvailability !== "all"
  );
}

// ─── GroupTree sub-component ──────────────────────────────────────────────────

interface GroupTreeProps {
  nodes: FloatingConfigGroupView[];
  expandedIds: Set<number>;
  selectedId: number | null;
  onToggleExpand: (id: number) => void;
  onSelect: (id: number) => void;
  depth?: number;
}

const GroupTree = ({
  nodes,
  expandedIds,
  selectedId,
  onToggleExpand,
  onSelect,
  depth = 0,
}: GroupTreeProps) => (
  <>
    {nodes.map((group) => (
      <div key={group.id}>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors duration-150",
            selectedId === group.id
              ? "bg-[#A8E600]/15 text-foreground border-l-2 border-[#A8E600] pl-[calc(0.5rem+1.25rem*var(--depth)-2px)]"
              : "text-foreground hover:bg-[#A8E600]/90 hover:text-gray-900"
          )}
          style={{
            paddingLeft: `${0.5 + depth * 1.25}rem`,
            ...(selectedId === group.id ? { paddingLeft: `${0.5 + depth * 1.25 - 0.125}rem` } : {}),
          }}
          onClick={() => onSelect(group.id)}
        >
          <span
            role="button"
            aria-label={expandedIds.has(group.id) ? "Collapse" : "Expand"}
            className={cn(
              "flex h-4 w-4 shrink-0 items-center justify-center rounded",
              group.children.length > 0
                ? "hover:bg-muted-foreground/20"
                : "pointer-events-none opacity-0"
            )}
            onClick={(e) => {
              if (group.children.length === 0) return;
              e.stopPropagation();
              onToggleExpand(group.id);
            }}
          >
            {group.children.length > 0 &&
              (expandedIds.has(group.id) ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-black dark:text-white" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-black dark:text-white" />
              ))}
          </span>

          <Folder className="h-3.5 w-3.5 shrink-0" style={{ color: "#6D45D9" }} />

          <span className="min-w-0 flex-1 truncate">{group.name}</span>

          <span className="ml-1 flex shrink-0 items-center gap-1 text-xs text-black dark:text-white">
            {group.children.length > 0 && (
              <span title={`${group.children.length} child group(s)`}>
                {group.children.length}
                <span className="ml-0.5 opacity-60">g</span>
              </span>
            )}
            {group.configurationCount != null && group.configurationCount > 0 && (
              <span title={`${group.configurationCount} configuration(s)`}>
                {group.configurationCount}
                <span className="ml-0.5 opacity-60">c</span>
              </span>
            )}
          </span>
        </button>

        {group.children.length > 0 && expandedIds.has(group.id) && (
          <div role="group">
            <GroupTree
              nodes={group.children}
              expandedIds={expandedIds}
              selectedId={selectedId}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
              depth={depth + 1}
            />
          </div>
        )}
      </div>
    ))}
  </>
);

// ─── Multi-select popover ─────────────────────────────────────────────────────

interface MultiSelectPopoverProps {
  label: string;
  placeholder: string;
  options: { id: number; name: string }[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
}

const MultiSelectPopover = ({
  label,
  placeholder,
  options,
  selectedIds,
  onChange,
  disabled = false,
}: MultiSelectPopoverProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = options.filter((o) =>
    o.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (id: number) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id]
    );
  };

  const triggerLabel =
    selectedIds.length === 0
      ? placeholder
      : selectedIds.length === 1
      ? (options.find((o) => o.id === selectedIds[0])?.name ?? placeholder)
      : `${selectedIds.length} selected`;

  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-black dark:text-white">{label}</Label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm ring-offset-background",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
              selectedIds.length > 0
                ? "text-foreground"
                : "text-black dark:text-white"
            )}
          >
            <span className="min-w-0 flex-1 truncate text-left">
              {triggerLabel}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-black dark:text-white" />
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="w-[var(--radix-popover-trigger-width)] min-w-[220px] p-0"
        >
          {/* Search */}
          <div className="border-b px-2 py-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black dark:text-white" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}…`}
                className="h-8 w-full rounded-sm bg-transparent pl-7 pr-2 text-sm outline-none placeholder:text-black dark:text-white"
              />
            </div>
          </div>

          {/* Select / Clear All */}
          <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-3 py-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => onChange(options.map((o) => o.id))}
              disabled={selectedIds.length === options.length}
            >
              Select All
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => onChange([])}
              disabled={selectedIds.length === 0}
            >
              Clear
            </Button>
          </div>

          {/* Options list */}
          <div className="max-h-52 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-sm text-black dark:text-white">
                No results.
              </p>
            ) : (
              filtered.map((opt) => {
                const isSelected = selectedIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => toggle(opt.id)}
                  >
                    <div
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40 bg-background"
                      )}
                    >
                      {isSelected && (
                        <svg
                          viewBox="0 0 12 12"
                          className="h-3 w-3"
                          fill="currentColor"
                        >
                          <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span className="min-w-0 flex-1 truncate" title={opt.name}>
                      {opt.name}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t bg-muted/30 px-3 py-2">
            <span className="text-xs text-black dark:text-white">
              {selectedIds.length} selected
            </span>
            <Button
              type="button"
              size="sm"
              className="h-7 px-3"
              onClick={() => setOpen(false)}
            >
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

// ─── Row-action menu ──────────────────────────────────────────────────────────

interface ConfigRowActionsProps {
  configId: number;
  profileName: string;
  isExpanded: boolean;
  /** True while this specific record's DELETE request is in-flight. */
  isDeletingThis: boolean;
  /** True while an Update mutation is pending for any record. */
  isUpdatePending: boolean;
  onToggleDetails: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

const ConfigRowActions = ({
  configId,
  profileName,
  isExpanded,
  isDeletingThis,
  isUpdatePending,
  onToggleDetails,
  onEdit,
  onDelete,
}: ConfigRowActionsProps) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        aria-label={isDeletingThis ? `Deleting ${profileName}…` : `Actions for ${profileName}`}
        aria-expanded={isExpanded}
        aria-controls={`flc-details-${configId}`}
        disabled={isDeletingThis}
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end">
      <DropdownMenuItem
        onClick={() => onToggleDetails(configId)}
        aria-label={
          isExpanded
            ? `Hide details for ${profileName}`
            : `View details for ${profileName}`
        }
      >
        {isExpanded ? "Hide Details" : "View Details"}
      </DropdownMenuItem>

      <DropdownMenuItem
        disabled={isDeletingThis || isUpdatePending}
        onClick={() => onEdit(configId)}
      >
        Edit
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem
        onClick={() => { void onDelete(configId); }}
        className="text-destructive focus:text-destructive"
        disabled={isDeletingThis}
      >
        {isDeletingThis ? "Deleting…" : "Delete"}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

// ─── Configuration details panel ─────────────────────────────────────────────

interface ConfigurationDetailsPanelProps {
  cfg: FloatingConfigurationView;
  onClose: () => void;
}

const ConfigurationDetailsPanel = ({
  cfg,
  onClose,
}: ConfigurationDetailsPanelProps) => {
  const available = Math.max(
    cfg.numberOfLicenses - cfg.numberOfOccupiedLicenses,
    0
  );

  // Small helper to render a labelled detail cell consistently.
  const Detail = ({
    label,
    value,
    mono = false,
  }: {
    label: string;
    value: React.ReactNode;
    mono?: boolean;
  }) => (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-black dark:text-white">
        {label}
      </p>
      <p className={cn("mt-1 text-sm text-foreground", mono && "tabular-nums")} style={{ overflowWrap: "anywhere" }}>
        {value ?? <span className="text-black dark:text-white">—</span>}
      </p>
    </div>
  );

  const dateOrDash = (d: string | null) =>
    d ? formatDate(d) : <span className="text-black dark:text-white">Not set</span>;

  return (
    <div
      id={`flc-details-${cfg.id}`}
      role="region"
      aria-label={`Details for ${cfg.productProfileName}`}
      className="mt-3 min-w-0 rounded-lg border border-muted-foreground/20 bg-muted/10 px-4 py-4"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
          Configuration Details
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1 px-2 text-xs border-border hover:bg-[#A8E600]/15"
          onClick={onClose}
          aria-label={`Close details for ${cfg.productProfileName}`}
        >
          <X className="h-3 w-3" />
          Close
        </Button>
      </div>

      {/* Main grid — all available fields */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <Detail label="Product Profile" value={cfg.productProfileName} />
        <Detail label="Profile Role" value={cfg.profileRoleName} />
        <Detail label="User Group" value={cfg.groupName} />
        <Detail
          label="Enabled"
          value={cfg.enabled ? "Yes" : "No"}
        />
        <Detail
          label="Checkout"
          value={cfg.availableForCheckout ? "Available" : "Unavailable"}
        />
        <Detail label="Total Licenses" value={cfg.numberOfLicenses} mono />
        <Detail label="Occupied" value={cfg.numberOfOccupiedLicenses} mono />
        <Detail label="Available" value={available} mono />
        <Detail
          label="Max Checkout Time"
          value={`${cfg.maxCheckoutTimeInHours}h`}
          mono
        />
        <Detail label="Expiration" value={dateOrDash(cfg.expirationDate)} />
        <Detail label="Maintenance" value={dateOrDash(cfg.maintenanceDate)} />
        <Detail label="Created" value={dateOrDash(cfg.createdDate)} />
        <Detail label="Last Modified" value={dateOrDash(cfg.modifiedDate)} />
        {cfg.systemUserName !== null && (
          <Detail label="Created by" value={cfg.systemUserName} />
        )}
      </div>

      {/* System IDs — secondary metadata */}
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-border/40 pt-3">
        <span className="text-xs text-black dark:text-white">
          Configuration ID:{" "}
          <span className="font-mono text-foreground">{cfg.id}</span>
        </span>
        <span className="text-xs text-black dark:text-white">
          Version ID:{" "}
          <span className="font-mono text-foreground">{cfg.versionId}</span>
        </span>
        {cfg.systemUserId !== null && (
          <span className="text-xs text-black dark:text-white">
            System User ID:{" "}
            <span className="font-mono text-foreground">{cfg.systemUserId}</span>
          </span>
        )}
      </div>

      {/* Features — not available from the list endpoint */}
      <p className="mt-3 text-xs text-black dark:text-white border-t border-border/40 pt-3">
        Feature information is not available in this view.
      </p>
    </div>
  );
};

// ─── Checkout status badge ────────────────────────────────────────────────────

const CheckoutBadge = ({ available }: { available: boolean }) => (
  <Badge
    variant="outline"
    className={cn(
      "text-xs",
      available
        ? "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400"
        : "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400"
    )}
  >
    {available ? "Available" : "Unavailable"}
  </Badge>
);

// ─── Component ────────────────────────────────────────────────────────────────

const FloatingLicenseConfigurations = () => {
  const { toast } = useToast();

  // ── Role detection + authenticated username ───────────────────────────────────
  const roles = useAuthStore((s) => s.roles);
  const isMainAdmin = hasAdminRole(roles);
  const currentUsername = useAuthStore((s) => s.user?.username ?? "");

  const queryClient = useQueryClient();

  // ── Create / Delete mutations ─────────────────────────────────────────────────
  // Create and Edit both use PUT /usergroups via apiClient directly.
  // Only Delete still uses a dedicated mutation hook.
  const deleteConfigMutation = useDeleteFloatingLicenseConfig(currentUsername);

  // ── Group data — role-aware ───────────────────────────────────────────────────
  // Approval scope: always fetched; supplies SU groups + systemUserId.
  // Global groups:  Main Admin only — gated by isMainAdmin.
  const approvalScopeQuery = useApprovalScope();
  // Enabled for all roles: Admin uses it for rendering + PUT payload;
  // SU uses it only as the PUT payload source (filtered by approval-scope IDs).
  const groupsQuery = useGroups({ enabled: true });

  // Product Profiles — Main Admin only (SU uses approval-scope profiles).
  const profilesQuery = useProfiles({ enabled: isMainAdmin, pageSize: 200 });

  const groupsLoading = isMainAdmin
    ? groupsQuery.isLoading
    : approvalScopeQuery.isLoading;

  const groupsError = isMainAdmin
    ? groupsQuery.isError
    : approvalScopeQuery.isError;

  // Flat effective hierarchy — typed FloatingConfigGroupView[].
  // configurationCount is null for all real API groups until Checkpoint B.
  const effectiveGroupHierarchy = useMemo<FloatingConfigGroupView[]>(() => {
    if (isMainAdmin) {
      return (groupsQuery.data ?? []).map(mapGroupToView);
    }
    return (approvalScopeQuery.data?.groups ?? []).map(
      mapApprovalScopeGroupToView
    );
  }, [isMainAdmin, groupsQuery.data, approvalScopeQuery.data]);

  // True when a scoped SU has no assigned groups at all.
  const isScopedWithNoGroups =
    !isMainAdmin &&
    !approvalScopeQuery.isLoading &&
    !approvalScopeQuery.isError &&
    (approvalScopeQuery.data?.groups ?? []).length === 0;

  // True when the hierarchy has at least one node with children.
  // Used to disable "Include subgroups" for SU flat lists.
  const hierarchyHasChildren = useMemo(
    () => effectiveGroupHierarchy.some((g) => g.children.length > 0),
    [effectiveGroupHierarchy]
  );

  // ── Mutable configuration records ────────────────────────────────────────────
  // Empty array kept for write-action handlers (Create/Edit) deferred to C+.
  const [configurations, setConfigurations] = useState<
    FloatingConfigurationView[]
  >([]);

  // ── Bulk action saving/deleting state ─────────────────────────────────────────
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkDatesSaving, setIsBulkDatesSaving] = useState(false);
  const [isBulkCapacitySaving, setIsBulkCapacitySaving] = useState(false);
  const [isCreateSaving, setIsCreateSaving] = useState(false);
  const [isEditSaving, setIsEditSaving] = useState(false);

  // ── Delete state ─────────────────────────────────────────────────────────────
  // deletingConfigurationId: tracks which record is mid-flight for DELETE so the
  // row/card shows a deleting state and concurrent calls are blocked.
  const [deletingConfigurationId, setDeletingConfigurationId] = useState<
    number | null
  >(null);

  // ── Editor values (separate from form component — drive init only) ──────────
  const [editorInitialGroupId, setEditorInitialGroupId] = useState<
    number | null
  >(null);

  // ── Toolbar ─────────────────────────────────────────────────────────────────
  const [searchValue, setSearchValue] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [groupBrowserOpen, setGroupBrowserOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  // ── Group browser ────────────────────────────────────────────────────────────
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Set<number>>(
    new Set()
  );
  const [groupSearch, setGroupSearch] = useState("");
  const [includeSubgroups, setIncludeSubgroups] = useState(false);

  // ── Filter state ─────────────────────────────────────────────────────────────
  const [filterDraft, setFilterDraft] = useState<FloatingConfigurationFilters>({
    ...EMPTY_FLOATING_CONFIGURATION_FILTERS,
  });
  const [appliedFilters, setAppliedFilters] =
    useState<FloatingConfigurationFilters>({
      ...EMPTY_FLOATING_CONFIGURATION_FILTERS,
    });

  // ── Configuration selection ──────────────────────────────────────────────────
  const [selectedConfigurationIds, setSelectedConfigurationIds] = useState<
    Set<number>
  >(new Set());

  // ── Details / editor / bulk ──────────────────────────────────────────────────
  const [expandedConfigurationId, setExpandedConfigurationId] = useState<
    number | null
  >(null);
  const [editorMode, setEditorMode] = useState<EditorMode>("closed");
  const [editingConfigurationId, setEditingConfigurationId] = useState<
    number | null
  >(null);
  // Full record object for the Edit path — avoids stale lookups after the editor opens.
  const [editingConfiguration, setEditingConfiguration] =
    useState<FloatingConfigurationView | null>(null);
  const [bulkActionMode, setBulkActionMode] =
    useState<BulkActionMode>("closed");

  // ── Date input refs ──────────────────────────────────────────────────────────
  const expirationDateRef = useRef<HTMLInputElement>(null);
  const maintenanceDateRef = useRef<HTMLInputElement>(null);

  // ── Filter option lists ───────────────────────────────────────────────────────
  // SU: derived from approval-scope profiles (already loaded, no extra fetch).
  // Admin: derived from useProfiles (global list, gated by isMainAdmin).

  const allProfileOptions = useMemo<{ id: number; name: string }[]>(() => {
    if (!isMainAdmin) {
      return (approvalScopeQuery.data?.profiles ?? [])
        .map((p) => ({ id: p.id, name: p.name }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return (profilesQuery.data ?? [])
      .filter((p) => !!p.productProfile?.id)
      .map((p) => ({ id: p.productProfile.id, name: p.productProfile.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [isMainAdmin, approvalScopeQuery.data, profilesQuery.data]);

  const roleOptions = useMemo<{ id: number; name: string }[]>(() => {
    const selectedProfileIds = filterDraft.productProfileIds;
    const seen = new Map<number, string>();

    if (!isMainAdmin) {
      const profiles = approvalScopeQuery.data?.profiles ?? [];
      const source =
        selectedProfileIds.length > 0
          ? profiles.filter((p) => selectedProfileIds.includes(p.id))
          : profiles;
      source.forEach((p) =>
        p.profileRoles.forEach((r) => seen.set(r.id, r.name))
      );
    } else {
      const profiles = (profilesQuery.data ?? []).filter(
        (p) => !!p.productProfile?.id
      );
      const source =
        selectedProfileIds.length > 0
          ? profiles.filter((p) =>
              selectedProfileIds.includes(p.productProfile.id)
            )
          : profiles;
      source.forEach((p) =>
        (p.productProfile.profileRoles ?? []).forEach((r) =>
          seen.set(r.id, r.name)
        )
      );
    }

    return Array.from(seen, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [
    isMainAdmin,
    approvalScopeQuery.data,
    profilesQuery.data,
    filterDraft.productProfileIds,
  ]);

  // ── Editor profile / role options (real data for Create) ─────────────────────
  // Tracks which profile the editor has selected so we can filter role options.
  const [editorSelectedProfileId, setEditorSelectedProfileId] = useState<string>("");

  const editorProfileOptions = useMemo<{ id: number; name: string }[]>(() => {
    if (!isMainAdmin) {
      return (approvalScopeQuery.data?.profiles ?? [])
        .map((p) => ({ id: p.id, name: p.name }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return (profilesQuery.data ?? [])
      .filter((p) => !!p.productProfile?.id)
      .map((p) => ({ id: p.productProfile.id, name: p.productProfile.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [isMainAdmin, approvalScopeQuery.data, profilesQuery.data]);

  const editorRoleOptions = useMemo<{ id: number; name: string }[]>(() => {
    const seen = new Map<number, string>();

    if (!isMainAdmin) {
      const profiles = approvalScopeQuery.data?.profiles ?? [];
      const source =
        editorSelectedProfileId !== ""
          ? profiles.filter((p) => String(p.id) === editorSelectedProfileId)
          : profiles;
      source.forEach((p) =>
        (p.profileRoles ?? []).forEach((r) => seen.set(r.id, r.name))
      );
    } else {
      const profiles = (profilesQuery.data ?? []).filter(
        (p) => !!p.productProfile?.id
      );
      const source =
        editorSelectedProfileId !== ""
          ? profiles.filter(
              (p) => String(p.productProfile.id) === editorSelectedProfileId
            )
          : profiles;
      source.forEach((p) =>
        (p.productProfile.profileRoles ?? []).forEach((r) =>
          seen.set(r.id, r.name)
        )
      );
    }

    return Array.from(seen, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [isMainAdmin, approvalScopeQuery.data, profilesQuery.data, editorSelectedProfileId]);

  // ── Derived: selected group ──────────────────────────────────────────────────
  const selectedGroup = useMemo(
    () =>
      selectedGroupId !== null
        ? findGroupById(effectiveGroupHierarchy, selectedGroupId)
        : null,
    [selectedGroupId, effectiveGroupHierarchy]
  );

  const descendantGroupIds = useMemo<Set<number>>(() => {
    if (!selectedGroup) return new Set();
    return collectDescendantIds(selectedGroup);
  }, [selectedGroup]);

  // ── Records derived from groupsQuery — authoritative after PUT /usergroups ─────
  // Walk the selected group (and descendants when includeSubgroups is on) and
  // flatten their floatingLicenseConfigs into FloatingConfigurationView records.
  // groupsQuery is the write target for Edit / Bulk — using it as the read source
  // guarantees cards update immediately after any PUT /usergroups succeeds.
  const pageRecords = useMemo<FloatingConfigurationView[]>(() => {
    if (selectedGroupId === null) return [];
    const allGroups = groupsQuery.data ?? [];

    const targetIds = new Set<number>();
    targetIds.add(Number(selectedGroupId));
    if (includeSubgroups) {
      descendantGroupIds.forEach((id) => targetIds.add(Number(id)));
    }

    const seen = new Map<number, FloatingConfigurationView>();
    for (const group of allGroups) {
      if (!targetIds.has(Number(group.id))) continue;
      for (const cfg of group.floatingLicenseConfigs) {
        const view = mapGroupConfigToView(cfg, group);
        seen.set(view.id, view);
      }
    }
    return Array.from(seen.values());
  }, [groupsQuery.data, selectedGroupId, includeSubgroups, descendantGroupIds]);

  const totalElements = pageRecords.length;
  // Groups return all configs at once — always fully loaded.
  const allLoaded = groupsQuery.data != null;

  // ── filteredConfigurations alias — forwarded to existing handlers unchanged ───
  // In Checkpoint C this will apply client-side filter logic when optional filters
  // are re-enabled. For now it is identical to pageRecords.
  const filteredConfigurations = pageRecords;
  // visibleConfigurations: backend already scopes by group + includeSubgroups.
  const visibleConfigurations = pageRecords;

  // ── Derived: whether optional filters are active ─────────────────────────────
  const filtersActive = useMemo(
    () => hasActiveFilters(appliedFilters),
    [appliedFilters]
  );

  // ── Derived: header-checkbox state based on current page records ──────────────
  const allFilteredSelected =
    filteredConfigurations.length > 0 &&
    filteredConfigurations.every((c) => selectedConfigurationIds.has(c.id));
  const someFilteredSelected =
    !allFilteredSelected &&
    filteredConfigurations.some((c) => selectedConfigurationIds.has(c.id));

  // ── Derived: group browser with classification + text search applied ──────────
  // groupClassification filters by configurationCount; real groups have null counts
  // until Checkpoint B, so the "with/without" options return empty results for them.
  const classifiedGroupHierarchy = useMemo(
    () =>
      applyGroupClassification(
        effectiveGroupHierarchy,
        appliedFilters.groupClassification
      ),
    [effectiveGroupHierarchy, appliedFilters.groupClassification]
  );

  const filteredGroupHierarchy = useMemo(() => {
    if (!groupSearch.trim()) return classifiedGroupHierarchy;
    return filterGroupTree(classifiedGroupHierarchy, groupSearch.toLowerCase());
  }, [groupSearch, classifiedGroupHierarchy]);

  const searchExpandedIds = useMemo<Set<number>>(() => {
    if (!groupSearch.trim()) return new Set();
    return collectFilteredExpandIds(filteredGroupHierarchy);
  }, [groupSearch, filteredGroupHierarchy]);

  const effectiveExpandedIds = groupSearch.trim()
    ? searchExpandedIds
    : expandedGroupIds;

  // ── Selection reconciliation: runs whenever filtered set changes ─────────────
  useEffect(() => {
    if (selectedConfigurationIds.size === 0) return;
    const visibleIds = new Set(filteredConfigurations.map((c) => c.id));
    const stale = [...selectedConfigurationIds].filter(
      (id) => !visibleIds.has(id)
    );
    if (stale.length > 0) {
      setSelectedConfigurationIds((prev) => {
        const next = new Set(prev);
        stale.forEach((id) => next.delete(id));
        return next;
      });
    }
  }, [filteredConfigurations, selectedConfigurationIds]);

  // ── Details reconciliation: close if expanded record becomes hidden ──────────
  useEffect(() => {
    if (expandedConfigurationId === null) return;
    const visibleIds = new Set(filteredConfigurations.map((c) => c.id));
    if (!visibleIds.has(expandedConfigurationId)) {
      setExpandedConfigurationId(null);
    }
  }, [filteredConfigurations, expandedConfigurationId]);

  // ── Account-switch reset: deselect group if it no longer exists in hierarchy ──
  // Runs when effectiveGroupHierarchy changes (login, token refresh, role change).
  useEffect(() => {
    if (selectedGroupId === null) return;
    if (findGroupById(effectiveGroupHierarchy, selectedGroupId) === null) {
      setSelectedGroupId(null);
      setIncludeSubgroups(false);
      setSelectedConfigurationIds(new Set());
      setExpandedConfigurationId(null);
            setEditorMode("closed");
      setEditingConfigurationId(null);
      setEditingConfiguration(null);
      setEditorSelectedProfileId("");
      setEditorInitialGroupId(null);
      setBulkActionMode("closed");
      setDeletingConfigurationId(null);
      setGroupBrowserOpen(true);
      setSearchOpen(false);
    }
  }, [effectiveGroupHierarchy, selectedGroupId]);

  // ── Role validation: drop draft roles that no longer belong to selected profiles
  useEffect(() => {
    if (roleOptions.length === 0 && filterDraft.profileRoleIds.length === 0)
      return;
    const validRoleIds = new Set(roleOptions.map((r) => r.id));
    const invalid = filterDraft.profileRoleIds.filter(
      (id) => !validRoleIds.has(id)
    );
    if (invalid.length > 0) {
      setFilterDraft((prev) => ({
        ...prev,
        profileRoleIds: prev.profileRoleIds.filter((id) =>
          validRoleIds.has(id)
        ),
      }));
    }
  }, [roleOptions, filterDraft.profileRoleIds]);

  // ── Shared filter-change helper ───────────────────────────────────────────────
  // Declared before appliedChips so the useMemo closure can reference it safely.
  const applyFilterChange = useCallback(
    (next: FloatingConfigurationFilters) => {
      setAppliedFilters(next);
      setFilterDraft(next);
      setSelectedConfigurationIds(new Set());
      setExpandedConfigurationId(null);
    },
    []
  );

  const handleClearAll = useCallback(() => {
    applyFilterChange({ ...EMPTY_FLOATING_CONFIGURATION_FILTERS });
  }, [applyFilterChange]);

  // ── Applied filter chips ─────────────────────────────────────────────────────
  type Chip = { key: string; label: string; onRemove: () => void };

  const appliedChips = useMemo<Chip[]>(() => {
    const chips: Chip[] = [];

    appliedFilters.productProfileIds.forEach((id) => {
      const name =
        allProfileOptions.find((p) => p.id === id)?.name ?? `Profile ${id}`;
      chips.push({
        key: `profile-${id}`,
        label: `Profile: ${name}`,
        onRemove: () =>
          applyFilterChange({
            ...appliedFilters,
            productProfileIds: appliedFilters.productProfileIds.filter(
              (x) => x !== id
            ),
          }),
      });
    });

    appliedFilters.profileRoleIds.forEach((id) => {
      const name = roleOptions.find((r) => r.id === id)?.name ?? `Role ${id}`;
      chips.push({
        key: `role-${id}`,
        label: `Role: ${name}`,
        onRemove: () =>
          applyFilterChange({
            ...appliedFilters,
            profileRoleIds: appliedFilters.profileRoleIds.filter(
              (x) => x !== id
            ),
          }),
      });
    });

    if (appliedFilters.groupName.trim()) {
      chips.push({
        key: "group-name",
        label: `Group: ${appliedFilters.groupName}`,
        onRemove: () =>
          applyFilterChange({ ...appliedFilters, groupName: "" }),
      });
    }

    if (appliedFilters.expirationDate) {
      chips.push({
        key: "exp-date",
        label: `Expiry ≤ ${formatDate(appliedFilters.expirationDate)}`,
        onRemove: () =>
          applyFilterChange({ ...appliedFilters, expirationDate: "" }),
      });
    }

    if (appliedFilters.maintenanceDate) {
      chips.push({
        key: "maint-date",
        label: `Maint. ≤ ${formatDate(appliedFilters.maintenanceDate)}`,
        onRemove: () =>
          applyFilterChange({ ...appliedFilters, maintenanceDate: "" }),
      });
    }

    if (appliedFilters.checkoutAvailability !== "all") {
      const label =
        appliedFilters.checkoutAvailability === "available"
          ? "Checkout: Available"
          : "Checkout: Unavailable";
      chips.push({
        key: "checkout",
        label,
        onRemove: () =>
          applyFilterChange({
            ...appliedFilters,
            checkoutAvailability: "all",
          }),
      });
    }

    // groupClassification chips intentionally omitted — feature kept disabled.

    return chips;
  }, [appliedFilters, allProfileOptions, roleOptions, applyFilterChange]);

  // ── Group browser handlers ───────────────────────────────────────────────────

  const handleToggleExpand = useCallback((id: number) => {
    setExpandedGroupIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    setExpandedGroupIds(collectAllIds(effectiveGroupHierarchy));
  }, [effectiveGroupHierarchy]);

  const handleCollapseAll = useCallback(() => {
    setExpandedGroupIds(new Set());
  }, []);

    const handleBackToGroupSelection = useCallback(() => {
    setSelectedGroupId(null);
    setGroupBrowserOpen(true);
  }, []);

  const handleSelectGroup = useCallback(
    (id: number) => {
      if (id === selectedGroupId) return;
      setSelectedGroupId(id);
      setIncludeSubgroups(false);
      setSelectedConfigurationIds(new Set());
      setExpandedConfigurationId(null);
      setEditorMode("closed");
      setEditingConfigurationId(null);
      setEditorInitialGroupId(null);
      setBulkActionMode("closed");
      setGroupBrowserOpen(false);
    },
    [selectedGroupId]
  );

  // ── Configuration selection handlers ────────────────────────────────────────

  const handleToggleConfiguration = useCallback((id: number) => {
    setSelectedConfigurationIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedConfigurationIds(
      new Set(filteredConfigurations.map((c) => c.id))
    );
  }, [filteredConfigurations]);

  const handleClearSelection = useCallback(() => {
    setSelectedConfigurationIds(new Set());
    setBulkActionMode("closed");
  }, []);

  const handleHeaderCheckbox = useCallback(() => {
    if (allFilteredSelected) {
      handleClearSelection();
    } else {
      handleSelectAll();
    }
  }, [allFilteredSelected, handleSelectAll, handleClearSelection]);

  const handleIncludeSubgroupsChange = useCallback((checked: boolean) => {
    setIncludeSubgroups(checked);
    setSelectedConfigurationIds(new Set());
    setExpandedConfigurationId(null);
  }, []);

  // ── Details toggle — closes editor and bulk panels before opening details ────
  const handleToggleDetails = useCallback(
    (id: number) => {
      if (expandedConfigurationId !== id) {
        setEditorMode("closed");
        setEditingConfigurationId(null);
        setBulkActionMode("closed");
        }
      setExpandedConfigurationId((prev) => (prev === id ? null : id));
    },
    [expandedConfigurationId]
  );

  // ── Filter panel handlers ────────────────────────────────────────────────────

  // Sync draft to current applied filters before opening the panel.
  const handleOpenFilters = useCallback(() => {
    if (!filtersOpen) {
      setFilterDraft({ ...appliedFilters });
      setSearchOpen(false);
    }
    setFiltersOpen((v) => !v);
  }, [filtersOpen, appliedFilters]);

  const handleApplyFilters = useCallback(() => {
    setAppliedFilters({ ...filterDraft });
    setFiltersOpen(false);
    setSelectedConfigurationIds(new Set());
    setExpandedConfigurationId(null);
    setBulkActionMode("closed");
  }, [filterDraft]);

  const handleClearDraft = useCallback(() => {
    setFilterDraft({ ...EMPTY_FLOATING_CONFIGURATION_FILTERS });
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────

  const selectedGroupHasChildren =
    selectedGroup !== null && selectedGroup.children.length > 0;

  const selectionCount = selectedConfigurationIds.size;

  const directCount = useMemo(() => {
    if (selectedGroupId === null) return 0;
    return configurations.filter((c) => c.groupId === selectedGroupId).length;
  }, [configurations, selectedGroupId]);

  const hasDescendantConfigs = useMemo(
    () =>
      selectedGroupHasChildren &&
      configurations.some((c) => descendantGroupIds.has(c.groupId)),
    [configurations, selectedGroupHasChildren, descendantGroupIds]
  );

  // ── Checkpoint flags ──────────────────────────────────────────────────────────
  // configsUnbound: false — configuration list is bound to the real API.
  // filtersUnbound: false — filter panel is now fully wired (Checkpoint C).
  const configsUnbound = false;
  const filtersUnbound = false;

  // ── Editor handlers ──────────────────────────────────────────────────────────

  const handleOpenCreate = useCallback(() => {
    if (configsUnbound) return; // guarded until Checkpoint B
    if (editorMode === "create") return; // already open — do not duplicate
    setEditorSelectedProfileId("");
    setEditorMode("create");
    setEditingConfigurationId(null);
    setEditorInitialGroupId(selectedGroupId);
    setExpandedConfigurationId(null);
    setBulkActionMode("closed");
  }, [editorMode, selectedGroupId]);

  const handleOpenEdit = useCallback((id: number) => {
    const record = pageRecords.find((c) => c.id === id);
    if (!record) return;
    setEditingConfiguration(record);
    setEditingConfigurationId(id);
    setEditorSelectedProfileId(String(record.productProfileId));
    setEditorMode("edit");
    setEditorInitialGroupId(null);
    setExpandedConfigurationId(null);
    setSearchOpen(false);
    setFiltersOpen(false);
    setBulkActionMode("closed");
  }, [pageRecords]);

  const handleEditorCancel = useCallback(() => {
    setEditorMode("closed");
    setEditingConfigurationId(null);
    setEditingConfiguration(null);
    setEditorSelectedProfileId("");
  }, []);

  // ── Create save: PUT /usergroups — appends new config to selected group ────────
  const handleCreateSave = useCallback(
    async (formValues: import("./floating-license-configurations/mockData").FloatingConfigurationEditorValues) => {
      const targetGroupId = parseInt(formValues.groupId, 10);
      const allGroups = groupsQuery.data ?? [];
      const group = allGroups.find((g) => Number(g.id) === targetGroupId);

      if (!group) {
        toast({
          title: "Create failed",
          description: "The selected User Group could not be found. Please refresh and try again.",
          variant: "destructive",
        });
        return;
      }

      // System User: SU provides their own id via approval scope; Admin creates without one.
      const systemUserPayload = isMainAdmin
        ? null
        : approvalScopeQuery.data?.systemUserId
          ? { id: approvalScopeQuery.data.systemUserId }
          : null;

      const newConfig = {
        versionId: 0,
        enabled: true,
        group: { id: targetGroupId },
        productProfile: { id: parseInt(formValues.productProfileId, 10) },
        ...(formValues.profileRoleId !== ""
          ? { profileRole: { id: parseInt(formValues.profileRoleId, 10) } }
          : {}),
        ...(systemUserPayload !== null ? { systemUser: systemUserPayload } : {}),
        numberOfLicenses: parseInt(formValues.numberOfLicenses, 10),
        numberOfOccupiedLicenses: 0,
        maxCheckoutTimeInHours: parseInt(formValues.maxCheckoutTimeInHours, 10),
        availableForCheckout: formValues.availableForCheckout,
        expirationDate: formValues.expirationDate !== "" ? formValues.expirationDate : null,
        maintenanceDate: formValues.maintenanceDate !== "" ? formValues.maintenanceDate : null,
        createdDate: null,
        modifiedDate: null,
        floatingLicenses: [],
        floatingLicenseCheckoutConfigs: [],
      };

      const groupPayload = {
        id: group.id,
        name: group.name,
        enabled: group.enabled,
        floatingLicenseConfigs: [
          ...(group.floatingLicenseConfigs ?? []),
          newConfig,
        ],
      };

      setIsCreateSaving(true);

      try {
        await apiClient.put("/usergroups", groupPayload);

        await queryClient.invalidateQueries({ queryKey: ["groups"] });
        await groupsQuery.refetch();

        setEditorMode("closed");
        setEditingConfigurationId(null);
        setEditorSelectedProfileId("");
        setSelectedGroupId(targetGroupId);
        setIncludeSubgroups(false);
        setSelectedConfigurationIds(new Set());
        setExpandedConfigurationId(null);
        toast({
          title: "Configuration created",
          description: `${group.name}`,
        });
      } catch (error) {
        const status = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;

        if (status === 409) {
          toast({
            title: "Configuration already exists",
            description:
              (axios.isAxiosError(error) &&
                (error.response?.data as { message?: string } | undefined)
                  ?.message) ||
              "A configuration already exists for the selected User Group and Product Profile. Choose another Product Profile or edit the existing configuration.",
            variant: "destructive",
          });
          return;
        }

        toast({
          title: "Create failed",
          description: "The configuration could not be created. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsCreateSaving(false);
      }
    },
    [isMainAdmin, groupsQuery, approvalScopeQuery.data, queryClient, toast]
  );

  // ── Edit save: in-place update via PUT /usergroups ────────────────────
  // Backend GroupServiceImpl.update() replaces the floatingLicenseConfigs
  // collection with the submitted array. Configs with a persisted id are
  // UPDATED in-place; configs missing from the array are orphan-removed.
  const handleEditSave = useCallback(
    async (formValues: import("./floating-license-configurations/mockData").FloatingConfigurationEditorValues) => {
      if (!editingConfiguration) return;
      if (isEditSaving) return;

      const configId = editingConfiguration.id;
      const targetGroupId = parseInt(formValues.groupId, 10);

      // ── Resolve the raw Group from the React Query cache ─────────────────
      const allGroups = groupsQuery.data ?? [];
      const rawGroup = allGroups.find((g) => Number(g.id) === targetGroupId);

      if (!rawGroup) {
        toast({
          title: "Update failed",
          description: "The selected User Group could not be found. Please refresh and try again.",
          variant: "destructive",
        });
        return;
      }

      // ── Find the original raw config by its persisted ID ─────────────────
      const originalRawCfg = (rawGroup.floatingLicenseConfigs ?? []).find(
        (cfg) => Number(cfg.id) === configId
      ) ?? null;

      if (!originalRawCfg) {
        toast({
          title: "Update failed",
          description: "The original configuration could not be found. Please refresh and try again.",
          variant: "destructive",
        });
        return;
      }

      setIsEditSaving(true);

      try {
        const now = Date.now();

        // Helper: serialize a raw config for PUT /usergroups.
        // Profile role may be a Jackson back-reference string or an expanded object.
        const serializeCfg = (cfg: typeof rawGroup.floatingLicenseConfigs[number]) => {
          const resolvedProfileRole =
            cfg.profileRole !== null && typeof cfg.profileRole === "object"
              ? (cfg.profileRole as { id: number })
              : null;
          return {
            id: Number(cfg.id),
            versionId: cfg.versionId,
            enabled: cfg.enabled,
            group: { id: targetGroupId },
            productProfile: { id: cfg.productProfile.id },
            ...(resolvedProfileRole !== null
              ? { profileRole: { id: resolvedProfileRole.id } }
              : {}),
            systemUser: cfg.systemUser,
            numberOfLicenses: cfg.numberOfLicenses,
            numberOfOccupiedLicenses: cfg.numberOfOccupiedLicenses,
            maxCheckoutTimeInHours: cfg.maxCheckoutTimeInHours,
            availableForCheckout: cfg.availableForCheckout,
            expirationDate: cfg.expirationDate ?? null,
            maintenanceDate: cfg.maintenanceDate ?? null,
            createdDate: cfg.createdDate ?? null,
            modifiedDate: cfg.modifiedDate ?? null,
            floatingLicenses: cfg.floatingLicenses ?? [],
            floatingLicenseCheckoutConfigs: cfg.floatingLicenseCheckoutConfigs ?? [],
          };
        };

        // ── Serialize all configs, applying edits only to the target ────────
        const updatedConfigs = (rawGroup.floatingLicenseConfigs ?? []).map((cfg) => {
          if (Number(cfg.id) === configId) {
            // Apply edited form fields while preserving the original id,
            // versionId, and all relationship data.
            const serialized = serializeCfg(cfg);
            serialized.numberOfLicenses = parseInt(formValues.numberOfLicenses, 10);
            serialized.maxCheckoutTimeInHours = parseInt(formValues.maxCheckoutTimeInHours, 10);
            serialized.availableForCheckout = formValues.availableForCheckout;
            serialized.expirationDate = formValues.expirationDate !== "" ? formValues.expirationDate : null;
            serialized.maintenanceDate = formValues.maintenanceDate !== "" ? formValues.maintenanceDate : null;
            serialized.modifiedDate = now;
            return serialized;
          }
          return serializeCfg(cfg);
        });

        await apiClient.put("/usergroups", {
          id: rawGroup.id,
          name: rawGroup.name,
          enabled: rawGroup.enabled,
          floatingLicenseConfigs: updatedConfigs,
        });

        // Invalidate caches so the next access triggers a background refetch.
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["groups"] }),
          queryClient.invalidateQueries({ queryKey: ["approval-scope"] }),
        ]);
        await groupsQuery.refetch();

        setEditorMode("closed");
        setEditingConfigurationId(null);
        setEditingConfiguration(null);
        setEditorSelectedProfileId("");
        setExpandedConfigurationId(null);
        toast({
          title: "Configuration updated",
          description: `${editingConfiguration.productProfileName} — ${rawGroup.name}`,
        });
      } catch (error) {
        // Keep editor open on failure.
        const status = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;

        if (status === 409) {
          toast({
            title: "Conflict",
            description:
              (axios.isAxiosError(error) &&
                (error.response?.data as { message?: string } | undefined)
                  ?.message) ||
              "The configuration was modified by another user. Refresh and try again.",
            variant: "destructive",
          });
          return;
        }

        toast({
          title: "Update failed",
          description: "The configuration could not be updated. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsEditSaving(false);
      }
    },
    [editingConfiguration, isEditSaving, groupsQuery, queryClient, toast]
  );



  // ── Fallback onSave (legacy path — not reached when onEditSave is wired) ──────
  const handleEditorSave = useCallback(
    (saved: FloatingConfigurationView) => {
      setConfigurations((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        if (exists) {
          return prev.map((c) => (c.id === saved.id ? saved : c));
        }
        return [...prev, saved];
      });
      setEditorMode("closed");
      setEditingConfigurationId(null);
      setEditingConfiguration(null);
      setExpandedConfigurationId(null);

      toast({
        title: "Configuration updated",
        description: `${saved.productProfileName} — ${saved.groupName}`,
      });
    },
    [toast]
  );

  // ── Derived: selected configuration objects for bulk panels ─────────────────
  const selectedConfigurations = useMemo(
    () =>
      filteredConfigurations.filter((c) =>
        selectedConfigurationIds.has(c.id)
      ),
    [filteredConfigurations, selectedConfigurationIds]
  );

  // ─── Delete handlers ──────────────────────────────────────────────────────────

  const handleImmediateDelete = useCallback(async (id: number) => {
    // Block concurrent deletes — one at a time.
    if (deletingConfigurationId !== null) return;

    const target = pageRecords.find((c) => c.id === id);
    setDeletingConfigurationId(id);

    try {
      await deleteConfigMutation.mutateAsync(id);

      // Refetch groups so the deleted config disappears from the list
      // immediately — the mutation hook invalidates ["groups"] but the
      // page must actively re-read the updated cache.
      await groupsQuery.refetch();

      setSelectedConfigurationIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      if (expandedConfigurationId === id) setExpandedConfigurationId(null);
      if (editingConfigurationId === id) {
        setEditorMode("closed");
        setEditingConfigurationId(null);
      }

      toast({
        title: "Configuration deleted",
        description: target
          ? `${target.productProfileName} — ${target.groupName}`
          : undefined,
      });
    } catch {
      toast({
        title: "Delete failed",
        description: "The configuration could not be deleted. Please try again.",
        variant: "destructive",
      });
      // Record stays visible — the query reflects backend state on next fetch.
    } finally {
      setDeletingConfigurationId(null);
    }
  }, [
    deletingConfigurationId,
    pageRecords,
    deleteConfigMutation,
    groupsQuery,
    expandedConfigurationId,
    editingConfigurationId,
    toast,
  ]);

  const handleBulkDelete = useCallback(async () => {
    if (isBulkDeleting) return;

    const selectedItems = pageRecords
      .filter((record) => selectedConfigurationIds.has(record.id));

    if (selectedItems.length === 0) return;

    setIsBulkDeleting(true);

    // Individual DELETE per config using Promise.all — reuses the same
    // endpoint as handleImmediateDelete.
    try {
      await Promise.all(
        selectedItems.map((record) =>
          floatingLicenseConfigsApi.deleteOne(currentUsername, record.id)
        )
      );

      await groupsQuery.refetch();

      const deletedIds = new Set(selectedItems.map((r) => r.id));

      setSelectedConfigurationIds(new Set());

      if (expandedConfigurationId !== null && deletedIds.has(expandedConfigurationId)) {
        setExpandedConfigurationId(null);
      }
      if (editingConfiguration !== null && deletedIds.has(editingConfiguration.id)) {
        setEditingConfiguration(null);
        setEditorMode("closed");
      }

      const count = selectedItems.length;
      toast({
        title: "Configurations deleted",
        description:
          count === 1
            ? "The selected configuration was deleted successfully."
            : `${count} configurations were deleted successfully.`,
      });
    } catch {
      // Refresh to show actual backend state; preserve selection.
      void groupsQuery.refetch();
      toast({
        title: "Delete failed",
        description:
          "The selected configurations could not be deleted. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsBulkDeleting(false);
    }
  }, [
    isBulkDeleting,
    pageRecords,
    selectedConfigurationIds,
    currentUsername,
    groupsQuery,
    expandedConfigurationId,
    editingConfiguration,
    toast,
  ]);

  // ─── Bulk action panel handlers ───────────────────────────────────────────────

  const handleOpenBulkDates = useCallback(() => {
    setBulkActionMode("dates");
    setEditorMode("closed");
    setEditingConfigurationId(null);
    setExpandedConfigurationId(null);
  }, []);

  const handleOpenBulkCapacity = useCallback(() => {
    setBulkActionMode("capacity");
    setEditorMode("closed");
    setEditingConfigurationId(null);
    setExpandedConfigurationId(null);
  }, []);

  const handleCloseBulkPanel = useCallback(() => {
    setBulkActionMode("closed");
  }, []);

  const handleApplyBulkDates = useCallback(
    async (update: BulkDateUpdate): Promise<void> => {
      const selectedItems = pageRecords
        .filter((record) => selectedConfigurationIds.has(record.id))
        .map((record) => ({ id: record.id, versionId: record.versionId }));

      if (selectedItems.length === 0) return;
      if (isBulkDatesSaving) return;

      setIsBulkDatesSaving(true);

      // ── PUT /usergroups — same detached Group payload as Bulk Capacity ─────────
      // Normalize IDs — selectedConfigurationIds may contain strings at runtime.
      const selectedIdSet = new Set(Array.from(selectedConfigurationIds, Number));

      // SU: restrict to approval-scope Group IDs. Admin: no filter (null).
      const authorizedGroupIds: Set<number> | null = isMainAdmin
        ? null
        : new Set(approvalScopeQuery.data?.groups.map((g) => g.id) ?? []);

      const allGroups = groupsQuery.data ?? [];
      const allowedGroups =
        authorizedGroupIds === null
          ? allGroups
          : allGroups.filter((g) => authorizedGroupIds.has(g.id));

      const affectedGroups = allowedGroups.filter((group) =>
        group.floatingLicenseConfigs.some((cfg) => selectedIdSet.has(Number(cfg.id)))
      );

      if (affectedGroups.length === 0) {
        setIsBulkDatesSaving(false);
        return;
      }

      try {
        await Promise.all(
          affectedGroups.map((group) => {
            const updatedConfigs = group.floatingLicenseConfigs.map((cfg) => {
              const isSelected = selectedIdSet.has(Number(cfg.id));

              const resolvedProfileRole =
                cfg.profileRole !== null &&
                typeof cfg.profileRole === "object"
                  ? (cfg.profileRole as { id: number })
                  : null;

              return {
                id: cfg.id,
                versionId: cfg.versionId,
                enabled: cfg.enabled,
                group: { id: group.id },
                productProfile: { id: cfg.productProfile.id },
                ...(resolvedProfileRole !== null
                  ? { profileRole: { id: resolvedProfileRole.id } }
                  : {}),
                systemUser: { id: cfg.systemUser.id },
                numberOfLicenses: cfg.numberOfLicenses,
                numberOfOccupiedLicenses: cfg.numberOfOccupiedLicenses,
                maxCheckoutTimeInHours: cfg.maxCheckoutTimeInHours,
                availableForCheckout: cfg.availableForCheckout,
                // Dates: update selected configs; preserve unselected values as-is.
                expirationDate:
                  isSelected && update.expirationDate !== null
                    ? update.expirationDate
                    : cfg.expirationDate ?? null,
                maintenanceDate:
                  isSelected && update.maintenanceDate !== null
                    ? update.maintenanceDate
                    : cfg.maintenanceDate ?? null,
                createdDate: cfg.createdDate ?? null,
                modifiedDate: cfg.modifiedDate ?? null,
                floatingLicenses: cfg.floatingLicenses,
                floatingLicenseCheckoutConfigs: cfg.floatingLicenseCheckoutConfigs,
              };
            });

            return apiClient.put("/usergroups", {
              id: group.id,
              name: group.name,
              enabled: group.enabled,
              floatingLicenseConfigs: updatedConfigs,
            });
          })
        );

        await groupsQuery.refetch();

        const count = selectedItems.length;
        setBulkActionMode("closed");
        toast({
          title:
            count === 1
              ? "Configuration dates updated"
              : `${count} configuration dates updated`,
          description:
            count === 1
              ? "The configuration dates were updated successfully."
              : `${count} configuration dates were updated successfully.`,
        });
      } catch (error) {
        const status = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;
        toast({
          title: "Update failed",
          description:
            status === 409
              ? "One or more configurations were modified by another user. Refresh and try again."
              : "The configuration dates could not be updated. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsBulkDatesSaving(false);
      }
    },
    [
      pageRecords,
      selectedConfigurationIds,
      isBulkDatesSaving,
      isMainAdmin,
      approvalScopeQuery.data,
      groupsQuery,
      toast,
    ]
  );

  const handleApplyBulkCapacity = useCallback(
    async (update: BulkCapacityUpdate): Promise<void> => {
      const selectedItems = pageRecords
        .filter((record) => selectedConfigurationIds.has(record.id))
        .map((record) => ({ id: record.id, versionId: record.versionId }));

      if (selectedItems.length === 0) return;
      if (isBulkCapacitySaving) return;

      setIsBulkCapacitySaving(true);

      // ── TEMPORARY EXPERIMENT: PUT /usergroups for both Admin and Super User ────
      // Admin:  all groups from GET /usergroups are eligible.
      // SU:     GET /usergroups is filtered to only those IDs present in
      //         approval-scope, so unassigned groups are never touched.
      // The visible Group browser hierarchy is unchanged — SU still sees only
      // the groups from approvalScopeQuery.data.groups.
      // Normalize to number — selectedConfigurationIds may contain strings at runtime.
      const selectedIdSet = new Set(Array.from(selectedConfigurationIds, Number));

      // SU: derive the set of authorized group IDs from approval-scope.
      // Admin: null signals "no filter — all groups allowed".
      const authorizedGroupIds: Set<number> | null = isMainAdmin
        ? null
        : new Set(
            approvalScopeQuery.data?.groups.map((g) => g.id) ?? []
          );

      const allGroups = groupsQuery.data ?? [];
      const allowedGroups =
        authorizedGroupIds === null
          ? allGroups
          : allGroups.filter((g) => authorizedGroupIds.has(g.id));

      // Find every allowed Group that contains at least one selected config.
      const affectedGroups = allowedGroups.filter((group) =>
        group.floatingLicenseConfigs.some((cfg) => selectedIdSet.has(Number(cfg.id)))
      );

      if (affectedGroups.length === 0) return;

      try {
        await Promise.all(
          affectedGroups.map((group) => {
            // Build a complete config array preserving all relationships.
            // Selected configs get updated capacity fields only; every other
            // field is taken from the existing entity unchanged.
            // Relationship references are sent as { id } — no "@id" strings.
            const updatedConfigs = group.floatingLicenseConfigs.map((cfg) => {
              const isSelected = selectedIdSet.has(Number(cfg.id));

              const resolvedProfileRole =
                cfg.profileRole !== null &&
                typeof cfg.profileRole === "object"
                  ? (cfg.profileRole as { id: number })
                  : null;

              return {
                id: cfg.id,
                versionId: cfg.versionId,
                enabled: cfg.enabled,
                group: { id: group.id },
                productProfile: { id: cfg.productProfile.id },
                ...(resolvedProfileRole !== null
                  ? { profileRole: { id: resolvedProfileRole.id } }
                  : {}),
                systemUser: { id: cfg.systemUser.id },
                numberOfLicenses:
                  isSelected && update.numberOfLicenses !== null
                    ? update.numberOfLicenses
                    : cfg.numberOfLicenses,
                numberOfOccupiedLicenses: cfg.numberOfOccupiedLicenses,
                maxCheckoutTimeInHours:
                  isSelected && update.maxCheckoutTimeInHours !== null
                    ? update.maxCheckoutTimeInHours
                    : cfg.maxCheckoutTimeInHours,
                availableForCheckout: cfg.availableForCheckout,
                expirationDate: cfg.expirationDate ?? null,
                maintenanceDate: cfg.maintenanceDate ?? null,
                createdDate: cfg.createdDate ?? null,
                modifiedDate: cfg.modifiedDate ?? null,
                floatingLicenses: cfg.floatingLicenses,
                floatingLicenseCheckoutConfigs: cfg.floatingLicenseCheckoutConfigs,
              };
            });

            // Send a clean Group payload: id, name, enabled, full config array.
            // No "@id", uuid, or back-reference strings.
            return apiClient.put("/usergroups", {
              id: group.id,
              name: group.name,
              enabled: group.enabled,
              floatingLicenseConfigs: updatedConfigs,
            });
          })
        );

        await groupsQuery.refetch();

        const count = selectedItems.length;
        setBulkActionMode("closed");
        setSelectedConfigurationIds(new Set());
        toast({
          title: "Capacity updated",
          description:
            count === 1
              ? "The configuration capacity was updated successfully."
              : `${count} configuration capacities were updated successfully.`,
        });
      } catch (error) {
        const status = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;
        toast({
          title: "Update failed",
          description:
            status === 409
              ? "One or more configurations were modified by another user. Refresh and try again."
              : "The configuration capacity could not be updated. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsBulkCapacitySaving(false);
      }
      // ── END EXPERIMENT ────────────────────────────────────────────────────────
    },
    [
      pageRecords,
      selectedConfigurationIds,
      isBulkCapacitySaving,
      isMainAdmin,
      approvalScopeQuery.data,
      groupsQuery,
      toast,
    ]
  );

  return (
    <div className="space-y-4">

      {/* ── Page title (always visible, compact) ── */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Floating License Configurations</h1>
      </div>

      {/* ── Group browser OR selected-group bar ── */}
      {selectedGroupId === null ? (
        /* No group selected: show full browser */
        <div className="relative overflow-hidden rounded-xl border border-border bg-[#A8E600]/[0.06] shadow-sm dark:bg-card">
          {/* Toolbar: heading + medium search + action buttons in one row */}
          <div className="flex flex-wrap items-center gap-4 px-4 py-3">
            {/* Left: heading + description */}
            <div className="min-w-0" style={{ flex: "0 0 32%" }}>
              <p className="text-sm font-semibold text-foreground">Select a User Group</p>
              <p className="text-xs text-black dark:text-white mt-0.5">Choose a group to view its Floating License Configurations.</p>
            </div>

            {/* Middle: search */}
            <div className="relative flex-1 min-w-[280px]" style={{ maxWidth: "460px" }}>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black dark:text-white" />
              <input
                type="text"
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                placeholder="Search groups"
                className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-8 text-sm outline-none focus:ring-2 focus:ring-[#A8E600]/60 focus:border-[#A8E600] dark:focus:ring-[#A8E600]/40"
              />
              {groupSearch.length > 0 && (
                <button type="button" onClick={() => setGroupSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground" aria-label="Clear">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Right: Expand All + Collapse All */}
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                size="sm"
                className="h-9 min-w-[110px] gap-1.5 text-xs font-medium"
                style={{ backgroundColor: "#A8E600", color: "#1a1a2e" }}
                onClick={handleExpandAll}
              >
                <ChevronsUpDown className="h-3.5 w-3.5" />
                Expand All
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-9 min-w-[110px] gap-1.5 text-xs font-medium"
                style={{ backgroundColor: "#6D45D9", color: "#ffffff" }}
                onClick={handleCollapseAll}
              >
                <ChevronsDownUp className="h-3.5 w-3.5" />
                Collapse All
              </Button>
            </div>
          </div>
          {/* Tree */}
          <div className="overflow-y-auto px-2 pb-3" style={{ maxHeight: "calc(100vh - 18rem)" }} role="tree" aria-label="User Groups">
            {groupsLoading ? (
              <p className="px-2 py-6 text-center text-sm text-black dark:text-white">
                {isMainAdmin ? "Loading User Groups…" : "Loading available User Groups…"}
              </p>
            ) : groupsError ? (
              <div className="flex flex-col items-center gap-2 px-2 py-6 text-center">
                <p className="text-sm text-black dark:text-white">
                  {isMainAdmin ? "Unable to load User Groups." : "Unable to load assigned User Groups."}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => isMainAdmin ? void groupsQuery.refetch() : void approvalScopeQuery.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : isScopedWithNoGroups ? (
              <p className="px-2 py-6 text-center text-sm text-black dark:text-white">
                No User Groups are assigned to this account.
              </p>
            ) : filteredGroupHierarchy.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-black dark:text-white">
                {groupSearch ? "No User Groups match your search." : isMainAdmin ? "No User Groups found." : "No User Groups match the current filter."}
              </p>
            ) : (
              <GroupTree
                nodes={filteredGroupHierarchy}
                expandedIds={effectiveExpandedIds}
                selectedId={selectedGroupId}
                onToggleExpand={handleToggleExpand}
                onSelect={handleSelectGroup}
              />
            )}
          </div>
        </div>
      ) : (
        <>
                    <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit gap-2 transition-colors hover:bg-[#A8E600]/15 hover:text-foreground hover:border-[#A8E600]/40"
            onClick={handleBackToGroupSelection}
            aria-label="Back to User Group selection"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {/* Selected-group header */}
          <div className="rounded-xl border border-[#A8E600]/25 bg-[#A8E600]/[0.06] px-6 py-4 dark:border-border dark:bg-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Left: icon + label + name */}
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ backgroundColor: "#6D45D9" }}>
                  <Users className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "#6D45D9" }}>User Group</p>
                  <p className="mt-0.5 text-lg font-semibold text-foreground break-words">{selectedGroup?.name ?? "—"}</p>
                </div>
              </div>

              {/* Right: include subgroups + change group */}
              <div className="flex shrink-0 items-center gap-2">
                <div className={cn(
                  "flex items-center gap-2 rounded-lg border bg-background px-3 py-2",
                  (!selectedGroupHasChildren || !hierarchyHasChildren) && "cursor-not-allowed opacity-50"
                )}>
                  <input
                    id="include-subgroups"
                    type="checkbox"
                    className="accent-[#A8E600] h-4 w-4"
                    checked={includeSubgroups}
                    disabled={!selectedGroupHasChildren || !hierarchyHasChildren}
                    onChange={(e) => handleIncludeSubgroupsChange(e.target.checked)}
                  />
                  <label htmlFor="include-subgroups" className={cn("text-sm font-medium text-foreground cursor-pointer", (!selectedGroupHasChildren || !hierarchyHasChildren) && "cursor-not-allowed")}>
                    Include subgroups
                  </label>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="h-9 gap-1.5 px-3 text-xs font-medium text-white transition-colors"
                  style={{ backgroundColor: "#6D45D9" }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#A8E600"; e.currentTarget.style.color = "#1a1a2e"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#6D45D9"; e.currentTarget.style.color = "#ffffff"; }}
                  onClick={handleBackToGroupSelection}
                >
                  Change Group
                </Button>
              </div>
            </div>
          </div>

          {/* Reopenable browser when groupBrowserOpen */}
          {groupBrowserOpen && (
            <div className="relative overflow-hidden rounded-xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/[0.08] via-card to-lime-500/[0.05] shadow-sm">
              <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">Select a User Group</p>
                  <p className="text-xs text-black dark:text-white mt-0.5">Choose a group to view its Floating License Configurations.</p>
                </div>
                <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => setGroupBrowserOpen(false)}>
                  Done
                </Button>
              </div>
              <div className="px-4 pb-2">
                <div className="relative max-w-xs">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black dark:text-white" />
                  <input
                    type="text"
                    value={groupSearch}
                    onChange={(e) => setGroupSearch(e.target.value)}
                    placeholder="Search groups"
                    className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-8 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  {groupSearch.length > 0 && (
                    <button type="button" onClick={() => setGroupSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground" aria-label="Clear">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 px-4 pb-2">
                <button type="button" onClick={handleExpandAll} className="text-xs text-black dark:text-white hover:text-foreground flex items-center gap-1">
                  <ChevronsUpDown className="h-3 w-3" /> Expand All
                </button>
                <span className="text-black dark:text-white/40">·</span>
                <button type="button" onClick={handleCollapseAll} className="text-xs text-black dark:text-white hover:text-foreground flex items-center gap-1">
                  <ChevronsDownUp className="h-3 w-3" /> Collapse All
                </button>
              </div>
              <div className="overflow-y-auto px-2 pb-3" style={{ maxHeight: "calc(100vh - 18rem)" }} role="tree" aria-label="User Groups">
                {groupsLoading ? (
                  <p className="px-2 py-6 text-center text-sm text-black dark:text-white">
                    {isMainAdmin ? "Loading User Groups…" : "Loading available User Groups…"}
                  </p>
                ) : groupsError ? (
                  <div className="flex flex-col items-center gap-2 px-2 py-6 text-center">
                    <p className="text-sm text-black dark:text-white">
                      {isMainAdmin ? "Unable to load User Groups." : "Unable to load assigned User Groups."}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => isMainAdmin ? void groupsQuery.refetch() : void approvalScopeQuery.refetch()}
                    >
                      Retry
                    </Button>
                  </div>
                ) : isScopedWithNoGroups ? (
                  <p className="px-2 py-6 text-center text-sm text-black dark:text-white">
                    No User Groups are assigned to this account.
                  </p>
                ) : filteredGroupHierarchy.length === 0 ? (
                  <p className="px-2 py-6 text-center text-sm text-black dark:text-white">
                    {groupSearch ? "No User Groups match your search." : isMainAdmin ? "No User Groups found." : "No User Groups match the current filter."}
                  </p>
                ) : (
                  <GroupTree
                    nodes={filteredGroupHierarchy}
                    expandedIds={effectiveExpandedIds}
                    selectedId={selectedGroupId}
                    onToggleExpand={handleToggleExpand}
                    onSelect={handleSelectGroup}
                  />
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Compact toolbar (when group selected) ── */}
      {selectedGroupId !== null && (
        <div className="flex items-center gap-2">
          {/* Group context + count */}
          <div className="min-w-0 flex-1">
            {selectedGroup && totalElements > 0 && (
              <p className="text-xs text-black dark:text-white">
                {`${totalElements} ${totalElements === 1 ? "configuration" : "configurations"}`}
                {includeSubgroups && descendantGroupIds.size > 0 ? ", incl. subgroups" : ""}
              </p>
            )}
          </div>

          {/* Search toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button type="button" variant="outline" size="icon" className="h-8 w-8 border-border transition-colors hover:bg-[#A8E600]/15 hover:border-[#A8E600]/40" onClick={() => setSearchOpen(v => !v)} aria-label="Search">
                <Search className="h-4 w-4" style={{ color: searchOpen ? "#6D45D9" : undefined }} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Search loaded configurations</TooltipContent>
          </Tooltip>

          {/* Filters toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button type="button" variant="outline" size="icon" className="h-8 w-8 border-border transition-colors hover:bg-[#A8E600]/15 hover:border-[#A8E600]/40" onClick={handleOpenFilters} aria-label="Filters">
                <SlidersHorizontal className="h-4 w-4" style={{ color: filtersOpen ? "#6D45D9" : undefined }} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Filters</TooltipContent>
          </Tooltip>

          {/* Refresh */}
          <Tooltip>
            <TooltipTrigger asChild>
              <span tabIndex={0} className="inline-flex">
                <Button type="button" variant="outline" size="icon" className="h-8 w-8 border-border transition-colors hover:bg-[#A8E600]/15 hover:border-[#A8E600]/40"
                                    disabled={selectedGroupId === null || groupsQuery.isFetching}
                  onClick={() => { void groupsQuery.refetch(); }}
                  aria-label="Refresh">
                  <RefreshCw className={cn("h-4 w-4", groupsQuery.isFetching && "animate-spin")} style={{ color: "#6D45D9" }} />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>

          {/* Create Configuration */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                className="h-8 gap-1.5 px-3 text-xs font-medium"
                style={{ backgroundColor: "#A8E600", color: "#1a1a2e" }}
                onClick={handleOpenCreate}
                disabled={editorMode === "create" || isCreateSaving}
                aria-label="Create Configuration"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Configuration
              </Button>
            </TooltipTrigger>
            <TooltipContent>Create a new Floating License Configuration</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* ── Contextual search row (only when searchOpen) ── */}
      {searchOpen && (
        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black dark:text-white" />
            <input
              type="text"
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search loaded configurations"
              className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          {searchValue && <button type="button" onClick={() => setSearchValue("")} className="text-xs text-black dark:text-white hover:text-foreground"><X className="h-3.5 w-3.5" /></button>}
          <button type="button" onClick={() => { setSearchOpen(false); setSearchValue(""); }} className="text-xs text-black dark:text-white hover:text-foreground">Close</button>
        </div>
      )}

      {/* ── Filter panel ── */}
      {filtersOpen && (
        <div className="overflow-hidden rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.06] via-card to-cyan-500/[0.04]">
          {/* header */}
          <div className="flex items-center justify-between border-b px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-black dark:text-white">Configuration Filters</span>
            <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X className="h-4 w-4 text-black dark:text-white" /></button>
          </div>
          {/* filter grid */}
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
            {/* Product Profile */}
            <MultiSelectPopover
              label="Product Profile"
              placeholder="All profiles"
              options={allProfileOptions}
              selectedIds={filterDraft.productProfileIds}
              onChange={(ids) =>
                setFilterDraft((prev) => ({
                  ...prev,
                  productProfileIds: ids,
                }))
              }
            />

            {/* Profile Role */}
            <MultiSelectPopover
              label="Profile Role"
              placeholder="All roles"
              options={roleOptions}
              selectedIds={filterDraft.profileRoleIds}
                            onChange={(ids) =>
                setFilterDraft((prev) => ({
                  ...prev,
                  profileRoleIds: ids,
                }))
              }
            />

            {/* Expiration date */}
            <div className="space-y-1">
              <Label
                htmlFor="flc-exp-date"
                className="text-xs font-medium text-black dark:text-white"
              >
                Expiration (on or before)
              </Label>
              <div className="relative">
                <Input
                  ref={expirationDateRef}
                  id="flc-exp-date"
                  type="date"
                  value={filterDraft.expirationDate}
                  onChange={(e) =>
                    setFilterDraft((prev) => ({
                      ...prev,
                      expirationDate: e.target.value,
                    }))
                  }
                  onClick={() => expirationDateRef.current?.showPicker?.()}
                  className="h-9 pr-10 text-sm"
                />
                <button
                  type="button"
                  aria-label="Open calendar"
                  onClick={() => expirationDateRef.current?.showPicker?.()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"
                >
                  <CalendarDays className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Maintenance date */}
            <div className="space-y-1">
              <Label
                htmlFor="flc-maint-date"
                className="text-xs font-medium text-black dark:text-white"
              >
                Maintenance (on or before)
              </Label>
              <div className="relative">
                <Input
                  ref={maintenanceDateRef}
                  id="flc-maint-date"
                  type="date"
                  value={filterDraft.maintenanceDate}
                  onChange={(e) =>
                    setFilterDraft((prev) => ({
                      ...prev,
                      maintenanceDate: e.target.value,
                    }))
                  }
                  onClick={() => maintenanceDateRef.current?.showPicker?.()}
                  className="h-9 pr-10 text-sm"
                />
                <button
                  type="button"
                  aria-label="Open calendar"
                  onClick={() => maintenanceDateRef.current?.showPicker?.()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"
                >
                  <CalendarDays className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Checkout availability */}
            <div className="space-y-1">
              <fieldset className="space-y-1.5">
                <legend className="text-xs font-medium uppercase tracking-wide text-black dark:text-white">
                  Checkout Availability
                </legend>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {(
                    [
                      ["all", "All"],
                      ["available", "Available"],
                      ["unavailable", "Unavailable"],
                    ] as const
                  ).map(([val, lbl]) => (
                    <label
                      key={val}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <input
                        type="radio"
                        name="flc-checkout"
                        value={val}
                        checked={filterDraft.checkoutAvailability === val}
                        onChange={() =>
                          setFilterDraft((prev) => ({
                            ...prev,
                            checkoutAvailability: val,
                          }))
                        }
                        className="accent-primary"
                      />
                      {lbl}
                    </label>
                                    ))}
                </div>
              </fieldset>
            </div>
          </div>

          {/* footer */}
          <div className="flex items-center justify-end gap-2 border-t px-4 py-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleClearDraft}><RotateCcw className="mr-1 h-3.5 w-3.5" />Reset</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setFiltersOpen(false)}>Cancel</Button>
            <Button type="button" size="sm" onClick={handleApplyFilters}>Apply Filters</Button>
          </div>
        </div>
      )}

      {/* ── Applied filter chips ── */}
      {appliedChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {appliedChips.map(chip => (
            <span key={chip.key} className="inline-flex h-[26px] items-center gap-1 rounded-full border bg-muted/30 px-2.5 text-xs">
              {chip.label}
              <button type="button" onClick={chip.onRemove} aria-label={`Remove ${chip.label}`}><X className="h-3 w-3" /></button>
            </span>
          ))}
          <button type="button" className="text-xs text-black dark:text-white hover:text-foreground" onClick={handleClearAll}>Clear all</button>
        </div>
      )}

      {/* ── Selection bar (only when selectionCount > 0) ── */}
      {selectionCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#A8E600]/30 bg-[#A8E600]/[0.06] px-3 py-1.5">
          <span className="text-sm font-medium text-foreground">{selectionCount} selected</span>
          <div className="flex items-center gap-1.5 ml-auto">
            <Button type="button" variant="outline" size="sm" className="h-7 text-xs border-border hover:bg-[#A8E600]/15" onClick={handleSelectAll} disabled={allFilteredSelected}>
              Select loaded
            </Button>
            <Button type="button" variant="outline" size="sm" className="h-7 text-xs border-border hover:bg-[#A8E600]/15" onClick={handleClearSelection}>
              Clear
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs border-border hover:bg-[#A8E600]/15"
              disabled={selectedConfigurationIds.size === 0 || isBulkDatesSaving}
              onClick={handleOpenBulkDates}
            >
              Dates
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs border-border hover:bg-[#A8E600]/15"
              disabled={selectedConfigurationIds.size === 0 || isBulkCapacitySaving}
              onClick={handleOpenBulkCapacity}
            >
              Capacity
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs border-border text-destructive hover:bg-destructive/10"
              disabled={selectedConfigurationIds.size === 0 || isBulkDeleting}
              onClick={() => { void handleBulkDelete(); }}
            >
              {isBulkDeleting ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </div>
      )}

      {/* ── Inline editor (Create / Edit) ── */}
      {(editorMode === "create" || editorMode === "edit") && (
        <div className="rounded-xl border border-border bg-card px-4 py-4">
          <ConfigurationEditor
            mode={editorMode}
            editingConfiguration={editorMode === "edit" ? editingConfiguration : null}
            allConfigurations={configurations}
            groupHierarchy={effectiveGroupHierarchy}
            initialGroupId={editorInitialGroupId}
            overrideProfileOptions={editorProfileOptions}
            overrideRoleOptions={editorRoleOptions}
            onCreateSave={editorMode === "create" ? (values) => { void handleCreateSave(values); } : undefined}
            onEditSave={editorMode === "edit" ? handleEditSave : undefined}
            onProfileChange={setEditorSelectedProfileId}
            isSaving={isCreateSaving || isEditSaving}
            onSave={handleEditorSave}
            onCancel={handleEditorCancel}
          />
        </div>
      )}

      {/* ── Bulk date panel ── */}
      {bulkActionMode === "dates" && (
        <div className="rounded-xl border border-border bg-card px-4 py-4">
          <BulkDatePanel
            onApply={handleApplyBulkDates}
            onCancel={handleCloseBulkPanel}
            isSaving={isBulkDatesSaving}
          />
        </div>
      )}

      {/* ── Bulk capacity panel ── */}
      {bulkActionMode === "capacity" && (
        <div className="rounded-xl border border-border bg-card px-4 py-4">
          <BulkCapacityPanel
            selectedCount={selectedConfigurationIds.size}
            isSaving={isBulkCapacitySaving}
            onApply={handleApplyBulkCapacity}
            onCancel={handleCloseBulkPanel}
          />
        </div>
      )}

      {/* ── Configuration cards (main content area) ── */}
      {selectedGroupId === null && (
        <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-dashed border-cyan-400/20 bg-gradient-to-b from-cyan-500/[0.05] via-card/40 to-lime-500/[0.03] p-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            <Layers3 className="h-7 w-7" />
          </div>
          <p className="font-medium text-foreground">Select a User Group to continue</p>
          <p className="mt-1 text-sm text-black dark:text-white">Choose a Group above to view and manage its floating configurations.</p>
        </div>
      )}

      {selectedGroupId !== null && groupsQuery.isLoading && (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-black dark:text-white">Loading Floating License Configurations…</p>
        </div>
      )}

      {selectedGroupId !== null && !groupsQuery.isLoading && groupsQuery.isError && pageRecords.length === 0 && (
        <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-black dark:text-white">Unable to load Floating License Configurations.</p>
          <Button type="button" size="sm" variant="outline" onClick={() => { void groupsQuery.refetch(); }}>Retry</Button>
        </div>
      )}

      {selectedGroupId !== null &&
        !groupsQuery.isLoading &&
        !groupsQuery.isError &&
        groupsQuery.isFetched &&
        pageRecords.length === 0 && (
          <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-dashed border-cyan-400/20 bg-gradient-to-b from-cyan-500/[0.05] via-card/40 to-lime-500/[0.03] p-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              <Layers3 className="h-7 w-7" />
            </div>
            {filtersActive ? (
              <>
                <p className="font-medium text-foreground">No configurations match the applied filters.</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={handleClearAll}
                >
                  Clear Filters
                </Button>
              </>
            ) : (
              <>
                <p className="font-medium text-foreground">No Floating License Configurations yet</p>
                <p className="mt-1 text-sm text-black dark:text-white">No Floating License Configurations are available for this User Group.</p>
              </>
            )}
          </div>
        )}

      {selectedGroupId !== null && !groupsQuery.isLoading && pageRecords.length > 0 && (
        <>
          {/* Configuration card grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredConfigurations.map((cfg) => {
              const available = Math.max(cfg.numberOfLicenses - cfg.numberOfOccupiedLicenses, 0);
              const isSelected = selectedConfigurationIds.has(cfg.id);
              const isDeleting = deletingConfigurationId === cfg.id;
              const isExpanded = expandedConfigurationId === cfg.id;

              return (
                <div
                  key={cfg.id}
                  className={cn(
                    "min-w-0 rounded-xl border bg-card p-4 transition-colors",
                    isSelected ? "border-[#A8E600] bg-[#A8E600]/[0.06]" : "border-muted-foreground/20",
                    isDeleting && "opacity-60"
                  )}
                >
                  {/* Card header: checkbox + profile + actions */}
                  <div className="flex items-start gap-2">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handleToggleConfiguration(cfg.id)}
                      aria-label={`Select ${cfg.productProfileName}`}
                      className="mt-0.5 shrink-0 accent-[#A8E600]"
                      disabled={isDeleting}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={cn("font-semibold leading-snug text-sm", isDeleting && "text-black dark:text-white")} style={{ overflowWrap: "anywhere" }}>
                        {isDeleting ? "Deleting…" : cfg.productProfileName}
                      </p>
                      <p className="text-xs text-black dark:text-white" style={{ overflowWrap: "anywhere" }}>{cfg.profileRoleName}</p>
                      <p className="text-xs text-black dark:text-white/70 mt-0.5" style={{ overflowWrap: "anywhere" }}>{cfg.groupName}</p>
                    </div>
                    <ConfigRowActions
                      configId={cfg.id}
                      profileName={cfg.productProfileName}
                      isExpanded={isExpanded}
                      isDeletingThis={isDeleting}
                      isUpdatePending={isEditSaving}
                      onToggleDetails={handleToggleDetails}
                      onEdit={handleOpenEdit}
                      onDelete={handleImmediateDelete}
                    />
                  </div>

                  {/* Card body: key metrics */}
                  <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div>
                      <p className="font-medium text-black dark:text-white">Capacity</p>
                      <p className="tabular-nums">{cfg.numberOfLicenses} total · {available} available</p>
                    </div>
                    <div>
                      <p className="font-medium text-black dark:text-white">Checkout</p>
                      <p>
                        <span className={cn("font-medium", cfg.availableForCheckout ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400")}>
                          {cfg.availableForCheckout ? "Available" : "Unavailable"}
                        </span>
                        {" · "}{cfg.maxCheckoutTimeInHours}h max
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-black dark:text-white">Expiration</p>
                      <p>{cfg.expirationDate ? formatDate(cfg.expirationDate) : <span className="text-black dark:text-white/60">Not set</span>}</p>
                    </div>
                    <div>
                      <p className="font-medium text-black dark:text-white">Maintenance</p>
                      <p>{cfg.maintenanceDate ? formatDate(cfg.maintenanceDate) : <span className="text-black dark:text-white/60">Not set</span>}</p>
                    </div>
                  </div>

                  {/* Expanded details panel */}
                  {isExpanded && (
                    <ConfigurationDetailsPanel cfg={cfg} onClose={() => setExpandedConfigurationId(null)} />
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Footer count ── */}
          {pageRecords.length > 0 && (
            <p className="py-4 text-center text-xs text-black dark:text-white">
              All {totalElements} configurations loaded.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default FloatingLicenseConfigurations;
