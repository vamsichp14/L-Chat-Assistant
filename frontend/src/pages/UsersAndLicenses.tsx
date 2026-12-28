import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Lock, Mail, Plus, Edit, Trash2, Search, Filter, Check, ChevronDown, ChevronUp, Laptop, Hourglass, Wrench, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAssistantFocus } from "@/hooks/useAssistantFocus";
import { AssistantFocusNotice } from "@/components/assistant/AssistantFocusNotice";
import { UserDialog } from "@/components/dialogs/UserDialog";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LicenseDialog } from "@/components/dialogs/LicenseDialog";
import {
  BulkLicenseDateToolbar,
  applyDateChange,
  type BulkDateUpdate,
} from "@/components/dashboard/BulkLicenseDateToolbar";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
} from "@/hooks/useUsers";
import {
  useCreateLicense,
  useUpdateLicense,
} from "@/hooks/useLicenses";
import { useAccountScopeUserGroupsSummary } from "@/hooks/useAccountScopeUserGroups";
import { Progress } from "@/components/ui/progress";
import { License, User, Group } from "@/models/usermodel";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useAccountScopeProfilesSummary } from "@/hooks/useAccountScopeProfiles";
import type { UsersQueryFilters } from "@/services/api/users";
import { usersApi } from "@/services/api/users";
import { licensesApi } from "@/services/api/licenses";
import { toast } from "@/components/ui/use-toast";
import { ProductProfile } from "@/models/apimodel";

