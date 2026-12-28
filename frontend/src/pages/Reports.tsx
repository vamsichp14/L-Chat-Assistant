import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  FileText,
  Layers3,
  Loader2,
  RotateCcw,
  Search,
  Settings2,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { toast } from "@/hooks/use-toast";
import { useAccountScopeUserGroupsSummary } from "@/hooks/useAccountScopeUserGroups";
import { useAccountScopeProfilesSummary } from "@/hooks/useAccountScopeProfiles";
import { useSystemUsers } from "@/hooks/useSystemUsers";
import { useAuthStore } from "@/stores/authStore";
import { hasAdminRole } from "@/lib/authRoles";
import {
  useDebouncedValue,
  useDeletedFloatingConfigurationsDataset,
  useDeletedFloatingLicensesDataset,
  useDeletedStandardLicensesDataset,
  useFilteredStandardLicensesReport,
  useFloatingConfigurationsDataset,
  useFloatingLicensesDataset,
  useHardwareIdSearch,
  useStandardLicensesReport,
} from "@/hooks/useReports";
import { reportsApi } from "@/services/api/reports";
import type {
  DeletedFloatingConfigurationReportFilters,
  DeletedFloatingConfigurationReportItem,
  DeletedFloatingLicenseReportFilters,
  DeletedFloatingLicenseReportItem,
  DeletedLicenseReportFilters,
  DeletedStandardLicenseReportItem,
  FloatingConfigurationReportFilters,
  FloatingConfigurationReportItem,
  FloatingLicenseReportFilters,
  HardwareIdSearchItem,
  ReportGroupFilter,
  ReportProfileFilter,
  ReportRoleFilter,
  StandardLicenseReportFilters,
  StandardLicenseReportItem,
} from "@/services/api/reports";
import { cn } from "@/lib/utils";

type ReportCategory =
  | "standard-licenses"
  | "floating-licenses"
  | "floating-configurations";

type StandardLicenseMode = "standard" | "deleted";
type FloatingLicenseMode = "active" | "deleted";
type FloatingConfigMode = "active" | "deleted";

interface SelectedHardwareId {
  id: number;
  value: string;
}

interface SelectedSystemUser {
  id: number;
  displayName: string;
  userName: string;
}

interface StandardLicenseDisplayRow {
  key: string;
  group: string | null;
  profile: string | null;
  role: string | null;
  email: string | null;
  hardwareId: string | null;
  expirationDate: string | null;
  maintenanceDate: string | null;
  deletedOn: string | null;
}

const EMPTY_FLOATING_ACTIVE_FILTERS: FloatingLicenseReportFilters = {
  productProfile: [],
  profileRole: [],
  feature: [],
  featureVersion: [],
  createdDate: null,
  email: null,
  expirationDate: null,
  hardwareId: [],
};

const EMPTY_FLOATING_DELETED_FILTERS: DeletedFloatingLicenseReportFilters = {
  email: null,
  hardwareId: null,
  expirationDate: null,
  deletionDate: null,
};

const EMPTY_STANDARD_REPORT_FILTERS: StandardLicenseReportFilters = {
  group: [],
  productProfile: [],
  profileRole: [],
  feature: [],
  featureVersion: [],
  systemUser: null,
  email: null,
  hardwareId: [],
  expirationDate: null,
  maintenanceDate: null,
  createdDate: null,
  modifiedDate: null,
};

const formatCount = (value: number): string => value.toLocaleString();

const displayText = (value: string | null | undefined): string => {
  if (!value || value.trim() === "" || value.trim().toLowerCase() === "undefined") {
    return "-";
  }
  return value;
};

const formatReportDate = (value: string | null | undefined): string => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatExportDate = (value: string | null | undefined): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
};

