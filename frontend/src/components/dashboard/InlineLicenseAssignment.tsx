/**
 * InlineLicenseAssignment
 *
 * Inline expanded panel rendered inside each Pending License Request row.
 * The user selects User Group, Profile, Role, Expiration Date, and Maintenance
 * Date once, then clicks Approve Request. No staged list, no Add Profile step.
 *
 * Props
 *   request     — The LicenseRequestItem for this row.
 *   apiResponse — Raw API object (contains password); passed straight to the
 *                 mutation without being stored or logged.
 *   onClose     — Called after successful approval or when the user cancels.
 *
 * Data strategy
 *   User Groups → useAccountScopeUserGroupsSummary() only (GET /account-scope/usergroups?view=summary)
 *   Profiles    → useProfiles() (Admin) or useApprovalScope() (scoped)
 *   Roles       → derived from selected profile's profileRoles
 *
 * Existing-user restriction
 *   On mount GET /request/{id} and GET /users/{email} are called. When the
 *   user already exists (200) the Group dropdown only offers the user's
 *   Group and the Profile dropdown only the Profiles of the user's licenses.
 *   On 404 the full lists are shown.
 */

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronRight, Loader2, Plus, X } from "lucide-react";
import { YearRangeDatePicker } from "@/components/ui/YearRangeDatePicker";

import { useAccountScopeUserGroupsSummary } from "@/hooks/useAccountScopeUserGroups";
import type { AccountGroupSummary } from "@/services/api/accountScope";
import { useAccountScopeProfilesSummary } from "@/hooks/useAccountScopeProfiles";
import {
  useApprovalUserLookup,
  useCompleteLicenseRequest,
  type CompleteLicenseRequestInput,
} from "@/hooks/useLicenseRequests";
import { useAuthStore } from "@/stores/authStore";
import type {
  GdprConsentStatusOrdinal,
  LicenseRequestApiResponse,
} from "@/services/api/licenseRequests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ─────────────────────────────────────────────────────────────────────────────
// Types — keep in sync with LicenseRequestItem in LicenseRequestReviewDialog.
// ─────────────────────────────────────────────────────────────────────────────