export default function UsersAndLicenses() {
  const queryClient = useQueryClient();

  // ── Account-scoped Product Profiles — single source for all roles ──────────
  const {
    data: accountProfilesData = [],
    isLoading: profilesLoading,
  } = useAccountScopeProfilesSummary();

  const {
    data: accountGroupsData = [],
    isLoading: userGroupsLoading,
    isError: userGroupsError,
    refetch: refetchUserGroups,
  } = useAccountScopeUserGroupsSummary();

  // ── Scope readiness (account-scoped Groups) ──────────────────────────────
  // The new account-scoped API returns Groups for all roles (Admin, Super User,
  // or both). No role branching is needed for Group data — the backend is the
  // authoritative source.
  const scopeIsUnrestricted = false; // account-scoped API never reports unrestricted
  const scopeLoading = userGroupsLoading;
  const scopeError = userGroupsError;
  const scopeHasGroups = accountGroupsData.length > 0;

  // Profile scope from account-scoped Profiles API.
  const scopeHasProfiles = accountProfilesData.length > 0;

  // Complete empty scope: no groups AND no profiles.
  const scopeCompletelyEmpty =
    !scopeHasGroups && !scopeHasProfiles;

  // Partial: groups exist but profiles do not.
  const scopeProfilesOnly = !scopeHasGroups && scopeHasProfiles;

  // Partial: profiles exist but groups do not.
  const scopeGroupsOnly = scopeHasGroups && !scopeHasProfiles;

  // Ready: groups are loaded (success or empty), not in error.
  const scopeReady = !scopeLoading && !scopeError;

  const profileOptions: ProductProfile[] = useMemo(() => {
    return accountProfilesData
      .map((p) => ({
        "@id": String(p.id),
        id: p.id,
        name: p.name,
        description: "",
        profileRoles: p.profileRoles as any[],
        features: [],
        profileAuthorizations: [],
        floatingLicenseConfig: [],
        licensePingbackTime: null,
        version: 0,
        pingbackTimeEnabled: false,
        isCustomerConfig: false,
      })) as ProductProfile[];
  }, [accountProfilesData]);

  // Pagination state — 0-based API page, 1-based UI display
  const [usersPage, setUsersPage] = useState(0);
  const [usersPageSize, setUsersPageSize] = useState(20);

  // User filters — draft state holds temporary selections while popover is open
  const [userSearchValue, setUserSearchValue] = useState("");
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [draftGroupIds, setDraftGroupIds] = useState<string[]>([]);
  // Legacy user filters — draft (popover) and applied (committed) values.
  const [draftCompany, setDraftCompany] = useState("");
  const [appliedCompany, setAppliedCompany] = useState("");
  const [draftContactPerson, setDraftContactPerson] = useState("");
  const [appliedContactPerson, setAppliedContactPerson] = useState("");
  const [draftLanguage, setDraftLanguage] = useState("");
  const [appliedLanguage, setAppliedLanguage] = useState("");
  const [draftDeliveryNote, setDraftDeliveryNote] = useState("");
  const [appliedDeliveryNote, setAppliedDeliveryNote] = useState("");
  // License Profile filter — draft state
  const [draftProfileIds, setDraftProfileIds] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [isDownloadingLicense, setIsDownloadingLicense] = useState(false);
  const [isDownloadingAesLicense, setIsDownloadingAesLicense] = useState(false);
  const [isSendingLicenseEmail, setIsSendingLicenseEmail] = useState(false);
  const [appliedUserFilters, setAppliedUserFilters] =
    useState<UsersQueryFilters>({});

  // License filters
  const [licenseHardwareSearch, setLicenseHardwareSearch] = useState("");
  const [selectedLicenseProfileIds, setSelectedLicenseProfileIds] =
    useState<string[]>([]);
  // Unified active filter count from all committed filters.
  const totalActiveFilterCount =
    (appliedUserFilters.groupIds && appliedUserFilters.groupIds.length > 0
      ? 1
      : 0) +
    (appliedCompany ? 1 : 0) +
    (appliedContactPerson ? 1 : 0) +
    (appliedLanguage ? 1 : 0) +
    (appliedDeliveryNote ? 1 : 0) +
    selectedLicenseProfileIds.length +
    (appliedUserFilters.hardwareId ? 1 : 0);
  // Applied Profile summary: none -> All Profiles, one -> its name,
  // several -> "<count> profiles selected".
  const appliedProfileName = useMemo(() => {
    if (selectedLicenseProfileIds.length === 0) {
      return "All Profiles";
    }
    const names = selectedLicenseProfileIds.map(
      (id) =>
        profileOptions.find((option) => option.id.toString() === id)?.name ?? id
    );
    return names.length === 1 ? names[0] : `${names.length} profiles selected`;
  }, [selectedLicenseProfileIds, profileOptions]);

  const [unifiedFilterOpen, setUnifiedFilterOpen] = useState(false);
  // Nested User Groups dropdown (collapsed by default).
  const [userGroupsDropdownOpen, setUserGroupsDropdownOpen] = useState(false);
  const userGroupsDropdownRef = useRef<HTMLDivElement>(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Dialogs
  const [licenseDialogOpen, setLicenseDialogOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState<License>(null);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [, setIsFullUserLoading] = useState(false);
  const fullUserRequestRef = useRef(0);
  const fullUserPromiseRef = useRef<Promise<User | null> | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deletingLicenseId, setDeletingLicenseId] = useState<number | null>(null);
  const [licenseToDelete, setLicenseToDelete] = useState<{
    user: User;
    license: License;
  } | null>(null);

  // Map AccountGroupSummary[] to a minimal Group shape for UserDialog.
  // Only id and name are populated — the mutation payload only sends
  // { id } for the group reference (see buildGroupPayload in UserDialog).
  const flattenedGroups = useMemo(() => {
    return accountGroupsData.map((g) => ({
      "@id": String(g.id),
      id: g.id,
      name: g.name,
      comment: "",
      parent: null,
      children: [],
      floatingLicenseConfigs: [],
      enabled: true,
      isCustomerConfig: false,
    })) as Group[];
  }, [accountGroupsData]);

  // Available group options for filter/dialog UI — derived from the full Group
  // data (loaded on demand) or scope (Super User). May be empty initially.
  const availableGroupOptions = useMemo(
    () =>
      flattenedGroups.map((group) => ({
        id:
          group.id !== undefined && group.id !== null
            ? group.id.toString()
            : group["@id"] ?? group.name,
        name: group.name,
      })),
    [flattenedGroups]
  );

  // Trigger label for the nested User Groups dropdown (draft selection).
  const draftGroupSummary = useMemo(() => {
    if (draftGroupIds.length === 0) return "All Groups";
    if (draftGroupIds.length === 1) {
      return (
        availableGroupOptions.find((group) => group.id === draftGroupIds[0])
          ?.name ?? "1 group selected"
      );
    }
    return `${draftGroupIds.length} groups selected`;
  }, [draftGroupIds, availableGroupOptions]);

  // Normalize group IDs once: remove nulls, empty strings, non-numeric;
  // sort for stable query keys so React Query does not reset on reorder.
  const normalizedGroupIds = useMemo(
    () =>
      availableGroupOptions
        .map((group) => group.id)
        .filter((id): id is string => {
          if (id === null || id === undefined) return false;
          const s = String(id).trim();
          if (s.length === 0) return false;
          const num = Number(s);
          return Number.isFinite(num) && num > 0;
        })
        .sort((a, b) => Number(a) - Number(b)),
    [availableGroupOptions]
  );

  useEffect(() => {
    setSelectedGroupIds((prev) =>
      prev.filter((id) => normalizedGroupIds.includes(id))
    );
  }, [normalizedGroupIds]);

  // ── Effective Group IDs for the Users query ────────────────────────────
  // When the user applies a Group filter, intersect their selection with the
  // account-scoped normalizedGroupIds so an unauthorized ID is never sent.
  // When no Group filter is applied, fall back to all normalizedGroupIds.
  const effectiveGroupIds = useMemo(() => {
    const allowedIds = new Set(normalizedGroupIds);

    const selectedIds = (appliedUserFilters.groupIds ?? [])
      .map(Number)
      .filter((id) => Number.isFinite(id) && allowedIds.has(String(id)));

    return selectedIds.length > 0
      ? [...new Set(selectedIds)].sort((a, b) => a - b)
      : normalizedGroupIds.map(Number);
  }, [normalizedGroupIds, appliedUserFilters.groupIds]);

  // Use a ref-based gate so enabled transitions from false→true exactly once
  // per mount cycle, preventing the duplicate /users/f request that can happen
  // when React StrictMode re-runs the render body before the query cache
  // settles.
  const queryEnabledOnce = useRef(false);

  const usersEnabled =
    scopeReady &&
    normalizedGroupIds.length > 0 &&
    !userGroupsError;

  if (!queryEnabledOnce.current && usersEnabled) {
    queryEnabledOnce.current = true;
  }

  // Use the one-shot ref as the enabled gate — ensures the query transitions
  // from disabled → enabled exactly once per mount cycle.
  const usersQuery = useUsers({
    groupIds: effectiveGroupIds.map(String),
    search: appliedUserFilters.search,
    hardwareId: appliedUserFilters.hardwareId,
    expirationDate: appliedUserFilters.expirationDate,
    maintenanceDate: appliedUserFilters.maintenanceDate,
    roleId: appliedUserFilters.roleId,
    page: usersPage,
    size: usersPageSize,
    isUnrestricted: false,
  }, queryEnabledOnce.current);

  const usersData = usersQuery.data;
  const users = usersData?.users ?? [];

  // Null/undefined-safe, case-insensitive normalisation for text matching.
  const normalizeText = (value: unknown): string =>
    (value == null ? "" : String(value)).trim().toLowerCase();

  // Language options come from the loaded users' `local` values (no hardcoding).
  // The applied language is kept in the list so it stays selectable.
  const languageOptions = useMemo(() => {
    const byKey = new Map<string, string>();
    users.forEach((user) => {
      const label = user?.local == null ? "" : String(user.local).trim();
      if (label && !byKey.has(label.toLowerCase())) {
        byKey.set(label.toLowerCase(), label);
      }
    });
    if (appliedLanguage && !byKey.has(appliedLanguage.toLowerCase())) {
      byKey.set(appliedLanguage.toLowerCase(), appliedLanguage);
    }
    return Array.from(byKey.values()).sort((a, b) => a.localeCompare(b));
  }, [users, appliedLanguage]);

  // AND across fields; groups are already OR-filtered by the API request.
  const filteredUsers = useMemo(() => {
    const company = normalizeText(appliedCompany);
    const contact = normalizeText(appliedContactPerson);
    const language = normalizeText(appliedLanguage);
    const deliveryNote = normalizeText(appliedDeliveryNote);
    const profileIdSet = new Set(selectedLicenseProfileIds);
    const hasProfileFilter = profileIdSet.size > 0;
    const hasTextFilter = !!(company || contact || language || deliveryNote);

    return users.filter((user) => {
      // Text filters (company, contact, language, delivery note)
      if (hasTextFilter) {
        const pass =
          (!company || normalizeText(user.company).includes(company)) &&
          (!contact || normalizeText(user.contact).includes(contact)) &&
          (!language || normalizeText(user.local) === language) &&
          (!deliveryNote ||
            normalizeText(user.deliveryNote).includes(deliveryNote));
        if (!pass) return false;
      }

      // Profile filter: user must have at least one license matching any
      // of the selected profile IDs.
      if (hasProfileFilter) {
        return (user.licenses ?? []).some(
          (license) =>
            license?.id != null &&
            license?.user?.id != null &&
            profileIdSet.has(String(license.productProfile?.id))
        );
      }

      return true;
    });
  }, [
    users,
    appliedCompany,
    appliedContactPerson,
    appliedLanguage,
    appliedDeliveryNote,
    selectedLicenseProfileIds,
  ]);
  const usersFetching = usersQuery.isFetching;

  // License cards: selected user (if any) + OR match on selected Profile IDs.
  // Filtering is done on the already loaded users/licenses.
  const visibleLicenseEntries = useMemo(() => {
    const profileIdSet = new Set(selectedLicenseProfileIds);
    return filteredUsers
      .filter((u) => (selectedUser ? selectedUser.id == u.id : true))
      .flatMap((user: User) =>
        (user.licenses ?? [])
          .filter((license) => license?.id != null && license?.user?.id != null)
          .filter(
            (license) =>
              profileIdSet.size === 0 ||
              profileIdSet.has(String(license.productProfile?.id))
          )
          .map((license) => ({ user, license }))
      );
  }, [filteredUsers, selectedUser, selectedLicenseProfileIds]);

  // One matrix per user: profiles as columns, hardware IDs as rows.
  // Licenses without a hardware ID fall into a trailing "Unassigned" row.
  const licenseMatrices = useMemo(() => {
    const UNASSIGNED = "__unassigned__";
    const byUser = new Map<number, { user: User; licenses: License[] }>();
    visibleLicenseEntries.forEach(({ user, license }) => {
      const entry = byUser.get(user.id) ?? { user, licenses: [] };
      entry.licenses.push(license as License);
      byUser.set(user.id, entry);
    });
    if (selectedUser && !byUser.has(selectedUser.id)) {
      const selected = filteredUsers.find((u) => u.id === selectedUser.id);
      if (selected) byUser.set(selected.id, { user: selected, licenses: [] });
    }

    return Array.from(byUser.values()).map(({ user, licenses }) => {
      // ── Profiles → columns ──
      const profileMap = new Map<number, string>();
      licenses.forEach((l) => {
        if (l.productProfile?.id != null) {
          profileMap.set(l.productProfile.id, l.productProfile.name);
        }
      });
      const columns = Array.from(profileMap.entries())
        .sort((a, b) => (a[1] ?? "").localeCompare(b[1] ?? ""))
        .map(([profileId, profileName]) => ({
          key: String(profileId),
          label: profileName,
        }));

      // ── Hardware IDs → rows ──
      const hwEntries = (user.hardwareIds ?? []).map((hw) => ({
        key: String(hw.id),
        label: hw.hardwareIdString ?? hw.hardwareId ?? "",
      }));
      const hwKeySet = new Set(hwEntries.map((h) => h.key));
      const hwKeyOf = (license: License) => {
        const key = license.hardwareId ? String(license.hardwareId.id) : UNASSIGNED;
        return hwKeySet.has(key) ? key : UNASSIGNED;
      };
      if (licenses.some((l) => hwKeyOf(l) === UNASSIGNED)) {
        hwEntries.push({ key: UNASSIGNED, label: "Unassigned" });
      }

      const rows = hwEntries.map((hw) => {
        // Look up details from the user's hardwareIds array
        const hwObj = (user.hardwareIds ?? []).find(
          (h) => String(h.id) === hw.key
        );
        return {
          hwId: hw.key,
          hwLabel: hw.label,
          hwDetails: hwObj?.details?.trim() || null,
          cells: columns.map((col) =>
            licenses.filter(
              (l) =>
                hwKeyOf(l) === hw.key &&
                l.productProfile?.id === Number(col.key)
            )
          ),
        };
      });

      return { user, columns, rows, allLicenses: licenses };
    });
  }, [visibleLicenseEntries, filteredUsers, selectedUser]);

  // Show loading when:
  //   - The query IS enabled (scope is ready with group IDs) AND
  //   - The query is actively pending OR refetching with no existing data.
  // When scope is still loading, errored, or empty the query remains disabled
  // and its isPending must NOT drive visible skeleton loading — the dedicated
  // scope states below handle those cases.
  // The Users query should be enabled when scope is ready. The query's own
  // enabled guard (hasRequiredFilters) handles the detailed gate: it allows
  // enabling when groupIds are present, a search is active, or the user is
  // unrestricted (via isUnrestricted flag).
  const hasUsersData = Boolean(usersData);
  const usersQueryEnabled = scopeReady;
  const usersInitialLoading =
    usersQueryEnabled &&
    (usersQuery.isPending || (!hasUsersData && usersQuery.isFetching));

  // Show the error only after the request has finished and no usable data exists.
  const showUsersError =
    usersQuery.isError && !usersQuery.isFetching && !hasUsersData;

  // Show the empty state only after a real request succeeds with no records.
  const showUsersEmpty =
    usersQuery.isSuccess && !usersQuery.isFetching && hasUsersData && filteredUsers.length === 0;

  // Derived pagination metadata from the API response.
  // Inline compact pagination uses 0-based apiCurrentPage, displays as 1-based.
  const usersTotalElements = usersData?.totalElements ?? 0;
  const usersTotalPages = Math.max(1, usersData?.totalPages ?? 1);
  const apiCurrentPage = usersData?.currentPage ?? 0;
  const isUsersRefetching = usersFetching && !usersInitialLoading;

  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();

  const createLicenseMutation = useCreateLicense();
  const updateLicenseMutation = useUpdateLicense();

  // Apply filters effect
  // Operate on draft state — changes are applied only on "Apply".
  const toggleDraftGroupSelection = useCallback((groupId: string) => {
    setDraftGroupIds((prev) => {
      if (prev.includes(groupId)) {
        return prev.filter((id) => id !== groupId);
      }
      return [...prev, groupId];
    });
  }, []);

  const toggleDraftProfileSelection = useCallback((profileId: string) => {
    setDraftProfileIds((prev) =>
      prev.includes(profileId)
        ? prev.filter((id) => id !== profileId)
        : [...prev, profileId]
    );
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const searchTerm = userSearchValue.trim();

      setUsersPage(0);
      setAppliedUserFilters((prev) => ({
        ...prev,
        search: searchTerm || undefined,
      }));
    }, 500); // Debounce search only

    return () => clearTimeout(timer);
  }, [userSearchValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const searchTerm = licenseHardwareSearch.trim();

      setUsersPage(0);
      setAppliedUserFilters((prev) => ({
        ...prev,
        hardwareId: searchTerm,
      }));
    }, 500); // Debounce search only

    return () => clearTimeout(timer);
  }, [licenseHardwareSearch]);

  const getUserGroupName = (groupKey: string) => {
    const group = availableGroupOptions.find(
      (g) => g.id === groupKey || g.name === groupKey
    );
    return group?.name || groupKey;
  };
  const formatLicenseDate = (date: string) => {
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? "—" : parsed.toISOString().split("T")[0];
  };
  // Full box backgrounds — no borders.
  // Expired = darker grey, Warning = amber, Available = white (default).
  // On selection: all get a full-colour background + ring.
  const getCellBackground = (date: string) => {
    const daysUntilExpiry = Math.ceil(
      (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilExpiry < 0) return "bg-neutral-300 dark:bg-neutral-700"; // expired — grey
    if (daysUntilExpiry < 30) return "bg-amber-50 dark:bg-amber-950"; // expiring — yellow
    return "bg-[#82EB60] dark:bg-[#82EB60]/80"; // active — green
  };
  const getSelectionBackground = (date: string) => {
    const daysUntilExpiry = Math.ceil(
      (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilExpiry < 0) return "bg-orange-400 dark:bg-orange-600 ring-orange-500"; // expired
    if (daysUntilExpiry < 30) return "bg-amber-50 dark:bg-amber-950 ring-amber-400"; // expiring
    return "bg-orange-400 dark:bg-orange-600 ring-orange-500"; // active — orange selection border
  };

  useEffect(() => {
    if (selectedUser) {
      setSelectedUser(users.find((user) => user.id === selectedUser.id));
    }
  }, [selectedUser, users]);

  const {
    highlightedId: assistantHighlightedUserId,
    notFoundMessage: assistantNotFoundMessage,
    dismissNotFound: dismissAssistantNotFound,
  } = useAssistantFocus({
    paramName: "userId",
    items: users,
    isLoading: usersQuery.isLoading,
    recordLabel: "user",
    onFocusRecord: (user) => {
      setSelectedUser(user);
    },
  });
  const handleEditLicense = (licenseWithUser: License) => {
    // Edit saves a license-only PUT /users built from the selected user's
    // licenses, so no full-user fetch is needed and the dialog opens at once.
    // Drop any in-flight Add License user fetch so it cannot overwrite this user.
    fullUserRequestRef.current += 1;
    setIsFullUserLoading(false);
    setCurrentUser(licenseWithUser.user as unknown as User);
    setEditingLicense(licenseWithUser);
    setLicenseDialogOpen(true);
  };
  const handleSaveLicense = async (license: any) => {
    if (!selectedUser) throw new Error("No user selected. Please select a user and try again.");

    try {
      if (editingLicense) {
        // License-only update: the backend (UserServiceImpl.updateUser) keeps
        // the user's own fields when email and group are absent, but deletes any
        // existing license missing from the list, so every current license is
        // sent. Each license is rebuilt from plain fields: the response graph
        // shares hardwareId / productProfile objects between licenses, and a
        // shared object would be serialized as a bare id string (HTTP 400).
        const licenses = selectedUser.licenses.map((existing) => {
          const source =
            Number(existing.id) === Number(license.id)
              ? {
                  ...existing,
                  profileRole: license.profileRole ?? existing.profileRole,
                  expirationDate: license.expirationDate,
                  maintenanceDate: license.maintenanceDate,
                }
              : existing;

          return {
            id: source.id,
            expirationDate: source.expirationDate,
            maintenanceDate: source.maintenanceDate,
            enabled: source.enabled,
            hardwareId: source.hardwareId
              ? {
                  id: source.hardwareId.id,
                  hardwareId:
                    source.hardwareId.hardwareIdString ?? source.hardwareId.hardwareId,
                  hardwareIdString:
                    source.hardwareId.hardwareIdString ?? source.hardwareId.hardwareId,
                  ...(source.hardwareId.details?.trim() ? { details: source.hardwareId.details.trim() } : {}),
                }
              : null,
            productProfile: source.productProfile
              ? { id: source.productProfile.id, name: source.productProfile.name }
              : null,
            profileRole: source.profileRole
              ? {
                  id: source.profileRole.id,
                  name: source.profileRole.name,
                  value: source.profileRole.value,
                }
              : null,
            user: { id: selectedUser.id },
          };
        });

        await updateUserMutation.mutateAsync({
          id: selectedUser.id,
          user: { id: selectedUser.id, licenses } as unknown as User,
        });
      } else {
        const normalizedHwId = (license.hardwareId?.hardwareIdString ?? license.hardwareId?.hardwareId ?? "").trim();
        if (!normalizedHwId) {
          throw new Error("Hardware ID must not be empty.");
        }
        if (!license.productProfile?.id || !license.profileRole?.id) {
          throw new Error("Profile and Role are required.");
        }

        // License-only update, same shape as the edit path: every current
        // license plus the new one (no id). The backend creates the license and,
        // for a new Hardware ID, the Hardware ID, and leaves the user's own
        // fields untouched. Plain objects only, so nothing walks the response
        // graph and the request is sent immediately.
        const existingLicenses = (selectedUser.licenses ?? []).map((existing) => ({
          id: existing.id,
          expirationDate: existing.expirationDate,
          maintenanceDate: existing.maintenanceDate,
          enabled: existing.enabled,
          hardwareId: existing.hardwareId
            ? {
                id: existing.hardwareId.id,
                hardwareId:
                  existing.hardwareId.hardwareIdString ?? existing.hardwareId.hardwareId,
                hardwareIdString:
                  existing.hardwareId.hardwareIdString ?? existing.hardwareId.hardwareId,
                ...(existing.hardwareId.details?.trim() ? { details: existing.hardwareId.details.trim() } : {}),
              }
            : null,
          productProfile: existing.productProfile
            ? { id: existing.productProfile.id, name: existing.productProfile.name }
            : null,
          profileRole: existing.profileRole
            ? {
                id: existing.profileRole.id,
                name: existing.profileRole.name,
                value: existing.profileRole.value,
              }
            : null,
          user: { id: selectedUser.id },
        }));

        // The backend serializes the value as "hardwareId" (getHardwareId);
        // "hardwareIdString" is kept too, as in the original payload.
        const hardwareIdRef: Record<string, unknown> = {
          hardwareId: normalizedHwId,
          hardwareIdString: normalizedHwId,
        };
        if (Number(license.hardwareId?.id) > 0) {
          hardwareIdRef.id = Number(license.hardwareId.id);
        }
        if (license.hardwareId?.details?.trim()) {
          hardwareIdRef.details = license.hardwareId.details.trim();
        }

        const newLicense = {
          expirationDate: license.expirationDate,
          maintenanceDate: license.maintenanceDate || license.expirationDate,
          enabled: true,
          hardwareId: hardwareIdRef,
          productProfile: {
            id: license.productProfile.id,
            name: license.productProfile.name,
          },
          profileRole: {
            id: license.profileRole.id,
            name: license.profileRole.name,
            value: license.profileRole.value,
          },
          user: { id: selectedUser.id },
        };

        await updateUserMutation.mutateAsync({
          id: selectedUser.id,
          user: {
            id: selectedUser.id,
            licenses: [...existingLicenses, newLicense],
          } as unknown as User,
        });
      }
      setLicenseDialogOpen(false);
      setCurrentUser(null);
      setEditingLicense(null);
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleDeleteLicense = async (user: User, license: License) => {
    const licenseId = Number(license.id);
    if (!licenseId || updateUserMutation.isPending) return;

    const remainingLicenses = (user.licenses ?? []).filter(
      (existingLicense) => Number(existingLicense.id) !== licenseId
    );

    if (remainingLicenses.length === (user.licenses ?? []).length) {
      toast({
        title: "Error",
        description: "License could not be identified for deletion.",
        variant: "destructive",
      });
      return;
    }

    const targetUserId = Number(user.id);

    setDeletingLicenseId(licenseId);

    try {
      // Delete the License via the focused backend endpoint — no User payload needed.
      await usersApi.deleteLicense(targetUserId, licenseId);

      // Patch cache: remove the deleted license from every cached users page.
      queryClient.setQueriesData(
        { queryKey: ["users"] },
        (oldData: any) => {
          if (!oldData || !Array.isArray(oldData.users)) {
            return oldData;
          }

          return {
            ...oldData,
            users: oldData.users.map((cachedUser: any) => {
              if (Number(cachedUser.id) !== targetUserId) {
                return cachedUser;
              }

              return {
                ...cachedUser,
                licenses: (cachedUser.licenses ?? []).filter(
                  (cachedLicense: any) =>
                    Number(cachedLicense.id) !== licenseId
                ),
              };
            }),
          };
        }
      );

      // Update selectedUser state if it matches the deleted-license user.
      setSelectedUser((current) => {
        if (!current || Number(current.id) !== targetUserId) {
          return current;
        }

        return {
          ...current,
          licenses: (current.licenses ?? []).filter(
            (cachedLicense) =>
              Number(cachedLicense.id) !== licenseId
          ),
        };
      });

      toast({
        title: "Success",
        description: "License deleted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to delete License.",
        variant: "destructive",
      });
    } finally {
      setDeletingLicenseId(null);
    }
  };

  const [togglingUserId, setTogglingUserId] = useState<number | null>(null);
  const [selectedLicenseIds, setSelectedLicenseIds] = useState<Set<number>>(
    () => new Set()
  );
  const [bulkUpdatingUserId, setBulkUpdatingUserId] = useState<number | null>(null);

  // Same rule as the old UI's toggleLicenseSelection: if any license in the
  // group is unselected, select them all; otherwise clear them all.
  const toggleLicenseSelection = (licenses: License[]) => {
    if (selectedUserDisabled) return;
    const ids = licenses.map((l) => Number(l.id));
    if (ids.length === 0) return;
    setSelectedLicenseIds((prev) => {
      const next = new Set(prev);
      const hasUnselected = ids.some((id) => !next.has(id));
      ids.forEach((id) => (hasUnselected ? next.add(id) : next.delete(id)));
      return next;
    });
  };

  const setLicenseSelection = (licenses: License[], selected: boolean) => {
    setSelectedLicenseIds((prev) => {
      const next = new Set(prev);
      licenses.forEach((l) =>
        selected ? next.add(Number(l.id)) : next.delete(Number(l.id))
      );
      return next;
    });
  };

  // Mirrors the old UI's prolongSelectedLicenses / prolongPeriodForSelectedLicenses:
  // changes the dates of the selected licenses of one user and sends the user's
  // licenses in a single license-only PUT /users (same payload shape as the
  // single-license edit). Unselected licenses are sent unchanged because the
  // backend deletes any license missing from the list.
  const handleBulkDateUpdate = async (user: User, update: BulkDateUpdate) => {
    if (selectedUserDisabled) return;
    const userId = Number(user.id);
    if (!userId || bulkUpdatingUserId !== null) return;

    const allLicenses = user.licenses ?? [];
    const targetCount = allLicenses.filter((l) =>
      selectedLicenseIds.has(Number(l.id))
    ).length;
    if (targetCount === 0) return;

    const licenses = allLicenses.map((existing) => {
      const isTarget = selectedLicenseIds.has(Number(existing.id));
      const expirationDate =
        isTarget && update.expiration
          ? applyDateChange(existing.expirationDate, update.expiration)
          : existing.expirationDate;
      const maintenanceDate =
        isTarget && update.maintenance
          ? applyDateChange(existing.maintenanceDate, update.maintenance)
          : existing.maintenanceDate;

      return {
        id: existing.id,
        expirationDate,
        maintenanceDate,
        enabled: existing.enabled,
        hardwareId: existing.hardwareId
          ? {
              id: existing.hardwareId.id,
              hardwareIdString:
                existing.hardwareId.hardwareIdString ?? existing.hardwareId.hardwareId,
              ...(existing.hardwareId.details?.trim() ? { details: existing.hardwareId.details.trim() } : {}),
            }
          : null,
        productProfile: existing.productProfile
          ? { id: existing.productProfile.id, name: existing.productProfile.name }
          : null,
        profileRole: existing.profileRole
          ? {
              id: existing.profileRole.id,
              name: existing.profileRole.name,
              value: existing.profileRole.value,
            }
          : null,
        user: { id: user.id },
      };
    });

    setBulkUpdatingUserId(userId);
    try {
      await updateUserMutation.mutateAsync({
        id: user.id,
        user: { id: user.id, licenses } as unknown as User,
        silent: true,
      });
      toast({
        title: "Success",
        description: `Dates updated for ${targetCount} license${targetCount === 1 ? "" : "s"}`,
      });
    } catch (error) {
      // Error toast handled by the mutation
    } finally {
      setBulkUpdatingUserId(null);
    }
  };

  // Mirrors the old UI's UserService.updateActiveState: flips `enabled` and
  // sends the whole user via PUT /users. The backend only applies `enabled`
  // on a full-user update, and drops licenses / hardware IDs that are missing
  // from the payload, so both are sent unchanged.
  // Local tracking of user enabled state so the card icon flips instantly
  // without waiting for the React Query cache refresh or network round-trip.
  const [toggledUserIds, setToggledUserIds] = useState<Set<number>>(new Set());

  // True when the selected user is disabled per the server record.
  // Blocks license modifications on the right panel for disabled users.
  // Uses the LIVE selectedUser state which is kept in sync with the query
  // cache by handleToggleUserEnabled and the React Query refetch cycle.
  const selectedUserDisabled =
    selectedUser != null && !(selectedUser.enabled ?? true);

  // Mirrors the old UI's UserService.updateActiveState: flips `enabled` and
  // sends the whole user via PUT /users. The backend only applies `enabled`
  // on a full-user update, and drops licenses / hardware IDs that are missing
  // from the payload, so both are sent unchanged.
  const handleToggleUserEnabled = async (user: User) => {
    const userId = Number(user.id);
    if (!userId || togglingUserId !== null) return;

    // Read the LIVE enabled state from the query cache, not the closure
    // variable (which may be stale after a previous optimistic update).
    const usersData = queryClient.getQueryData(usersQuery.queryKey) as
      | { users: User[] }
      | undefined;
    const cachedUser = usersData?.users?.find((u: any) => Number(u.id) === userId);
    const liveEnabled = cachedUser?.enabled ?? user.enabled ?? true;
    const nextEnabled = !liveEnabled;

    // Flip instantly in local state for immediate card feedback.
    setToggledUserIds((prev) => {
      const next = new Set(prev);
      if (nextEnabled) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });

    setSelectedUser((current) =>
      current && Number(current.id) === userId
        ? ({ ...current, enabled: nextEnabled } as User)
        : current
    );

    const payload = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      company: user.company,
      contact: user.contact,
      local: user.local,
      deliveryNote: user.deliveryNote,
      group: user.group,
      userName: user.userName ?? undefined,
      password: user.password ?? undefined,
      gdprConsent: user.gdprConsent,
      licenses: (user.licenses ?? []).map((existing) => ({
        id: existing.id,
        expirationDate: existing.expirationDate,
        maintenanceDate: existing.maintenanceDate,
        enabled: existing.enabled,
        hardwareId: existing.hardwareId
          ? {
              id: existing.hardwareId.id,
              hardwareId:
                existing.hardwareId.hardwareIdString ?? existing.hardwareId.hardwareId,
              hardwareIdString:
                existing.hardwareId.hardwareIdString ?? existing.hardwareId.hardwareId,
              ...(existing.hardwareId.details?.trim() ? { details: existing.hardwareId.details.trim() } : {}),
            }
          : null,
        productProfile: existing.productProfile
          ? { id: existing.productProfile.id, name: existing.productProfile.name }
          : null,
        profileRole: existing.profileRole
          ? {
              id: existing.profileRole.id,
              name: existing.profileRole.name,
              value: existing.profileRole.value,
            }
          : null,
        user: { id: user.id },
      })),
      hardwareIds: (user.hardwareIds ?? []).map((hw) => ({
        id: hw.id,
        hardwareId: hw.hardwareIdString ?? hw.hardwareId,
        hardwareIdString: hw.hardwareIdString ?? hw.hardwareId,
        details: hw.details ?? null,
      })),
      versionTime: user.versionTime ?? undefined,
      enabled: nextEnabled,
      clientId: user.clientId ?? "",
      securityToken: user.securityToken ?? null,
    } as User;

    setTogglingUserId(userId);
    try {
      await updateUserMutation.mutateAsync({
        id: user.id,
        user: payload,
        silent: true,
      });
      toast({
        title: "Success",
        description: `User ${nextEnabled ? "enabled" : "disabled"} successfully`,
      });
    } catch (error) {
      setToggledUserIds((prev) => {
        const next = new Set(prev);
        if (liveEnabled) {
          next.delete(userId);
        } else {
          next.add(userId);
        }
        return next;
      });
      setSelectedUser((current) =>
        current && Number(current.id) === userId
          ? ({ ...current, enabled: liveEnabled } as User)
          : current
      );
    } finally {
      setTogglingUserId(null);
    }
  };

const handleDeleteUser = async (user: User) => {
    const userId = Number(user.id);
    if (!userId || deleteUserMutation.isPending) return;

    setDeletingUserId(userId);

    try {
      await deleteUserMutation.mutateAsync(
        user?.uuid || userId
      );

      if (selectedUser && Number(selectedUser.id) === userId) {
        setSelectedUser(null);
      }
      await usersQuery.refetch();
    } catch (error) {
      // Error handled by mutation
    } finally {
      setDeletingUserId(null);
    }
  };


  // Extract a numeric group id from a Jackson-serialized Group reference.
  // The group may be a full object (with .id), or a @id string back-reference
  // produced by @JsonIdentityInfo deduplication. String references are
  // resolved by searching the allUsers list for a user whose group.id matches.
  const resolveGroupId = (groupRef: unknown, allUsers: any[]): number | undefined => {
    if (groupRef == null) return undefined;
    if (typeof groupRef === 'object' && typeof (groupRef as any).id === 'number') {
      return (groupRef as any).id;
    }
    // Jackson @id string back-reference: search all users for one whose group
    // property is a full object with a matching @id.
    if (typeof groupRef === 'string') {
      const userWithFullGroup = allUsers.find(
        (u: any) => typeof u.group === 'object' && u.group !== null && u.group['@id'] === groupRef
      );
      if (userWithFullGroup?.group?.id != null) {
        return userWithFullGroup.group.id;
      }
      // Fallback: try numeric id in the string itself (unlikely but safe)
      const numericMatch = groupRef.match(/^\d+$/);
      if (numericMatch) {
        return Number(groupRef);
      }
    }
    return undefined;
  };
  const handleSaveUser = async (user: any) => {
    if (editingUser) {
      // Detect GDPR-consent-only update to avoid sending the full User
      // entity graph (which triggers Hardware ID / License processing).
      // Normalize null/undefined to empty string for comparison since
      // the dialog payload trims all text fields.
      const nr = (v: unknown) => (v == null ? "" : v);
      const isGdprOnly =
        nr(editingUser.firstName) === nr(user.firstName) &&
        nr(editingUser.lastName) === nr(user.lastName) &&
        nr(editingUser.email) === nr(user.email) &&
        nr(editingUser.company) === nr(user.company) &&
        nr(editingUser.contact) === nr(user.contact) &&
        nr(editingUser.deliveryNote) === nr(user.deliveryNote) &&
        nr(editingUser.local) === nr(user.local) &&
        editingUser.group?.id === user.group?.id &&
        !isLicensePayloadChanged(user);

      if (isGdprOnly && user.gdprConsent) {
        // GDPR-consent-only path: dedicated focused endpoint.
        const submittedStatus = user.gdprConsent.status;
        const submittedComments = user.gdprConsent.comments ?? "";
        await usersApi.updateGdpr(
          editingUser.id,
          submittedStatus,
          submittedComments
        );

        // Build the updated user shape so local state stays in sync.
        const updatedEditingUser = {
          ...editingUser,
          gdprConsentStatus: submittedStatus,
          gdprConsentComments: submittedComments,
          gdprConsent: editingUser.gdprConsent
            ? { ...editingUser.gdprConsent, status: submittedStatus, comments: submittedComments }
            : { status: submittedStatus, comments: submittedComments },
        } as User;

        setEditingUser(updatedEditingUser);

        setSelectedUser((current) =>
          current && Number(current.id) === Number(updatedEditingUser.id)
            ? updatedEditingUser
            : current
        );

        // Refetch exactly the currently active users-list query so the
        // rendered cards and Edit User dialog see the authoritative server
        // response (gdprConsentStatus / gdprConsentComments).
        await usersQuery.refetch();

        toast({
          title: "Success",
          description: "GDPR Consent updated successfully",
        });
        return;
      }

      // Full User update path — GDPR changed alongside other fields,
      // or a non-GDPR change was detected.
      const originalGroupId = resolveGroupId(editingUser.group, users);
      const selectedGroupId = user.group?.id;
      const groupChanged =
        selectedGroupId != null &&
        Number(selectedGroupId) !== Number(originalGroupId);

      if (!groupChanged) {
        await updateUserMutation.mutateAsync({
          id: editingUser.id,
          user,
        });
        return;
      }

      // User Group changed. Preserve every other field of the dialog payload
      // and explicitly replace `group` with the selected persisted group.
      const selectedGroup = flattenedGroups.find(
        (group) => Number(group.id) === Number(selectedGroupId)
      );
      if (!selectedGroup || !Number.isFinite(Number(selectedGroup.id))) {
        throw new Error(
          "The selected User Group is not a valid persisted group. Please reselect it and try again."
        );
      }
      const newGroupId = Number(selectedGroup.id);
      const payload = {
        ...user,
        group: {
          id: newGroupId,
          name: selectedGroup.name,
          enabled: selectedGroup.enabled ?? true,
        },
      };

      await updateUserMutation.mutateAsync({
        id: editingUser.id,
        user: payload,
      });
      // Persist the group through the dedicated endpoint as well, since the
      // full-user PUT has not been persisting the group change.
      await usersApi.updateGroup(Number(editingUser.id), newGroupId);
      await usersQuery.refetch();
      toast({
        title: "Success",
        description: "User updated successfully",
      });
    } else {
      await createUserMutation.mutateAsync(user);
    }
  };

  /** Returns true when the license array in the payload differs from the editing user. */
  const isLicensePayloadChanged = (payload: any): boolean => {
    const origIds = (editingUser?.licenses ?? []).map((l: any) => l.id).sort().join(",");
    const newIds = (payload.licenses ?? []).map((l: any) => l.id).sort().join(",");
    return origIds !== newIds;
  };

  const handleApplyFilters = () => {
    // Commit all draft selections — User filters.
    const committedGroupIds = [...draftGroupIds];
    setSelectedGroupIds(committedGroupIds);
    setAppliedCompany(draftCompany.trim());
    setAppliedContactPerson(draftContactPerson.trim());
    setAppliedLanguage(draftLanguage.trim());
    setAppliedDeliveryNote(draftDeliveryNote.trim());

    // Commit License / Hardware filters.
    setSelectedLicenseProfileIds([...draftProfileIds]);
    const normalizedHardwareIds = licenseHardwareSearch
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    const hardwareIdFilter =
      normalizedHardwareIds.length > 0
        ? normalizedHardwareIds.join(",")
        : undefined;
    setLicenseHardwareSearch(
      normalizedHardwareIds.length > 0 ? normalizedHardwareIds.join(", ") : ""
    );

    setUsersPage(0);
    setAppliedUserFilters((prev) => ({
      ...prev,
      groupIds:
        committedGroupIds.length > 0
          ? committedGroupIds
          : undefined,
      hardwareId: hardwareIdFilter,
    }));
    setUnifiedFilterOpen(false);
  };

  const handleClearFilters = () => {
    // Clear all draft and committed state.
    setDraftGroupIds([]);
    setSelectedGroupIds([]);
    setDraftCompany("");
    setAppliedCompany("");
    setDraftContactPerson("");
    setAppliedContactPerson("");
    setDraftLanguage("");
    setAppliedLanguage("");
    setDraftDeliveryNote("");
    setAppliedDeliveryNote("");
    setDraftProfileIds([]);
    setSelectedLicenseProfileIds([]);
    setLicenseHardwareSearch("");
    setUsersPage(0);
    setAppliedUserFilters((prev) => ({
      ...prev,
      groupIds: undefined,
      hardwareId: undefined,
    }));
  };


  const getLicenseActionValidationMessage = (): string | null => {
    if (!selectedUser) {
      return "Select a License User to continue.";
    }
    if (
      !Array.isArray(selectedUser.licenses) ||
      selectedUser.licenses.length === 0
    ) {
      return "The selected user does not have any licenses.";
    }
    return null;
  };

  const handleDownloadLicenseFile = async () => {
    const validationMessage = getLicenseActionValidationMessage();
    if (validationMessage) {
      toast({
        title: "License User required",
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    const user = selectedUser;
    if (!user) {
      return;
    }

    setIsDownloadingLicense(true);
    try {
      const encryptedLicense = await licensesApi.getLicenseFile(user.email);

      const blob = new Blob([encryptedLicense], {
        type: "application/octet-stream",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `license_${user.email}.xml.bin`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      toast({
        title: "Download failed",
        description:
          "The license file could not be downloaded. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingLicense(false);
    }
  };

  const handleDownloadAesLicenseFile = async () => {
    const validationMessage = getLicenseActionValidationMessage();
    if (validationMessage) {
      toast({
        title: "License User required",
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    const user = selectedUser;
    if (!user) {
      return;
    }

    setIsDownloadingAesLicense(true);
    try {
      const aesLicense = await licensesApi.getAesEncryptedLicenseFile(user.email);

      const blob = new Blob([aesLicense], {
        type: "application/octet-stream",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `license_${user.email}.xml.bin`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      toast({
        title: "Download failed",
        description:
          "The AES encrypted license file could not be downloaded. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingAesLicense(false);
    }
  };

  const handleSendLicenseByEmail = async () => {
    const validationMessage = getLicenseActionValidationMessage();
    if (validationMessage) {
      toast({
        title: "License User required",
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    const user = selectedUser;
    if (!user) {
      return;
    }

    setIsSendingLicenseEmail(true);

    try {
      await licensesApi.sendLicenseFileByEmail(user.email);

      toast({
        title: "License file sent",
        description: `License file sent successfully to ${user.email}.`,
      });
    } catch (error) {
      toast({
        title: "Email failed",
        description:
          error instanceof Error
            ? error.message
            : "The license file could not be sent by email.",
        variant: "destructive",
      });
    } finally {
      setIsSendingLicenseEmail(false);
    }
  };

  return (
    <div className="flex flex-col min-h-0" style={{ height: "calc(100vh - 5rem)" }}>
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <h1 className="text-3xl font-bold text-foreground">
          User & License Hub
        </h1>
      </div>

      {assistantNotFoundMessage && (
        <div className="mt-3 flex-shrink-0">
          <AssistantFocusNotice
            message={assistantNotFoundMessage}
            onDismiss={dismissAssistantNotFound}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[30%_70%] gap-6 flex-1 min-h-0 mt-4">
        {/* Left Panel - Users — flex column: toolbar, scrollable cards, pagination */}
        <div className="flex flex-col min-h-0 min-w-0">
          {/* User Search */}
          <div className="relative flex-shrink-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black dark:text-white" />
            <Input
              placeholder="Search by Name or Email"
              value={userSearchValue}
              onChange={(e) => setUserSearchValue(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* User Filters and Add Button */}
          <div className="flex gap-2 justify-between flex-shrink-0 mt-4">
            <div className="flex gap-2">
              {/* Filter Button */}
              <Popover
                open={unifiedFilterOpen}
                onOpenChange={(nextOpen) => {
                  if (nextOpen) {
                    // Sync draft from committed filters when opening.
                    setDraftGroupIds([...selectedGroupIds]);
                    setDraftProfileIds([...selectedLicenseProfileIds]);
                    setDraftCompany(appliedCompany);
                    setDraftContactPerson(appliedContactPerson);
                    setDraftLanguage(appliedLanguage);
                    setDraftDeliveryNote(appliedDeliveryNote);
                  }
                  setUserGroupsDropdownOpen(false);
                  setProfileDropdownOpen(false);
                  setUnifiedFilterOpen(nextOpen);
                }}
              >
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                    {totalActiveFilterCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 h-5 min-w-5 rounded-full p-0 flex items-center justify-center text-xs"
                      >
                        {totalActiveFilterCount}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-72 p-0 flex flex-col max-h-[calc(100vh-12rem)] overflow-hidden"
                  align="start"
                  collisionPadding={16}
                  onPointerDown={(event) => {
                    // Outside click closes only the nested dropdowns.
                    if (
                      userGroupsDropdownOpen &&
                      !userGroupsDropdownRef.current?.contains(
                        event.target as Node
                      )
                    ) {
                      setUserGroupsDropdownOpen(false);
                    }
                    if (
                      profileDropdownOpen &&
                      !profileDropdownRef.current?.contains(
                        event.target as Node
                      )
                    ) {
                      setProfileDropdownOpen(false);
                    }
                  }}
                >
                  {/* Header stays visible */}
                  <div className="shrink-0 px-3 pt-3">
                    <h4 className="font-medium text-sm">Filters</h4>
                    <Separator className="mt-3" />
                  </div>

                  {/* Fields scroll vertically when the viewport is short */}
                  <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 py-3 space-y-3">
                    <div ref={userGroupsDropdownRef}>
                      <Label className="text-xs font-medium mb-1.5 block">
                        User Groups
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 w-full justify-between text-xs font-normal"
                        aria-expanded={userGroupsDropdownOpen}
                        onClick={() => setUserGroupsDropdownOpen((open) => !open)}
                      >
                        <span className="truncate">{draftGroupSummary}</span>
                        {userGroupsDropdownOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 opacity-70" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
                        )}
                      </Button>
                      {userGroupsDropdownOpen && (
                        <div className="mt-1.5">
                          <Command className="border border-input rounded-md">
                            <CommandInput placeholder="Search user group..." className="h-8 text-xs" />
                            <CommandList className="max-h-48">
                              <CommandEmpty>No user groups found.</CommandEmpty>
                              <CommandGroup>
                                {userGroupsLoading ? (
                                  <div className="flex justify-center py-4">
                                    <LoadingSpinner size="sm" />
                                  </div>
                                ) : (
                                  <>
                                    <CommandItem
                                      value="all"
                                      onSelect={() => setDraftGroupIds([])}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          draftGroupIds.length === 0
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      All Groups
                                    </CommandItem>
                                    {availableGroupOptions.map((group) => (
                                      <CommandItem
                                        key={group.id}
                                        value={`${group.name} ${group.id}`}
                                        onSelect={() =>
                                          toggleDraftGroupSelection(group.id)
                                        }
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            draftGroupIds.includes(group.id)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {group.name}
                                      </CommandItem>
                                    ))}
                                  </>
                                )}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </div>
                      )}
                    </div>
                    {/* ── License Profile filter ── */}
                    <div>
                      <Label className="text-xs font-medium mb-1.5 block">
                        Profiles
                      </Label>
                      <Popover
                        open={profileDropdownOpen}
                        onOpenChange={setProfileDropdownOpen}
                      >
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 w-full justify-between text-xs font-normal"
                          >
                            <span className="truncate">
                              {draftProfileIds.length === 0
                                ? "All Profiles"
                                : draftProfileIds.length === 1
                                ? profileOptions.find(
                                    (p) => p.id.toString() === draftProfileIds[0]
                                  )?.name ?? "1 selected"
                                : draftProfileIds.length + " selected"}
                            </span>
                            {profileDropdownOpen ? (
                              <ChevronUp className="h-4 w-4 shrink-0 opacity-70" />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-64 p-0"
                          align="start"
                          side="bottom"
                          sideOffset={4}
                        >
                          <Command>
                            <CommandInput
                              placeholder="Search profile..."
                              className="h-8 text-xs"
                            />
                            <CommandList className="max-h-48">
                              <CommandEmpty>No profiles found.</CommandEmpty>
                              <CommandGroup>
                                <CommandItem
                                  value="all"
                                  onSelect={() => setDraftProfileIds([])}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      draftProfileIds.length === 0
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  All Profiles
                                </CommandItem>
                                {profileOptions.map((profile) => (
                                  <CommandItem
                                    key={profile.id}
                                    value={profile.name}
                                    onSelect={() =>
                                      toggleDraftProfileSelection(
                                        profile.id.toString()
                                      )
                                    }
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        draftProfileIds.includes(
                                          profile.id.toString()
                                        )
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    {profile.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>


                    <div>
                      <Label
                        htmlFor="user-filter-company"
                        className="text-xs font-medium mb-1.5 block"
                      >
                        Company
                      </Label>
                      <Input
                        id="user-filter-company"
                        value={draftCompany}
                        onChange={(e) => setDraftCompany(e.target.value)}
                        placeholder="Search company..."
                        className="h-8 text-xs"
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="user-filter-contact"
                        className="text-xs font-medium mb-1.5 block"
                      >
                        Contact Person
                      </Label>
                      <Input
                        id="user-filter-contact"
                        value={draftContactPerson}
                        onChange={(e) => setDraftContactPerson(e.target.value)}
                        placeholder="Search contact person..."
                        className="h-8 text-xs"
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-medium mb-1.5 block">
                        Language
                      </Label>
                      <Select
                        value={draftLanguage || "all"}
                        onValueChange={(value) =>
                          setDraftLanguage(value === "all" ? "" : value)
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="All Languages" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Languages</SelectItem>
                          {languageOptions.map((language) => (
                            <SelectItem key={language} value={language}>
                              {language}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label
                        htmlFor="user-filter-delivery-note"
                        className="text-xs font-medium mb-1.5 block"
                      >
                        Delivery Note
                      </Label>
                      <Input
                        id="user-filter-delivery-note"
                        value={draftDeliveryNote}
                        onChange={(e) => setDraftDeliveryNote(e.target.value)}
                        placeholder="Search delivery note..."
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  {/* Sticky footer: always visible */}
                  <div className="sticky bottom-0 shrink-0 border-t bg-popover px-3 py-2 flex items-center justify-between">
                    {/* Clear removes all User filters. */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={handleClearFilters}
                    >
                      Clear
                    </Button>
                    <div className="flex gap-2">
                      {/* Cancel discards draft changes (re-synced on next open). */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => {
                          setUserGroupsDropdownOpen(false);
                          setProfileDropdownOpen(false);
                          setUnifiedFilterOpen(false);
                        }}
                      >
                        Cancel
                      </Button>
                      {/* Apply commits the draft filters and resets to the first page. */}
                      <Button
                        size="sm"
                        className="h-7 text-xs"
                        onClick={handleApplyFilters}
                        disabled={isUsersRefetching}
                      >
                        {isUsersRefetching ? (
                          <LoadingSpinner size="sm" className="mr-1.5" />
                        ) : null}
                        Apply
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Add User Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    onClick={() => setUserDialogOpen(true)}
                    disabled={
                      createUserMutation.isPending ||
                      scopeCompletelyEmpty ||
                      scopeProfilesOnly
                    }
                  >
                    {createUserMutation.isPending ? (
                      <LoadingSpinner size="sm" className="mr-2" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Add User
                  </Button>
                </span>
              </TooltipTrigger>
              {(scopeCompletelyEmpty || scopeProfilesOnly) && (
                <TooltipContent>
                  <p>No User Groups are assigned to your account.</p>
                </TooltipContent>
              )}
            </Tooltip>
          </div>

          {/* User Cards */}
          <div
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden mt-4 space-y-3 pr-2 relative"
          >
            {/* Scope loading — show spinner while waiting for group IDs */}
            {scopeLoading && (
              <div className="flex flex-col items-center justify-center py-12">
                <LoadingSpinner size="md" />
                <p className="mt-3 text-sm text-black dark:text-white">
                  Loading User Groups...
                </p>
              </div>
            )}

            {/* Scope error — show error + retry, keep page shell */}
            {!scopeLoading && scopeError && (
              <div className="flex flex-col items-center justify-center py-12 text-destructive">
                <p className="text-sm font-medium">
                  Failed to load User Groups
                </p>
                <p className="text-xs text-black dark:text-white mt-1">
                  Reload the page to try again.
                </p>
              </div>
            )}

            {/* Empty scope — no groups, cannot drive Users query */}
            {!scopeLoading && !scopeError && (scopeCompletelyEmpty || scopeProfilesOnly) && (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <p className="text-base font-semibold text-black dark:text-white">
                  No User Groups assigned
                </p>
                <p className="text-sm text-black dark:text-white mt-2 max-w-md">
                  No User Groups are assigned to your account. Contact your
                  administrator to request access.
                </p>
              </div>
            )}

            {/* Scope ready — show user skeletons, then cards when data arrives */}
            {scopeReady && (
              <>
                {usersInitialLoading ? (
                /* E. Users query loading (scope ready, query enabled) */
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-lg border bg-card p-4 animate-pulse">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 space-y-2">
                          <div className="h-4 w-3/4 rounded bg-muted" />
                          <div className="h-3 w-1/2 rounded bg-muted" />
                          <div className="h-3 w-2/5 rounded bg-muted" />
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <div className="flex gap-1">
                            <div className="h-8 w-8 rounded bg-muted" />
                            <div className="h-8 w-8 rounded bg-muted" />
                          </div>
                          <div className="h-5 w-14 rounded-full bg-muted" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : showUsersError ? (
                <div className="flex flex-col items-center justify-center py-12 text-destructive">
                  <p className="text-sm font-medium">Failed to load users</p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={() => usersQuery.refetch()}>
                    Retry
                  </Button>
                </div>
              ) : showUsersEmpty ? (
                <div className="text-center py-12 text-black dark:text-white">
                  No users found
                </div>
              ) : (
                <>
                  {isUsersRefetching && (
                    <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                      <LoadingSpinner size="md" />
                    </div>
                  )}
                  {filteredUsers.map((user) => {
                    const userDisabled = toggledUserIds.has(Number(user.id))
                      ? true
                      : !(user.enabled ?? true);
                    return (
                    <Card
                      key={user.id}
                      data-assistant-id={user.id}
                      tabIndex={Number(user.id) === assistantHighlightedUserId ? -1 : undefined}
                      className={cn(
                        "hover:shadow-md transition-all cursor-pointer",
                        userDisabled && "opacity-60",
                        (selectedUser?.id === user.id ||
                          Number(user.id) === assistantHighlightedUserId) &&
                          "ring-2 ring-primary shadow-md",
                        Number(user.id) === assistantHighlightedUserId &&
                          "bg-primary/5"
                      )}
                      onClick={() => {
                        if (userDisabled) return;
                        setSelectedUser(
                          selectedUser?.id === user.id ? null : user
                        );
                      }}
                    >
                      <CardContent className="p-4 w-full">
                        <div className="grid grid-cols-3">
                          <div className="w-full col-span-2">
                            <div className="flex items-center gap-1 min-w-0">
                              <div onClick={(e) => e.stopPropagation()}>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className={cn(
                                        "h-7 w-7 p-0 shrink-0",
                                        userDisabled
                                          ? "text-destructive hover:text-destructive"
                                          : "text-green-600 hover:text-green-600"
                                      )}
                                      onClick={() => handleToggleUserEnabled(user)}
                                      disabled={togglingUserId === Number(user.id)}
                                      aria-label={
                                        userDisabled ? "Enable user" : "Disable user"
                                      }
                                    >
                                      {togglingUserId === Number(user.id) ? (
                                        <LoadingSpinner size="sm" />
                                      ) : userDisabled ? (
                                        <X className="h-4 w-4" />
                                      ) : (
                                        <Check className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {userDisabled ? "Enable user" : "Disable user"}
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <h3 className="font-semibold text-foreground truncate">
                                    {user.firstName} {user.lastName}
                                  </h3>
                                </TooltipTrigger>
                                <TooltipContent>
                                  {user.firstName} {user.lastName}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <p className="text-sm text-black dark:text-white w-full truncate">
                                  {user.email}
                                </p>
                              </TooltipTrigger>
                              <TooltipContent> {user.email}</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <p className="text-xs text-black dark:text-white mt-1 truncate">
                                  Group: {getUserGroupName(user.group.name)}
                                </p>
                              </TooltipTrigger>
                              <TooltipContent>
                                {" "}
                                Group: {getUserGroupName(user.group.name)}
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <p className="text-xs text-black dark:text-white mt-1 truncate">
                                  Delivery Note: {user.deliveryNote?.trim() || "-"}
                                </p>
                              </TooltipTrigger>
                              <TooltipContent>
                                Delivery Note: {user.deliveryNote?.trim() || "-"}
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <div className="flex flex-col items-center gap-2">
                            <div
                              className="flex gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  setEditingUser(user);
                                  setUserDialogOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => setUserToDelete(user)}
                                disabled={deletingUserId === user.id}
                                aria-label={deletingUserId === user.id ? "Deleting user" : "Delete user"}
                              >
                                {deletingUserId === user.id ? (
                                  <LoadingSpinner size="sm" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                            <Badge variant="secondary">
                              {user.licenses.length}{" "}
                              {user.licenses.length === 1
                                ? "License"
                                : "Licenses"}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                  })}
                </>
              )}
            </>
            )}
          </div>

          {/* Pagination */}
          {usersTotalElements > 0 && (() => {
            const startItem = apiCurrentPage * usersPageSize + 1;
            const endItem = Math.min((apiCurrentPage + 1) * usersPageSize, usersTotalElements);
            return (
              <div className="flex-shrink-0 w-full border-t border-border bg-background px-3 py-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap text-xs text-black dark:text-white">
                    Showing {startItem}–{endItem} of {usersTotalElements}
                  </span>
                  <div className="flex items-center gap-1.5 whitespace-nowrap">
                    <span className="text-xs text-black dark:text-white">Rows per page:</span>
                    <Select
                      value={usersPageSize.toString()}
                      onValueChange={(v) => { setUsersPageSize(Number(v)); setUsersPage(0); }}
                    >
                      <SelectTrigger className="w-16 h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => setUsersPage(Math.max(0, apiCurrentPage - 1))}
                    disabled={apiCurrentPage === 0}
                  >
                    <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                    Previous
                  </Button>
                  <span className="whitespace-nowrap text-xs text-black dark:text-white">
                    Page {apiCurrentPage + 1} of {usersTotalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => setUsersPage(Math.min(usersTotalPages - 1, apiCurrentPage + 1))}
                    disabled={apiCurrentPage >= usersTotalPages - 1}
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Right Panel - Licenses */}
        <div className="flex flex-col min-h-0 min-w-0">
          {/* License Header */}

          {/* License Search */}
          <div className="relative flex-shrink-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black dark:text-white" />
            <Input
              placeholder="Search by Hardware ID (comma separated)"
              value={licenseHardwareSearch}
              onChange={(e) => setLicenseHardwareSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* License Filters, Sort, and Add Button */}
          <div className="flex gap-2 justify-between flex-shrink-0 mt-4">
            <div className="flex gap-2">
              {/* Filter Button */}

              {/* Sort Button */}
              {/* <Popover open={sortPopoverOpen} onOpenChange={setSortPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <ArrowUpDown className="h-4 w-4" />
                    Sort:{" "}
                    {licenseSortBy === "expiration"
                      ? "Expiration"
                      : "Maintenance"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-4" align="start">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-3">Sort By</h4>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Button
                        variant={
                          licenseSortBy === "expiration" ? "secondary" : "ghost"
                        }
                        className="w-full justify-start"
                        onClick={() => {
                          setLicenseSortBy("expiration");
                          setSortPopoverOpen(false);
                        }}
                      >
                        Expiration Date
                      </Button>
                      <Button
                        variant={
                          licenseSortBy === "maintenance"
                            ? "secondary"
                            : "ghost"
                        }
                        className="w-full justify-start"
                        onClick={() => {
                          setLicenseSortBy("maintenance");
                          setSortPopoverOpen(false);
                        }}
                      >
                        Maintenance Date
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover> */}
            </div>

            <div className="flex items-center gap-2">
              {/* Download icon button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleDownloadLicenseFile}
                      disabled={isDownloadingLicense}
                      aria-disabled={
                        !selectedUser ||
                        !Array.isArray(selectedUser.licenses) ||
                        selectedUser.licenses.length === 0 ||
                        isDownloadingLicense
                      }
                      aria-label="Download license file"
                      className={
                        !selectedUser ||
                        !Array.isArray(selectedUser.licenses) ||
                        selectedUser.licenses.length === 0
                          ? "cursor-not-allowed opacity-50"
                          : ""
                      }
                    >
                      {isDownloadingLicense ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isDownloadingLicense
                      ? "Downloading license file..."
                      : !selectedUser
                      ? "Select a License User to continue"
                      : "Download license file"}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* Download AES encrypted license icon button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleDownloadAesLicenseFile}
                      disabled={isDownloadingAesLicense}
                      aria-disabled={
                        !selectedUser ||
                        !Array.isArray(selectedUser.licenses) ||
                        selectedUser.licenses.length === 0 ||
                        isDownloadingAesLicense
                      }
                      aria-label="Download AES Enc License"
                      className={
                        !selectedUser ||
                        !Array.isArray(selectedUser.licenses) ||
                        selectedUser.licenses.length === 0
                          ? "cursor-not-allowed opacity-50"
                          : ""
                      }
                    >
                      {isDownloadingAesLicense ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isDownloadingAesLicense
                      ? "Downloading AES Enc License..."
                      : !selectedUser
                      ? "Select a License User to continue"
                      : "Download AES Enc License"}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* Send Email icon button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleSendLicenseByEmail}
                      disabled={isSendingLicenseEmail}
                      aria-disabled={
                        !selectedUser ||
                        !Array.isArray(selectedUser.licenses) ||
                        selectedUser.licenses.length === 0 ||
                        isSendingLicenseEmail
                      }
                      aria-label="Send license file by email"
                      className={
                        !selectedUser ||
                        !Array.isArray(selectedUser.licenses) ||
                        selectedUser.licenses.length === 0
                          ? "cursor-not-allowed opacity-50"
                          : ""
                      }
                    >
                      {isSendingLicenseEmail ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isSendingLicenseEmail
                      ? "Sending license file..."
                      : !selectedUser
                      ? "Select a License User to continue"
                      : "Send license file by email"}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* Add License Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      onClick={() => {
                        if (!selectedUser) return;
                        // Open the dialog right away with the lightweight user; the full
                        // User (password etc., needed only to save) loads in the background
                        // and the dialog's Save stays disabled until it arrives.
                        const requestId = ++fullUserRequestRef.current;
                        setCurrentUser(selectedUser as unknown as User);
                        setIsFullUserLoading(true);
                        setEditingLicense(null);
                        setLicenseDialogOpen(true);
                        fullUserPromiseRef.current = usersApi
                          .getById(String(selectedUser.id))
                          .then((fullUser) => {
                            if (fullUserRequestRef.current === requestId) {
                              setCurrentUser(fullUser);
                            }
                            return fullUser;
                          })
                          .catch(() => {
                            // Keep the lightweight user, as before.
                            return null;
                          })
                          .finally(() => {
                            if (fullUserRequestRef.current === requestId) {
                              setIsFullUserLoading(false);
                            }
                          });
                      }}
                      disabled={!selectedUser || selectedUserDisabled || createLicenseMutation.isPending || scopeGroupsOnly}
                    >
                      {createLicenseMutation.isPending ? (
                        <LoadingSpinner size="sm" className="mr-2" />
                      ) : (
                        <Plus className="h-4 w-4 mr-2" />
                      )}
                      Add License
                    </Button>
                  </span>
                </TooltipTrigger>
                {!selectedUser && (
                  <TooltipContent>
                    <p>Select a user from the left panel to add a license</p>
                  </TooltipContent>
                )}
                {selectedUserDisabled && (
                  <TooltipContent>
                    <p>This user is disabled. Enable the user to modify licenses.</p>
                  </TooltipContent>
                )}
                {selectedUser && !selectedUserDisabled && scopeGroupsOnly && (
                  <TooltipContent>
                    <p>No Product Profiles are assigned to your account.</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </div>
          </div>

          {/* License Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 flex-1 min-h-0 overflow-y-auto overflow-x-hidden mt-4 pr-2 relative content-start items-start auto-rows-min">
            {/* Scope loading — licenses depend on scope for profile options */}
            {scopeLoading && (
              <div className="col-span-full flex flex-col items-center justify-center py-12">
                <LoadingSpinner size="md" />
                <p className="mt-3 text-sm text-black dark:text-white">
                  Loading User Groups...
                </p>
              </div>
            )}

            {/* Scope error */}
            {!scopeLoading && scopeError && (
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-destructive">
                <p className="text-sm font-medium">
                  Failed to load User Groups
                </p>
              </div>
            )}

            {/* Empty scope — no groups and/or no profiles */}
            {!scopeLoading && !scopeError && (scopeCompletelyEmpty || scopeProfilesOnly) && (
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-center px-4">
                <p className="text-base font-semibold text-black dark:text-white">
                  No User Groups assigned
                </p>
                <p className="text-sm text-black dark:text-white mt-2 max-w-md">
                  No User Groups are assigned to your account. Contact your
                  administrator to request access.
                </p>
              </div>
            )}

            {/* Groups exist but profiles are empty */}
            {!scopeLoading && !scopeError && scopeGroupsOnly && (
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm font-medium text-black dark:text-white">
                  No Product Profiles are assigned to your account.
                </p>
              </div>
            )}

            {/* Scope ready — show license skeletons, then license cards */}
            {scopeReady && !scopeGroupsOnly && (
              <>
                {usersInitialLoading ? (
                  <div className="col-span-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="rounded-lg border bg-card p-4 animate-pulse">
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <div className="space-y-1.5">
                              <div className="h-3 w-10 rounded bg-muted" />
                              <div className="h-4 w-24 rounded bg-muted" />
                            </div>
                            <div className="flex gap-1">
                              <div className="h-8 w-8 rounded bg-muted" />
                              <div className="h-8 w-8 rounded bg-muted" />
                            </div>
                          </div>
                          <div>
                            <div className="h-3 w-8 rounded bg-muted mb-1" />
                            <div className="h-4 w-16 rounded bg-muted" />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <div className="h-3 w-16 rounded bg-muted mb-1" />
                              <div className="h-4 w-20 rounded bg-muted" />
                            </div>
                            <div>
                              <div className="h-3 w-14 rounded bg-muted mb-1" />
                              <div className="h-4 w-20 rounded bg-muted" />
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <div className="h-5 w-16 rounded-full bg-muted" />
                          </div>
                          <div className="space-y-1">
                            <div className="h-3 w-14 rounded bg-muted" />
                            <div className="h-4 w-28 rounded bg-muted" />
                            <div className="h-3 w-20 rounded bg-muted" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : showUsersError ? (
                  <div className="col-span-full flex flex-col items-center justify-center py-12 text-destructive">
                    <p className="text-sm font-medium">Failed to load users</p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={() => usersQuery.refetch()}>
                      Retry
                    </Button>
                  </div>
                ) : showUsersEmpty || visibleLicenseEntries.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-black dark:text-white">
                    No licenses found
                  </div>
                ) : (
                  <>
                    {isUsersRefetching && (
                      <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                        <LoadingSpinner size="md" />
                      </div>
                    )}
                {licenseMatrices.map(({ user, columns, rows, allLicenses }) => (
                  <Fragment key={user.id}>
                  <Card className="col-span-full min-w-0 overflow-hidden">
                    <CardContent className="p-3 min-w-0">
                      {/* User header */}
                      <div className="flex flex-wrap items-baseline gap-x-2 mb-2">
                        <span className="font-semibold text-foreground">
                          {user.firstName} {user.lastName}
                        </span>
                        <span className="text-xs text-muted-foreground break-all">
                          ({user.email})
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {getUserGroupName(user.group?.name)}
                        </Badge>
                      </div>

                      {rows.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-2">
                          No licenses for this user
                        </p>
                      ) : (
                        <>
                        <div className={cn(
                          selectedUserDisabled && "opacity-50"
                        )}>
                          <BulkLicenseDateToolbar
                            selectedCount={
                              allLicenses.filter((l) =>
                                selectedLicenseIds.has(Number(l.id))
                              ).length
                            }
                            totalCount={allLicenses.length}
                            isApplying={bulkUpdatingUserId === Number(user.id)}
                            onSelectAll={() => setLicenseSelection(allLicenses, true)}
                            onClearSelection={() => setLicenseSelection(allLicenses, false)}
                            onApply={(update) => handleBulkDateUpdate(user, update)}
                          />
                        </div>
                        <div className={cn(
                        "overflow-x-auto",
                        selectedUserDisabled && "opacity-50"
                      )}>
                          <table className="w-full border-separate border-spacing-1 text-xs">
                            <thead>
                              <tr>
                                <th
                                  className="text-left font-medium text-muted-foreground px-2 py-1 w-[16.4rem] max-w-[16.4rem] whitespace-normal break-words cursor-pointer select-none"
                                  title="Click to select all licenses"
                                  onClick={() => toggleLicenseSelection(allLicenses)}
                                >
                                  Hardware ID / Profile
                                </th>
                                {columns.map((col, colIdx) => (
                                  <th
                                    key={col.key}
                                    className="text-left font-semibold bg-primary text-primary-foreground rounded px-2 py-1 whitespace-nowrap cursor-pointer select-none"
                                    title={`Profile: ${col.label} (click to select its licenses)`}
                                    onClick={() =>
                                      toggleLicenseSelection(
                                        rows.flatMap((r) => r.cells[colIdx])
                                      )
                                    }
                                  >
                                    {col.label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map((row) => (
                                <tr key={row.hwId}>
                                  <th
                                    className="text-left font-semibold bg-primary text-primary-foreground rounded px-2 py-1 w-[16.4rem] max-w-[16.4rem] whitespace-normal break-words align-middle cursor-pointer select-none"
                                    title={`Hardware ID: ${row.hwLabel} (click to select its licenses)`}
                                    onClick={() =>
                                      toggleLicenseSelection(row.cells.flat())
                                    }
                                  >
                                    <span className="inline-flex items-center gap-1">
                                      <Laptop className="h-3.5 w-3.5" />
                                      {row.hwLabel}
                                    </span>
                                    {row.hwDetails && (
                                      <span
                                        className="block text-[10px] font-normal text-primary-foreground/70 mt-0.5"
                                        title={row.hwDetails}
                                      >
                                        {row.hwDetails}
                                      </span>
                                    )}
                                  </th>
                                  {row.cells.map((cellLicenses, idx) => (
                                    <td
                                      key={columns[idx].key}
                                      className="align-top p-0 min-w-[10rem]"
                                    >
                                      {cellLicenses.length === 0 ? (
                                        <div className="h-full min-h-[3.25rem] rounded bg-muted/30" />
                                      ) : (
                                        <div className="flex flex-col gap-1">
                                          {cellLicenses.map((license) => (
                                            <div
                                              key={license.id}
                                              className={cn(
                                                "cursor-pointer rounded px-2 py-1",
                                                getCellBackground(license.expirationDate) || "bg-card",
                                                selectedLicenseIds.has(Number(license.id))
                                                  ? getSelectionBackground(license.expirationDate) + " ring-2"
                                                  : ""
                                              )}
                                              onClick={() => toggleLicenseSelection([license])}
                                            >
                                              <div className="flex items-center justify-between gap-1">
                                                <span
                                                  className="font-semibold truncate"
                                                  title={`User role: ${license.profileRole?.name ?? ""}`}
                                                >
                                                  {license.profileRole?.name ?? "—"}
                                                </span>
                                                <span
                                                  className="flex shrink-0"
                                                  onClick={(e) => e.stopPropagation()}
                                                >
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0"
                                                    onClick={() => handleEditLicense(license)}
                                                    disabled={updateLicenseMutation.isPending}
                                                    aria-label="Edit license"
                                                  >
                                                    <Edit className="h-3.5 w-3.5" />
                                                  </Button>
                                                  <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                                    onClick={() => setLicenseToDelete({ user, license })}
                                                    disabled={deletingLicenseId === license.id}
                                                    aria-label={deletingLicenseId === license.id ? "Deleting license" : "Delete license"}
                                                  >
                                                    {deletingLicenseId === license.id ? (
                                                      <LoadingSpinner size="sm" />
                                                    ) : (
                                                      <Trash2 className="h-3.5 w-3.5" />
                                                    )}
                                                  </Button>
                                                </span>
                                              </div>
                                              <div
                                                className="flex items-center gap-1 whitespace-nowrap"
                                                title="Expiration date"
                                              >
                                                <Hourglass className="h-3 w-3" />
                                                {formatLicenseDate(license.expirationDate)}
                                              </div>
                                              <div
                                                className="flex items-center gap-1 whitespace-nowrap"
                                                title="Maintenance date"
                                              >
                                                <Wrench className="h-3 w-3" />
                                                {formatLicenseDate(license.maintenanceDate)}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                  </Fragment>
                ))}
              </>
            )}
            </>
          )}
          </div>
        </div>
      </div>

      <LicenseDialog
        open={licenseDialogOpen}
        profiles={profileOptions}
        onOpenChange={(open) => {
          if (!open) {
            fullUserRequestRef.current += 1;
            setIsFullUserLoading(false);
          }
          setLicenseDialogOpen(open);
        }}
        license={editingLicense}
                onSave={handleSaveLicense}
        user={currentUser}
        isSaving={updateUserMutation.isPending}
      />

      {/* Dialogs */}

      <UserDialog
        open={userDialogOpen}
        onOpenChange={(open) => {
          setUserDialogOpen(open);
          if (!open) setEditingUser(null);
        }}
        user={editingUser}
        availableGroups={flattenedGroups}
        onSave={handleSaveUser}
      />

      <AlertDialog
        open={userToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setUserToDelete(null);
        }}
      >
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader className="space-y-2">
            <AlertDialogTitle>Delete user?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete
              {userToDelete
                ? ` ${userToDelete.firstName} ${userToDelete.lastName}`
                : ""}
              {userToDelete?.email
                ? ` (${userToDelete.email})`
                : ""}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (userToDelete) {
                  void handleDeleteUser(userToDelete);
                }
                setUserToDelete(null);
              }}
            >
              Yes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={licenseToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setLicenseToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete license?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the license
              {licenseToDelete?.license.productProfile?.name
                ? ` "${licenseToDelete.license.productProfile.name}"`
                : ""}
              {licenseToDelete?.license.profileRole?.name
                ? ` (${licenseToDelete.license.profileRole.name})`
                : ""}
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (licenseToDelete) {
                  void handleDeleteLicense(
                    licenseToDelete.user,
                    licenseToDelete.license
                  );
                }
                setLicenseToDelete(null);
              }}
            >
              Yes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