const toIsoDate = (value: string): string | null => {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

/** Normalise a raw Hardware ID value for exact comparison. */
const normalizeHardwareId = (value: unknown): string =>
  String(value ?? "").trim();

/**
 * Returns true when the Standard Active applied filter object has at least one
 * active restriction. Used by individual-X removal handlers to decide whether
 * to set appliedStandardFilters to null (no remaining filters) or to the
 * pruned object.
 */
function hasAnyAppliedStandardFilter(f: import("@/services/api/reports").StandardLicenseReportFilters): boolean {
  return !!(
    f.email ||
    (f.hardwareId as unknown[]).length > 0 ||
    f.group.length > 0 ||
    f.productProfile.length > 0 ||
    f.profileRole.length > 0 ||
    f.expirationDate ||
    f.maintenanceDate ||
    f.createdDate ||
    f.modifiedDate
  );
}

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

// ── Floating License row mappers ────────────────────────────────────────────
// Active and Deleted use DIFFERENT legacy response contracts, so each is mapped
// to a shared display row with its own field names. Both preserve nulls for the
// neutral fallback and produce a stable key (Deleted uses its id when present;
// Active builds one from available values with the index as the final tie-break).
interface FloatingLicenseDisplayRow {
  key: string;
  productProfile: string | null;
  profileRole: string | null;
  email: string | null;
  hardwareId: string | null;
  feature: string | null;
  expirationDate: string | null;
  createdDate: string | null;
  deletedOn: string | null;
}

function mapActiveFloatingLicenseRow(
  item: import("@/services/api/reports").FloatingLicenseReportItem,
  index: number
): FloatingLicenseDisplayRow {
  const v = item as Record<string, unknown>;
  const hardwareId = asNullableString(v.hardwareId);
  const email = asNullableString(v.email);
  const productProfile = asNullableString(v.productProfile);
  const keyBase = hardwareId ?? email ?? productProfile ?? "row";
  return {
    key: `active-floating-${keyBase}-${index}`,
    productProfile,
    profileRole: asNullableString(v.profileRole),
    email,
    hardwareId,
    feature: asNullableString(v.feature),
    expirationDate: asNullableString(v.expirationDate),
    createdDate: asNullableString(v.createdDate),
    deletedOn: asNullableString(v.deletedOn),
  };
}

function mapDeletedFloatingLicenseRow(
  item: import("@/services/api/reports").DeletedFloatingLicenseReportItem,
  index: number
): FloatingLicenseDisplayRow {
  const hardwareId = asNullableString(item.hardwareId);
  const email = asNullableString(item.userEmail ?? item.email);
  const productProfile = asNullableString(item.productProfileName);
  const keyBase =
    String(item.id ?? "") ||
    (hardwareId ?? email ?? productProfile ?? "row");
  return {
    key: `deleted-floating-${keyBase}-${index}`,
    productProfile,
    profileRole: asNullableString(item.profileRoleName),
    email,
    hardwareId,
    feature: asNullableString(item.featureName),
    expirationDate: asNullableString(item.expiringOn),
    createdDate: asNullableString(item.createdOn),
    deletedOn: asNullableString(item.deletedOn),
  };
}

// ── Floating Configuration row mappers ──────────────────────────────────────
// Active and Deleted Floating Configurations use DIFFERENT response contracts,
// so each is normalized into a shared display model. Null / "0" / "false"
// string values are preserved and only converted for display.
interface FloatingConfigurationDisplayRow {
  key: string;
  groupName: string | null;
  productProfileName: string | null;
  profileRoleName: string | null;
  createdBy: string | null;
  deletedBy: string | null;
  numberOfLicenses: string | null;
  numberOfOccupiedLicenses: string | null;
  maxCheckoutTimeInHours: string | null;
  availableForCheckout: unknown;
  featureName: string | null;
  featureVersion: string | null;
  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
}

function mapActiveFloatingConfigurationRow(
  item: import("@/services/api/reports").FloatingConfigurationReportItem,
  index: number
): FloatingConfigurationDisplayRow {
  const groupName = asNullableString(item.group);
  const productProfileName = asNullableString(item.productProfile);
  const profileRoleName = asNullableString(item.profileRole);
  const createdBy = asNullableString(item.systemUser);
  const keyBase =
    [groupName, productProfileName, profileRoleName, createdBy, asNullableString(item.createdDate)]
      .filter(Boolean)
      .join("|") || "row";
  return {
    key: `active-config-${keyBase}-${index}`,
    groupName,
    productProfileName,
    profileRoleName,
    createdBy,
    deletedBy: asNullableString(item.deletedBy),
    numberOfLicenses: null,
    numberOfOccupiedLicenses: asNullableString(item.numberOfOccupiedLicenses) ?? "0",
    maxCheckoutTimeInHours: null,
    availableForCheckout: item.availableForCheckout,
    featureName: asNullableString(item.feature),
    featureVersion: asNullableString(item.featureVersion),
    expirationDate: asNullableString(item.expirationDate),
    maintenanceDate: asNullableString(item.maintenanceDate),
    createdDate: asNullableString(item.createdDate),
    modifiedDate: asNullableString(item.modifiedDate),
  };
}

function mapDeletedFloatingConfigurationRow(
  item: import("@/services/api/reports").DeletedFloatingConfigurationReportItem,
  index: number
): FloatingConfigurationDisplayRow {
  const keyBase =
    String(item.id ?? "") ||
    `${String(item.floatingLicenseConfigId ?? "")}-${String(item.versionId ?? "")}` ||
    (item.groupName ?? item.productProfileName ?? "row");
  return {
    key: `deleted-config-${keyBase}-${index}`,
    groupName: asNullableString(item.groupName),
    productProfileName: asNullableString(item.productProfileName),
    profileRoleName: asNullableString(item.profileRoleName),
    createdBy: asNullableString(item.createdBy),
    deletedBy: asNullableString(item.deletedBy),
    numberOfLicenses: asNullableString(item.numberOfLicenses) ?? "0",
    numberOfOccupiedLicenses: asNullableString(item.numberOfOccupiedLicenses) ?? "0",
    maxCheckoutTimeInHours: asNullableString(item.maxCheckoutTimeInHours) ?? "0",
    availableForCheckout: item.availableForCheckout,
    featureName: asNullableString(item.featureName),
    featureVersion: asNullableString(item.featureVersion),
    expirationDate: asNullableString(item.expirationDate),
    maintenanceDate: asNullableString(item.maintenanceDate),
    createdDate: asNullableString(item.createdDate),
    modifiedDate: asNullableString(item.modifiedDate),
  };
}

const Reports = () => {
  // ── Role detection ────────────────────────────────────────────────────────
  const roles = useAuthStore((s) => s.roles);
  const isMainAdmin = hasAdminRole(roles);

  // ── Category & Standard Licenses state ───────────────────────────────────
  const [activeCategory, setActiveCategory] = useState<ReportCategory>("standard-licenses");
  const [standardLicenseMode, setStandardLicenseMode] = useState<StandardLicenseMode>("standard");
  const [quickFiltersOpen, setQuickFiltersOpen] = useState(false);

  const [emailFilter, setEmailFilter] = useState("");
  const [hardwareIdSearch, setHardwareIdSearch] = useState("");
  const [selectedHardwareIds, setSelectedHardwareIds] = useState<SelectedHardwareId[]>([]);
  const [hardwarePopoverOpen, setHardwarePopoverOpen] = useState(false);

  const [expirationDateFilter, setExpirationDateFilter] = useState("");
  const [maintenanceDateFilter, setMaintenanceDateFilter] = useState("");

  const [selectedReportGroups, setSelectedReportGroups] = useState<ReportGroupFilter[]>([]);
  const [selectedReportProfiles, setSelectedReportProfiles] = useState<ReportProfileFilter[]>([]);
  const [selectedReportRoles, setSelectedReportRoles] = useState<ReportRoleFilter[]>([]);
  const [groupSearch, setGroupSearch] = useState("");
  const [profileSearch, setProfileSearch] = useState("");
  const [roleSearch, setRoleSearch] = useState("");
  const [groupPopoverOpen, setGroupPopoverOpen] = useState(false);
  const [profilePopoverOpen, setProfilePopoverOpen] = useState(false);
  const [rolePopoverOpen, setRolePopoverOpen] = useState(false);
  const [createdDateFilter, setCreatedDateFilter] = useState("");
  const [modifiedDateFilter, setModifiedDateFilter] = useState("");

  const [appliedStandardFilters, setAppliedStandardFilters] = useState<StandardLicenseReportFilters | null>(null);
  const [appliedDeletedFilters, setAppliedDeletedFilters] = useState<DeletedLicenseReportFilters | null>(null);

  const expirationDateRef = useRef<HTMLInputElement>(null);
  const maintenanceDateRef = useRef<HTMLInputElement>(null);
  const createdDateRef = useRef<HTMLInputElement>(null);
  const modifiedDateRef = useRef<HTMLInputElement>(null);

  // Free-text Standard email filter is applied after a short debounce.
  const debouncedStandardEmail = useDebouncedValue(emailFilter);

  // ── Reference data — account-scoped for all roles ───────────────────────
  const { data: accountGroupsData = [] } = useAccountScopeUserGroupsSummary();
  const { data: accountProfilesData = [] } = useAccountScopeProfilesSummary();

  // Unified group/profile options for filter pickers
  const groupOptions = useMemo(() => {
    return accountGroupsData.map((g) => ({
      "@id": String(g.id),
      id: g.id,
      name: g.name,
      comment: null,
      parent: null,
      children: [],
      floatingLicenseConfigs: [],
      enabled: true,
      isCustomerConfig: false,
    }));
  }, [accountGroupsData]);

  const profileOptions = useMemo(() => {
    return accountProfilesData.map((p) => ({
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
    }));
  }, [accountProfilesData]);

  // ── Mandatory approval scope for Standard Active (Super User only) ────────
  // Derived from account-scoped data — rebuilt when the scope response arrives.
  // Contains all assigned Group IDs, Profile IDs, and all Role IDs that
  // belong to assigned Profiles. Main Admin: always null (uses existing flow).
  const mandatoryStandardScope = useMemo((): StandardLicenseReportFilters | null => {
    if (isMainAdmin) return null;

    const scopeGroups: ReportGroupFilter[] = accountGroupsData.map((g) => ({
      id: g.id,
      name: g.name,
      comment: null,
    }));

    const scopeProfiles: ReportProfileFilter[] = accountProfilesData.map((p) => ({
      id: p.id,
      name: p.name,
    }));

    const scopeRoles: ReportRoleFilter[] = accountProfilesData.flatMap((p) =>
      (p.profileRoles ?? []).map((r) => ({
        id: r.id,
        name: r.name,
        productProfileId: p.id,
      }))
    );

    return {
      ...EMPTY_STANDARD_REPORT_FILTERS,
      group: scopeGroups,
      productProfile: scopeProfiles,
      profileRole: scopeRoles,
    };
  }, [isMainAdmin, accountGroupsData, accountProfilesData]);

  // ── Effective Standard Active filters for query and export ──────────────
  // Admin: optional filters only (or null → unfiltered GET).
  // Super User: mandatory scope always present; intersected with any optional
  //             user selections. Never null — POST always sent.
  const effectiveStandardFilters = useMemo((): StandardLicenseReportFilters | null => {
    if (isMainAdmin) return appliedStandardFilters;
    if (!mandatoryStandardScope) return null;

    const optional = appliedStandardFilters;

    // Intersect optional Group/Profile/Role selections with assigned scope.
    const scopeGroupIds = new Set(mandatoryStandardScope.group.map((g) => g.id));
    const scopeProfileIds = new Set(mandatoryStandardScope.productProfile.map((p) => p.id));
    const scopeRoleIds = new Set(mandatoryStandardScope.profileRole.map((r) => r.id));

    const effectiveGroups =
      optional?.group?.length
        ? optional.group.filter((g) => scopeGroupIds.has(g.id))
        : mandatoryStandardScope.group;

    const effectiveProfiles =
      optional?.productProfile?.length
        ? optional.productProfile.filter((p) => scopeProfileIds.has(p.id))
        : mandatoryStandardScope.productProfile;

    const effectiveRoles =
      optional?.profileRole?.length
        ? optional.profileRole.filter((r) => scopeRoleIds.has(r.id))
        : mandatoryStandardScope.profileRole;

    return {
      ...mandatoryStandardScope,
      group: effectiveGroups,
      productProfile: effectiveProfiles,
      profileRole: effectiveRoles,
      email: optional?.email ?? null,
      hardwareId: optional?.hardwareId ?? [],
      expirationDate: optional?.expirationDate ?? null,
      maintenanceDate: optional?.maintenanceDate ?? null,
      createdDate: optional?.createdDate ?? null,
      modifiedDate: optional?.modifiedDate ?? null,
    };
  }, [isMainAdmin, mandatoryStandardScope, appliedStandardFilters]);

  const availableReportRoles = useMemo(() => {
    const selectedProfileIds = new Set(selectedReportProfiles.map((p) => p.id));
    return profileOptions.flatMap((profile) =>
      selectedProfileIds.has(profile.id) ? (profile.profileRoles ?? []) : []
    );
  }, [profileOptions, selectedReportProfiles]);

  useEffect(() => {
    const selectedProfileIds = new Set(selectedReportProfiles.map((p) => p.id));
    setSelectedReportRoles((current) =>
      current.filter((role) => selectedProfileIds.has(role.productProfileId))
    );
  }, [selectedReportProfiles]);

  const handleClearFilters = () => {
    setEmailFilter("");
    setSelectedHardwareIds([]);
    setHardwareIdSearch("");
    setHardwarePopoverOpen(false);
    setExpirationDateFilter("");
    setMaintenanceDateFilter("");
    setSelectedReportGroups([]);
    setSelectedReportProfiles([]);
    setSelectedReportRoles([]);
    setGroupSearch("");
    setProfileSearch("");
    setRoleSearch("");
    setGroupPopoverOpen(false);
    setProfilePopoverOpen(false);
    setRolePopoverOpen(false);
    setCreatedDateFilter("");
    setModifiedDateFilter("");
    setAppliedDeletedFilters(null);
    // Reset optional applied filters to null.
    // Super User: effectiveStandardFilters will still contain mandatory scope.
    // Admin: null triggers the unfiltered GET /report/allstandardlicenses.
    setAppliedStandardFilters(null);
  };

  // ── Automatic Standard Licenses filtering ───────────────────────────────
  // Applied filters are derived reactively from the draft inputs. Free-text
  // email is debounced; select and date filters apply immediately. Reaching
  // this effect sets the applied object (or null when nothing is active), so
  // the query-key change triggers exactly one request and resets to page 0.
  useEffect(() => {
    const next: StandardLicenseReportFilters = {
      ...EMPTY_STANDARD_REPORT_FILTERS,
      group: selectedReportGroups,
      productProfile: selectedReportProfiles,
      profileRole: selectedReportRoles,
      email: debouncedStandardEmail || null,
      hardwareId: selectedHardwareIds.map((item) => ({
        id: item.id,
        hardwareIdString: item.value,
      })),
      expirationDate: toIsoDate(expirationDateFilter),
      maintenanceDate: toIsoDate(maintenanceDateFilter),
      createdDate: toIsoDate(createdDateFilter),
      modifiedDate: toIsoDate(modifiedDateFilter),
    };
    setAppliedStandardFilters(hasAnyAppliedStandardFilter(next) ? next : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedReportGroups,
    selectedReportProfiles,
    selectedReportRoles,
    debouncedStandardEmail,
    selectedHardwareIds,
    expirationDateFilter,
    maintenanceDateFilter,
    createdDateFilter,
    modifiedDateFilter,
  ]);

  useEffect(() => {
    const next: DeletedLicenseReportFilters = {
      email: debouncedStandardEmail || null,
      hardwareId: selectedHardwareIds[0]?.value ?? null,
      expirationDate: toIsoDate(expirationDateFilter),
      deletionDate: toIsoDate(maintenanceDateFilter),
    };
    const hasAny =
      next.email !== null ||
      next.hardwareId !== null ||
      next.expirationDate !== null ||
      next.deletionDate !== null;
    setAppliedDeletedFilters(hasAny ? next : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedStandardEmail,
    selectedHardwareIds,
    expirationDateFilter,
    maintenanceDateFilter,
  ]);

  // Hardware ID search
  const {
    data: hardwareIdSearchResults,
    isFetching: hardwareSearchIsFetching,
    isError: hardwareSearchIsError,
  } = useHardwareIdSearch(hardwareIdSearch);
  const hardwareSearchResults: HardwareIdSearchItem[] = hardwareIdSearchResults ?? [];

  // ── Floating Licenses state ───────────────────────────────────────────────
  const [floatingLicenseMode, setFloatingLicenseMode] = useState<FloatingLicenseMode>("active");
  const [floatingQuickFiltersOpen, setFloatingQuickFiltersOpen] = useState(false);

  const [floatingEmailFilter, setFloatingEmailFilter] = useState("");
  const [floatingExpirationDateFilter, setFloatingExpirationDateFilter] = useState("");
  const [floatingCreatedDateFilter, setFloatingCreatedDateFilter] = useState("");

  // Free-text Floating email filter is applied after a short debounce.
  const debouncedFloatingEmail = useDebouncedValue(floatingEmailFilter);

  const [selectedFloatingHardwareIds, setSelectedFloatingHardwareIds] = useState<SelectedHardwareId[]>([]);
  const [floatingHardwareIdSearch, setFloatingHardwareIdSearch] = useState("");
  const [floatingHardwarePopoverOpen, setFloatingHardwarePopoverOpen] = useState(false);

  // Floating License Hardware ID search — must follow the state declarations above
  const {
    data: floatingHardwareIdSearchResults,
    isFetching: floatingHardwareSearchIsFetching,
    isError: floatingHardwareSearchIsError,
  } = useHardwareIdSearch(floatingHardwareIdSearch);
  const floatingHardwareSearchResults: HardwareIdSearchItem[] = floatingHardwareIdSearchResults ?? [];

  const [selectedFloatingProfiles, setSelectedFloatingProfiles] = useState<ReportProfileFilter[]>([]);
  const [selectedFloatingRoles, setSelectedFloatingRoles] = useState<ReportRoleFilter[]>([]);
  const [floatingProfileSearch, setFloatingProfileSearch] = useState("");
  const [floatingRoleSearch, setFloatingRoleSearch] = useState("");
  const [floatingProfilePopoverOpen, setFloatingProfilePopoverOpen] = useState(false);
  const [floatingRolePopoverOpen, setFloatingRolePopoverOpen] = useState(false);

  const floatingExpirationDateRef = useRef<HTMLInputElement>(null);
  const floatingCreatedDateRef = useRef<HTMLInputElement>(null);

  const availableFloatingRoles = useMemo(() => {
    const selectedProfileIds = new Set(selectedFloatingProfiles.map((p) => p.id));
    return profileOptions.flatMap((profile) =>
      selectedProfileIds.has(profile.id) ? (profile.profileRoles ?? []) : []
    );
  }, [profileOptions, selectedFloatingProfiles]);

  useEffect(() => {
    const selectedProfileIds = new Set(selectedFloatingProfiles.map((p) => p.id));
    setSelectedFloatingRoles((current) =>
      current.filter((role) => selectedProfileIds.has(role.productProfileId))
    );
  }, [selectedFloatingProfiles]);

  const [appliedFloatingFilters, setAppliedFloatingFilters] = useState<FloatingLicenseReportFilters | null>(null);
  const [appliedDeletedFloatingFilters, setAppliedDeletedFloatingFilters] = useState<DeletedFloatingLicenseReportFilters | null>(null);

  useEffect(() => {
    const next: FloatingLicenseReportFilters = {
      productProfile: selectedFloatingProfiles,
      profileRole: selectedFloatingRoles,
      feature: [],
      featureVersion: [],
      createdDate: toIsoDate(floatingCreatedDateFilter),
      email: debouncedFloatingEmail || null,
      expirationDate: toIsoDate(floatingExpirationDateFilter),
      hardwareId: selectedFloatingHardwareIds.map((item) => ({
        id: item.id,
        hardwareIdString: item.value,
      })),
    };
    const hasAny =
      next.email !== null ||
      next.hardwareId.length > 0 ||
      next.expirationDate !== null ||
      next.createdDate !== null ||
      next.productProfile.length > 0 ||
      next.profileRole.length > 0;
    setAppliedFloatingFilters(hasAny ? next : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedFloatingProfiles,
    selectedFloatingRoles,
    debouncedFloatingEmail,
    selectedFloatingHardwareIds,
    floatingExpirationDateFilter,
    floatingCreatedDateFilter,
  ]);

  useEffect(() => {
    const next: DeletedFloatingLicenseReportFilters = {
      email: null,
      hardwareId: selectedFloatingHardwareIds[0]?.value ?? null,
      expirationDate: toIsoDate(floatingExpirationDateFilter),
      deletionDate: toIsoDate(floatingCreatedDateFilter),
    };
    const hasAny =
      next.hardwareId !== null ||
      next.expirationDate !== null ||
      next.deletionDate !== null;
    setAppliedDeletedFloatingFilters(hasAny ? next : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedFloatingHardwareIds,
    floatingExpirationDateFilter,
    floatingCreatedDateFilter,
  ]);

  const handleClearFloatingFilters = () => {
    setFloatingEmailFilter("");
    setFloatingExpirationDateFilter("");
    setFloatingCreatedDateFilter("");
    setSelectedFloatingHardwareIds([]);
    setFloatingHardwareIdSearch("");
    setFloatingHardwarePopoverOpen(false);
    setSelectedFloatingProfiles([]);
    setSelectedFloatingRoles([]);
    setFloatingProfileSearch("");
    setFloatingRoleSearch("");
    setFloatingProfilePopoverOpen(false);
    setFloatingRolePopoverOpen(false);
    setAppliedFloatingFilters(null);
    setAppliedDeletedFloatingFilters(null);
  };

  // ── Floating Configurations state ─────────────────────────────────────────
  const [floatingConfigMode, setFloatingConfigMode] = useState<FloatingConfigMode>("active");
  const [floatingConfigQuickFiltersOpen, setFloatingConfigQuickFiltersOpen] = useState(false);

  const [selectedFloatingConfigUsers, setSelectedFloatingConfigUsers] = useState<SelectedSystemUser[]>([]);
  const [floatingConfigUserSearch, setFloatingConfigUserSearch] = useState("");
  const [floatingConfigUserPopoverOpen, setFloatingConfigUserPopoverOpen] = useState(false);

  const [floatingConfigExpirationDate, setFloatingConfigExpirationDate] = useState("");
  const [floatingConfigMaintenanceDate, setFloatingConfigMaintenanceDate] = useState("");
  const floatingConfigExpirationDateRef = useRef<HTMLInputElement>(null);
  const floatingConfigMaintenanceDateRef = useRef<HTMLInputElement>(null);

  const [deletedConfigDeletedBy, setDeletedConfigDeletedBy] = useState("");
  const [deletedConfigCreatedBy, setDeletedConfigCreatedBy] = useState("");
  const [deletedConfigGroupName, setDeletedConfigGroupName] = useState("");

  // Free-text Deleted Config fields are applied after a short debounce.
  const debouncedDeletedConfigDeletedBy = useDebouncedValue(deletedConfigDeletedBy);
  const debouncedDeletedConfigCreatedBy = useDebouncedValue(deletedConfigCreatedBy);
  const debouncedDeletedConfigGroupName = useDebouncedValue(deletedConfigGroupName);

  const [selectedFloatingConfigGroups, setSelectedFloatingConfigGroups] = useState<ReportGroupFilter[]>([]);
  const [selectedFloatingConfigProfiles, setSelectedFloatingConfigProfiles] = useState<ReportProfileFilter[]>([]);
  const [selectedFloatingConfigRoles, setSelectedFloatingConfigRoles] = useState<ReportRoleFilter[]>([]);
  const [floatingConfigGroupSearch, setFloatingConfigGroupSearch] = useState("");
  const [floatingConfigProfileSearch, setFloatingConfigProfileSearch] = useState("");
  const [floatingConfigRoleSearch, setFloatingConfigRoleSearch] = useState("");
  const [floatingConfigGroupPopoverOpen, setFloatingConfigGroupPopoverOpen] = useState(false);
  const [floatingConfigProfilePopoverOpen, setFloatingConfigProfilePopoverOpen] = useState(false);
  const [floatingConfigRolePopoverOpen, setFloatingConfigRolePopoverOpen] = useState(false);

  const [floatingConfigCreatedDate, setFloatingConfigCreatedDate] = useState("");
  const [floatingConfigModifiedDate, setFloatingConfigModifiedDate] = useState("");
  const floatingConfigCreatedDateRef = useRef<HTMLInputElement>(null);
  const floatingConfigModifiedDateRef = useRef<HTMLInputElement>(null);

  const [appliedFloatingConfigFilters, setAppliedFloatingConfigFilters] = useState<FloatingConfigurationReportFilters | null>(null);
  const [appliedDeletedConfigFilters, setAppliedDeletedConfigFilters] = useState<DeletedFloatingConfigurationReportFilters | null>(null);

  const availableFloatingConfigRoles = useMemo(() => {
    const selectedProfileIds = new Set(selectedFloatingConfigProfiles.map((p) => p.id));
    return profileOptions.flatMap((profile) =>
      selectedProfileIds.has(profile.id) ? (profile.profileRoles ?? []) : []
    );
  }, [profileOptions, selectedFloatingConfigProfiles]);

  useEffect(() => {
    const selectedProfileIds = new Set(selectedFloatingConfigProfiles.map((p) => p.id));
    setSelectedFloatingConfigRoles((current) =>
      current.filter((role) => selectedProfileIds.has(role.productProfileId))
    );
  }, [selectedFloatingConfigProfiles]);

  // GET /sysusers is Admin-only — guard prevents 403 for Super Users.
  // Floating Configurations system-user filter is an Admin-only picker.
  const {
    data: systemUsersData = [],
    isLoading: systemUsersLoading,
    isError: systemUsersIsError,
  } = useSystemUsers({ enabled: isMainAdmin });

  const floatingConfigSystemUserOptions = useMemo(() => {
    const search = floatingConfigUserSearch.trim().toLowerCase();
    return systemUsersData
      .filter((user): user is typeof user & { id: number } => typeof user.id === "number")
      .map((user) => {
        const userName = user.userName?.trim() ?? "";
        const displayName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || userName;
        return { id: user.id, userName, displayName };
      })
      .filter((user) => user.displayName.length > 0)
      .filter((user) => {
        if (!search) return true;
        return (
          user.displayName.toLowerCase().includes(search) ||
          user.userName.toLowerCase().includes(search)
        );
      });
  }, [systemUsersData, floatingConfigUserSearch]);

  const handleToggleFloatingConfigUser = (user: SelectedSystemUser) => {
    setSelectedFloatingConfigUsers((current) => {
      const isSelected = current.some((item) => item.id === user.id);
      return isSelected
        ? current.filter((item) => item.id !== user.id)
        : [...current, user];
    });
  };

  useEffect(() => {
    const next: FloatingConfigurationReportFilters = {
      group: selectedFloatingConfigGroups,
      productProfile: selectedFloatingConfigProfiles,
      profileRole: selectedFloatingConfigRoles,
      feature: [],
      featureVersion: [],
      systemUser: selectedFloatingConfigUsers.map((user) => ({ id: user.id })),
      expirationDate: toIsoDate(floatingConfigExpirationDate),
      maintenanceDate: toIsoDate(floatingConfigMaintenanceDate),
      createdDate: toIsoDate(floatingConfigCreatedDate),
      modifiedDate: toIsoDate(floatingConfigModifiedDate),
      availableForCheckout: false,
    };
    const hasAny =
      next.group.length > 0 ||
      next.productProfile.length > 0 ||
      next.profileRole.length > 0 ||
      next.systemUser.length > 0 ||
      next.expirationDate !== null ||
      next.maintenanceDate !== null ||
      next.createdDate !== null ||
      next.modifiedDate !== null;
    setAppliedFloatingConfigFilters(hasAny ? next : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedFloatingConfigGroups,
    selectedFloatingConfigProfiles,
    selectedFloatingConfigRoles,
    selectedFloatingConfigUsers,
    floatingConfigExpirationDate,
    floatingConfigMaintenanceDate,
    floatingConfigCreatedDate,
    floatingConfigModifiedDate,
  ]);

  useEffect(() => {
    const next: DeletedFloatingConfigurationReportFilters = {
      deletedBy: debouncedDeletedConfigDeletedBy || null,
      createdBy: debouncedDeletedConfigCreatedBy || null,
      groupName: debouncedDeletedConfigGroupName || null,
    };
    const hasAny =
      next.deletedBy !== null ||
      next.createdBy !== null ||
      next.groupName !== null;
    setAppliedDeletedConfigFilters(hasAny ? next : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedDeletedConfigDeletedBy,
    debouncedDeletedConfigCreatedBy,
    debouncedDeletedConfigGroupName,
  ]);

  const handleClearFloatingConfigFilters = () => {
    setSelectedFloatingConfigUsers([]);
    setFloatingConfigUserSearch("");
    setFloatingConfigUserPopoverOpen(false);
    setFloatingConfigExpirationDate("");
    setFloatingConfigMaintenanceDate("");
    setSelectedFloatingConfigGroups([]);
    setSelectedFloatingConfigProfiles([]);
    setSelectedFloatingConfigRoles([]);
    setFloatingConfigGroupSearch("");
    setFloatingConfigProfileSearch("");
    setFloatingConfigRoleSearch("");
    setFloatingConfigGroupPopoverOpen(false);
    setFloatingConfigProfilePopoverOpen(false);
    setFloatingConfigRolePopoverOpen(false);
    setFloatingConfigCreatedDate("");
    setFloatingConfigModifiedDate("");
    setAppliedFloatingConfigFilters(null);
    setDeletedConfigDeletedBy("");
    setDeletedConfigCreatedBy("");
    setDeletedConfigGroupName("");
    setAppliedDeletedConfigFilters(null);
  };

  // ── Data hooks ────────────────────────────────────────────────────────────

  // Standard Licenses
  // Admin: unfiltered GET /report/allstandardlicenses when no filters applied.
  // Super User: always POST /report/standardlicenses with mandatory scope (never unfiltered).
  const standardReport = useStandardLicensesReport({
    size: 20,
    enabled:
      isMainAdmin &&
      activeCategory === "standard-licenses" &&
      standardLicenseMode === "standard",
  });
  const filteredStandardReport = useFilteredStandardLicensesReport(
    effectiveStandardFilters,
    {
      size: 20,
      enabled:
        activeCategory === "standard-licenses" &&
        standardLicenseMode === "standard" &&
        // Super User: enabled whenever effectiveStandardFilters is non-null (scope loaded).
        // Admin: only when the user has explicitly applied filters.
        effectiveStandardFilters !== null,
    }
  );
  // Deleted Standard Licenses is permanently bound to GET /report/allstandarddeleted.
  // The complete dataset is fetched once through that endpoint and filtered
  // client-side; POST /report/deletedlicenses is never used. Local pagination
  // reveals the current visible window (50/page by default).
    // -- Pagination state --
  const DEFAULT_PAGE_SIZE = 20;
  const [standardPage, setStandardPage] = useState(0);
  const [deletedPage, setDeletedPage] = useState(0);
  const [floatingPage, setFloatingPage] = useState(0);
  const [deletedFloatingPage, setDeletedFloatingPage] = useState(0);
  const [configActivePage, setConfigActivePage] = useState(0);
  const [configDeletedPage, setConfigDeletedPage] = useState(0);
  const deletedStandardDataset = useDeletedStandardLicensesDataset({
    enabled:
      activeCategory === "standard-licenses" &&
      standardLicenseMode === "deleted",
  });
  const deletedDataset: DeletedStandardLicenseReportItem[] =
    deletedStandardDataset.data ?? [];

  // Client-side filtering over the complete legacy Deleted dataset.
  const filteredDeletedDataset: DeletedStandardLicenseReportItem[] = useMemo(() => {
    const f = appliedDeletedFilters;
    if (!f) return deletedDataset;
    return deletedDataset.filter((row) => {
      if (f.email && !(row.email ?? "").toLowerCase().includes(f.email.toLowerCase())) return false;
      if (f.hardwareId && normalizeHardwareId(row.hardwareId) !== normalizeHardwareId(f.hardwareId)) return false;
      if (f.expirationDate && (row.expirationDate ?? "").slice(0, 10) !== f.expirationDate.slice(0, 10)) return false;
      if (f.deletionDate && (row.deletedOn ?? "").slice(0, 10) !== f.deletionDate.slice(0, 10)) return false;
      return true;
    });
  }, [deletedDataset, appliedDeletedFilters]);

  // Reset page when filters change
  useEffect(() => { setDeletedPage(0); }, [appliedDeletedFilters]);
  useEffect(() => { setStandardPage(0); }, [effectiveStandardFilters]);
  useEffect(() => { setFloatingPage(0); setDeletedFloatingPage(0); }, [appliedFloatingFilters, appliedDeletedFloatingFilters]);
  useEffect(() => { setConfigActivePage(0); setConfigDeletedPage(0); }, [appliedFloatingConfigFilters, appliedDeletedConfigFilters]);

    const deletedTotalPages = Math.ceil(filteredDeletedDataset.length / DEFAULT_PAGE_SIZE);
  const visibleDeletedRows = filteredDeletedDataset.slice(
    deletedPage * DEFAULT_PAGE_SIZE,
    (deletedPage + 1) * DEFAULT_PAGE_SIZE
  );
  const deletedReportLoading = deletedStandardDataset.isLoading;
  const deletedReportIsError = deletedStandardDataset.isError;
  const deletedReportError = deletedStandardDataset.error;
  const deletedTotal = filteredDeletedDataset.length;

  // Active report: filtered when effectiveStandardFilters is non-null.
  // Admin: non-null only after explicit Apply. Super User: always non-null once scope loads.
  const isStandardFiltered =
    standardLicenseMode === "standard" && effectiveStandardFilters !== null;

  const activeStandardReport = isStandardFiltered ? filteredStandardReport : standardReport;

  // Standard Active: server-paginated — get content for current page only
  const standardRowsRaw: StandardLicenseReportItem[] = useMemo(() => {
    const pages = activeStandardReport.data?.pages ?? [];
    // standardPage maps to the server page index
    const pageData = pages[standardPage];
    return pageData?.content ?? [];
  }, [activeStandardReport.data?.pages, standardPage]);

  // True when the target page has not been fetched yet (we are waiting for data)
  const standardPagePending = useMemo(() => {
    const pages = activeStandardReport.data?.pages ?? [];
    const targetPage = pages[standardPage];
    return !targetPage && activeStandardReport.isFetchingNextPage;
  }, [activeStandardReport.data?.pages, standardPage, activeStandardReport.isFetchingNextPage]);

  // Frontend Hardware ID exact-match filter for Standard Active rows.
  // The POST /report/standardlicenses endpoint may not filter on hardwareId
  // reliably, so we enforce exact matching here before rendering.
  // Uses OR logic between selected Hardware IDs, AND with all other filters.
  const standardRows: StandardLicenseReportItem[] = useMemo(() => {
    const appliedHwArr = (effectiveStandardFilters?.hardwareId ?? []) as Array<{ id: number; hardwareIdString: string }>;
    if (appliedHwArr.length === 0) return standardRowsRaw;
    const selectedValues = new Set(
      appliedHwArr.map((ah) => normalizeHardwareId(ah.hardwareIdString))
    );
    return standardRowsRaw.filter((row) =>
      selectedValues.has(normalizeHardwareId(row.hardwareId))
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standardRowsRaw, effectiveStandardFilters?.hardwareId]);

  const visibleStandardLicenseRows: StandardLicenseDisplayRow[] =
    standardLicenseMode === "standard"
      ? standardRows.map((row, index) => ({
          key: `standard-${row.email}-${row.hardwareId}-${index}`,
          group: row.group,
          profile: row.productProfile,
          role: row.profileRole,
          email: row.email,
          hardwareId: row.hardwareId,
          expirationDate: row.expirationDate,
          maintenanceDate: row.maintenanceDate,
          deletedOn: row.deletedOn,
        }))
      : visibleDeletedRows.map((row) => ({
          key: `deleted-${row.id}-${row.licenseId}`,
          group: row.groupName,
          profile: row.productProfileName,
          role: row.profileRoleName,
          email: row.email,
          hardwareId: row.hardwareId,
          expirationDate: row.expirationDate,
          maintenanceDate: row.maintenanceDate,
          deletedOn: row.deletedOn,
        }));

  const activeReportLoading =
    standardLicenseMode === "standard"
      ? activeStandardReport.isLoading
      : deletedReportLoading;
  const activeReportIsError =
    standardLicenseMode === "standard"
      ? activeStandardReport.isError
      : deletedReportIsError;
  const activeReportError =
    standardLicenseMode === "standard"
      ? activeStandardReport.error
      : deletedReportError;
  const activeReportTotal =
    standardLicenseMode === "standard"
      ? (activeStandardReport.data?.pages[0]?.totalElements ?? 0)
      : deletedTotal;

  const standardTotalPages = Math.max(1, Math.ceil(activeReportTotal / DEFAULT_PAGE_SIZE));

  // Standard Active: fetch pages on demand when navigating forward
  const standardPagesToFetchRef = useRef(0);

  // Fetch pages when standardPage changes beyond what is cached
  useEffect(() => {
    const pagesAvailable = activeStandardReport.data?.pages.length ?? 0;
    const pagesNeeded = standardPage + 1;
    const toFetch = pagesNeeded - pagesAvailable;
    if (toFetch > 0) {
      standardPagesToFetchRef.current = toFetch;
    }
  }, [standardPage, activeStandardReport.data?.pages.length]);

  // Actually fetch next page when needed
  useEffect(() => {
    if (
      standardPagesToFetchRef.current > 0 &&
      activeStandardReport.hasNextPage &&
      !activeStandardReport.isFetchingNextPage
    ) {
      standardPagesToFetchRef.current -= 1;
      void activeStandardReport.fetchNextPage();
    }
  }, [
    standardPage,
    activeStandardReport.data?.pages.length,
    activeStandardReport.hasNextPage,
    activeStandardReport.isFetchingNextPage,
    activeStandardReport.fetchNextPage,
  ]);

  const handleStandardPageChange = useCallback(
    (newPage: number) => {
      setStandardPage(newPage);
    },
    []
  );



  const handleRetryActiveReport = () => {
    if (standardLicenseMode === "standard") {
      void activeStandardReport.refetch();
    } else {
      void deletedStandardDataset.refetch();
    }
  };

  // Floating Licenses — Active (legacy GET /allfloatinglicenses, client-side filter)

  const floatingDatasetQuery = useFloatingLicensesDataset({
    enabled:
      activeCategory === "floating-licenses" &&
      floatingLicenseMode === "active",
  });
  const floatingDataset: FloatingLicenseReportItem[] =
    floatingDatasetQuery.data ?? [];

  const filteredFloatingDataset: FloatingLicenseReportItem[] = useMemo(() => {
    const f = appliedFloatingFilters;
    if (!f) return floatingDataset;
    const selectedProfileIds = new Set(f.productProfile.map((p) => p.id));
    const selectedRoleIds = new Set(f.profileRole.map((r) => r.id));
    const selectedHw = new Set(
      (f.hardwareId as Array<{ id: number; hardwareIdString: string }>).map((h) =>
        normalizeHardwareId(h.hardwareIdString)
      )
    );
    return floatingDataset.filter((row) => {
      if (f.email && !(row.email ?? "").toLowerCase().includes(f.email.toLowerCase())) return false;
      if (selectedProfileIds.size > 0 && !selectedProfileIds.has(Number((row as any).productProfileId))) return false;
      if (selectedRoleIds.size > 0 && !selectedRoleIds.has(Number((row as any).profileRoleId))) return false;
      if (selectedHw.size > 0 && !selectedHw.has(normalizeHardwareId(row.hardwareId))) return false;
      if (f.expirationDate && (row.expirationDate ?? "").slice(0, 10) !== f.expirationDate.slice(0, 10)) return false;
      if (f.createdDate && (row.createdDate ?? "").slice(0, 10) !== f.createdDate.slice(0, 10)) return false;
      return true;
    });
  }, [floatingDataset, appliedFloatingFilters]);

  const floatingTotal = filteredFloatingDataset.length;
  const floatingTotalPages = Math.ceil(floatingTotal / DEFAULT_PAGE_SIZE);
  const visibleFloatingActiveRows = filteredFloatingDataset.slice(
    floatingPage * DEFAULT_PAGE_SIZE,
    (floatingPage + 1) * DEFAULT_PAGE_SIZE
  );
  const floatingReportLoading = floatingDatasetQuery.isLoading;
  const floatingReportIsError = floatingDatasetQuery.isError;
  const floatingReportError = floatingDatasetQuery.error;

  // Floating Licenses — Deleted (legacy GET /allfloatingdeleted, client-side filter)
  const deletedFloatingDatasetQuery = useDeletedFloatingLicensesDataset({
    enabled:
      activeCategory === "floating-licenses" &&
      floatingLicenseMode === "deleted",
  });
  const deletedFloatingDataset: DeletedFloatingLicenseReportItem[] =
    deletedFloatingDatasetQuery.data ?? [];

  const filteredDeletedFloatingDataset: DeletedFloatingLicenseReportItem[] = useMemo(() => {
    const f = appliedDeletedFloatingFilters;
    if (!f) return deletedFloatingDataset;
    return deletedFloatingDataset.filter((row) => {
      if (f.hardwareId && normalizeHardwareId(row.hardwareId) !== normalizeHardwareId(f.hardwareId)) return false;
      if (f.expirationDate && (row.expiringOn ?? "").slice(0, 10) !== f.expirationDate.slice(0, 10)) return false;
      if (f.deletionDate && (row.deletedOn ?? "").slice(0, 10) !== f.deletionDate.slice(0, 10)) return false;
      return true;
    });
  }, [deletedFloatingDataset, appliedDeletedFloatingFilters]);



  const deletedFloatingTotalPages = Math.ceil(filteredDeletedFloatingDataset.length / DEFAULT_PAGE_SIZE);
  const visibleDeletedFloatingRows = filteredDeletedFloatingDataset.slice(
    deletedFloatingPage * DEFAULT_PAGE_SIZE,
    (deletedFloatingPage + 1) * DEFAULT_PAGE_SIZE
  );
  const deletedFloatingTotal = filteredDeletedFloatingDataset.length;
  const deletedFloatingReportLoading = deletedFloatingDatasetQuery.isLoading;
  const deletedFloatingReportIsError = deletedFloatingDatasetQuery.isError;
  const deletedFloatingReportError = deletedFloatingDatasetQuery.error;



  // Floating Configurations — Active (legacy GET /all, client-side filter)
  
  const floatingConfigDatasetQuery = useFloatingConfigurationsDataset({
    enabled:
      activeCategory === "floating-configurations" &&
      floatingConfigMode === "active",
  });
  const floatingConfigDataset: FloatingConfigurationReportItem[] =
    floatingConfigDatasetQuery.data ?? [];

  const filteredFloatingConfigDataset: FloatingConfigurationDisplayRow[] = useMemo(() => {
    const f = appliedFloatingConfigFilters;
    const rows = floatingConfigDataset.map(mapActiveFloatingConfigurationRow);
    if (!f) return rows;
    const selectedGroups = new Set(f.group.map((g) => g.name));
    const selectedProfiles = new Set(f.productProfile.map((p) => p.name));
    const selectedRoles = new Set(f.profileRole.map((r) => r.name));
    const selectedUsers = new Set(f.systemUser.map((u) => u.id));
    return rows.filter((row) => {
      if (selectedGroups.size > 0 && row.groupName !== null && !selectedGroups.has(row.groupName)) return false;
      if (selectedProfiles.size > 0 && row.productProfileName !== null && !selectedProfiles.has(row.productProfileName)) return false;
      if (selectedRoles.size > 0 && row.profileRoleName !== null && !selectedRoles.has(row.profileRoleName)) return false;
      if (f.expirationDate && !(row.expirationDate ?? "").startsWith(f.expirationDate.slice(0, 10))) return false;
      if (f.maintenanceDate && !(row.maintenanceDate ?? "").startsWith(f.maintenanceDate.slice(0, 10))) return false;
      if (f.createdDate && !(row.createdDate ?? "").startsWith(f.createdDate.slice(0, 10))) return false;
      if (f.modifiedDate && !(row.modifiedDate ?? "").startsWith(f.modifiedDate.slice(0, 10))) return false;
      return true;
    });
  }, [floatingConfigDataset, appliedFloatingConfigFilters]);

  const activeFloatingConfigurationRows: FloatingConfigurationDisplayRow[] =
    filteredFloatingConfigDataset;
  const activeFloatingConfigurationTotal = filteredFloatingConfigDataset.length;
  const configActiveLoading = floatingConfigDatasetQuery.isLoading;
  const configActiveIsError = floatingConfigDatasetQuery.isError;
  const configActiveError = floatingConfigDatasetQuery.error;
  const configActiveTotalPages = Math.ceil(filteredFloatingConfigDataset.length / DEFAULT_PAGE_SIZE);
  const visibleConfigActiveRows = filteredFloatingConfigDataset.slice(
    configActivePage * DEFAULT_PAGE_SIZE,
    (configActivePage + 1) * DEFAULT_PAGE_SIZE
  );





  // Floating Configurations — Deleted (legacy GET /alldeleted, client-side filter)
  
  const deletedFloatingConfigDatasetQuery = useDeletedFloatingConfigurationsDataset({
    enabled:
      activeCategory === "floating-configurations" &&
      floatingConfigMode === "deleted",
  });
  const deletedFloatingConfigDataset: DeletedFloatingConfigurationReportItem[] =
    deletedFloatingConfigDatasetQuery.data ?? [];

  const filteredDeletedFloatingConfigDataset: FloatingConfigurationDisplayRow[] = useMemo(() => {
    const f = appliedDeletedConfigFilters;
    const rows = deletedFloatingConfigDataset.map(mapDeletedFloatingConfigurationRow);
    if (!f) return rows;
    return rows.filter((row) => {
      if (f.deletedBy && row.deletedBy !== null && !row.deletedBy.toLowerCase().includes(f.deletedBy.toLowerCase())) return false;
      if (f.createdBy && row.createdBy !== null && !row.createdBy.toLowerCase().includes(f.createdBy.toLowerCase())) return false;
      if (f.groupName && row.groupName !== null && !row.groupName.toLowerCase().includes(f.groupName.toLowerCase())) return false;
      return true;
    });
  }, [deletedFloatingConfigDataset, appliedDeletedConfigFilters]);

  const activeDeletedConfigRows: FloatingConfigurationDisplayRow[] =
    filteredDeletedFloatingConfigDataset;
  const activeDeletedConfigTotal = filteredDeletedFloatingConfigDataset.length;
  const configDeletedLoading = deletedFloatingConfigDatasetQuery.isLoading;
  const configDeletedIsError = deletedFloatingConfigDatasetQuery.isError;
  const configDeletedError = deletedFloatingConfigDatasetQuery.error;
  const configDeletedTotalPages = Math.ceil(filteredDeletedFloatingConfigDataset.length / DEFAULT_PAGE_SIZE);
  const visibleConfigDeletedRows = filteredDeletedFloatingConfigDataset.slice(
    configDeletedPage * DEFAULT_PAGE_SIZE,
    (configDeletedPage + 1) * DEFAULT_PAGE_SIZE
  );





  // ── Export handlers ───────────────────────────────────────────────────────
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingFloatingLicenses, setIsExportingFloatingLicenses] = useState(false);
  const [isExportingDeletedFloatingLicenses, setIsExportingDeletedFloatingLicenses] = useState(false);
  const [isExportingFloatingConfigs, setIsExportingFloatingConfigs] = useState(false);
  const [isExportingDeletedFloatingConfigs, setIsExportingDeletedFloatingConfigs] = useState(false);

  const handleExportExcel = async () => {
    if (isExporting) return;
    try {
      setIsExporting(true);
      if (standardLicenseMode === "deleted") {
        // Deleted export uses the complete legacy GET /allstandarddeleted
        // dataset filtered client-side with the same filters as the table.
        const deletedRows = filteredDeletedDataset;
        const exportRows = deletedRows.map((row) => ({
          "User Group": displayText(row.groupName),
          "Profile": displayText(row.productProfileName),
          "Profile Role": displayText(row.profileRoleName),
          "Expiration Date": formatExportDate(row.expirationDate),
          "Maintenance Date": formatExportDate(row.maintenanceDate),
          "Modified Date": formatExportDate(row.modifiedDate),
          "Created Date": formatExportDate(row.createdDate),
          "Deleted On": formatExportDate(row.deletedOn),
          "Email": displayText(row.email),
          "Hardware ID": displayText(row.hardwareId),
          "Contact": displayText(row.contact),
        }));
        const ws = XLSX.utils.json_to_sheet(exportRows);
        ws["!cols"] = [{ wch: 24 }, { wch: 28 }, { wch: 22 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 34 }, { wch: 22 }, { wch: 24 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Exported Licenses");
        XLSX.writeFile(wb, "limas-reports.xlsx", { compression: true });
        return;
      }
      const rows = await reportsApi.getAllStandardLicenseRows({
        filters: effectiveStandardFilters,
        pageSize: 500,
      });
      const exportRows = rows.map((row) => ({
        "User Group": displayText(row.group),
        "Profile": displayText(row.productProfile),
        "Profile Role": displayText(row.profileRole),
        "Expiration Date": formatExportDate(row.expirationDate),
        "Maintenance Date": formatExportDate(row.maintenanceDate),
        "Modified Date": formatExportDate(row.modifiedDate),
        "Created Date": formatExportDate(row.createdDate),
        "Deleted On": formatExportDate(row.deletedOn),
        "Email": displayText(row.email),
        "Hardware ID": displayText(row.hardwareId),
        "Contact": displayText(row.contact),
      }));
      const ws = XLSX.utils.json_to_sheet(exportRows);
      ws["!cols"] = [{ wch: 24 }, { wch: 28 }, { wch: 22 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 34 }, { wch: 22 }, { wch: 24 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Exported Licenses");
      XLSX.writeFile(wb, "limas-reports.xlsx", { compression: true });
    } catch {
      toast({ variant: "destructive", title: "Export failed", description: "Unable to export the report." });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportDeletedFloatingLicenses = async () => {
    if (isExportingDeletedFloatingLicenses) return;
    try {
      setIsExportingDeletedFloatingLicenses(true);
      // Export the complete legacy GET /allfloatingdeleted dataset filtered
      // client-side with the same filters as the table.
      const rows = filteredDeletedFloatingDataset;
      const exportRows = rows.map((row) => ({
        productProfile: row.productProfileName ?? "",
        profileRole: row.profileRoleName ?? "",
        expirationDate: formatExportDate(row.expiringOn),
        createdDate: formatExportDate(row.createdOn),
        deletedOn: formatExportDate(row.deletedOn),
        email: row.userEmail ?? row.email ?? "",
        hardwareId: row.hardwareId ?? "",
        contact: row.contact ?? "",
      }));
      const ws = XLSX.utils.json_to_sheet(exportRows, {
        header: ["productProfile", "profileRole", "expirationDate", "createdDate", "deletedOn", "email", "hardwareId", "contact"],
      });
      ws["!cols"] = [{ wch: 30 }, { wch: 22 }, { wch: 30 }, { wch: 30 }, { wch: 26 }, { wch: 34 }, { wch: 22 }, { wch: 26 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Exported Deleted Floating Licen");
      XLSX.writeFile(wb, "limas-reports.xlsx", { compression: true });
    } catch {
      toast({ variant: "destructive", title: "Export failed", description: "Unable to export Deleted Floating License records." });
    } finally {
      setIsExportingDeletedFloatingLicenses(false);
    }
  };

  const handleExportActiveFloatingLicenses = async () => {
    if (isExportingFloatingLicenses) return;
    try {
      setIsExportingFloatingLicenses(true);
      // Export the complete legacy GET /allfloatinglicenses dataset mapped via
      // the Active response contract (same source and fields as the table).
      const exportRows = filteredFloatingDataset
        .map(mapActiveFloatingLicenseRow)
        .map((row) => ({
          "Product Profile": displayText(row.productProfile),
          "Profile Role": displayText(row.profileRole),
          "Email": displayText(row.email),
          "Hardware ID": displayText(row.hardwareId),
          "Feature": displayText(row.feature),
          "Expiration Date": formatExportDate(row.expirationDate),
          "Created Date": formatExportDate(row.createdDate),
          "Deleted On": formatExportDate(row.deletedOn),
        }));
      const ws = XLSX.utils.json_to_sheet(exportRows);
      ws["!cols"] = [{ wch: 28 }, { wch: 22 }, { wch: 34 }, { wch: 22 }, { wch: 26 }, { wch: 24 }, { wch: 24 }, { wch: 24 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Floating Licenses");
      XLSX.writeFile(wb, "limas-floating-licenses.xlsx", { compression: true });
    } catch {
      toast({ variant: "destructive", title: "Export failed", description: "Unable to export Floating License records." });
    } finally {
      setIsExportingFloatingLicenses(false);
    }
  };

  const handleExportFloatingLicenseReport = () => {
    if (floatingLicenseMode === "deleted") {
      void handleExportDeletedFloatingLicenses();
      return;
    }
    void handleExportActiveFloatingLicenses();
  };

  const isExportingFloatingLicenseReport =
    floatingLicenseMode === "deleted" ? isExportingDeletedFloatingLicenses : isExportingFloatingLicenses;

  const handleExportFloatingConfigs = async () => {
    if (floatingConfigMode !== "active" || isExportingFloatingConfigs) return;
    try {
      setIsExportingFloatingConfigs(true);
      const exportRows = filteredFloatingConfigDataset.map((row) => ({
        "User Group": displayText(row.groupName),
        "Product Profile": displayText(row.productProfileName),
        "Profile Role": displayText(row.profileRoleName),
        "Feature": displayText(row.featureName),
        "Feature Version": displayText(row.featureVersion),
        "Expiration Date": formatExportDate(row.expirationDate),
        "Maintenance Date": formatExportDate(row.maintenanceDate),
        "System User": displayText(row.createdBy),
        "Deleted By": displayText(row.deletedBy),
        "Modified Date": formatExportDate(row.modifiedDate),
        "Created Date": formatExportDate(row.createdDate),
        "Occupied Licenses": row.numberOfOccupiedLicenses ?? "",
        "Available for Checkout": row.availableForCheckout ?? "",
      }));
      const ws = XLSX.utils.json_to_sheet(exportRows);
      ws["!cols"] = [{ wch: 26 }, { wch: 30 }, { wch: 22 }, { wch: 26 }, { wch: 18 }, { wch: 24 }, { wch: 24 }, { wch: 22 }, { wch: 22 }, { wch: 24 }, { wch: 24 }, { wch: 28 }, { wch: 24 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Exported Configs");
      XLSX.writeFile(wb, "limas-reports.xlsx", { compression: true });
    } catch {
      toast({ variant: "destructive", title: "Export failed", description: "Unable to export Floating Configurations." });
    } finally {
      setIsExportingFloatingConfigs(false);
    }
  };

  const handleExportDeletedFloatingConfigs = async () => {
    if (floatingConfigMode !== "deleted" || isExportingDeletedFloatingConfigs) return;
    try {
      setIsExportingDeletedFloatingConfigs(true);
      const exportRows = filteredDeletedFloatingConfigDataset.map((row) => ({
        "User Group": displayText(row.groupName),
        "Product Profile": displayText(row.productProfileName),
        "Profile Role": displayText(row.profileRoleName),
        "Feature": displayText(row.featureName),
        "Feature Version": displayText(row.featureVersion),
        "Expiration Date": formatExportDate(row.expirationDate),
        "Maintenance Date": formatExportDate(row.maintenanceDate),
        "System User": displayText(row.createdBy),
        "Deleted By": displayText(row.deletedBy),
        "Modified Date": formatExportDate(row.modifiedDate),
        "Created Date": formatExportDate(row.createdDate),
        "Total Licenses": row.numberOfLicenses ?? "",
        "Occupied Licenses": row.numberOfOccupiedLicenses ?? "",
        "Max Checkout (h)": row.maxCheckoutTimeInHours != null && row.maxCheckoutTimeInHours !== "0" ? row.maxCheckoutTimeInHours : "",
        "Available for Checkout": row.availableForCheckout ?? "",
      }));
      const ws = XLSX.utils.json_to_sheet(exportRows);
      ws["!cols"] = [{ wch: 26 }, { wch: 30 }, { wch: 22 }, { wch: 26 }, { wch: 18 }, { wch: 24 }, { wch: 24 }, { wch: 22 }, { wch: 22 }, { wch: 24 }, { wch: 24 }, { wch: 16 }, { wch: 18 }, { wch: 18 }, { wch: 24 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Exported Deleted Configs");
      XLSX.writeFile(wb, "limas-reports.xlsx", { compression: true });
    } catch {
      toast({ variant: "destructive", title: "Export failed", description: "Unable to export Deleted Floating Configurations." });
    } finally {
      setIsExportingDeletedFloatingConfigs(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  const SpinnerSVG = () => (
    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );

  interface PaginationBarProps {
    page: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
    loading?: boolean;
    onPageChange: (page: number) => void;
  }

  const PaginationBar = ({ page, totalPages, totalItems, pageSize, loading, onPageChange }: PaginationBarProps) => {
    const startItem = totalItems === 0 ? 0 : page * pageSize + 1;
    const endItem = Math.min((page + 1) * pageSize, totalItems);
    return (
      <div className="flex items-center justify-between border-t px-4 py-2">
        <span className="text-xs text-black dark:text-white">
          {totalItems === 0 ? "No records" : `Showing ${startItem}–${endItem} of ${formatCount(totalItems)}`}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 0 || loading}
          >
            Previous
          </Button>
          <span className="px-2 text-xs tabular-nums text-black dark:text-white">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page + 1 >= totalPages || loading}
          >
            Next
          </Button>
          {loading && <SpinnerSVG />}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3 p-4">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
        <p className="mt-1 text-sm text-black dark:text-white">
          View, filter, and export licensing information.
        </p>
      </div>

      {/* Category selector */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {(
          [
            {
              key: "standard-licenses" as const,
              icon: FileSpreadsheet,
              label: "Standard Licenses",
              sub: "Standard and deleted license records",
              colorClass: "border-2 border-lime-500/25 bg-lime-500/10 text-lime-700 dark:text-lime-300 hover:border-lime-500/50",
              activeClass: "border-lime-500 bg-lime-500/20 shadow-sm ring-1 ring-lime-500/30",
            },
            {
              key: "floating-licenses" as const,
              icon: Layers3,
              label: "Floating Licenses",
              sub: "Floating-license usage records",
              colorClass: "border-2 border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:border-sky-500/50",
              activeClass: "border-sky-500 bg-sky-500/20 shadow-sm ring-1 ring-sky-500/30",
            },
            {
              key: "floating-configurations" as const,
              icon: Settings2,
              label: "Floating Configurations",
              sub: "Floating-license configuration records",
              colorClass: "border-2 border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:border-violet-500/50",
              activeClass: "border-violet-500 bg-violet-500/20 shadow-sm ring-1 ring-violet-500/30",
            },
          ]
        ).map(({ key, icon: Icon, label, sub, colorClass, activeClass }) => {
          const isActive = activeCategory === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(key)}
              className={cn(
                "flex min-h-16 w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                colorClass,
                isActive && activeClass,
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">{label}</span>
                <span className="block text-xs text-black dark:text-white">{sub}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Standard Licenses ─────────────────────────────────────────────── */}
      {activeCategory === "standard-licenses" && (
        <div className="flex min-h-[calc(100vh-200px)] flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2">
            <span className="mr-1 text-sm font-medium text-foreground tabular-nums">
              {formatCount(activeReportTotal)} records
            </span>
            <div className="flex rounded-md border" role="group" aria-label="License mode">
              {([
                { value: "standard" as const, label: "Active" },
                { value: "deleted" as const, label: "Deleted" },
              ]).map(({ value, label }) => {
                const isActive = standardLicenseMode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      const nextMode = value;
                      setStandardLicenseMode(nextMode);
                      setHardwareIdSearch("");
                      setHardwarePopoverOpen(false);
                      if (nextMode === "deleted") {
                        setSelectedReportGroups([]); setSelectedReportProfiles([]); setSelectedReportRoles([]);
                        setGroupSearch(""); setProfileSearch(""); setRoleSearch("");
                        setGroupPopoverOpen(false); setProfilePopoverOpen(false); setRolePopoverOpen(false);
                        setCreatedDateFilter(""); setModifiedDateFilter("");
                        setAppliedStandardFilters(null);
                      }
                      setAppliedDeletedFilters(null);
                    }}
                    className={cn(
                      "h-9 px-3 text-sm transition-colors first:rounded-l-md last:rounded-r-md",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-black dark:text-white hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setQuickFiltersOpen((c) => !c)}
              className={cn(
                "flex h-9 items-center gap-1 rounded-md border px-3 text-sm transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                "bg-background text-black dark:text-white hover:bg-muted hover:text-foreground"
              )}
            >
              Filters {quickFiltersOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="outline" onClick={handleExportExcel} disabled={isExporting}>
                {isExporting ? <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />Exporting...</> : <><Download className="mr-1.5 h-3.5 w-3.5" />Export Excel</>}
              </Button>
            </div>
          </div>

          {/* Filters panel */}
          {quickFiltersOpen && (
            <div className="flex max-h-[320px] flex-col overflow-hidden rounded-lg border bg-card xl:max-h-[290px] 2xl:max-h-[270px]">
              <div className="sticky top-0 z-10 flex h-9 shrink-0 items-center border-b bg-card px-3">
                <span className="text-xs font-medium uppercase tracking-wide text-lime-600 dark:text-lime-400">Filters</span>
              </div>
              <div className="grid grid-cols-1 gap-x-3 gap-y-2 overflow-y-auto p-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {/* Email */}
                <div className="space-y-1">
                  <Label htmlFor="report-email" className="text-xs font-medium text-black dark:text-white">Email</Label>
                  <Input id="report-email" type="search" value={emailFilter} onChange={(e) => setEmailFilter(e.target.value)} placeholder="Search by email" className="h-9 text-sm" />
                </div>
                {/* Hardware IDs */}
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-black dark:text-white">Hardware IDs</Label>
                  <Popover open={hardwarePopoverOpen} onOpenChange={setHardwarePopoverOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input type="search" value={hardwareIdSearch} onChange={(e) => { setHardwareIdSearch(e.target.value); setHardwarePopoverOpen(true); }} onFocus={() => setHardwarePopoverOpen(true)} placeholder="Search Hardware IDs" autoComplete="off" className="h-9 pr-10 text-sm" />
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                      {hardwareSearchIsFetching ? (
                        <div className="flex items-center justify-center gap-2 py-4 text-sm text-black dark:text-white"><SpinnerSVG />Searching...</div>
                      ) : hardwareSearchIsError ? (
                        <div className="px-3 py-2" />
                      ) : hardwareIdSearch.trim() === "" ? (
                        <p className="px-2 py-4 text-sm text-black dark:text-white">Type a Hardware ID to search.</p>
                      ) : hardwareSearchResults.length === 0 ? (
                        <p className="px-2 py-4 text-sm text-black dark:text-white">No Hardware IDs found.</p>
                      ) : (
                        <div className="max-h-52 space-y-1 overflow-y-auto">
                          {hardwareSearchResults.map((item) => {
                            const value = item.hardwareIdString || item.hardwareId || "";
                            const checked = selectedHardwareIds.some((s) => s.id === item.id);
                            return (
                              <button key={item.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                onClick={() => { setSelectedHardwareIds((cur) => checked ? cur.filter((s) => s.id !== item.id) : [...cur, { id: item.id, value }]); setHardwareIdSearch(""); setHardwarePopoverOpen(false); }}>
                                <Checkbox checked={checked} />
                                <span className="truncate font-mono">{value}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </PopoverContent>
                  </Popover>
                  {selectedHardwareIds.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedHardwareIds.map((hw) => (
                        <Badge key={hw.id} variant="secondary" className="gap-1 py-1">
                          <span className="font-mono text-xs">{hw.value}</span>
                          <button type="button" onClick={() => {
                            // Remove from draft state
                            setSelectedHardwareIds((c) => c.filter((s) => s.id !== hw.id));
                            // If this Hardware ID is in the applied state, remove it immediately
                            setAppliedStandardFilters((current) => {
                              if (!current) return current;
                              const hwNorm = normalizeHardwareId(hw.value);
                              const appliedHwArr = current.hardwareId as Array<{ id: number; hardwareIdString: string }>;
                              if (!appliedHwArr.some((ah) => ah.id === hw.id || normalizeHardwareId(ah.hardwareIdString) === hwNorm)) return current;
                              const next = { ...current, hardwareId: appliedHwArr.filter((ah) => ah.id !== hw.id && normalizeHardwareId(ah.hardwareIdString) !== hwNorm) };
                              return hasAnyAppliedStandardFilter(next) ? next : null;
                            });
                          }}><X className="h-3 w-3" /></button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {/* Expiration Date */}
                <div className="space-y-1">
                  <Label htmlFor="report-exp-date" className="text-xs font-medium text-black dark:text-white">Expiration Date</Label>
                  <div className="relative">
                    <Input ref={expirationDateRef} id="report-exp-date" type="date" value={expirationDateFilter} onChange={(e) => setExpirationDateFilter(e.target.value)} onClick={() => expirationDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                    <button type="button" aria-label="Open calendar" onClick={() => expirationDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                  </div>
                </div>
                {/* Maintenance / Deletion Date */}
                <div className="space-y-1">
                  <Label htmlFor="report-maint-date" className="text-xs font-medium text-black dark:text-white">{standardLicenseMode === "standard" ? "Maintenance Date" : "Deletion Date"}</Label>
                  <div className="relative">
                    <Input ref={maintenanceDateRef} id="report-maint-date" type="date" value={maintenanceDateFilter} onChange={(e) => setMaintenanceDateFilter(e.target.value)} onClick={() => maintenanceDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                    <button type="button" aria-label="Open calendar" onClick={() => maintenanceDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                  </div>
                </div>
                {/* Active-only fields */}
                {standardLicenseMode === "standard" && (
                  <>
                    {/* User Group */}
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">User Group</Label>
                      <Popover open={groupPopoverOpen} onOpenChange={setGroupPopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={groupSearch} onChange={(e) => { setGroupSearch(e.target.value); setGroupPopoverOpen(true); }} onFocus={() => setGroupPopoverOpen(true)} placeholder="Search groups" autoComplete="off" className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {groupOptions.filter((g) => g.name.toLowerCase().includes(groupSearch.toLowerCase())).slice(0, 50).map((group) => {
                              const checked = selectedReportGroups.some((s) => s.id === group.id);
                              return (
                                <button key={group.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedReportGroups((c) => checked ? c.filter((s) => s.id !== group.id) : [...c, { id: group.id, name: group.name, comment: group.comment ?? null }]); setGroupSearch(""); setGroupPopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{group.name}</span>
                                </button>
                              );
                            })}
                            {groupOptions.filter((g) => g.name.toLowerCase().includes(groupSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No groups found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedReportGroups.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedReportGroups.map((g) => (
                            <Badge key={g.id} variant="secondary" className="gap-1 py-0.5 text-xs">{g.name}<button type="button" onClick={() => {
                              // Remove from draft state
                              setSelectedReportGroups((c) => c.filter((s) => s.id !== g.id));
                              // If this group is in the applied state, remove it immediately
                              setAppliedStandardFilters((current) => {
                                if (!current) return current;
                                if (!current.group.some((ag) => ag.id === g.id)) return current;
                                const next = { ...current, group: current.group.filter((ag) => ag.id !== g.id) };
                                return hasAnyAppliedStandardFilter(next) ? next : null;
                              });
                            }}><X className="h-3 w-3" /></button></Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* Product Profile */}
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">Product Profile</Label>
                      <Popover open={profilePopoverOpen} onOpenChange={setProfilePopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={profileSearch} onChange={(e) => { setProfileSearch(e.target.value); setProfilePopoverOpen(true); }} onFocus={() => setProfilePopoverOpen(true)} placeholder="Search profiles" autoComplete="off" className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {profileOptions.filter((p) => p.name.toLowerCase().includes(profileSearch.toLowerCase())).slice(0, 50).map((profile) => {
                              const checked = selectedReportProfiles.some((s) => s.id === profile.id);
                              return (
                                <button key={profile.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedReportProfiles((c) => checked ? c.filter((s) => s.id !== profile.id) : [...c, { id: profile.id, name: profile.name }]); setProfileSearch(""); setProfilePopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{profile.name}</span>
                                </button>
                              );
                            })}
                            {profileOptions.filter((p) => p.name.toLowerCase().includes(profileSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No profiles found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedReportProfiles.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedReportProfiles.map((p) => (
                            <Badge key={p.id} variant="secondary" className="gap-1 py-0.5 text-xs">{p.name}<button type="button" onClick={() => {
                              // Remove from draft state (roles for this profile are cleared by existing useEffect)
                              setSelectedReportProfiles((c) => c.filter((s) => s.id !== p.id));
                              // If this profile is in the applied state, remove it immediately
                              setAppliedStandardFilters((current) => {
                                if (!current) return current;
                                if (!current.productProfile.some((ap) => ap.id === p.id)) return current;
                                const next = {
                                  ...current,
                                  productProfile: current.productProfile.filter((ap) => ap.id !== p.id),
                                  // Drop roles that belong to this profile from the applied state too
                                  profileRole: current.profileRole.filter((ar) => ar.productProfileId !== p.id),
                                };
                                return hasAnyAppliedStandardFilter(next) ? next : null;
                              });
                            }}><X className="h-3 w-3" /></button></Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* Profile Role */}
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">Profile Role</Label>
                      <Popover open={rolePopoverOpen} onOpenChange={setRolePopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={roleSearch} onChange={(e) => { setRoleSearch(e.target.value); if (availableReportRoles.length > 0) setRolePopoverOpen(true); }} onFocus={() => { if (availableReportRoles.length > 0) setRolePopoverOpen(true); }} placeholder={selectedReportProfiles.length === 0 ? "Select a profile first" : "Search roles"} autoComplete="off" disabled={selectedReportProfiles.length === 0} className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {availableReportRoles.filter((r) => r.name.toLowerCase().includes(roleSearch.toLowerCase())).map((role) => {
                              const checked = selectedReportRoles.some((s) => s.id === role.id);
                              return (
                                <button key={role.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedReportRoles((c) => checked ? c.filter((s) => s.id !== role.id) : [...c, { id: role.id, name: role.name, productProfileId: role.productProfileId }]); setRoleSearch(""); setRolePopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{role.name}</span>
                                </button>
                              );
                            })}
                            {availableReportRoles.filter((r) => r.name.toLowerCase().includes(roleSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No roles found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedReportRoles.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedReportRoles.map((r) => (
                            <Badge key={r.id} variant="secondary" className="gap-1 py-0.5 text-xs">{r.name}<button type="button" onClick={() => setSelectedReportRoles((c) => c.filter((s) => s.id !== r.id))}><X className="h-3 w-3" /></button></Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* License Created Date */}
                    <div className="space-y-1">
                      <Label htmlFor="report-created-date" className="text-xs font-medium text-black dark:text-white">License Created Date</Label>
                      <div className="relative">
                        <Input ref={createdDateRef} id="report-created-date" type="date" value={createdDateFilter} onChange={(e) => setCreatedDateFilter(e.target.value)} onClick={() => createdDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                        <button type="button" aria-label="Open calendar" onClick={() => createdDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                      </div>
                    </div>
                    {/* License Modified Date */}
                    <div className="space-y-1">
                      <Label htmlFor="report-modified-date" className="text-xs font-medium text-black dark:text-white">License Modified Date</Label>
                      <div className="relative">
                        <Input ref={modifiedDateRef} id="report-modified-date" type="date" value={modifiedDateFilter} onChange={(e) => setModifiedDateFilter(e.target.value)} onClick={() => modifiedDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                        <button type="button" aria-label="Open calendar" onClick={() => modifiedDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="sticky bottom-0 z-10 flex shrink-0 items-center justify-end gap-2 border-t bg-card px-3 py-1.5">
                <Button type="button" variant="ghost" size="sm" onClick={handleClearFilters}><RotateCcw className="mr-1.5 h-3.5 w-3.5" />Clear</Button>
              </div>
            </div>
          )}

          {/* Applied filter chips — Standard */}
          {(() => {
            const af = appliedStandardFilters;
            const adf = appliedDeletedFilters;
            const isDeleted = standardLicenseMode === "deleted";

            // Removable chips — only optional user-selected values.
            // Mandatory scope (group/profile/role) is enforced silently in the
            // request payload; it is never shown as a chip for any role.
            const chips: { label: string; onRemove: () => void }[] = [];

            if (isDeleted && adf) {
              if (adf.email) chips.push({ label: `Email: ${adf.email}`, onRemove: () => { setEmailFilter(""); const next = { ...adf, email: null }; const hasRemaining = next.hardwareId || next.expirationDate || next.deletionDate; setAppliedDeletedFilters(hasRemaining ? next : null); } });
              if (adf.hardwareId) chips.push({ label: `HW ID: ${adf.hardwareId}`, onRemove: () => { setSelectedHardwareIds([]); const next = { ...adf, hardwareId: null }; const hasRemaining = next.email || next.expirationDate || next.deletionDate; setAppliedDeletedFilters(hasRemaining ? next : null); } });
              if (adf.expirationDate) chips.push({ label: `Exp: ${expirationDateFilter || adf.expirationDate.slice(0, 10)}`, onRemove: () => { setExpirationDateFilter(""); const next = { ...adf, expirationDate: null }; const hasRemaining = next.email || next.hardwareId || next.deletionDate; setAppliedDeletedFilters(hasRemaining ? next : null); } });
              if (adf.deletionDate) chips.push({ label: `Deleted: ${maintenanceDateFilter || adf.deletionDate.slice(0, 10)}`, onRemove: () => { setMaintenanceDateFilter(""); const next = { ...adf, deletionDate: null }; const hasRemaining = next.email || next.hardwareId || next.expirationDate; setAppliedDeletedFilters(hasRemaining ? next : null); } });
            } else if (!isDeleted && af) {
              const hwLen = (af.hardwareId as unknown[]).length;
              if (af.email) chips.push({ label: `Email: ${af.email}`, onRemove: () => { setEmailFilter(""); const next = { ...af, email: null }; const hasRemaining = (next.hardwareId as unknown[]).length || next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.group.length > 0) chips.push({ label: `Groups: ${af.group.length}`, onRemove: () => { setSelectedReportGroups([]); const next = { ...af, group: [] }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.productProfile.length > 0) chips.push({ label: `Profiles: ${af.productProfile.length}`, onRemove: () => { setSelectedReportProfiles([]); setSelectedReportRoles([]); const next = { ...af, productProfile: [], profileRole: [] }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.group.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.profileRole.length > 0) chips.push({ label: `Roles: ${af.profileRole.length}`, onRemove: () => { setSelectedReportRoles([]); const next = { ...af, profileRole: [] }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.group.length || next.productProfile.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (hwLen > 0) chips.push({ label: `HW IDs: ${hwLen}`, onRemove: () => { setSelectedHardwareIds([]); const next = { ...af, hardwareId: [] }; const hasRemaining = next.email || next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.expirationDate) chips.push({ label: `Exp: ${expirationDateFilter || af.expirationDate.slice(0, 10)}`, onRemove: () => { setExpirationDateFilter(""); const next = { ...af, expirationDate: null }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.maintenanceDate || next.createdDate || next.modifiedDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.maintenanceDate) chips.push({ label: `Maint: ${maintenanceDateFilter || af.maintenanceDate.slice(0, 10)}`, onRemove: () => { setMaintenanceDateFilter(""); const next = { ...af, maintenanceDate: null }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.expirationDate || next.createdDate || next.modifiedDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.createdDate) chips.push({ label: `Created: ${createdDateFilter || af.createdDate.slice(0, 10)}`, onRemove: () => { setCreatedDateFilter(""); const next = { ...af, createdDate: null }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.expirationDate || next.maintenanceDate || next.modifiedDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
              if (af.modifiedDate) chips.push({ label: `Modified: ${modifiedDateFilter || af.modifiedDate.slice(0, 10)}`, onRemove: () => { setModifiedDateFilter(""); const next = { ...af, modifiedDate: null }; const hasRemaining = (next.hardwareId as unknown[]).length || next.email || next.expirationDate || next.maintenanceDate || next.createdDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedStandardFilters(hasRemaining ? next : null); } });
            }

            if (chips.length === 0) return null;
            return (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2">
                {chips.map((chip) => (
                  <Badge key={chip.label} variant="secondary" className="gap-1 py-0.5 text-xs">
                    {chip.label}
                    <button type="button" aria-label={`Remove ${chip.label}`} onClick={chip.onRemove}><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
                <button type="button" className="ml-auto text-xs text-black dark:text-white hover:text-foreground" onClick={handleClearFilters}>Clear all</button>
              </div>
            );
          })()}

          {/* Results table */}
          <div className="min-h-[260px] flex-1 overflow-auto rounded-lg border">
            {activeReportLoading ? (
              <div className="flex h-32 items-center justify-center gap-2 text-sm text-black dark:text-white"><SpinnerSVG />Loading license records...</div>
            ) : activeReportIsError ? (
              <div className="flex h-40 flex-col items-center justify-center gap-3 text-center">
                <p className="font-medium text-destructive">Unable to load {standardLicenseMode === "standard" ? "Standard" : "Deleted"} License records</p>
                <p className="text-sm text-black dark:text-white">{activeReportError instanceof Error ? activeReportError.message : "The report could not be loaded."}</p>
                <Button type="button" variant="outline" size="sm" onClick={handleRetryActiveReport}>Retry</Button>
              </div>
            ) : standardLicenseMode === "standard" && standardPagePending ? (
              <div className="flex h-32 items-center justify-center gap-2 text-sm text-black dark:text-white"><SpinnerSVG />Loading page {standardPage + 1}...</div>
            ) : visibleStandardLicenseRows.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center text-center">
                <FileText className="mb-2 h-8 w-8 text-black dark:text-white" aria-hidden="true" />
                <p className="font-medium">{standardLicenseMode === "standard" ? "No Standard License records found" : "No Deleted License records found"}</p>
                <p className="mt-1 text-sm text-black dark:text-white">No records are available for the current report.</p>
              </div>
            ) : (
              <>
                <div className="border-b px-3 py-1.5 text-xs text-black dark:text-white">{formatCount(visibleStandardLicenseRows.length)} loaded · {formatCount(activeReportTotal)} total</div>
                <Table className="w-full table-fixed [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-black dark:text-white">
                  <TableHeader className="sticky top-0 z-10 bg-background">
                    <TableRow>
                      <TableHead className="w-[14%]">User Group</TableHead>
                      <TableHead className="w-[16%]">Profile</TableHead>
                      <TableHead className="w-[13%]">Role</TableHead>
                      <TableHead className="w-[20%]">Email</TableHead>
                      <TableHead className="w-[15%]">Hardware ID</TableHead>
                      <TableHead className="w-[22%]">License Dates</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleStandardLicenseRows.map((row) => (
                      <TableRow key={row.key}>
                        <TableCell className="truncate py-3"><span title={displayText(row.group)}>{displayText(row.group)}</span></TableCell>
                        <TableCell className="truncate py-3"><span title={displayText(row.profile)}>{displayText(row.profile)}</span></TableCell>
                        <TableCell className="truncate py-3"><span title={displayText(row.role)}>{displayText(row.role)}</span></TableCell>
                        <TableCell className="truncate py-3"><span title={displayText(row.email)}>{displayText(row.email)}</span></TableCell>
                        <TableCell className="truncate py-3 font-mono text-xs"><span title={displayText(row.hardwareId)}>{displayText(row.hardwareId)}</span></TableCell>
                        <TableCell className="py-2">
                          <div className="space-y-1 text-xs">
                            <div className="whitespace-nowrap"><span className="text-black dark:text-white">Exp:</span> {formatReportDate(row.expirationDate)}</div>
                            <div className="whitespace-nowrap"><span className="text-black dark:text-white">{standardLicenseMode === "standard" ? "Maint:" : "Deleted:"}</span> {formatReportDate(standardLicenseMode === "standard" ? row.maintenanceDate : row.deletedOn)}</div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {/* Pagination controls */}
                <PaginationBar
                  page={standardLicenseMode === "standard" ? standardPage : deletedPage}
                  totalPages={standardLicenseMode === "standard" ? standardTotalPages : deletedTotalPages}
                  totalItems={activeReportTotal}
                  pageSize={DEFAULT_PAGE_SIZE}
                  loading={standardLicenseMode === "standard" && activeStandardReport.isFetchingNextPage}
                  onPageChange={standardLicenseMode === "standard" ? handleStandardPageChange : setDeletedPage}
                />
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Floating Licenses ─────────────────────────────────────────────── */}
      {activeCategory === "floating-licenses" && (
        <div className="flex min-h-[calc(100vh-200px)] flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2">
            <span className="mr-1 text-sm font-medium text-foreground tabular-nums">
              {formatCount(floatingLicenseMode === "active" ? floatingTotal : deletedFloatingTotal)} records
            </span>
            <div className="flex rounded-md border" role="group" aria-label="Floating license mode">
              {([
                { value: "active" as const, label: "Active" },
                { value: "deleted" as const, label: "Deleted" },
              ]).map(({ value, label }) => {
                const isActive = floatingLicenseMode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      const nextMode = value;
                      setFloatingLicenseMode(nextMode);
                      setFloatingQuickFiltersOpen(false);
                      setFloatingHardwarePopoverOpen(false);
                      setFloatingProfilePopoverOpen(false);
                      setFloatingRolePopoverOpen(false);
                      setAppliedFloatingFilters(null);
                      setAppliedDeletedFloatingFilters(null);
                      if (nextMode === "deleted") {
                        setFloatingEmailFilter(""); setSelectedFloatingProfiles([]); setSelectedFloatingRoles([]);
                        setFloatingProfileSearch(""); setFloatingRoleSearch("");
                      }
                    }}
                    className={cn(
                      "h-9 px-3 text-sm transition-colors first:rounded-l-md last:rounded-r-md",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-black dark:text-white hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setFloatingQuickFiltersOpen((c) => !c)}
              className={cn(
                "flex h-9 items-center gap-1 rounded-md border px-3 text-sm transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                "bg-background text-black dark:text-white hover:bg-muted hover:text-foreground"
              )}
            >
              Filters {floatingQuickFiltersOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleExportFloatingLicenseReport}
                disabled={
                  floatingLicenseMode === "deleted"
                    ? deletedFloatingReportLoading ||
                      isExportingFloatingLicenseReport ||
                      deletedFloatingReportIsError ||
                      !(filteredDeletedFloatingDataset.length > 0)
                    : floatingReportLoading ||
                      isExportingFloatingLicenseReport ||
                      floatingReportIsError ||
                      !(filteredFloatingDataset.length > 0)
                }
              >
                {isExportingFloatingLicenseReport ? <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />Exporting...</> : <><Download className="mr-1.5 h-3.5 w-3.5" />Export Excel</>}
              </Button>
            </div>
          </div>

          {/* Filters panel */}
          {floatingQuickFiltersOpen && (
            <div className="flex max-h-[320px] flex-col overflow-hidden rounded-lg border bg-card xl:max-h-[290px] 2xl:max-h-[270px]">
              <div className="sticky top-0 z-10 flex h-9 shrink-0 items-center border-b bg-card px-3">
                <span className="text-xs font-medium uppercase tracking-wide text-sky-600 dark:text-sky-400">Filters</span>
              </div>
              <div className="grid grid-cols-1 gap-x-3 gap-y-2 overflow-y-auto p-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {/* Email — active only */}
                {floatingLicenseMode === "active" && (
                  <div className="space-y-1">
                    <Label htmlFor="fl-email" className="text-xs font-medium text-black dark:text-white">Email</Label>
                    <Input id="fl-email" type="email" value={floatingEmailFilter} onChange={(e) => setFloatingEmailFilter(e.target.value)} placeholder="Enter email" className="h-9 text-sm" />
                  </div>
                )}
                {/* Hardware IDs */}
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-black dark:text-white">Hardware IDs</Label>
                  <Popover open={floatingHardwarePopoverOpen} onOpenChange={setFloatingHardwarePopoverOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input type="search" value={floatingHardwareIdSearch} onChange={(e) => { setFloatingHardwareIdSearch(e.target.value); setFloatingHardwarePopoverOpen(true); }} onFocus={() => setFloatingHardwarePopoverOpen(true)} placeholder="Search Hardware IDs" autoComplete="off" className="h-9 pr-10 text-sm" />
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                      {floatingHardwareSearchIsFetching ? (
                        <div className="flex items-center justify-center gap-2 py-4 text-sm text-black dark:text-white"><SpinnerSVG />Searching...</div>
                      ) : floatingHardwareSearchIsError ? (
                        <div className="px-3 py-2" />
                      ) : floatingHardwareIdSearch.trim() === "" ? (
                        <p className="px-2 py-4 text-sm text-black dark:text-white">Type a Hardware ID to search.</p>
                      ) : floatingHardwareSearchResults.length === 0 ? (
                        <p className="px-2 py-4 text-sm text-black dark:text-white">No Hardware IDs found.</p>
                      ) : (
                        <div className="max-h-52 space-y-1 overflow-y-auto">
                          {floatingHardwareSearchResults.map((item) => {
                            const value = item.hardwareIdString || item.hardwareId || "";
                            const checked = selectedFloatingHardwareIds.some((s) => s.id === item.id);
                            return (
                              <button key={item.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                onClick={() => { setSelectedFloatingHardwareIds((cur) => checked ? cur.filter((s) => s.id !== item.id) : [...cur, { id: item.id, value }]); setFloatingHardwareIdSearch(""); setFloatingHardwarePopoverOpen(false); }}>
                                <Checkbox checked={checked} />
                                <span className="truncate font-mono">{value}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </PopoverContent>
                  </Popover>
                  {selectedFloatingHardwareIds.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedFloatingHardwareIds.map((hw) => (
                        <Badge key={hw.id} variant="secondary" className="gap-1 py-1"><span className="font-mono text-xs">{hw.value}</span><button type="button" onClick={() => setSelectedFloatingHardwareIds((c) => c.filter((s) => s.id !== hw.id))}><X className="h-3 w-3" /></button></Badge>
                      ))}
                    </div>
                  )}
                </div>
                {/* Expiration Date */}
                <div className="space-y-1">
                  <Label htmlFor="fl-exp-date" className="text-xs font-medium text-black dark:text-white">Expiration Date</Label>
                  <div className="relative">
                    <Input ref={floatingExpirationDateRef} id="fl-exp-date" type="date" value={floatingExpirationDateFilter} onChange={(e) => setFloatingExpirationDateFilter(e.target.value)} onClick={() => floatingExpirationDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                    <button type="button" aria-label="Open calendar" onClick={() => floatingExpirationDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                  </div>
                </div>
                {/* Created / Deletion Date */}
                <div className="space-y-1">
                  <Label htmlFor="fl-created-date" className="text-xs font-medium text-black dark:text-white">{floatingLicenseMode === "active" ? "License Created Date" : "Deletion Date"}</Label>
                  <div className="relative">
                    <Input ref={floatingCreatedDateRef} id="fl-created-date" type="date" value={floatingCreatedDateFilter} onChange={(e) => setFloatingCreatedDateFilter(e.target.value)} onClick={() => floatingCreatedDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                    <button type="button" aria-label="Open calendar" onClick={() => floatingCreatedDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                  </div>
                </div>
                {/* Product Profile — active only */}
                {floatingLicenseMode === "active" && (
                  <>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">Product Profile</Label>
                      <Popover open={floatingProfilePopoverOpen} onOpenChange={setFloatingProfilePopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={floatingProfileSearch} onChange={(e) => { setFloatingProfileSearch(e.target.value); setFloatingProfilePopoverOpen(true); }} onFocus={() => setFloatingProfilePopoverOpen(true)} placeholder="Search profiles" autoComplete="off" className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {profileOptions.filter((p) => p.name.toLowerCase().includes(floatingProfileSearch.toLowerCase())).slice(0, 50).map((profile) => {
                              const checked = selectedFloatingProfiles.some((s) => s.id === profile.id);
                              return (
                                <button key={profile.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedFloatingProfiles((c) => checked ? c.filter((s) => s.id !== profile.id) : [...c, { id: profile.id, name: profile.name }]); setFloatingProfileSearch(""); setFloatingProfilePopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{profile.name}</span>
                                </button>
                              );
                            })}
                            {profileOptions.filter((p) => p.name.toLowerCase().includes(floatingProfileSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No profiles found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedFloatingProfiles.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedFloatingProfiles.map((p) => <Badge key={p.id} variant="secondary" className="gap-1 py-0.5 text-xs">{p.name}<button type="button" onClick={() => setSelectedFloatingProfiles((c) => c.filter((s) => s.id !== p.id))}><X className="h-3 w-3" /></button></Badge>)}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">Profile Role</Label>
                      <Popover open={floatingRolePopoverOpen} onOpenChange={setFloatingRolePopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={floatingRoleSearch} onChange={(e) => { setFloatingRoleSearch(e.target.value); if (availableFloatingRoles.length > 0) setFloatingRolePopoverOpen(true); }} onFocus={() => { if (availableFloatingRoles.length > 0) setFloatingRolePopoverOpen(true); }} placeholder={selectedFloatingProfiles.length === 0 ? "Select a profile first" : "Search roles"} autoComplete="off" disabled={selectedFloatingProfiles.length === 0} className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {availableFloatingRoles.filter((r) => r.name.toLowerCase().includes(floatingRoleSearch.toLowerCase())).map((role) => {
                              const checked = selectedFloatingRoles.some((s) => s.id === role.id);
                              return (
                                <button key={role.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedFloatingRoles((c) => checked ? c.filter((s) => s.id !== role.id) : [...c, { id: role.id, name: role.name, productProfileId: role.productProfileId }]); setFloatingRoleSearch(""); setFloatingRolePopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{role.name}</span>
                                </button>
                              );
                            })}
                            {availableFloatingRoles.filter((r) => r.name.toLowerCase().includes(floatingRoleSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No roles found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedFloatingRoles.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedFloatingRoles.map((r) => <Badge key={r.id} variant="secondary" className="gap-1 py-0.5 text-xs">{r.name}<button type="button" onClick={() => setSelectedFloatingRoles((c) => c.filter((s) => s.id !== r.id))}><X className="h-3 w-3" /></button></Badge>)}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              <div className="sticky bottom-0 z-10 flex shrink-0 items-center justify-end gap-2 border-t bg-card px-3 py-1.5">
                <Button type="button" variant="ghost" size="sm" onClick={handleClearFloatingFilters}><RotateCcw className="mr-1.5 h-3.5 w-3.5" />Clear</Button>
              </div>
            </div>
          )}

          {/* Applied filter chips — Floating */}
          {(appliedFloatingFilters !== null || appliedDeletedFloatingFilters !== null) && (() => {
            const af = appliedFloatingFilters;
            const adf = appliedDeletedFloatingFilters;
            const isDeleted = floatingLicenseMode === "deleted";
            const chips: { label: string; onRemove: () => void }[] = [];

            if (isDeleted && adf) {
              if (adf.hardwareId) chips.push({ label: `HW ID: ${adf.hardwareId}`, onRemove: () => { setSelectedFloatingHardwareIds([]); const next = { ...adf, hardwareId: null }; const hasRemaining = next.expirationDate || next.deletionDate; setAppliedDeletedFloatingFilters(hasRemaining ? next : null); } });
              if (adf.expirationDate) chips.push({ label: `Exp: ${floatingExpirationDateFilter || adf.expirationDate.slice(0, 10)}`, onRemove: () => { setFloatingExpirationDateFilter(""); const next = { ...adf, expirationDate: null }; const hasRemaining = next.hardwareId || next.deletionDate; setAppliedDeletedFloatingFilters(hasRemaining ? next : null); } });
              if (adf.deletionDate) chips.push({ label: `Deleted: ${floatingCreatedDateFilter || adf.deletionDate.slice(0, 10)}`, onRemove: () => { setFloatingCreatedDateFilter(""); const next = { ...adf, deletionDate: null }; const hasRemaining = next.hardwareId || next.expirationDate; setAppliedDeletedFloatingFilters(hasRemaining ? next : null); } });
            } else if (!isDeleted && af) {
              if (af.email) chips.push({ label: `Email: ${af.email}`, onRemove: () => { setFloatingEmailFilter(""); const next = { ...af, email: null }; const hasRemaining = next.expirationDate || next.createdDate || next.hardwareId.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingFilters(hasRemaining ? next : null); } });
              if (af.hardwareId.length > 0) chips.push({ label: `HW IDs: ${af.hardwareId.length}`, onRemove: () => { setSelectedFloatingHardwareIds([]); const next = { ...af, hardwareId: [] }; const hasRemaining = next.email || next.expirationDate || next.createdDate || next.productProfile.length || next.profileRole.length; setAppliedFloatingFilters(hasRemaining ? next : null); } });
              if (af.expirationDate) chips.push({ label: `Exp: ${floatingExpirationDateFilter || af.expirationDate.slice(0, 10)}`, onRemove: () => { setFloatingExpirationDateFilter(""); const next = { ...af, expirationDate: null }; const hasRemaining = next.email || next.createdDate || next.hardwareId.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingFilters(hasRemaining ? next : null); } });
              if (af.createdDate) chips.push({ label: `Created: ${floatingCreatedDateFilter || af.createdDate.slice(0, 10)}`, onRemove: () => { setFloatingCreatedDateFilter(""); const next = { ...af, createdDate: null }; const hasRemaining = next.email || next.expirationDate || next.hardwareId.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingFilters(hasRemaining ? next : null); } });
              if (af.productProfile.length > 0) chips.push({ label: `Profiles: ${af.productProfile.length}`, onRemove: () => { setSelectedFloatingProfiles([]); setSelectedFloatingRoles([]); const next = { ...af, productProfile: [], profileRole: [] }; const hasRemaining = next.email || next.expirationDate || next.createdDate || next.hardwareId.length; setAppliedFloatingFilters(hasRemaining ? next : null); } });
              if (af.profileRole.length > 0) chips.push({ label: `Roles: ${af.profileRole.length}`, onRemove: () => { setSelectedFloatingRoles([]); const next = { ...af, profileRole: [] }; const hasRemaining = next.email || next.expirationDate || next.createdDate || next.hardwareId.length || next.productProfile.length; setAppliedFloatingFilters(hasRemaining ? next : null); } });
            }

            if (chips.length === 0) return null;
            return (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2">
                {chips.map((chip) => (
                  <Badge key={chip.label} variant="secondary" className="gap-1 py-0.5 text-xs">
                    {chip.label}
                    <button type="button" aria-label={`Remove ${chip.label}`} onClick={chip.onRemove}><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
                <button type="button" className="ml-auto text-xs text-black dark:text-white hover:text-foreground" onClick={handleClearFloatingFilters}>Clear all</button>
              </div>
            );
          })()}

          {/* Results — active */}
          {floatingLicenseMode === "active" && (
            <div className="rounded-lg border bg-card">
              {floatingReportLoading ? (
                <div className="flex h-32 items-center justify-center gap-2 text-sm text-black dark:text-white"><SpinnerSVG />Loading Floating License records...</div>
              ) : floatingReportIsError ? (
                <div className="flex h-40 flex-col items-center justify-center gap-3 text-center">
                  <p className="font-medium text-destructive">Unable to load Floating License records</p>
                  <p className="text-sm text-black dark:text-white">{floatingReportError instanceof Error ? floatingReportError.message : "The report could not be loaded."}</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => void floatingDatasetQuery.refetch()}>Retry</Button>
                </div>
              ) : filteredFloatingDataset.length > 0 ? (
                <div className="min-h-[260px] flex-1 overflow-auto">
                  <div className="border-b px-3 py-1.5 text-xs text-black dark:text-white">{formatCount(visibleFloatingActiveRows.length)} loaded · {formatCount(floatingTotal)} total</div>
                  <Table className="w-full table-fixed [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-black dark:text-white">
                    <TableHeader className="sticky top-0 z-10 bg-background">
                      <TableRow>
                        <TableHead className="w-[18%]">Profile</TableHead>
                        <TableHead className="w-[12%]">Role</TableHead>
                        <TableHead className="w-[25%]">Email</TableHead>
                        <TableHead className="w-[17%]">Hardware ID</TableHead>
                        <TableHead className="w-[28%]">Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleFloatingActiveRows.map(mapActiveFloatingLicenseRow).map((row: FloatingLicenseDisplayRow) => (
                        <TableRow key={row.key}>
                          <TableCell className="truncate py-3"><span title={displayText(row.productProfile)}>{displayText(row.productProfile)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.profileRole)}>{displayText(row.profileRole)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.email)}>{displayText(row.email)}</span></TableCell>
                          <TableCell className="truncate py-3 font-mono text-xs"><span title={displayText(row.hardwareId)}>{displayText(row.hardwareId)}</span></TableCell>
                          <TableCell className="py-2">
                            <div className="space-y-1 text-xs">
                              <div className="truncate"><span className="text-black dark:text-white">Feature:</span> <span title={displayText(row.feature)}>{displayText(row.feature)}</span></div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Exp:</span> {formatReportDate(row.expirationDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Created:</span> {formatReportDate(row.createdDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Deleted:</span> {formatReportDate(row.deletedOn)}</div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <PaginationBar
                    page={floatingPage}
                    totalPages={floatingTotalPages}
                    totalItems={floatingTotal}
                    pageSize={DEFAULT_PAGE_SIZE}
                    onPageChange={setFloatingPage}
                  />
                </div>
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center px-4 py-8 text-center">
                  <FileText className="mb-3 h-8 w-8 text-black dark:text-white" aria-hidden="true" />
                  <p className="font-medium">No Floating License records found</p>
                  <p className="mt-1 text-sm text-black dark:text-white">No records are available for the current report and applied filters.</p>
                  <p className="mt-1 text-sm text-black dark:text-white">{formatCount(0)} loaded · {formatCount(floatingTotal)} total</p>
                </div>
              )}
            </div>
          )}

          {/* Results — deleted */}
          {floatingLicenseMode === "deleted" && (
            <div>
              {deletedFloatingReportLoading ? (
                <div className="flex h-32 items-center justify-center gap-2 text-sm text-black dark:text-white"><SpinnerSVG />Loading Deleted Floating License records...</div>
              ) : deletedFloatingReportIsError ? (
                <div className="flex h-40 flex-col items-center justify-center gap-3 text-center">
                  <p className="font-medium text-destructive">Unable to load Deleted Floating License records</p>
                  <p className="text-sm text-black dark:text-white">{deletedFloatingReportError instanceof Error ? deletedFloatingReportError.message : "The report could not be loaded."}</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => void deletedFloatingDatasetQuery.refetch()}>Retry</Button>
                </div>
              ) : visibleDeletedFloatingRows.length === 0 ? (
                <div className="flex min-h-40 flex-col items-center justify-center px-4 py-8 text-center">
                  <FileText className="mb-3 h-8 w-8 text-black dark:text-white" aria-hidden="true" />
                  <p className="font-medium">No Deleted Floating License records found</p>
                  <p className="mt-1 text-sm text-black dark:text-white">No records are available for the current report and applied filters.</p>
                  <p className="mt-1 text-sm text-black dark:text-white">{formatCount(0)} loaded · {formatCount(deletedFloatingTotal)} total</p>
                </div>
              ) : (
                <>
                  <div className="min-h-[260px] flex-1 overflow-auto rounded-lg border">
                    <div className="border-b px-3 py-1.5 text-xs text-black dark:text-white">{formatCount(visibleDeletedFloatingRows.length)} loaded · {formatCount(deletedFloatingTotal)} total</div>
                    <Table className="w-full table-fixed [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-black dark:text-white">
                      <TableHeader className="sticky top-0 z-10 bg-background">
                        <TableRow>
                          <TableHead className="w-[18%]">Profile</TableHead>
                          <TableHead className="w-[12%]">Role</TableHead>
                          <TableHead className="w-[25%]">Email</TableHead>
                          <TableHead className="w-[17%]">Hardware ID</TableHead>
                          <TableHead className="w-[28%]">Details</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {visibleDeletedFloatingRows.map(mapDeletedFloatingLicenseRow).map((row: FloatingLicenseDisplayRow) => (
                          <TableRow key={row.key}>
                            <TableCell className="truncate py-3"><span title={displayText(row.productProfile)}>{displayText(row.productProfile)}</span></TableCell>
                            <TableCell className="truncate py-3"><span title={displayText(row.profileRole)}>{displayText(row.profileRole)}</span></TableCell>
                            <TableCell className="truncate py-3"><span title={displayText(row.email)}>{displayText(row.email)}</span></TableCell>
                            <TableCell className="truncate py-3 font-mono text-xs"><span title={displayText(row.hardwareId)}>{displayText(row.hardwareId)}</span></TableCell>
                            <TableCell className="py-2">
                              <div className="space-y-1 text-xs">
                                <div className="truncate"><span className="text-black dark:text-white">Feature:</span> <span title={displayText(row.feature)}>{displayText(row.feature)}</span></div>
                                <div className="whitespace-nowrap"><span className="text-black dark:text-white">Exp:</span> {formatReportDate(row.expirationDate)}</div>
                                <div className="whitespace-nowrap"><span className="text-black dark:text-white">Created:</span> {formatReportDate(row.createdDate)}</div>
                                <div className="whitespace-nowrap"><span className="text-black dark:text-white">Deleted:</span> {formatReportDate(row.deletedOn)}</div>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <PaginationBar
                      page={deletedFloatingPage}
                      totalPages={deletedFloatingTotalPages}
                      totalItems={deletedFloatingTotal}
                      pageSize={DEFAULT_PAGE_SIZE}
                      onPageChange={setDeletedFloatingPage}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Floating Configurations ───────────────────────────────────────── */}
      {activeCategory === "floating-configurations" && (
        <div className="flex min-h-[calc(100vh-200px)] flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2">
            <span className="mr-1 text-sm font-medium text-foreground tabular-nums">
              {formatCount(floatingConfigMode === "active" ? activeFloatingConfigurationTotal : activeDeletedConfigTotal)} records
            </span>
            <div className="flex rounded-md border" role="group" aria-label="Configuration mode">
              {([
                { value: "active" as const, label: "Active" },
                { value: "deleted" as const, label: "Deleted" },
              ]).map(({ value, label }) => {
                const isActive = floatingConfigMode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      const nextMode = value;
                      setFloatingConfigMode(nextMode);
                      setFloatingConfigQuickFiltersOpen(false);
                      setFloatingConfigUserPopoverOpen(false);
                      setFloatingConfigGroupPopoverOpen(false);
                      setFloatingConfigProfilePopoverOpen(false);
                      setFloatingConfigRolePopoverOpen(false);
                      if (nextMode === "deleted") {
                        setSelectedFloatingConfigGroups([]); setSelectedFloatingConfigProfiles([]); setSelectedFloatingConfigRoles([]);
                        setFloatingConfigGroupSearch(""); setFloatingConfigProfileSearch(""); setFloatingConfigRoleSearch("");
                        setAppliedFloatingConfigFilters(null);
                      }
                    }}
                    className={cn(
                      "h-9 px-3 text-sm transition-colors first:rounded-l-md last:rounded-r-md",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-black dark:text-white hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setFloatingConfigQuickFiltersOpen((c) => !c)}
              className={cn(
                "flex h-9 items-center gap-1 rounded-md border px-3 text-sm transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                "bg-background text-black dark:text-white hover:bg-muted hover:text-foreground"
              )}
            >
              Filters {floatingConfigQuickFiltersOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {(() => {
                const isExportingConfig = floatingConfigMode === "active" ? isExportingFloatingConfigs : isExportingDeletedFloatingConfigs;
                return (
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => floatingConfigMode === "active" ? void handleExportFloatingConfigs() : void handleExportDeletedFloatingConfigs()}
                    disabled={isExportingConfig}>
                    {isExportingConfig ? <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />Exporting...</> : <><Download className="mr-1.5 h-3.5 w-3.5" />Export Excel</>}
                  </Button>
                );
              })()}
            </div>
          </div>

          {/* Filters panel */}
          {floatingConfigQuickFiltersOpen && (
            <div className="flex max-h-[320px] flex-col overflow-hidden rounded-lg border bg-card xl:max-h-[290px] 2xl:max-h-[270px]">
              <div className="sticky top-0 z-10 flex h-9 shrink-0 items-center border-b bg-card px-3">
                <span className="text-xs font-medium uppercase tracking-wide text-violet-600 dark:text-violet-400">Filters</span>
              </div>
              <div className="grid grid-cols-1 gap-x-3 gap-y-2 overflow-y-auto p-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {floatingConfigMode === "active" ? (
                  <>
                    {/* System Users */}
                    <div className="space-y-1">
                      <Label htmlFor="fc-user-search" className="text-xs font-medium text-black dark:text-white">System Users</Label>
                      <Popover open={floatingConfigUserPopoverOpen} onOpenChange={setFloatingConfigUserPopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input id="fc-user-search" type="search" value={floatingConfigUserSearch} onChange={(e) => { setFloatingConfigUserSearch(e.target.value); setFloatingConfigUserPopoverOpen(true); }} onFocus={() => setFloatingConfigUserPopoverOpen(true)} placeholder="Search System Users" autoComplete="off" className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          {systemUsersLoading ? (
                            <p className="px-2 py-4 text-sm text-black dark:text-white">Loading System Users...</p>
                          ) : systemUsersIsError ? (
                            <p className="px-2 py-4 text-sm text-destructive">Unable to load System Users</p>
                          ) : floatingConfigSystemUserOptions.length === 0 ? (
                            <p className="px-2 py-4 text-sm text-black dark:text-white">No System Users found.</p>
                          ) : (
                            <div className="max-h-52 space-y-1 overflow-y-auto">
                              {floatingConfigSystemUserOptions.map((user) => {
                                const isSelected = selectedFloatingConfigUsers.some((s) => s.id === user.id);
                                return (
                                  <button key={user.id} type="button" onClick={() => handleToggleFloatingConfigUser(user)} className={cn("flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm", isSelected ? "bg-primary/10 text-primary" : "hover:bg-muted")}>
                                    <Checkbox checked={isSelected} /><span className="truncate">{user.displayName}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </PopoverContent>
                      </Popover>
                      {selectedFloatingConfigUsers.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedFloatingConfigUsers.map((user) => (
                            <Badge key={user.id} variant="secondary" className="gap-1 py-0.5 text-xs">{user.displayName}<button type="button" aria-label={`Remove ${user.displayName}`} onClick={() => setSelectedFloatingConfigUsers((c) => c.filter((u) => u.id !== user.id))}><X className="h-3 w-3" /></button></Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* Expiration Date */}
                    <div className="space-y-1">
                      <Label htmlFor="fc-exp-date" className="text-xs font-medium text-black dark:text-white">Expiration Date</Label>
                      <div className="relative">
                        <Input ref={floatingConfigExpirationDateRef} id="fc-exp-date" type="date" value={floatingConfigExpirationDate} onChange={(e) => setFloatingConfigExpirationDate(e.target.value)} onClick={() => floatingConfigExpirationDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                        <button type="button" aria-label="Open calendar" onClick={() => floatingConfigExpirationDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                      </div>
                    </div>
                    {/* Maintenance Date */}
                    <div className="space-y-1">
                      <Label htmlFor="fc-maint-date" className="text-xs font-medium text-black dark:text-white">Maintenance Date</Label>
                      <div className="relative">
                        <Input ref={floatingConfigMaintenanceDateRef} id="fc-maint-date" type="date" value={floatingConfigMaintenanceDate} onChange={(e) => setFloatingConfigMaintenanceDate(e.target.value)} onClick={() => floatingConfigMaintenanceDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                        <button type="button" aria-label="Open calendar" onClick={() => floatingConfigMaintenanceDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1"><Label htmlFor="fc-deleted-by" className="text-xs font-medium text-black dark:text-white">Deleted By</Label><Input id="fc-deleted-by" type="text" value={deletedConfigDeletedBy} onChange={(e) => setDeletedConfigDeletedBy(e.target.value)} placeholder="Enter deleted by" autoComplete="off" className="h-9 text-sm" /></div>
                    <div className="space-y-1"><Label htmlFor="fc-created-by" className="text-xs font-medium text-black dark:text-white">Created By</Label><Input id="fc-created-by" type="text" value={deletedConfigCreatedBy} onChange={(e) => setDeletedConfigCreatedBy(e.target.value)} placeholder="Enter created by" autoComplete="off" className="h-9 text-sm" /></div>
                    <div className="space-y-1"><Label htmlFor="fc-group-name" className="text-xs font-medium text-black dark:text-white">Group Name</Label><Input id="fc-group-name" type="text" value={deletedConfigGroupName} onChange={(e) => setDeletedConfigGroupName(e.target.value)} placeholder="Enter group name" autoComplete="off" className="h-9 text-sm" /></div>
                  </>
                )}
                {/* Active-only: User Group, Product Profile, Profile Role, dates */}
                {floatingConfigMode === "active" && (
                  <>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">User Group</Label>
                      <Popover open={floatingConfigGroupPopoverOpen} onOpenChange={setFloatingConfigGroupPopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={floatingConfigGroupSearch} onChange={(e) => { setFloatingConfigGroupSearch(e.target.value); setFloatingConfigGroupPopoverOpen(true); }} onFocus={() => setFloatingConfigGroupPopoverOpen(true)} placeholder="Search groups" autoComplete="off" className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {groupOptions.filter((g) => g.name.toLowerCase().includes(floatingConfigGroupSearch.toLowerCase())).slice(0, 50).map((group) => {
                              const checked = selectedFloatingConfigGroups.some((s) => s.id === group.id);
                              return (
                                <button key={group.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedFloatingConfigGroups((c) => checked ? c.filter((s) => s.id !== group.id) : [...c, { id: group.id, name: group.name, comment: group.comment ?? null }]); setFloatingConfigGroupSearch(""); setFloatingConfigGroupPopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{group.name}</span>
                                </button>
                              );
                            })}
                            {groupOptions.filter((g) => g.name.toLowerCase().includes(floatingConfigGroupSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No groups found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedFloatingConfigGroups.length > 0 && <div className="flex flex-wrap gap-1">{selectedFloatingConfigGroups.map((g) => <Badge key={g.id} variant="secondary" className="gap-1 py-0.5 text-xs">{g.name}<button type="button" onClick={() => setSelectedFloatingConfigGroups((c) => c.filter((s) => s.id !== g.id))}><X className="h-3 w-3" /></button></Badge>)}</div>}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">Product Profile</Label>
                      <Popover open={floatingConfigProfilePopoverOpen} onOpenChange={setFloatingConfigProfilePopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={floatingConfigProfileSearch} onChange={(e) => { setFloatingConfigProfileSearch(e.target.value); setFloatingConfigProfilePopoverOpen(true); }} onFocus={() => setFloatingConfigProfilePopoverOpen(true)} placeholder="Search profiles" autoComplete="off" className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {profileOptions.filter((p) => p.name.toLowerCase().includes(floatingConfigProfileSearch.toLowerCase())).slice(0, 50).map((profile) => {
                              const checked = selectedFloatingConfigProfiles.some((s) => s.id === profile.id);
                              return (
                                <button key={profile.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedFloatingConfigProfiles((c) => checked ? c.filter((s) => s.id !== profile.id) : [...c, { id: profile.id, name: profile.name }]); setFloatingConfigProfileSearch(""); setFloatingConfigProfilePopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{profile.name}</span>
                                </button>
                              );
                            })}
                            {profileOptions.filter((p) => p.name.toLowerCase().includes(floatingConfigProfileSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No profiles found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedFloatingConfigProfiles.length > 0 && <div className="flex flex-wrap gap-1">{selectedFloatingConfigProfiles.map((p) => <Badge key={p.id} variant="secondary" className="gap-1 py-0.5 text-xs">{p.name}<button type="button" onClick={() => setSelectedFloatingConfigProfiles((c) => c.filter((s) => s.id !== p.id))}><X className="h-3 w-3" /></button></Badge>)}</div>}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-black dark:text-white">Profile Role</Label>
                      <Popover open={floatingConfigRolePopoverOpen} onOpenChange={setFloatingConfigRolePopoverOpen}>
                        <PopoverTrigger asChild>
                          <div className="relative">
                            <Input type="search" value={floatingConfigRoleSearch} onChange={(e) => { setFloatingConfigRoleSearch(e.target.value); if (availableFloatingConfigRoles.length > 0) setFloatingConfigRolePopoverOpen(true); }} onFocus={() => { if (availableFloatingConfigRoles.length > 0) setFloatingConfigRolePopoverOpen(true); }} placeholder={selectedFloatingConfigProfiles.length === 0 ? "Select a profile first" : "Search roles"} autoComplete="off" disabled={selectedFloatingConfigProfiles.length === 0} className="h-9 pr-10 text-sm" />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" aria-hidden="true" />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-[var(--radix-popover-trigger-width)] p-2">
                          <div className="max-h-52 space-y-1 overflow-y-auto">
                            {availableFloatingConfigRoles.filter((r) => r.name.toLowerCase().includes(floatingConfigRoleSearch.toLowerCase())).map((role) => {
                              const checked = selectedFloatingConfigRoles.some((s) => s.id === role.id);
                              return (
                                <button key={role.id} type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  onClick={() => { setSelectedFloatingConfigRoles((c) => checked ? c.filter((s) => s.id !== role.id) : [...c, { id: role.id, name: role.name, productProfileId: role.productProfileId }]); setFloatingConfigRoleSearch(""); setFloatingConfigRolePopoverOpen(false); }}>
                                  <Checkbox checked={checked} /><span className="truncate">{role.name}</span>
                                </button>
                              );
                            })}
                            {availableFloatingConfigRoles.filter((r) => r.name.toLowerCase().includes(floatingConfigRoleSearch.toLowerCase())).length === 0 && <p className="px-2 py-4 text-sm text-black dark:text-white">No roles found.</p>}
                          </div>
                        </PopoverContent>
                      </Popover>
                      {selectedFloatingConfigRoles.length > 0 && <div className="flex flex-wrap gap-1">{selectedFloatingConfigRoles.map((r) => <Badge key={r.id} variant="secondary" className="gap-1 py-0.5 text-xs">{r.name}<button type="button" onClick={() => setSelectedFloatingConfigRoles((c) => c.filter((s) => s.id !== r.id))}><X className="h-3 w-3" /></button></Badge>)}</div>}
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="fc-modified-date" className="text-xs font-medium text-black dark:text-white">Configuration Modified Date</Label>
                      <div className="relative">
                        <Input ref={floatingConfigModifiedDateRef} id="fc-modified-date" type="date" value={floatingConfigModifiedDate} onChange={(e) => setFloatingConfigModifiedDate(e.target.value)} onClick={() => floatingConfigModifiedDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                        <button type="button" aria-label="Open calendar" onClick={() => floatingConfigModifiedDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="fc-created-date" className="text-xs font-medium text-black dark:text-white">Configuration Created Date</Label>
                      <div className="relative">
                        <Input ref={floatingConfigCreatedDateRef} id="fc-created-date" type="date" value={floatingConfigCreatedDate} onChange={(e) => setFloatingConfigCreatedDate(e.target.value)} onClick={() => floatingConfigCreatedDateRef.current?.showPicker?.()} className="h-9 pr-10 text-sm" />
                        <button type="button" aria-label="Open calendar" onClick={() => floatingConfigCreatedDateRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white hover:text-foreground"><CalendarDays className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="sticky bottom-0 z-10 flex shrink-0 items-center justify-end gap-2 border-t bg-card px-3 py-1.5">
                <Button type="button" variant="ghost" size="sm" onClick={handleClearFloatingConfigFilters}><RotateCcw className="mr-1.5 h-3.5 w-3.5" />Clear</Button>
              </div>
            </div>
          )}

          {/* Applied filter chips — Config */}
          {(appliedFloatingConfigFilters !== null || appliedDeletedConfigFilters !== null) && (() => {
            const af = appliedFloatingConfigFilters;
            const adf = appliedDeletedConfigFilters;
            const isDeleted = floatingConfigMode === "deleted";
            const chips: { label: string; onRemove: () => void }[] = [];

            if (isDeleted && adf) {
              if (adf.deletedBy) chips.push({ label: `Deleted By: ${adf.deletedBy}`, onRemove: () => { setDeletedConfigDeletedBy(""); const next = { ...adf, deletedBy: null }; const hasRemaining = next.createdBy || next.groupName; setAppliedDeletedConfigFilters(hasRemaining ? next : null); } });
              if (adf.createdBy) chips.push({ label: `Created By: ${adf.createdBy}`, onRemove: () => { setDeletedConfigCreatedBy(""); const next = { ...adf, createdBy: null }; const hasRemaining = next.deletedBy || next.groupName; setAppliedDeletedConfigFilters(hasRemaining ? next : null); } });
              if (adf.groupName) chips.push({ label: `Group: ${adf.groupName}`, onRemove: () => { setDeletedConfigGroupName(""); const next = { ...adf, groupName: null }; const hasRemaining = next.deletedBy || next.createdBy; setAppliedDeletedConfigFilters(hasRemaining ? next : null); } });
            } else if (!isDeleted && af) {
              if (af.systemUser.length > 0) chips.push({ label: `Users: ${af.systemUser.length}`, onRemove: () => { setSelectedFloatingConfigUsers([]); const next = { ...af, systemUser: [] }; const hasRemaining = next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.group.length > 0) chips.push({ label: `Groups: ${af.group.length}`, onRemove: () => { setSelectedFloatingConfigGroups([]); const next = { ...af, group: [] }; const hasRemaining = next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.systemUser.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.productProfile.length > 0) chips.push({ label: `Profiles: ${af.productProfile.length}`, onRemove: () => { setSelectedFloatingConfigProfiles([]); setSelectedFloatingConfigRoles([]); const next = { ...af, productProfile: [], profileRole: [] }; const hasRemaining = next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.systemUser.length || next.group.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.profileRole.length > 0) chips.push({ label: `Roles: ${af.profileRole.length}`, onRemove: () => { setSelectedFloatingConfigRoles([]); const next = { ...af, profileRole: [] }; const hasRemaining = next.expirationDate || next.maintenanceDate || next.createdDate || next.modifiedDate || next.systemUser.length || next.group.length || next.productProfile.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.expirationDate) chips.push({ label: `Exp: ${floatingConfigExpirationDate || af.expirationDate.slice(0, 10)}`, onRemove: () => { setFloatingConfigExpirationDate(""); const next = { ...af, expirationDate: null }; const hasRemaining = next.maintenanceDate || next.createdDate || next.modifiedDate || next.systemUser.length || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.maintenanceDate) chips.push({ label: `Maint: ${floatingConfigMaintenanceDate || af.maintenanceDate.slice(0, 10)}`, onRemove: () => { setFloatingConfigMaintenanceDate(""); const next = { ...af, maintenanceDate: null }; const hasRemaining = next.expirationDate || next.createdDate || next.modifiedDate || next.systemUser.length || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.createdDate) chips.push({ label: `Created: ${floatingConfigCreatedDate || af.createdDate.slice(0, 10)}`, onRemove: () => { setFloatingConfigCreatedDate(""); const next = { ...af, createdDate: null }; const hasRemaining = next.expirationDate || next.maintenanceDate || next.modifiedDate || next.systemUser.length || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
              if (af.modifiedDate) chips.push({ label: `Modified: ${floatingConfigModifiedDate || af.modifiedDate.slice(0, 10)}`, onRemove: () => { setFloatingConfigModifiedDate(""); const next = { ...af, modifiedDate: null }; const hasRemaining = next.expirationDate || next.maintenanceDate || next.createdDate || next.systemUser.length || next.group.length || next.productProfile.length || next.profileRole.length; setAppliedFloatingConfigFilters(hasRemaining ? next : null); } });
            }

            if (chips.length === 0) return null;
            return (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2">
                {chips.map((chip) => (
                  <Badge key={chip.label} variant="secondary" className="gap-1 py-0.5 text-xs">
                    {chip.label}
                    <button type="button" aria-label={`Remove ${chip.label}`} onClick={chip.onRemove}><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
                <button type="button" className="ml-auto text-xs text-black dark:text-white hover:text-foreground" onClick={handleClearFloatingConfigFilters}>Clear all</button>
              </div>
            );
          })()}

          {/* Results — active configs */}
          {floatingConfigMode === "active" && (
            configActiveLoading ? (
              <div className="flex h-32 items-center justify-center gap-2 rounded-lg border bg-card text-sm text-black dark:text-white"><SpinnerSVG />Loading Floating Configuration records...</div>
            ) : configActiveIsError ? (
              <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-lg border bg-card text-center">
                <p className="font-medium text-destructive">Unable to load Floating Configuration records</p>
                <p className="text-sm text-black dark:text-white">{configActiveError instanceof Error ? configActiveError.message : "The report could not be loaded."}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void floatingConfigDatasetQuery.refetch()}>Retry</Button>
              </div>
            ) : visibleConfigActiveRows.length === 0 ? (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-lg border bg-card px-4 py-8 text-center">
                <FileText className="mb-3 h-8 w-8 text-black dark:text-white" aria-hidden="true" />
                <p className="font-medium">No Floating Configuration records found</p>
                <p className="mt-1 text-sm text-black dark:text-white">No records are available for the current report and applied filters.</p>
                <p className="mt-1 text-sm text-black dark:text-white">{formatCount(0)} loaded · {formatCount(activeFloatingConfigurationTotal)} total</p>
              </div>
            ) : (
              <>
                <div className="min-h-[260px] flex-1 overflow-auto rounded-lg border">
                  <div className="border-b px-3 py-1.5 text-xs text-black dark:text-white">{formatCount(visibleConfigActiveRows.length)} loaded · {formatCount(activeFloatingConfigurationTotal)} total</div>
                  <Table className="w-full table-fixed [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-black dark:text-white">
                    <TableHeader className="sticky top-0 z-10 bg-background">
                      <TableRow>
                        <TableHead className="w-[15%]">User Group</TableHead>
                        <TableHead className="w-[19%]">Profile</TableHead>
                        <TableHead className="w-[12%]">Role</TableHead>
                        <TableHead className="w-[14%]">Created By</TableHead>
                        <TableHead className="w-[25%]">Configuration Details</TableHead>
                        <TableHead className="w-[15%]">Availability</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleConfigActiveRows.map((row: FloatingConfigurationDisplayRow) => (
                        <TableRow key={row.key}>
                          <TableCell className="truncate py-3"><span title={displayText(row.groupName)}>{displayText(row.groupName)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.productProfileName)}>{displayText(row.productProfileName)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.profileRoleName)}>{displayText(row.profileRoleName)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.createdBy)}>{displayText(row.createdBy)}</span></TableCell>
                          <TableCell className="py-2">
                            <div className="space-y-1 text-xs">
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Exp:</span> {formatReportDate(row.expirationDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Maint:</span> {formatReportDate(row.maintenanceDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Created:</span> {formatReportDate(row.createdDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Modified:</span> {formatReportDate(row.modifiedDate)}</div>
                              <div className="truncate"><span className="text-black dark:text-white">Feature:</span> <span title={[row.featureName, row.featureVersion].filter(Boolean).join(" ")}>{displayText(row.featureName)}{row.featureVersion ? ` · ${row.featureVersion}` : ""}</span></div>
                            </div>
                          </TableCell>
                          <TableCell className="py-2">
                            <div className="space-y-2 text-xs">
                              <div><span className="text-black dark:text-white">Occupied:</span> {displayText(row.numberOfOccupiedLicenses) || "0"}</div>
                              <Badge variant={String(row.availableForCheckout) === "true" ? "default" : "secondary"}>{String(row.availableForCheckout) === "true" ? "Available" : "Unavailable"}</Badge>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <PaginationBar
                    page={configActivePage}
                    totalPages={configActiveTotalPages}
                    totalItems={activeFloatingConfigurationTotal}
                    pageSize={DEFAULT_PAGE_SIZE}
                    onPageChange={setConfigActivePage}
                  />
                </div>
              </>
            )
          )}

          {/* Results — deleted configs */}
          {floatingConfigMode === "deleted" && (
            configDeletedLoading ? (
              <div className="flex h-32 items-center justify-center gap-2 rounded-lg border bg-card text-sm text-black dark:text-white"><SpinnerSVG />Loading Deleted Floating Configuration records...</div>
            ) : configDeletedIsError ? (
              <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-lg border bg-card text-center">
                <p className="font-medium text-destructive">Unable to load Deleted Floating Configuration records</p>
                <p className="text-sm text-black dark:text-white">{configDeletedError instanceof Error ? configDeletedError.message : "The report could not be loaded."}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void deletedFloatingConfigDatasetQuery.refetch()}>Retry</Button>
              </div>
            ) : visibleConfigDeletedRows.length === 0 ? (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-lg border bg-card px-4 py-8 text-center">
                <FileText className="mb-3 h-8 w-8 text-black dark:text-white" aria-hidden="true" />
                <p className="font-medium">No Deleted Floating Configuration records found</p>
                <p className="mt-1 text-sm text-black dark:text-white">No records are available for the current report and applied filters.</p>
                <p className="mt-1 text-sm text-black dark:text-white">{formatCount(0)} loaded · {formatCount(activeDeletedConfigTotal)} total</p>
              </div>
            ) : (
              <>
                <div className="min-h-[260px] flex-1 overflow-auto rounded-lg border">
                  <div className="border-b px-3 py-1.5 text-xs text-black dark:text-white">{formatCount(visibleConfigDeletedRows.length)} loaded · {formatCount(activeDeletedConfigTotal)} total</div>
                  <Table className="w-full table-fixed [&_th]:text-xs [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-black dark:text-white">
                    <TableHeader className="sticky top-0 z-10 bg-background">
                      <TableRow>
                        <TableHead className="w-[14%]">User Group</TableHead>
                        <TableHead className="w-[18%]">Profile</TableHead>
                        <TableHead className="w-[11%]">Role</TableHead>
                        <TableHead className="w-[16%]">Created / Deleted By</TableHead>
                        <TableHead className="w-[25%]">Configuration Details</TableHead>
                        <TableHead className="w-[16%]">Availability</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleConfigDeletedRows.map((row: FloatingConfigurationDisplayRow) => (
                        <TableRow key={row.key}>
                          <TableCell className="truncate py-3"><span title={displayText(row.groupName)}>{displayText(row.groupName)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.productProfileName)}>{displayText(row.productProfileName)}</span></TableCell>
                          <TableCell className="truncate py-3"><span title={displayText(row.profileRoleName)}>{displayText(row.profileRoleName)}</span></TableCell>
                          <TableCell className="py-2">
                            <div className="space-y-1 text-xs">
                              <div className="truncate"><span className="text-black dark:text-white">Created:</span> <span title={displayText(row.createdBy)}>{displayText(row.createdBy)}</span></div>
                              <div className="truncate"><span className="text-black dark:text-white">Deleted:</span> <span title={displayText(row.deletedBy)}>{displayText(row.deletedBy)}</span></div>
                            </div>
                          </TableCell>
                          <TableCell className="py-2">
                            <div className="space-y-1 text-xs">
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Exp:</span> {formatReportDate(row.expirationDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Maint:</span> {formatReportDate(row.maintenanceDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Created:</span> {formatReportDate(row.createdDate)}</div>
                              <div className="whitespace-nowrap"><span className="text-black dark:text-white">Modified:</span> {formatReportDate(row.modifiedDate)}</div>
                              <div className="truncate"><span className="text-black dark:text-white">Feature:</span> <span title={[row.featureName, row.featureVersion].filter(Boolean).join(" ")}>{displayText(row.featureName)}{row.featureVersion ? ` · ${row.featureVersion}` : ""}</span></div>
                            </div>
                          </TableCell>
                          <TableCell className="py-2">
                            <div className="space-y-1 text-xs">
                              <div><span className="text-black dark:text-white">Total:</span> {row.numberOfLicenses ?? "-"}</div>
                              <div><span className="text-black dark:text-white">Occupied:</span> {row.numberOfOccupiedLicenses ?? "-"}</div>
                              <div><span className="text-black dark:text-white">Max checkout:</span> {row.maxCheckoutTimeInHours != null && row.maxCheckoutTimeInHours !== "0" ? `${row.maxCheckoutTimeInHours}h` : "-"}</div>
                              <Badge variant={String(row.availableForCheckout) === "true" ? "default" : "secondary"}>{String(row.availableForCheckout) === "true" ? "Available" : "Unavailable"}</Badge>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <PaginationBar
                    page={configDeletedPage}
                    totalPages={configDeletedTotalPages}
                    totalItems={activeDeletedConfigTotal}
                    pageSize={DEFAULT_PAGE_SIZE}
                    onPageChange={setConfigDeletedPage}
                  />
                </div>
              </>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;