export interface LicenseRequestItem {
  id: string;
  requestReference: string;
  hardwareId: string;
  requestDate: string;
  status: string;
  feature?: string;
  version?: string;
  requestedUserDetails: {
    email: string;
    firstName?: string;
    lastName?: string;
    company?: string;
    contact?: string;
    locale?: string;
    gdprConsent?: boolean;
    reason?: string;
  };
  existingUserDetails?: Record<string, unknown> | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const getTodayDateString = (): string => new Date().toISOString().slice(0, 10);

// Same ordinals/labels the legacy approve dialog used for the request fields.
const GDPR_CONSENT_DISPLAY: Record<number, string> = {
  0: "PENDING",
  1: "ACCEPTED",
  2: "EXEMPTED",
};

// The API serialises the enum by name ("ACCEPTED"); older payloads use the ordinal.
const toGdprOrdinal = (value: unknown): number => {
  if (value === "PENDING" || value === 0) return 0;
  if (value === "ACCEPTED" || value === 1) return 1;
  if (value === "EXEMPTED" || value === 2) return 2;
  return 1;
};

const REASON_OF_REQUEST_DISPLAY: Record<number, string> = {
  1: "KPIT ORDER NUMBER",
  2: "TRIAL LICENSE",
  3: "SYSTEM/PC CHANGED",
  4: "OTHER REQUESTS",
};

interface HierarchicalOption {
  id: number;
  name: string;
  depth?: number;
}

// Orders flat account-scoped Groups as parent -> sub group (depth-first) so the
// dropdown can show the hierarchy. A Group whose parent is not in the list
// (outside the account scope) is treated as a root.
const buildGroupHierarchy = (
  groups: AccountGroupSummary[]
): HierarchicalOption[] => {
  const byId = new Map(groups.map((group) => [group.id, group]));
  const childrenByParent = new Map<number | null, AccountGroupSummary[]>();

  groups.forEach((group) => {
    const parentKey =
      group.parentId != null && group.parentId !== group.id && byId.has(group.parentId)
        ? group.parentId
        : null;
    const siblings = childrenByParent.get(parentKey) ?? [];
    siblings.push(group);
    childrenByParent.set(parentKey, siblings);
  });

  const result: HierarchicalOption[] = [];
  const visited = new Set<number>();
  const walk = (parentKey: number | null, depth: number) => {
    const siblings = [...(childrenByParent.get(parentKey) ?? [])].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    siblings.forEach((group) => {
      if (visited.has(group.id)) return;
      visited.add(group.id);
      result.push({ id: group.id, name: group.name, depth });
      walk(group.id, depth + 1);
    });
  };
  walk(null, 0);

  // Groups only reachable through a parent cycle are still listed.
  groups.forEach((group) => {
    if (!visited.has(group.id)) {
      visited.add(group.id);
      result.push({ id: group.id, name: group.name, depth: 0 });
    }
  });

  return result;
};

// Shared SelectContent props applied to every dropdown in this panel.
const dropdownContentProps = {
  position: "popper" as const,
  side: "bottom" as const,
  align: "start" as const,
  sideOffset: 4,
  avoidCollisions: true,
  collisionPadding: 16,
  className: "z-[100] max-h-[260px] overflow-y-auto",
};

// ─────────────────────────────────────────────────────────────────────────────
// SearchableSelect — single-select dropdown with a search box.
// ─────────────────────────────────────────────────────────────────────────────

interface SearchableSelectProps {
  id: string;
  options: HierarchicalOption[];
  value: number;
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  onChange: (id: number) => void;
}

function SearchableSelect({
  id,
  options,
  value,
  placeholder,
  searchPlaceholder,
  emptyText,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = options.find((option) => option.id === value);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return options;

    // Options are depth-first ordered, so a match's ancestors are the nearest
    // preceding entries with a smaller depth; keep them for context.
    const keep = new Set<number>();
    options.forEach((option, index) => {
      if (!option.name.toLowerCase().includes(term)) return;
      keep.add(index);
      let depth = option.depth ?? 0;
      for (let i = index - 1; i >= 0 && depth > 0; i--) {
        const candidateDepth = options[i].depth ?? 0;
        if (candidateDepth < depth) {
          keep.add(i);
          depth = candidateDepth;
        }
      }
    });
    return options.filter((_, index) => keep.has(index));
  }, [options, query]);

  const [collapsedIds, setCollapsedIds] = useState<Set<number>>(new Set());
  const isSearching = query.trim() !== "";

  const parentIds = useMemo(() => {
    const ids = new Set<number>();
    options.forEach((option, index) => {
      const next = options[index + 1];
      if (next && (next.depth ?? 0) > (option.depth ?? 0)) ids.add(option.id);
    });
    return ids;
  }, [options]);

  // On open, collapse all parent groups so only top-level items show.
  // Searching overrides collapse — all matching items are visible.
  useEffect(() => {
    if (open && parentIds.size > 0) {
      setCollapsedIds(new Set(parentIds));
    }
  }, [open, parentIds]);

  // Options are depth-first ordered, so a collapsed parent hides the following
  // entries until the depth returns to its own level. Search ignores collapse.
  const visible = useMemo(() => {
    if (isSearching) return filtered;
    const result: HierarchicalOption[] = [];
    let hiddenBelowDepth: number | null = null;
    for (const option of filtered) {
      const depth = option.depth ?? 0;
      if (hiddenBelowDepth !== null) {
        if (depth > hiddenBelowDepth) continue;
        hiddenBelowDepth = null;
      }
      result.push(option);
      if (collapsedIds.has(option.id)) hiddenBelowDepth = depth;
    }
    return result;
  }, [filtered, collapsedIds, isSearching]);

  const toggleCollapsed = (id: number) =>
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-10 w-full min-w-0 justify-between bg-background px-3 font-normal"
        >
          <span
            className={cn("block truncate", !selected && "text-muted-foreground")}
          >
            {selected ? selected.name : placeholder}
          </span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="z-[100] w-[var(--radix-popover-trigger-width)] p-0"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder={searchPlaceholder}
            className="h-8 text-sm"
          />
          <CommandList className="max-h-[260px]">
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {visible.map((option) => (
                <CommandItem
                  key={option.id}
                  value={String(option.id)}
                  onSelect={() => {
                    onChange(option.id);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4 shrink-0",
                      option.id === value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span
                    className="block truncate"
                    title={option.name}
                    style={
                      option.depth
                        ? { paddingLeft: `${option.depth * 1.25}rem` }
                        : undefined
                    }
                  >
                    {!isSearching && parentIds.has(option.id) ? (
                      <button
                        type="button"
                        aria-label={
                          collapsedIds.has(option.id)
                            ? `Expand ${option.name}`
                            : `Collapse ${option.name}`
                        }
                        className="mr-1 inline-flex h-4 w-4 items-center justify-center align-middle"
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleCollapsed(option.id);
                        }}
                      >
                        {collapsedIds.has(option.id) ? (
                          <ChevronRight className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    ) : !isSearching && parentIds.size > 0 ? (
                      <span className="mr-1 inline-block h-4 w-4 align-middle" />
                    ) : null}
                    {option.depth ? "└ " : ""}
                    {option.name}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

interface InlineLicenseAssignmentProps {
  request: LicenseRequestItem;
  apiResponse: LicenseRequestApiResponse | null;
  onClose: () => void;
}

export function InlineLicenseAssignment({
  request,
  apiResponse,
  onClose,
}: InlineLicenseAssignmentProps) {
  const preferredUsername = useAuthStore((s) => s.user?.username ?? "");
  const completeMutation = useCompleteLicenseRequest();

  const hasHardwareId = Boolean(request.hardwareId?.trim());

  // ── All hooks called unconditionally at the top level ───────────────────
  // Account-scoped User Groups for all roles (no branching needed).
  const { data: accountGroupsData = [], isLoading: isGroupsLoading, isError: isGroupsError } =
    useAccountScopeUserGroupsSummary();

  // ── Profiles from account-scoped API — all roles ──────────────────────────
  const {
    data: accountProfilesData = [],
    isLoading: isProfilesLoading,
    isError: isProfilesError,
    refetch: refetchProfiles,
  } = useAccountScopeProfilesSummary();

  // ── Existing License User lookup (GET /request/{id} + GET /users/{email}) ──
  const {
    data: userLookup,
    isLoading: isLookupLoading,
    isError: isLookupError,
    refetch: refetchLookup,
  } = useApprovalUserLookup(
    Number(request.id),
    request.requestedUserDetails?.email ?? ""
  );

  const existingGroup =
    userLookup?.userExists && userLookup.group ? userLookup.group : null;
  const allocatedProfileIds = useMemo<Set<number>>(
    () =>
      new Set(
        userLookup?.userExists ? userLookup.allocatedProfileIds : []
      ),
    [userLookup]
  );

  // ── Groups ──────────────────────────────────────────────────────────────
  // Account-scoped summary Groups already flat with id + name. An existing
  // License User is pinned to its own Group.
  const availableGroups = useMemo<HierarchicalOption[]>(
    () =>
      existingGroup
        ? [{ id: existingGroup.id, name: existingGroup.name, depth: 0 }]
        : buildGroupHierarchy(accountGroupsData),
    [existingGroup, accountGroupsData]
  );

  const [selectedGroupId, setSelectedGroupId] = useState<number>(0);

  useEffect(() => {
    if (existingGroup) setSelectedGroupId(existingGroup.id);
  }, [existingGroup]);

  // ── Profiles ─────────────────────────────────────────────────────────────
  // Account-scoped summary Profiles mapped to ProductProfile shape for UI compat.
  const availableProfiles = useMemo(
    () => {
      // An existing License User can only be offered Profiles that are not
      // already allocated to it.
      const source =
        allocatedProfileIds.size > 0
          ? accountProfilesData.filter((p) => !allocatedProfileIds.has(p.id))
          : accountProfilesData;

      return source.map((p) => ({
        "@id": String(p.id),
        id: p.id,
        name: p.name,
        description: "",
        profileRoles: (p.profileRoles ?? []) as any[],
        features: [],
        profileAuthorizations: [],
        floatingLicenseConfig: [],
        licensePingbackTime: null,
        version: 0,
        pingbackTimeEnabled: false,
        isCustomerConfig: false,
      }));
    },
    [accountProfilesData, allocatedProfileIds]
  );

  // ── Bulk Profile Assignments ────────────────────────────────────────────
  // Each entry is a Profile + Role pair. Users can add multiple pairs.
  interface ProfileAssignmentEntry {
    profileId: number;
    profileName: string;
    roleId: number;
    roleName: string;
  }
  const [profileAssignments, setProfileAssignments] = useState<ProfileAssignmentEntry[]>([]);

  // Temp draft state for the "Add" row
  const [draftProfileId, setDraftProfileId] = useState<number>(0);
  const [draftRoleId, setDraftRoleId] = useState<number>(0);

  // Resolve draft Profile
  const draftProfile = useMemo(
    () =>
      availableProfiles.find((p) => Number(p.id) === draftProfileId) ?? null,
    [availableProfiles, draftProfileId]
  );

  const draftRoles =
    (draftProfile as any)?.profileRoles ?? [];

  const draftRole =
    draftRoles.find((r: any) => r.id === draftRoleId) ?? null;

  // Auto-select Role when exactly one is available
  useEffect(() => {
    const roles = (draftProfile as any)?.profileRoles ?? [];
    setDraftRoleId(roles.length === 1 ? roles[0].id : 0);
  }, [draftProfile]);

  const canAddAssignment =
    draftProfile !== null && draftRole !== null;

  const addProfileAssignment = () => {
    if (!canAddAssignment) return;
    const entry: ProfileAssignmentEntry = {
      profileId: Number((draftProfile as any).id),
      profileName: String((draftProfile as any).name),
      roleId: Number((draftRole as any).id),
      roleName: String((draftRole as any).name),
    };
    // Don't add duplicates
    if (profileAssignments.some(
      (a) => a.profileId === entry.profileId && a.roleId === entry.roleId
    )) {
      return;
    }
    setProfileAssignments((prev) => [...prev, entry]);
    setDraftProfileId(0);
    setDraftRoleId(0);
  };

  const removeProfileAssignment = (index: number) => {
    setProfileAssignments((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Empty-scope guard ─────────────────────────────────────────────────────
  const scopeLoading = isGroupsLoading || isProfilesLoading || isLookupLoading;
  const scopeError = isGroupsError || isProfilesError || isLookupError;

  const isScopedWithNoAssignments =
    !scopeLoading &&
    !scopeError &&
    availableGroups.length === 0 &&
    availableProfiles.length === 0;

  // Partial: groups available but profiles are empty.
  const hasGroupsButNoProfiles =
    !scopeLoading &&
    !scopeError &&
    availableGroups.length > 0 &&
    availableProfiles.length === 0;

  // Partial: profiles available but groups are empty.
  const hasProfilesButNoGroups =
    !scopeLoading &&
    !scopeError &&
    availableGroups.length === 0 &&
    availableProfiles.length > 0;

  // Explanation for disabled Approve when scope is completely or partially empty.
  const approvalDisabledReason = isScopedWithNoAssignments
    ? "Approval is unavailable because no User Groups or Product Profiles are assigned to your account."
    : hasGroupsButNoProfiles
    ? "Approval is unavailable because no Product Profiles are assigned to your account."
    : hasProfilesButNoGroups
    ? "Approval is unavailable because no User Groups are assigned to your account."
    : null;

  // ── Dates ────────────────────────────────────────────────────────────────
  const [expirationDate, setExpirationDate] = useState("");
  const [maintenanceDate, setMaintenanceDate] = useState("");


  // ── Editable request details (GDPR Consent / Reason / Comments) ──────────
  // Seeded from the request record; the edited values are sent with PUT /request.
  const [gdprConsentStatus, setGdprConsentStatus] = useState<number>(0);
  const [reasonOfRequest, setReasonOfRequest] = useState<number>(0);
  const [otherRequestComments, setOtherRequestComments] = useState<string>("");
  const [orderNumber, setOrderNumber] = useState<string>("");

  useEffect(() => {
    // Proceeding is the approval, so a PENDING request defaults to ACCEPTED.
    setGdprConsentStatus(toGdprOrdinal(apiResponse?.gdprConsentStatus));
    setReasonOfRequest(apiResponse?.reasonofRequest ?? 0);
    setOtherRequestComments(apiResponse?.otherRequestComments ?? "");
    setOrderNumber(apiResponse?.orderNumber ?? "");
  }, [apiResponse?.id]);

  // ── Submit error ──────────────────────────────────────────────────────────
  const [submitError, setSubmitError] = useState("");

  // ── Approval gate ─────────────────────────────────────────────────────────
  const canApprove =
    !isScopedWithNoAssignments &&
    !hasGroupsButNoProfiles &&
    !hasProfilesButNoGroups &&
    hasHardwareId &&
    selectedGroupId > 0 &&
    profileAssignments.length > 0 &&
    Boolean(expirationDate) &&
    Boolean(maintenanceDate) &&
    maintenanceDate <= expirationDate &&
    !completeMutation.isPending;

  // ── Approval handler ──────────────────────────────────────────────────────
  const handleApproveRequest = async (): Promise<void> => {
    setSubmitError("");

    if (
      !hasHardwareId ||
      selectedGroupId <= 0 ||
      profileAssignments.length === 0 ||
      !expirationDate ||
      !maintenanceDate
    ) {
      setSubmitError(
        "Select a User Group, at least one Profile with Role, Expiration Date, and Maintenance Date."
      );
      return;
    }

    if (maintenanceDate > expirationDate) {
      setSubmitError(
        "Maintenance Date cannot be later than Expiration Date."
      );
      return;
    }

    if (!apiResponse) {
      setSubmitError(
        "The original License Request data is unavailable. Reload and try again."
      );
      return;
    }

    const input: CompleteLicenseRequestInput = {
      apiResponse: {
        ...apiResponse,
        gdprConsentStatus: gdprConsentStatus as GdprConsentStatusOrdinal,
        reasonofRequest: reasonOfRequest,
        otherRequestComments: otherRequestComments.trim(),
        orderNumber: orderNumber.trim(),
      },
      preferredUsername,
      selectedHardwareIdStrings: [request.hardwareId],
      // Reuse the lookup result so the mutation does not GET /users/{email} again.
      resolvedExistingUser: userLookup ? userLookup.user : undefined,
      groupId: selectedGroupId,
      profileAssignments: profileAssignments.map((a) => ({
        profileId: a.profileId,
        profileName: a.profileName,
        roleId: a.roleId,
        roleName: a.roleName,
        expirationDate,
        maintenanceDate,
      })),
    };

    try {
      await completeMutation.mutateAsync(input);
      onClose();
    } catch {
      // Error is surfaced via completeMutation.error below; form stays open.
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-foreground">License Assignment</p>

      {/* Request details — values come from GET /request/{id} (LicenseRequest) */}
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 space-y-2">
          <label className="text-sm font-medium text-foreground">GDPR Consent</label>
          <Select
            value={String(gdprConsentStatus)}
            onValueChange={(v) => setGdprConsentStatus(Number(v))}
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Select GDPR Consent" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(GDPR_CONSENT_DISPLAY).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <label className="text-sm font-medium text-foreground">Reason of request</label>
          <Select
            value={String(reasonOfRequest)}
            onValueChange={(v) => setReasonOfRequest(Number(v))}
          >
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Select reason" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(REASON_OF_REQUEST_DISPLAY).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <label
            htmlFor={`approval-order-number-${request.id}`}
            className="text-sm font-medium text-foreground"
          >
            Order number
          </label>
          <Input
            id={`approval-order-number-${request.id}`}
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            maxLength={255}
            placeholder="Order number"
          />
        </div>
        <div className="min-w-0 space-y-2">
          <label
            htmlFor={`approval-comments-${request.id}`}
            className="text-sm font-medium text-foreground"
          >
            Other request comments
          </label>
          <Input
            id={`approval-comments-${request.id}`}
            value={otherRequestComments}
            onChange={(e) => setOtherRequestComments(e.target.value)}
            maxLength={255}
            placeholder="Comments"
          />
        </div>
      </div>

      {/* Missing Hardware ID */}
      {!hasHardwareId && (
        <p role="alert" className="text-sm text-destructive">
          This request cannot be approved because its Hardware ID is missing.
        </p>
      )}

      {/* Empty scope — scoped user with no assigned Groups or Profiles */}
      {isScopedWithNoAssignments && (
        <p role="alert" className="text-sm text-black dark:text-white">
          No User Groups or Product Profiles are assigned to your account.
        </p>
      )}

      {/* Partial: Groups exist but no Profiles */}
      {hasGroupsButNoProfiles && (
        <p role="alert" className="text-sm text-black dark:text-white">
          No Product Profiles are assigned to your account.
        </p>
      )}

      {/* Partial: Profiles exist but no Groups */}
      {hasProfilesButNoGroups && (
        <p role="alert" className="text-sm text-black dark:text-white">
          No User Groups are assigned to your account.
        </p>
      )}

      {/* Mutation error */}
      {completeMutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          {((completeMutation.error as any)?.response?.data?.message ||
              (completeMutation.error as any)?.message ||
              (completeMutation.error instanceof Error
                ? completeMutation.error.message
                : null)) ??
            "Failed to approve the request. Please try again."}
        </p>
      )}

      {/* Submit-time validation error */}
      {submitError && (
        <p role="alert" className="text-sm text-destructive">
          {submitError}
        </p>
      )}

      {/* ── Row 1: User Group + Profile ── */}
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        {/* User Group */}
        <div className="min-w-0 space-y-2">
          <label
            htmlFor={`approval-group-${request.id}`}
            className="text-sm font-medium text-foreground"
          >
            User Group
            <span className="ml-1 text-destructive">*</span>
          </label>

          {isGroupsLoading || isLookupLoading ? (
            <div className="flex h-10 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-black dark:text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading User Groups...
            </div>
          ) : isGroupsError || isLookupError ? (
            <div className="flex min-h-10 items-center gap-2">
              <p role="alert" className="text-sm text-destructive">
                Unable to load User Groups.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void refetchProfiles();
                  void refetchLookup();
                }}
              >
                Retry
              </Button>
            </div>
          ) : availableGroups.length === 0 ? (
            <div className="flex min-h-10 items-center">
              <p className="text-sm text-black dark:text-white">
                No User Groups are available.
              </p>
            </div>
          ) : (
            <SearchableSelect
              id={`approval-group-${request.id}`}
              options={availableGroups}
              value={selectedGroupId}
              placeholder="Select User Group"
              searchPlaceholder="Search User Group..."
              emptyText="No User Groups found."
              onChange={(id) => {
                setSelectedGroupId(Number.isInteger(id) && id > 0 ? id : 0);
                setSubmitError("");
              }}
            />
          )}
        </div>


      </div>

      {/* ── Row 2: Profile + Role → Add assignment ── */}
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        {/* Draft Profile */}
        <div className="min-w-0 space-y-2">
          <label className="text-sm font-medium text-foreground">
            Profile
            <span className="ml-1 text-destructive">*</span>
          </label>
          {isProfilesLoading || isLookupLoading ? (
            <div className="flex h-10 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-black dark:text-white">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading...
            </div>
          ) : isProfilesError || isLookupError ? (
            <div className="flex min-h-10 items-center gap-2">
              <p role="alert" className="text-sm text-destructive">
                Unable to load Profiles.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void refetchProfiles();
                  void refetchLookup();
                }}
              >
                Retry
              </Button>
            </div>
          ) : availableProfiles.length === 0 ? (
            <div className="flex min-h-10 items-center">
              <p className="text-sm text-black dark:text-white">
                No Profiles are available.
              </p>
            </div>
          ) : (
            <SearchableSelect
              id={`approval-draft-profile-${request.id}`}
              options={availableProfiles}
              value={draftProfileId}
              placeholder="Select Profile"
              searchPlaceholder="Search Profile..."
              emptyText="No Profiles found."
              onChange={(id) => {
                setDraftProfileId(Number.isInteger(id) && id > 0 ? id : 0);
                setDraftRoleId(0);
                setSubmitError("");
              }}
            />
          )}
        </div>

        {/* Draft Role + Add button */}
        <div className="min-w-0 space-y-2">
          <label className="text-sm font-medium text-foreground">
            Role
            <span className="ml-1 text-destructive">*</span>
          </label>
          <div className="flex gap-2">
            <div className="flex-1 min-w-0">
              {!draftProfile ? (
                <div className="flex h-10 items-center rounded-md border border-border bg-muted/30 px-3 text-sm text-muted-foreground">
                  Select a Profile first
                </div>
              ) : draftRoles.length === 0 ? (
                <p role="alert" className="text-sm text-destructive mt-1">
                  No Roles are configured for this Profile.
                </p>
              ) : draftRoles.length === 1 ? (
                <div className="flex h-10 items-center rounded-md border border-border bg-muted/30 px-3 text-sm text-foreground">
                  {draftRoles[0].name}
                </div>
              ) : (
                <Select
                  value={draftRoleId > 0 ? String(draftRoleId) : undefined}
                  onValueChange={(value) => {
                    const id = Number(value);
                    setDraftRoleId(Number.isInteger(id) && id > 0 ? id : 0);
                    setSubmitError("");
                  }}
                >
                  <SelectTrigger className="h-10 w-full bg-background">
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent {...dropdownContentProps}>
                    {draftRoles.map((role: any) => (
                      <SelectItem key={role.id} value={String(role.id)}>
                        <span className="block max-w-[360px] truncate" title={role.name}>
                          {role.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-10 w-10 shrink-0"
              disabled={!canAddAssignment}
              onClick={addProfileAssignment}
              title="Add Profile Assignment"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── Added Assignments List ── */}
      {profileAssignments.length > 0 && (
        <div className="space-y-1.5">
          {profileAssignments.map((a, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-3 py-1.5"
            >
              <span className="text-sm text-foreground truncate mr-2">
                {a.profileName} &mdash; {a.roleName}
              </span>
              <button
                type="button"
                className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                onClick={() => removeProfileAssignment(idx)}
                title="Remove assignment"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Row 3: Expiration Date + Maintenance Date ── */}
      {profileAssignments.length > 0 && (
        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
          {/* Expiration Date */}
          <div className="min-w-0 space-y-2">
            <label
              htmlFor={`approval-expiration-${request.id}`}
              className="text-sm font-medium text-foreground"
            >
              Expiration Date
              <span className="ml-1 text-destructive">*</span>
            </label>
            <YearRangeDatePicker
              id={`approval-expiration-${request.id}`}
              value={expirationDate}
              onChange={(next) => {
                setExpirationDate(next);
                if (maintenanceDate && maintenanceDate > next) {
                  setMaintenanceDate("");
                }
                setSubmitError("");
              }}
            />
          </div>

          {/* Maintenance Date */}
          <div className="min-w-0 space-y-2">
            <label
              htmlFor={`approval-maintenance-${request.id}`}
              className="text-sm font-medium text-foreground"
            >
              Maintenance Date
              <span className="ml-1 text-destructive">*</span>
            </label>
            <YearRangeDatePicker
              id={`approval-maintenance-${request.id}`}
              value={maintenanceDate}
              max={expirationDate || undefined}
              disabled={!expirationDate}
              onChange={(next) => {
                setMaintenanceDate(next);
                setSubmitError("");
              }}
            />
          </div>
        </div>
      )}

      {/* ── Footer: Cancel + Approve Request ── */}
      <div className="mt-5 flex justify-end gap-3 border-t border-border/60 pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={completeMutation.isPending}
          onClick={onClose}
        >
          Cancel
        </Button>

        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <Button
                type="button"
                disabled={!canApprove}
                onClick={() => void handleApproveRequest()}
              >
                {completeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Approving...
                  </>
                ) : (
                  "Approve Request"
                )}
              </Button>
            </span>
          </TooltipTrigger>
          {approvalDisabledReason && (
            <TooltipContent>
              <p>{approvalDisabledReason}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </div>
    </div>
  );
}
