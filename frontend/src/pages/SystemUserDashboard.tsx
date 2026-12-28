import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  usePendingLicenseRequests,
  useProcessedLicenseRequests,
  useDeleteLicenseRequest,
} from "@/hooks/useLicenseRequests";
import { useExpiringLicensesByGroups } from "@/hooks/useExpiringLicensesByGroups";
import { useExtendLicenseDates } from "@/hooks/useLicenses";
import type { ApplyLicenseExtensionInput } from "@/components/dialogs/ExtendExpiringLicenseDialog";
import type { ExpiringLicensePageItem } from "@/services/api/licenses";
import type { ExpiringFloatingConfiguration } from "@/models/usermodel";
import { useSystemUserByUsername } from "@/hooks/useSystemUsers";
import { useExpiringFloatingConfigs } from "@/hooks/useExpiringFloatingConfigs";
import { useExpiringFloatingLicenses } from "@/hooks/useExpiringFloatingLicenses";
import { useApprovalScope } from "@/hooks/useApprovalScope";
import { useAccountScopeUserGroupsSummary } from "@/hooks/useAccountScopeUserGroups";
import type { FloatingLicensePageItem } from "@/services/api/floatingLicenses";
import { InlineLicenseAssignment } from "@/components/dashboard/InlineLicenseAssignment";
import { useAuthStore } from "@/stores/authStore";
import { hasAdminRole, hasSuperuserRole } from "@/lib/authRoles";
import type { LicenseRequestApiResponse } from "@/services/api/licenseRequests";
import {
  AlertCircle,
  AlertTriangle,
  Boxes,
  CalendarPlus,
  Cloud,
  ClipboardList,
  ExternalLink,
  Layers,
  LayoutDashboard,
  Loader2,
  Search,
  SearchX,
  Trash2,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import {
  LicenseRequestReviewDialog,
  type LicenseRequestItem,
  type LicenseRequestStatus,
} from "@/components/dialogs/LicenseRequestReviewDialog";
import { ImportLicenseRequestDialog } from "@/components/dialogs/ImportLicenseRequestDialog";
import { ExtendExpiringLicenseDialog } from "@/components/dialogs/ExtendExpiringLicenseDialog";
import { ExtendFloatingConfigurationDialog } from "@/components/dialogs/ExtendFloatingConfigurationDialog";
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
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Section key type
// ─────────────────────────────────────────────────────────────────────────────

type DashboardSectionKey =
  | "pending-requests"
  | "expiring-licenses"
  | "expiring-floating-configurations"
  | "floating-licenses";



// ─────────────────────────────────────────────────────────────────────────────
// Mock Data  (replaced by API calls in Phase 4)
// GET /api/license-requests?status=PENDING
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Full LicenseRequestItem objects — contact and locale are required and must
 * contain valid strings to feed the Step 1 diff table in the review dialog.
 */
const mockPendingRequests: LicenseRequestItem[] = [
  {
    id: "request-1",
    requestReference: "LR-2026-001",
    hardwareId: "1235525385",
    requestDate: "2026-08-24",
    status: "PENDING",
    feature: "com.kpit.ecuvalidator",
    version: "3.1.0",
    requestedUserDetails: {
      email: "test.user@example.com",
      firstName: "Test",
      lastName: "User",
      company: "KPIT",
      contact: "Test Contact",
      locale: "en",
      gdprConsent: true,
      reason: "SYSTEM/PC CHANGED",
    },
    existingUserDetails: {
      email: "test.user@example.com",
      firstName: "Test",
      lastName: "User",
      company: "",
      contact: "",
      locale: "en",
      gdprConsent: true,
      orderNumber: "",
    },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Supporting Mock Data (other dashboard sections)
// ─────────────────────────────────────────────────────────────────────────────

export interface ExpiringLicense {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  profile: string;
  hardwareId: string;
  expirationDate: string;
  maintenanceDate: string;
  daysRemaining: number;
}

// Dates are computed relative to today so badge-threshold validation is always
// reproducible regardless of the calendar date. `daysRemaining` is kept on
// the type for the dialog contract but is no longer read for badge logic —
// getDaysRemaining() recalculates live from the actual date fields.
function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  // ISO date-only string (YYYY-MM-DD) so date parsing is locale-independent.
  return d.toISOString().slice(0, 10);
}

const mockExpiringLicenses: ExpiringLicense[] = [
  {
    id: "el-1",
    firstName: "Alice",
    lastName: "Müller",
    email: "alice.muller@example.com",
    company: "AGCO",
    profile: "AGCO",
    hardwareId: "A1B2C3D4E5",
    // expiration: 0d → red badge; maintenance: 23d → no badge
    expirationDate: addDays(0),
    maintenanceDate: addDays(23),
    daysRemaining: 0,
  },
  {
    id: "el-2",
    firstName: "Bob",
    lastName: "Carter",
    email: "bob.carter@example.com",
    company: "KPIT",
    profile: "UPDATE",
    hardwareId: "F6G7H8I9J0",
    // expiration: 4d → red badge; maintenance: 4d → red badge
    expirationDate: addDays(4),
    maintenanceDate: addDays(4),
    daysRemaining: 4,
  },
  {
    id: "el-3",
    firstName: "Carmen",
    lastName: "Reyes",
    email: "carmen.reyes@example.com",
    company: "Bosch",
    profile: "AGCO",
    hardwareId: "K1L2M3N4O5",
    // expiration: 10d → red badge (boundary); maintenance: 4d → red badge
    expirationDate: addDays(10),
    maintenanceDate: addDays(4),
    daysRemaining: 10,
  },
  {
    id: "el-4",
    firstName: "David",
    lastName: "Chen",
    email: "david.chen@example.com",
    company: "Magna",
    profile: "ECU_VAL",
    hardwareId: "P6Q7R8S9T0",
    // expiration: 11d → no badge; maintenance: 39d → no badge
    expirationDate: addDays(11),
    maintenanceDate: addDays(39),
    daysRemaining: 11,
  },
  {
    id: "el-5",
    firstName: "Elena",
    lastName: "Novak",
    email: "elena.novak@example.com",
    company: "Continental",
    profile: "UPDATE",
    hardwareId: "U1V2W3X4Y5",
    // expiration: 23d → no badge; maintenance: 80d → no badge
    expirationDate: addDays(23),
    maintenanceDate: addDays(80),
    daysRemaining: 23,
  },
  {
    id: "el-6",
    firstName: "Frank",
    lastName: "Weber",
    email: "frank.weber@example.com",
    company: "Bosch",
    profile: "ECU_VAL",
    hardwareId: "Z9Y8X7W6V5",
    // expiration: 9d → red badge; maintenance: 11d → no badge
    expirationDate: addDays(9),
    maintenanceDate: addDays(11),
    daysRemaining: 9,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

// ── Expiring-licenses badge threshold ────────────────────────────────────────
// Red badge renders for 0 – 10 days inclusive. Yellow badge removed entirely
// from this section. Rows beyond the threshold remain visible without a badge.
const URGENT_EXPIRY_THRESHOLD_DAYS = 10;

/**
 * Returns whole calendar days between today (midnight) and `dateValue`.
 * Negative values mean the date has already passed. Returns null when the
 * input is absent or unparseable.
 */
function getDaysRemaining(dateValue: string | Date | null | undefined): number | null {
  if (!dateValue) return null;
  const target = new Date(dateValue);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// Status badge configuration — maps LicenseRequestStatus to theme classes
const STATUS_BADGE_CONFIG: Record<
  LicenseRequestStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className:
      "border-yellow-500 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  },
  APPROVED: {
    label: "Approved",
    className:
      "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400",
  },
  REJECTED: {
    label: "Rejected",
    className: "border-destructive bg-destructive/10 text-destructive",
  },
  IMPORTED: {
    label: "Imported",
    className:
      "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
};

function RequestStatusBadge({ status }: { status: LicenseRequestStatus }) {
  const { label, className } = STATUS_BADGE_CONFIG[status];
  return (
    <Badge variant="outline" className={`text-xs ${className}`}>
      {label}
    </Badge>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// API → UI Data Mapper
// Pure function — lives outside the component tree to avoid re-creation.
// Fields intentionally omitted: password, @id, enabled.
// ─────────────────────────────────────────────────────────────────────────────

const GDPR_CONSENT_LABELS: Record<number, string> = {
  0: "Pending",
  1: "Accepted",
  2: "Exempted",
};

const REASON_LABELS: Record<number, string> = {
  0: "New Request",
  1: "System/PC Changed",
  2: "License Expired",
  3: "Other",
};

export function mapApiLicenseRequestToItem(
  raw: LicenseRequestApiResponse
): LicenseRequestItem {
  const su = raw.systemUser;

  return {
    id: String(raw.id),
    requestReference: `LR-${raw.id}`,
    requestDate: raw.receivedOn ?? "",
    // Derive status from processedOn: null = PENDING, non-null = APPROVED.
    // /request/pending only returns processedOn-null records (always PENDING).
    // /request/processed only returns processedOn-non-null records (APPROVED).
    status: raw.processedOn != null ? "APPROVED" : "PENDING",
    hardwareId: raw.hardwareId,
    feature: raw.featureName,
    version: raw.featureVersion,
    notes: raw.otherRequestComments ?? undefined,

    requestedUserDetails: {
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      company: raw.company ?? "",
      contact: raw.contact ?? "",
      locale: raw.local ?? "",
      gdprConsent: raw.gdprConsentStatus === 1,
      reason: REASON_LABELS[raw.reasonofRequest] ?? String(raw.reasonofRequest),
    },

    existingUserDetails: {
      firstName: su?.firstName ?? "",
      lastName: su?.lastName ?? "",
      email: su?.email ?? "",
      company: su?.company ?? "",
      contact: su?.contact ?? "",
      locale: su?.local ?? "",
      gdprConsent: false,
      orderNumber: raw.orderNumber ?? "",
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const formatRequestDate = (value: string): string => {
  if (!value) return "Not provided";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

// ─────────────────────────────────────────────────────────────────────────────
// Page Component
// ─────────────────────────────────────────────────────────────────────────────

export default function SystemUserDashboard() {
  // ── Role derivation ───────────────────────────────────────────────────────
  const roles = useAuthStore((s) => s.roles);
  const isSuperuser = hasSuperuserRole(roles);
  const isMainAdmin = hasAdminRole(roles);
  const preferredUsername = useAuthStore((s) => s.user?.username ?? "");
  const navigate = useNavigate();

  // ── Delete mutation ───────────────────────────────────────────────────────
  const deleteMutation = useDeleteLicenseRequest();

  // ── Extend license dates mutation ─────────────────────────────────────────
  const extendLicenseMutation = useExtendLicenseDates();

  // ── Active section ────────────────────────────────────────────────────────
  const [activeSection, setActiveSection] =
    useState<DashboardSectionKey>("pending-requests");

  // ── Dialog visibility ─────────────────────────────────────────────────────
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<LicenseRequestItem | null>(null);
  // Raw API response kept alongside the UI item so the dialog can pass
  // password and other non-display fields to the Complete mutation.
  const [selectedApiResponse, setSelectedApiResponse] =
    useState<LicenseRequestApiResponse | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  // ── Pending requests section — local visibility states ────────────────────
  const [requestSearch, setRequestSearch] = useState("");
  // Sorting state for pending/processed license request list.
  // "newest" = date descending, "oldest" = date ascending, "a-z" = name ascending.
  const [requestSort, setRequestSort] = useState<"newest" | "oldest" | "a-z">("newest");
  const [showRequestHistory, setShowRequestHistory] = useState(false);
  // Tracks the request pending deletion confirmation (null = no dialog open).
  const [deleteConfirmRequest, setDeleteConfirmRequest] = useState<{
    requestId: number;
    email: string;
  } | null>(null);
  // Tracks which request row has its inline approval panel open (string id).
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);
  // ── Expiring Licenses section state ───────────────────────────────────────
  type ExpiryFilterType = "expiration" | "maintenance";
  const [expiryFilterType, setExpiryFilterType] =
    useState<ExpiryFilterType>("expiration");
  const [expiresBefore, setExpiresBefore] = useState("");
  const [expiringLicenseSearch, setExpiringLicenseSearch] = useState("");
  const [selectedExpiringLicense, setSelectedExpiringLicense] =
    useState<ExpiringLicensePageItem | null>(null);
  const [extendDialogOpen, setExtendDialogOpen] = useState(false);

  // Ref for the "Expires before" date picker
  const expiresBeforeRef = useRef<HTMLInputElement>(null);

  // ── Expiring Floating Configurations section state ─────────────────────────
  type FloatingExpiryFilterType = "expiration" | "maintenance";
  const [floatingExpiryFilterType, setFloatingExpiryFilterType] =
    useState<FloatingExpiryFilterType>("expiration");
  const [floatingExpiresBefore, setFloatingExpiresBefore] = useState("");
  const [floatingConfigSearch, setFloatingConfigSearch] = useState("");
  const [selectedFloatingConfig, setSelectedFloatingConfig] =
    useState<ExpiringFloatingConfiguration | null>(null);
  const [extendFloatingDialogOpen, setExtendFloatingDialogOpen] =
    useState(false);

  // Ref for the floating "Expires until" date picker
  const floatingExpiresBeforeRef = useRef<HTMLInputElement>(null);

  // ── Floating Licenses section state ───────────────────────────────────────
  const [floatingLicenseExpiresBefore, setFloatingLicenseExpiresBefore] =
    useState("");
  const [floatingLicenseSearch, setFloatingLicenseSearch] = useState("");
  const floatingLicenseDateRef = useRef<HTMLInputElement>(null);

  // ── Pending License Requests — live API query (infinite) ──────────────────
  const {
    data: pendingRequestsData,
    isLoading: pendingRequestsLoading,
    isError: pendingRequestsError,
    refetch: refetchPendingRequests,
    fetchNextPage: fetchNextPendingPage,
    hasNextPage: pendingHasNextPage,
    isFetchingNextPage: pendingIsFetchingNextPage,
  } = usePendingLicenseRequests({ size: 20, enabled: isSuperuser });

  const pendingLicenseRequests = useMemo(() => {
    return (
      pendingRequestsData?.pages.flatMap((page) =>
        page.content.map(mapApiLicenseRequestToItem)
      ) ?? []
    );
  }, [pendingRequestsData]);

  // Raw API responses indexed by id — passed to the dialog for the Complete
  // mutation so it can access password and other non-display fields.
  const rawApiResponsesById = useMemo(() => {
    const map = new Map<number, LicenseRequestApiResponse>();
    pendingRequestsData?.pages.forEach((page) =>
      page.content.forEach((raw) => map.set(raw.id, raw))
    );
    return map;
  }, [pendingRequestsData]);

  const totalPendingRequests =
    pendingRequestsData?.pages[0]?.totalElements ?? 0;

  // ── Processed (History) License Requests — enabled only when toggle is on ──
  const {
    data: processedRequestsData,
    isLoading: processedRequestsLoading,
    isError: processedRequestsError,
    refetch: refetchProcessedRequests,
    fetchNextPage: fetchNextProcessedPage,
    hasNextPage: processedHasNextPage,
    isFetchingNextPage: processedIsFetchingNextPage,
  } = useProcessedLicenseRequests({ size: 20, enabled: showRequestHistory });

  const processedLicenseRequests = useMemo(() => {
    return (
      processedRequestsData?.pages.flatMap((page) =>
        page.content.map(mapApiLicenseRequestToItem)
      ) ?? []
    );
  }, [processedRequestsData]);

  const totalProcessedRequests =
    processedRequestsData?.pages[0]?.totalElements ?? 0;

  // ── Active collection — switches between pending and history ──────────────
  // All downstream variables (rendered list, counts, pagination, labels)
  // derive from this single mode-aware selection.
  const activeLicenseRequests = showRequestHistory
    ? processedLicenseRequests
    : pendingLicenseRequests;

  const totalActiveRequests = showRequestHistory
    ? totalProcessedRequests
    : totalPendingRequests;

  const activeIsLoading = showRequestHistory
    ? processedRequestsLoading
    : pendingRequestsLoading;

  const activeIsError = showRequestHistory
    ? processedRequestsError
    : pendingRequestsError;

  const activeRefetch = showRequestHistory
    ? refetchProcessedRequests
    : refetchPendingRequests;

  const fetchNextPage = showRequestHistory
    ? fetchNextProcessedPage
    : fetchNextPendingPage;

  const hasNextPage = showRequestHistory
    ? processedHasNextPage
    : pendingHasNextPage;

  const isFetchingNextPage = showRequestHistory
    ? processedIsFetchingNextPage
    : pendingIsFetchingNextPage;

  // isFetchNextPageError: true when the active query has errored
  const isFetchNextPageError = showRequestHistory
    ? processedRequestsError
    : pendingRequestsError;

  // ── Scroll sentinel ref ───────────────────────────────────────────────────
  const pendingLoadMoreRef = useRef<HTMLDivElement>(null);

  // ── IntersectionObserver — load next page when sentinel enters viewport ────
  useEffect(() => {
    if (
      activeSection !== "pending-requests" ||
      !hasNextPage ||
      isFetchingNextPage
    ) {
      return;
    }

    const target = pendingLoadMoreRef.current;

    if (!target) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { root: null, rootMargin: "600px 0px", threshold: 0.01 }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [
    activeSection,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    activeLicenseRequests.length,
  ]);

  // ── System User resolution — Admin path only (GET /sysusers gated to isMainAdmin) ──
  const { data: resolvedSystemUser } = useSystemUserByUsername(
    isMainAdmin ? preferredUsername : null
  );

  // ── Account-scoped User Groups — single source for all Group data ─────────
  const {
    data: accountGroupsData = [],
  } = useAccountScopeUserGroupsSummary();

  // ── Approval scope — single cached query; shared across the dashboard ──────
  // InlineLicenseAssignment and floating hooks all benefit from this cache hit.
  const approvalScopeQuery = useApprovalScope();

  // ── Role-aware System User ID ─────────────────────────────────────────────
  // Admin: resolved from GET /sysusers via useSystemUserByUsername.
  // Super User: provided directly by GET /approval-scope/current, no extra call.
  const effectiveSystemUserId: number | null = isMainAdmin
    ? (resolvedSystemUser?.id ?? null)
    : (approvalScopeQuery.data?.systemUserId ?? null);

  const hasEffectiveSystemUserId =
    Number.isFinite(Number(effectiveSystemUserId)) &&
    Number(effectiveSystemUserId) > 0;

  // Group IDs for all Expiring Licenses consumers — sourced from
  // the account-scoped User Groups API (no role branching needed).
  const scopedGroupIds = useMemo<string[]>(() => {
    return accountGroupsData
      .map((g) => String(g.id))
      .filter((id) => id && !Number.isNaN(Number(id)));
  }, [accountGroupsData]);

  // ── Expiring Licenses — live API (infinite scroll) ────────────────────────
  // cutoffDate: the "Expires before" date picker value, forwarded as the
  // exclusive upper-bound cutoff to the backend.  When the user has not chosen
  // a date we default to 30 days from today — matching the legacy system
  // behaviour observed on 2 September 2026 (cutoff was ~October 2, 2026).
  // The backend uses a strict less-than comparison, so licenses whose date
  // falls exactly at midnight of the cutoff are excluded.
  const getDefaultExpiringLicenseCutoff = (): Date => {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() + 30);
    return cutoff;
  };

  const activeCutoff = useMemo<Date | null>(() => {
    if (expiresBefore) {
      const selected = new Date(expiresBefore);
      return Number.isNaN(selected.getTime()) ? null : selected;
    }
    return getDefaultExpiringLicenseCutoff();
  }, [expiresBefore]);

  const {
    items: expiringItems,
    isLoading: expiringIsLoading,
    isError: expiringIsError,
    error: expiringError,
    hasNextPage: expiringHasNextPage,
    refetch: refetchExpiringLicenses,
  } = useExpiringLicensesByGroups({
    filterType: expiryFilterType,
    cutoffDate: activeCutoff,
    groupIds: scopedGroupIds,
  });

  // ── Expiring Floating Configurations — live API ───────────────────────────
  const floatingActiveCutoff = useMemo<Date | null>(() => {
    if (floatingExpiresBefore) {
      const selectedDate = new Date(floatingExpiresBefore);
      return Number.isNaN(selectedDate.getTime()) ? null : selectedDate;
    }
    const defaultDate = new Date();
    defaultDate.setHours(0, 0, 0, 0);
    defaultDate.setDate(defaultDate.getDate() + 30);
    return defaultDate;
  }, [floatingExpiresBefore]);

  const {
    data: expiringFloatingPage,
    isLoading: expiringFloatingIsLoading,
    isError: expiringFloatingIsError,
    error: expiringFloatingError,
    refetch: refetchExpiringFloating,
  } = useExpiringFloatingConfigs({
    filterType: floatingExpiryFilterType,
    cutoffDate: floatingActiveCutoff,
    systemUserId: effectiveSystemUserId,
    size: 5,
    enabled:
      hasEffectiveSystemUserId &&
      activeSection === "expiring-floating-configurations",
  });

  // ── Floating Licenses — live API ──────────────────────────────────────────
  const floatingLicenseActiveCutoff = useMemo<Date | null>(() => {
    if (floatingLicenseExpiresBefore) {
      const selectedDate = new Date(
        `${floatingLicenseExpiresBefore}T00:00:00`
      );
      return Number.isNaN(selectedDate.getTime()) ? null : selectedDate;
    }
    const defaultCutoff = new Date();
    defaultCutoff.setHours(0, 0, 0, 0);
    defaultCutoff.setDate(defaultCutoff.getDate() + 30);
    return defaultCutoff;
  }, [floatingLicenseExpiresBefore]);

  const {
    data: floatingLicensePage,
    isLoading: floatingLicensesLoading,
    isError: floatingLicensesError,
    refetch: refetchFloatingLicenses,
  } = useExpiringFloatingLicenses({
    cutoffDate: floatingLicenseActiveCutoff,
    systemUserId: effectiveSystemUserId,
    size: 5,
    enabled:
      hasEffectiveSystemUserId &&
      activeSection === "floating-licenses",
  });

  const expiringIsFetchingNextPage = false;
  const expiringFetchNextPage = () => Promise.resolve();

  useEffect(() => {
    if (expiringIsError) {
      console.error(
        "[ExpiringLicenses] Query failed:",
        expiringError
      );
    }
  }, [expiringIsError, expiringError]);

  // ── Search diagnostic (temporary) ────────────────────────────────────────
  useEffect(() => {
    if (!expiringLicenseSearch.trim()) return;
    const query = expiringLicenseSearch.trim().toLowerCase();
    console.table(
      expiringItems.slice(0, 20).map((license) => ({
        id: license.id,
        query,
        firstName: license.firstName,
        lastName: license.lastName,
        email: license.email,
        company: license.company,
        profile: license.profile,
        hardwareId: license.hardwareId,
        matches: [
          license.firstName,
          license.lastName,
          license.email,
          license.company,
          license.profile,
          license.hardwareId,
        ]
          .filter((value): value is string => typeof value === "string")
          .join(" ")
          .toLowerCase()
          .includes(query),
      }))
    );
  }, [expiringItems, expiringLicenseSearch]);

  // ── Client-side search ────────────────────────────────────────────────────
  // Deduplication and sorting are handled inside useExpiringLicensesByGroups.
  // Search is evaluated locally so typing does not trigger a network round-trip.
  const displayedExpiringLicenses = useMemo<ExpiringLicensePageItem[]>(() => {
    const query = expiringLicenseSearch.trim().toLowerCase();
    if (!query) return expiringItems;
    return expiringItems.filter((lic) =>
      [lic.firstName, lic.lastName, lic.email, lic.company, lic.profile, lic.hardwareId]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [expiringItems, expiringLicenseSearch]);

  // ── Progress counters ─────────────────────────────────────────────────────
  const expiringLoadedCount = expiringItems.length;
  const expiringTotalCount = expiringLoadedCount;

  // ── Scroll sentinel ref ───────────────────────────────────────────────────
  const expiringLoadMoreRef = useRef<HTMLDivElement>(null);

  // ── IntersectionObserver — expiring licenses ──────────────────────────────
  // TEMPORARY: observer disconnected while infinite scroll is disabled for
  // page-0 diagnosis. Restore the original useEffect body once page-0 renders.
  useEffect(() => {
    // no-op during page-0 diagnosis
  }, [expiringFetchNextPage, expiringHasNextPage, expiringIsFetchingNextPage]);

  // ─────────────────────────────────────────────────────────────────────────
  // Pipeline: Text Search → Chronological Sort
  // Operates on the active collection (pending or processed) based on toggle.
  // New pages from either infinite query recompute this memo automatically.
  // ─────────────────────────────────────────────────────────────────────────

  const filteredLicenseRequests = useMemo<LicenseRequestItem[]>(() => {
    const term = requestSearch.trim().toLowerCase();

    // Safe normalizer: converts any value to a trimmed lowercase string.
    // Handles null/undefined from API responses without throwing.
    const n = (v: string | null | undefined): string =>
      (v == null ? "" : String(v)).trim().toLowerCase();

    return activeLicenseRequests
      // Normalized text search across ALL currently loaded pages.
      // activeLicenseRequests changes whenever a new page is appended.
      .filter((r) => {
        if (!term) return true;
        const { firstName, lastName, email, company } = r.requestedUserDetails;
        const requesterName = [n(firstName), n(lastName)]
          .filter(Boolean)
          .join(" ");
        return (
          n(r.requestReference).includes(term) ||
          requesterName.includes(term) ||
          n(firstName).includes(term) ||
          n(lastName).includes(term) ||
          n(email).includes(term) ||
          n(company).includes(term) ||
          n(r.feature).includes(term) ||
          n(r.version).includes(term) ||
          n(r.hardwareId).includes(term)
        );
      })
      .sort((a, b) => {
        const n = (v: string | null | undefined): string =>
          (v == null ? "" : String(v)).trim().toLowerCase();

        switch (requestSort) {
          case "newest":
            return (b.requestDate || "").localeCompare(a.requestDate || "");
          case "oldest":
            return (a.requestDate || "").localeCompare(b.requestDate || "");
          case "a-z": {
            const nameA = [n(a.requestedUserDetails.firstName), n(a.requestedUserDetails.lastName)].filter(Boolean).join(" ");
            const nameB = [n(b.requestedUserDetails.firstName), n(b.requestedUserDetails.lastName)].filter(Boolean).join(" ");
            return nameA.localeCompare(nameB);
          }
          default:
            return 0;
        }
      });
  }, [activeLicenseRequests, requestSearch, requestSort]);

  // ── Expiring Floating Configurations — filtered & searched ────────────────
  // Map live API items to the adapter shape used by the row renderer and
  // ExtendFloatingConfigurationDialog. The backend already applies the cutoff
  // filter, so only the search term needs to be applied client-side.
  const expiringFloatingItems = expiringFloatingPage?.content ?? [];
  const expiringFloatingTotal = expiringFloatingPage?.totalElements ?? 0;

  const filteredFloatingConfigurations = useMemo<
    ExpiringFloatingConfiguration[]
  >(() => {
    const term = floatingConfigSearch.trim().toLowerCase();

    return expiringFloatingItems
      .map((cfg) => {
        // The backend returns group and profileRole as full objects even though
        // the frontend model declares them as strings. Extract name safely.
        const groupRaw = cfg.group as unknown;
        const groupName =
          groupRaw !== null && typeof groupRaw === "object"
            ? ((groupRaw as { name?: string }).name ?? "")
            : typeof groupRaw === "string"
            ? groupRaw
            : "";

        return {
          id: String(cfg.id),
          userGroupId: String(cfg.id),
          userGroupName: groupName,
          profileId: String(cfg.productProfile?.id ?? ""),
          profileName: cfg.productProfile?.name ?? "",
          expirationDate: cfg.expirationDate,
          maintenanceDate: cfg.maintenanceDate,
        };
      })
      .filter((cfg) => {
        if (!term) return true;
        return (
          cfg.userGroupName.toLowerCase().includes(term) ||
          cfg.profileName.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        const dateA =
          floatingExpiryFilterType === "expiration"
            ? a.expirationDate
            : a.maintenanceDate;
        const dateB =
          floatingExpiryFilterType === "expiration"
            ? b.expirationDate
            : b.maintenanceDate;
        return dateA.localeCompare(dateB);
      });
  }, [expiringFloatingItems, floatingConfigSearch, floatingExpiryFilterType]);

  // ── Floating Licenses — filtered & searched ───────────────────────────────
  // Backend already applies the cutoff date; only client-side search remains.
  const floatingLicenseItems: FloatingLicensePageItem[] =
    floatingLicensePage?.content ?? [];
  const floatingLicenseTotal = floatingLicensePage?.totalElements ?? 0;

  const filteredFloatingLicenses = useMemo<FloatingLicensePageItem[]>(() => {
    const term = floatingLicenseSearch.trim().toLowerCase();

    return floatingLicenseItems
      .filter((fl) => {
        if (!term) return true;
        return (
          fl.userId.toLowerCase().includes(term) ||
          fl.profileName.toLowerCase().includes(term) ||
          fl.hardwareId.toLowerCase().includes(term) ||
          fl.roleName.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        const dateA = String(a.expirationDate ?? "");
        const dateB = String(b.expirationDate ?? "");
        return dateA.localeCompare(dateB);
      });
  }, [floatingLicenseItems, floatingLicenseSearch]);

  // ── Empty state discriminator ─────────────────────────────────────────────
  const emptyTitle = showRequestHistory
    ? requestSearch.trim()
      ? "No matching processed requests"
      : "No processed requests"
    : requestSearch.trim()
    ? "No matching requests"
    : "No pending requests";

  const emptyDescription = showRequestHistory
    ? requestSearch.trim()
      ? "Try changing or clearing the search value."
      : "No processed License Requests are available."
    : requestSearch.trim()
    ? "Try changing or clearing the search value."
    : "There are no License Requests awaiting review.";

  // ── Inline approval expand/collapse ──────────────────────────────────────
  const handleToggleApproval = (requestId: string): void => {
    setExpandedRequestId((currentId) =>
      currentId === requestId ? null : requestId
    );
  };

  // Collapse the expanded row when it scrolls out of filtered results
  // (e.g. after a search term change or History toggle).
  useEffect(() => {
    if (expandedRequestId === null) return;
    const stillVisible = filteredLicenseRequests.some(
      (r) => r.id === expandedRequestId
    );
    if (!stillVisible) {
      setExpandedRequestId(null);
    }
  }, [expandedRequestId, filteredLicenseRequests]);

  // ── Navigation handler ────────────────────────────────────────────────────
  const handleSectionChange = (section: DashboardSectionKey) => {
    setReviewDialogOpen(false);
    setSelectedRequest(null);
    setExpandedRequestId(null);
    setActiveSection(section);
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleOpenReview = (request: LicenseRequestItem) => {
    setSelectedRequest(request);
    // Store the raw API response so the dialog can pass it to the Complete mutation.
    setSelectedApiResponse(rawApiResponsesById.get(Number(request.id)) ?? null);
    setReviewDialogOpen(true);
  };

  const handleViewAllRequests = () => {
    toast({
      title: "Not yet connected",
      description:
        "The complete License Requests page will be connected in a later phase.",
    });
  };

  const handleDeleteRequest = (requestId: number, email: string) => {
    setDeleteConfirmRequest({ requestId, email });
  };

  const confirmDeleteRequest = () => {
    if (!deleteConfirmRequest) return;

    const { requestId, email } = deleteConfirmRequest;
    const apiResponse = rawApiResponsesById.get(requestId);

    if (!apiResponse) {
      toast({
        title: "Request not found",
        description: "Pending request details could not be found. Refresh the page and try again.",
        variant: "destructive",
      });
      setDeleteConfirmRequest(null);
      return;
    }

    deleteMutation.mutate(
      { apiResponse, preferredUsername },
      {
        onSuccess: () => {
          toast({
            title: "Request deleted",
            description: `Pending license request for ${email} was deleted successfully.`,
          });
          setDeleteConfirmRequest(null);
        },
        onError: (error) => {
          toast({
            title: "Delete failed",
            description:
              error instanceof Error
                ? error.message
                : "The pending license request could not be deleted.",
            variant: "destructive",
          });
          setDeleteConfirmRequest(null);
        },
      }
    );
  };

  // ── Summary card configuration ────────────────────────────────────────────
  const dashboardCards = [
    {
      key: "pending-requests" as const,
      title: "Pending License Requests",
      count: totalPendingRequests,
      icon: ClipboardList,
      colorClass:
        "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
      activeClass:
        "border-sky-500 bg-sky-500/20 ring-sky-500/30",
      badgeClass:
        "bg-sky-500/20 text-sky-700 dark:text-sky-200",
    },
    {
      key: "expiring-licenses" as const,
      title: "Expiring Licenses",
      count: expiringTotalCount,
      icon: AlertCircle,
      colorClass:
        "border-lime-500/30 bg-lime-500/10 text-lime-700 dark:text-lime-300",
      activeClass:
        "border-lime-500 bg-lime-500/20 ring-lime-500/30",
      badgeClass:
        "bg-lime-500/20 text-lime-700 dark:text-lime-200",
    },
    {
      key: "expiring-floating-configurations" as const,
      title: "Expiring Floating Configurations",
      count: expiringFloatingTotal,
      icon: Boxes,
      colorClass:
        "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
      activeClass:
        "border-violet-500 bg-violet-500/20 ring-violet-500/30",
      badgeClass:
        "bg-violet-500/20 text-violet-700 dark:text-violet-200",
    },
    {
      key: "floating-licenses" as const,
      title: "Floating Licenses",
      count: floatingLicenseTotal,
      icon: Cloud,
      colorClass:
        "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
      activeClass:
        "border-slate-500 bg-slate-500/20 ring-slate-500/30",
      badgeClass:
        "bg-slate-500/20 text-slate-700 dark:text-slate-200",
    },
  ];

  // ── Section render functions ──────────────────────────────────────────────

  const renderPendingRequests = () => (
    <DashboardSection
      title="Pending License Requests"
      icon={<Search className="h-5 w-5 text-primary" />}
      description={
        showRequestHistory
          ? "Processed License Requests — approved or deleted."
          : "License requests awaiting review."
      }
      loading={activeIsLoading}
      error={activeIsError}
      onRetry={activeRefetch}
      empty={
        !activeIsLoading &&
        !activeIsError &&
        // When a search term is active, never show the empty placeholder —
        // the scroll sentinel must remain mounted so the IntersectionObserver
        // can trigger the next infinite-query page while a search is typed.
        // The "no results" feedback is rendered inline below the search box.
        !requestSearch.trim() &&
        filteredLicenseRequests.length === 0 &&
        !hasNextPage
      }
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
    >
      {/* ── Controls Row ── */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" />
          <Input
            placeholder="Search license requests..."
            value={requestSearch}
            onChange={(e) => setRequestSearch(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Switch
            id="show-history"
            checked={showRequestHistory}
            onCheckedChange={setShowRequestHistory}
          />
          <Label
            htmlFor="show-history"
            className="cursor-pointer text-sm text-black dark:text-white"
          >
            Show License Request History
          </Label>
        </div>
      </div>

      {/* ── Sort + Count ── */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-black dark:text-white">Sort By</span>
          <Select value={requestSort} onValueChange={(v) => setRequestSort(v as typeof requestSort)}>
            <SelectTrigger className="h-8 w-[130px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="a-z">Alphabetically</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-black dark:text-white">
          <span className="font-medium text-foreground">
            {filteredLicenseRequests.length}
          </span>{" "}
          loaded
          <span className="mx-2">·</span>
          <span className="font-medium text-foreground">
            {totalActiveRequests}
          </span>{" "}
          {showRequestHistory ? "total processed" : "total pending"}
        </p>
      </div>

      {/* ── Horizontal rows ── */}
      <div className="w-full min-w-0 rounded-lg border border-border">
        {/* Desktop header — visible from lg upward */}
        <div className="hidden grid-cols-[minmax(200px,1.35fr)_minmax(240px,1.5fr)_minmax(170px,0.9fr)_minmax(150px,0.65fr)] gap-4 border-b border-border/60 bg-muted/20 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-black dark:text-white lg:grid">
          <div>User</div>
          <div>Feature</div>
          <div>Hardware / Created</div>
          <div className="text-right">Actions</div>
        </div>

        {/* Inline no-results notice — shown when a search is active but the
            currently loaded pages contain no match. Keeps the sentinel in the
            DOM so the IntersectionObserver can still trigger the next page. */}
        {requestSearch.trim() && filteredLicenseRequests.length === 0 && (
          <div className="flex min-h-20 flex-col items-center justify-center gap-1 px-5 py-6 text-center">
            <SearchX className="mb-1 h-6 w-6 text-black dark:text-white" />
            <p className="text-sm font-medium text-foreground">
              {showRequestHistory
                ? "No matching processed requests in loaded pages"
                : "No matching requests in loaded pages"}
            </p>
            {hasNextPage && (
              <p className="text-xs text-black dark:text-white">
                Scroll down to load more — a match may appear.
              </p>
            )}
          </div>
        )}

        {filteredLicenseRequests.map((request) => {
          const requesterName = [
            request.requestedUserDetails.firstName,
            request.requestedUserDetails.lastName,
          ]
            .filter(Boolean)
            .join(" ")
            .trim();

          const displayName = requesterName || request.requestedUserDetails.email || "Unknown user";
          const { email } = request.requestedUserDetails;

          const isExpanded = expandedRequestId === request.id;

          return (
            // Outer row group — provides the bottom border so it wraps both
            // the summary row and the expanded panel together.
            <div
              key={request.id}
              className="border-b border-border/60 last:border-b-0"
            >
              {/* ── Summary row ── */}
              <div
                className={cn(
                  "grid min-w-0 grid-cols-1 gap-4 px-5 py-4 transition-colors sm:grid-cols-2 lg:grid-cols-[minmax(200px,1.35fr)_minmax(240px,1.5fr)_minmax(170px,0.9fr)_minmax(150px,0.65fr)] lg:items-center",
                  isExpanded ? "bg-primary/5" : "hover:bg-muted/20"
                )}
              >
                {/* ── User: Name + Email ── */}
                <div className="min-w-0">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-black dark:text-white lg:hidden">
                    User
                  </span>
                  <p className="truncate font-medium text-foreground" title={displayName}>
                    {displayName}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-black dark:text-white" title={email}>
                    {email || "Not provided"}
                  </p>
                </div>

                {/* ── Feature + Version ── */}
                <div className="min-w-0">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-black dark:text-white lg:hidden">
                    Feature
                  </span>
                  <p className="truncate text-sm text-foreground" title={request.feature}>
                    {request.feature || "Not provided"}
                  </p>
                  <p className="mt-0.5 text-xs text-black dark:text-white">
                    Version {request.version || "Not provided"}
                  </p>
                </div>

                {/* ── Hardware ID + Created On ── */}
                <div className="min-w-0">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-black dark:text-white lg:hidden">
                    Hardware / Created
                  </span>
                  <p
                    className="truncate font-mono text-sm font-medium text-foreground"
                    title={request.hardwareId}
                  >
                    {request.hardwareId || "Not provided"}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap text-xs text-black dark:text-white">
                    {formatRequestDate(request.requestDate)}
                  </p>
                </div>

                {/* ── Actions — suppressed in History mode (processed records) ── */}
                {!showRequestHistory && (
                  <div className="flex flex-nowrap items-center gap-2 sm:justify-end">
                    <Button
                      type="button"
                      size="sm"
                      className="shrink-0"
                      aria-expanded={isExpanded}
                      onClick={() => handleToggleApproval(request.id)}
                    >
                      {isExpanded ? "Close" : "Proceed"}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-black dark:text-white hover:bg-destructive/10 hover:text-destructive"
                      disabled={deleteMutation.isPending}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleDeleteRequest(
                          Number(request.id),
                          request.requestedUserDetails?.email ?? request.requestReference
                        );
                      }}
                      aria-label={`Delete ${request.requestReference}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* ── Inline approval panel — only in pending mode ── */}
              {!showRequestHistory && isExpanded && (
                <div className="border-t border-border/60 bg-muted/15 px-5 py-5">
                  <InlineLicenseAssignment
                    request={request}
                    apiResponse={
                      rawApiResponsesById.get(Number(request.id)) ?? null
                    }
                    onClose={() => setExpandedRequestId(null)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Infinite-scroll sentinel ── */}
      <div
        ref={pendingLoadMoreRef}
        className="flex min-h-20 w-full items-center justify-center py-5"
        aria-live="polite"
      >
        {isFetchNextPageError && !isFetchingNextPage ? (
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-destructive">
              Unable to load more requests.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => { void fetchNextPage(); }}
            >
              Retry
            </Button>
          </div>
        ) : isFetchingNextPage ? (
          <div className="flex items-center gap-2 text-sm text-black dark:text-white">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading more requests...
          </div>
        ) : hasNextPage ? (
          <span className="text-sm text-black dark:text-white">
            More requests will load automatically.
          </span>
        ) : activeLicenseRequests.length > 0 ? (
          <span className="text-sm text-black dark:text-white">
            {showRequestHistory
              ? "All processed requests are displayed."
              : "All pending requests are displayed."}
          </span>
        ) : null}
      </div>
    </DashboardSection>
  );

  const renderExpiringLicenses = () => (
    <DashboardSection
      title="Expiring Licenses"
      icon={<AlertTriangle className="h-5 w-5 text-warning" />}
      description="Review and extend licenses approaching expiration."
      loading={expiringIsLoading}
      error={expiringIsError}
      onRetry={() => { void refetchExpiringLicenses(); }}
      empty={
        !expiringIsLoading &&
        !expiringIsError &&
        expiringItems.length === 0
      }
      emptyTitle="No expiring licenses found"
      emptyDescription="No licenses match the current date filter. Try adjusting the Expires before date."
    >
      <div className="space-y-5">
        {/* ── Filter Toolbar ── */}
        <div className="flex flex-col gap-4 rounded-lg border border-border/60 bg-muted/20 p-4 lg:flex-row lg:items-end lg:justify-between">
          {/* Left: filter controls */}
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            {/* Expiration / Maintenance radio group */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Filter by
              </legend>
              <div className="flex items-center gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="expiry-filter-type"
                    value="expiration"
                    checked={expiryFilterType === "expiration"}
                    onChange={() => setExpiryFilterType("expiration")}
                    className="accent-primary"
                  />
                  Expiration
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="expiry-filter-type"
                    value="maintenance"
                    checked={expiryFilterType === "maintenance"}
                    onChange={() => setExpiryFilterType("maintenance")}
                    className="accent-primary"
                  />
                  Maintenance
                </label>
              </div>
            </fieldset>

            {/* Expires before date picker */}
            <div className="space-y-1.5">
              <Label
                htmlFor="expires-before"
                className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white"
              >
                Expires before
              </Label>
              <Input
                id="expires-before"
                ref={expiresBeforeRef}
                type="date"
                value={expiresBefore}
                onChange={(e) => setExpiresBefore(e.target.value)}
                onClick={() => expiresBeforeRef.current?.showPicker?.()}
                className="w-44 cursor-pointer"
              />
            </div>
          </div>

          {/* Right: User Licenses navigation */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 self-end"
            onClick={() => navigate("/users-licenses")}
          >
            <ExternalLink className="mr-2 h-3.5 w-3.5" />
            User Licenses
          </Button>
        </div>

        {/* ── Search ── */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" />
          <Input
            type="search"
            placeholder="Search by name, email, profile, company, or Hardware ID…"
            value={expiringLicenseSearch}
            onChange={(e) => setExpiringLicenseSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* ── Progress tracker ── */}
        <p className="text-xs text-black dark:text-white">
          <span className="font-medium text-foreground">
            {expiringLicenseSearch.trim()
              ? `${displayedExpiringLicenses.length} matches`
              : `${expiringLoadedCount} loaded`}
          </span>
          <span className="mx-2">·</span>
          <span className="font-medium text-foreground">{expiringTotalCount}</span>
          {" "}total
        </p>

        {expiringItems.length > 0 && expiringLicenseSearch.trim() && displayedExpiringLicenses.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-10 text-center">
            <SearchX className="mb-3 h-8 w-8 text-black dark:text-white" />
            <h3 className="text-sm font-semibold text-foreground">No matching licenses found</h3>
            <p className="mt-1 max-w-md text-sm text-black dark:text-white">
              No licenses match your search. Try a different name, email, profile, company, or hardware ID.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => setExpiringLicenseSearch("")}
            >
              Clear search
            </Button>
          </div>
        ) : displayedExpiringLicenses.length > 0 ? (
          <>
            {/* ── Column header (desktop only) ── */}
            <div className="hidden grid-cols-[2fr_1fr_1.5fr_1.5fr_auto] gap-3 border-b border-border/60 pb-2 lg:grid">
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                User
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Profile
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                License Dates
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Hardware ID
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Actions
              </span>
            </div>

            {/* ── License Rows ── */}
            <div className="divide-y divide-border/50">
              {displayedExpiringLicenses.map((lic) => (
                <div
                  key={lic.id}
                  className="grid grid-cols-1 gap-2 py-3 lg:grid-cols-[2fr_1fr_1.5fr_1.5fr_auto] lg:items-center lg:gap-3"
                >
                  {/* User */}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {lic.firstName} {lic.lastName}
                    </p>
                    <p className="truncate text-xs text-black dark:text-white">
                      {lic.email}
                    </p>
                  </div>

                  {/* Profile */}
                  <div>
                    <Badge variant="secondary" className="text-xs">
                      {lic.profile}
                    </Badge>
                  </div>

                  {/* License Dates */}
                  {(() => {
                    // Compute days live from the selected filter field so the
                    // badge switches correctly when the radio toggles.
                    const selectedDate =
                      expiryFilterType === "expiration"
                        ? lic.expirationDate
                        : lic.maintenanceDate;
                    const daysLeft = getDaysRemaining(selectedDate);
                    const showUrgentBadge =
                      daysLeft !== null &&
                      daysLeft >= 0 &&
                      daysLeft <= URGENT_EXPIRY_THRESHOLD_DAYS;

                    return (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                            Exp:
                          </span>
                          <span className="text-xs text-foreground">
                            {new Intl.DateTimeFormat("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(lic.expirationDate))}
                          </span>
                          {expiryFilterType === "expiration" && showUrgentBadge && (
                            <Badge variant="destructive" className="text-xs">
                              {daysLeft}d
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                            Maint:
                          </span>
                          <span className="text-xs text-black dark:text-white">
                            {new Intl.DateTimeFormat("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(lic.maintenanceDate))}
                          </span>
                          {expiryFilterType === "maintenance" && showUrgentBadge && (
                            <Badge variant="destructive" className="text-xs">
                              {daysLeft}d
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Hardware ID */}
                  <div className="min-w-0">
                    <p
                      className="truncate font-mono text-xs text-foreground"
                      title={lic.hardwareId}
                    >
                      {lic.hardwareId || "—"}
                    </p>
                  </div>

                  {/* Actions */}
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => {
                        setSelectedExpiringLicense(lic);
                        setExtendDialogOpen(true);
                      }}
                    >
                      <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
                      Extend
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Infinite-scroll sentinel ─────────────────────────────── */}
            <div
              ref={expiringLoadMoreRef}
              className="flex min-h-10 w-full items-center justify-center py-3"
              aria-live="polite"
            >
              {expiringIsError && !expiringIsFetchingNextPage ? (
                /* Next-page failure — keep existing rows, show inline retry */
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm text-destructive">
                    Unable to load more licenses.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => { void expiringFetchNextPage(); }}
                  >
                    Retry
                  </Button>
                </div>
              ) : expiringIsFetchingNextPage ? (
                <div className="flex items-center gap-2 text-sm text-black dark:text-white">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading more licenses...
                </div>
              ) : !expiringHasNextPage ? (
                <span className="text-sm text-black dark:text-white">
                  All expiring licenses are displayed.
                </span>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </DashboardSection>
  );

  const renderExpiringFloatingConfigurations = () => (
    <DashboardSection
      title="Expiring Floating Configurations"
      icon={<AlertTriangle className="h-5 w-5 text-warning" />}
      description="Review and extend floating license configurations approaching expiration."
      loading={expiringFloatingIsLoading}
      error={expiringFloatingIsError}
      onRetry={() => {
        void refetchExpiringFloating();
      }}
    >
      <div className="space-y-5">
        {/* ── Filter Toolbar ── */}
        <div className="flex flex-col gap-4 rounded-lg border border-border/60 bg-muted/20 p-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            {/* Expiration / Maintenance radio */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Filter by
              </legend>
              <div className="flex items-center gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="floating-expiry-filter-type"
                    value="expiration"
                    checked={floatingExpiryFilterType === "expiration"}
                    onChange={() => setFloatingExpiryFilterType("expiration")}
                    className="accent-primary"
                  />
                  Expiration
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="floating-expiry-filter-type"
                    value="maintenance"
                    checked={floatingExpiryFilterType === "maintenance"}
                    onChange={() => setFloatingExpiryFilterType("maintenance")}
                    className="accent-primary"
                  />
                  Maintenance
                </label>
              </div>
            </fieldset>

            {/* Expires Until date picker */}
            <div className="space-y-1.5">
              <Label
                htmlFor="floating-expires-before"
                className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white"
              >
                Expires until
              </Label>
              <Input
                id="floating-expires-before"
                ref={floatingExpiresBeforeRef}
                type="date"
                value={floatingExpiresBefore}
                onChange={(e) => setFloatingExpiresBefore(e.target.value)}
                onClick={() =>
                  floatingExpiresBeforeRef.current?.showPicker?.()
                }
                className="w-44 cursor-pointer"
              />
            </div>
          </div>

          {/* Floating License Configurations link */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 self-end"
            onClick={() =>
              toast({
                title: "Not yet connected",
                description:
                  "The Floating License Configurations page will be connected later.",
              })
            }
          >
            <ExternalLink className="mr-2 h-3.5 w-3.5" />
            Floating License Configurations
          </Button>
        </div>

        {/* ── Search ── */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" />
          <Input
            type="search"
            placeholder="Search by User Group or Profile…"
            value={floatingConfigSearch}
            onChange={(e) => setFloatingConfigSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* ── Record count ── */}
        <p className="text-xs text-black dark:text-white">
          {filteredFloatingConfigurations.length} loaded ·{" "}
          {expiringFloatingTotal} total configurations
        </p>

        {filteredFloatingConfigurations.length === 0 ? (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-6 text-center">
            <AlertCircle className="mb-3 h-8 w-8 text-black dark:text-white" />
            <p className="font-medium text-foreground">
              {floatingConfigSearch
                ? "No matching configurations"
                : "No expiring floating configurations found"}
            </p>
            <p className="mt-1 max-w-md text-sm text-black dark:text-white">
              {floatingConfigSearch
                ? "Try adjusting the filters or clearing the search value."
                : "No floating license configurations match the selected date criteria."}
            </p>
          </div>
        ) : (
          <>
            {/* ── Column header (desktop only) ── */}
            <div className="hidden grid-cols-[2fr_1fr_1.5fr_auto] gap-3 border-b border-border/60 pb-2 lg:grid">
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                User Group
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Profile
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                License Dates
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Action
              </span>
            </div>

            {/* ── Configuration Rows ── */}
            <div className="divide-y divide-border/50">
              {filteredFloatingConfigurations.map((cfg) => (
                <div
                  key={cfg.id}
                  className="grid grid-cols-1 gap-2 py-3 lg:grid-cols-[2fr_1fr_1.5fr_auto] lg:items-center lg:gap-3"
                >
                  {/* User Group */}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      User Group
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {cfg.userGroupName}
                    </p>
                  </div>

                  {/* Profile */}
                  <div>
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      Profile
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {cfg.profileName}
                    </Badge>
                  </div>

                  {/* License Dates */}
                  <div className="space-y-0.5">
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      License Dates
                    </p>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                        Exp:
                      </span>
                      <span className="text-xs text-foreground">
                        {new Intl.DateTimeFormat("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(cfg.expirationDate))}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                        Maint:
                      </span>
                      <span className="text-xs text-black dark:text-white">
                        {new Intl.DateTimeFormat("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(cfg.maintenanceDate))}
                      </span>
                    </div>
                  </div>

                  {/* Action */}
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => {
                        setSelectedFloatingConfig(cfg);
                        setExtendFloatingDialogOpen(true);
                      }}
                    >
                      <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
                      Extend
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Completion message ── */}
            <div className="flex min-h-10 w-full items-center justify-center py-3">
              <span className="text-sm text-black dark:text-white">
                All expiring configurations are displayed.
              </span>
            </div>
          </>
        )}
      </div>
    </DashboardSection>
  );

  const renderFloatingLicenses = () => (
    <DashboardSection
      title="Floating Licenses"
      icon={<Layers className="h-5 w-5 text-primary" />}
      description="Review active floating licenses approaching expiration."
      loading={floatingLicensesLoading}
      error={floatingLicensesError}
      onRetry={() => {
        void refetchFloatingLicenses();
      }}
    >
      <div className="space-y-5">
        {/* ── Filter Toolbar ── */}
        <div className="flex flex-col gap-4 rounded-lg border border-border/60 bg-muted/20 p-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <Label
              htmlFor="fl-expires-before"
              className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white"
            >
              Expires before
            </Label>
            <Input
              id="fl-expires-before"
              ref={floatingLicenseDateRef}
              type="date"
              value={floatingLicenseExpiresBefore}
              onChange={(e) => setFloatingLicenseExpiresBefore(e.target.value)}
              onClick={() => floatingLicenseDateRef.current?.showPicker?.()}
              className="w-44 cursor-pointer"
            />
          </div>

          {/* ── Search ── */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black dark:text-white" />
            <Input
              type="search"
              placeholder="Search by User ID, Profile, Hardware ID, or Role…"
              value={floatingLicenseSearch}
              onChange={(e) => setFloatingLicenseSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* ── Record count ── */}
        <p className="text-xs text-black dark:text-white">
          {filteredFloatingLicenses.length} loaded ·{" "}
          {floatingLicenseTotal} total licenses
        </p>

        {filteredFloatingLicenses.length === 0 ? (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-6 text-center">
            <AlertCircle className="mb-3 h-8 w-8 text-black dark:text-white" />
            <p className="font-medium text-foreground">
              {floatingLicenseSearch
                ? "No matching floating licenses found"
                : "No floating licenses found"}
            </p>
            <p className="mt-1 max-w-md text-sm text-black dark:text-white">
              {floatingLicenseSearch
                ? "Try a different user ID, profile, hardware ID, or role."
                : "No floating licenses match the selected expiration criteria."}
            </p>
          </div>
        ) : (
          <>
            {/* ── Column header (desktop only) ── */}
            <div className="hidden grid-cols-[1.5fr_1fr_1.5fr_1.5fr_1fr] gap-3 border-b border-border/60 pb-2 lg:grid">
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                User ID
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Profile
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                License Dates
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Hardware ID
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Role
              </span>
            </div>

            {/* ── License Rows ── */}
            <div className="divide-y divide-border/50">
              {filteredFloatingLicenses.map((fl) => (
                <div
                  key={fl.id}
                  className="grid grid-cols-1 gap-2 py-3 hover:bg-muted/30 lg:grid-cols-[1.5fr_1fr_1.5fr_1.5fr_1fr] lg:items-center lg:gap-3"
                >
                  {/* User ID */}
                  <div className="min-w-0">
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      User ID
                    </p>
                    <p
                      className="truncate font-mono text-sm font-medium text-foreground"
                      title={fl.userId}
                    >
                      {fl.userId}
                    </p>
                  </div>

                  {/* Profile */}
                  <div>
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      Profile
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {fl.profileName}
                    </Badge>
                  </div>

                  {/* License Dates (Expiration + Created grouped) */}
                  <div className="space-y-0.5">
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      License Dates
                    </p>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                        Exp:
                      </span>
                      <span className="text-xs text-foreground">
                        {new Intl.DateTimeFormat("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(fl.expirationDate))}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                        Created:
                      </span>
                      <span className="text-xs text-black dark:text-white">
                        {new Intl.DateTimeFormat("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(fl.createdDate))}
                      </span>
                    </div>
                  </div>

                  {/* Hardware ID */}
                  <div className="min-w-0">
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      Hardware ID
                    </p>
                    <p
                      className="truncate font-mono text-xs text-foreground"
                      title={fl.hardwareId}
                    >
                      {fl.hardwareId || "—"}
                    </p>
                  </div>

                  {/* Role */}
                  <div className="min-w-0">
                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-black dark:text-white lg:hidden">
                      Role
                    </p>
                    <p
                      className="truncate text-xs text-black dark:text-white"
                      title={fl.roleName}
                    >
                      {fl.roleName}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Completion message ── */}
            <div className="flex min-h-10 w-full items-center justify-center py-3">
              <span className="text-sm text-black dark:text-white">
                All floating licenses are displayed.
              </span>
            </div>
          </>
        )}
      </div>
    </DashboardSection>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case "pending-requests":
        return renderPendingRequests();
      case "expiring-licenses":
        return renderExpiringLicenses();
      case "expiring-floating-configurations":
        return renderExpiringFloatingConfigurations();
      case "floating-licenses":
        return renderFloatingLicenses();
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Dialogs — mounted outside section blocks to prevent unmount ── */}
      <LicenseRequestReviewDialog
        open={reviewDialogOpen}
        onOpenChange={setReviewDialogOpen}
        request={selectedRequest}
        apiResponse={selectedApiResponse}
        isSuperuser={isSuperuser}
      />

      <ImportLicenseRequestDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
      />

      <ExtendExpiringLicenseDialog
        open={extendDialogOpen}
        onOpenChange={setExtendDialogOpen}
        license={selectedExpiringLicense}
        isApplying={extendLicenseMutation.isPending}
        onApply={async (input: ApplyLicenseExtensionInput) => {
          try {
            await extendLicenseMutation.mutateAsync(input);
            toast({
              title: "License updated",
              description: "License dates updated successfully.",
            });
            setExtendDialogOpen(false);
            setSelectedExpiringLicense(null);
          } catch (error) {
            toast({
              title: "Update failed",
              description:
                error instanceof Error
                  ? error.message
                  : "The license dates could not be updated.",
              variant: "destructive",
            });
          }
        }}
      />

      <ExtendFloatingConfigurationDialog
        open={extendFloatingDialogOpen}
        onOpenChange={setExtendFloatingDialogOpen}
        configuration={selectedFloatingConfig}
      />

      <div className="w-full min-w-0 max-w-full space-y-6 overflow-x-clip">
        {/* ── Page Header ── */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="h-7 w-7 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                System User Dashboard
              </h1>
              <p className="text-sm text-black dark:text-white">
                Monitor pending requests, expiring licenses, and floating seat
                usage.
              </p>
            </div>
          </div>

          {/* Superuser-gated import trigger */}
          {isSuperuser && (
            <Button
              type="button"
              onClick={() => setImportDialogOpen(true)}
              className="shrink-0"
            >
              <Upload className="mr-2 h-4 w-4" />
              Import License Request from File
            </Button>
          )}
        </div>

        {/* ── Horizontal Summary Cards ── */}
        <div className="w-full min-w-0 px-1">
          <div className="grid w-full min-w-0 grid-cols-4 gap-4">
            {dashboardCards.map((card) => {
              const Icon = card.icon;
              const isActive = activeSection === card.key;

              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => handleSectionChange(card.key)}
                  aria-pressed={isActive}
                  className="block min-w-0 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Card
                    className={cn(
                      "h-full min-w-0 rounded-lg border transition-colors duration-200",
                      "hover:shadow-sm",
                      card.colorClass,
                      isActive &&
                        cn("border-2 shadow-sm ring-1", card.activeClass)
                    )}
                  >
                    <CardContent className="flex min-h-[112px] min-w-0 flex-col justify-between p-4">
                      <div className="flex min-w-0 items-start justify-between gap-2">
                        <Icon className="h-5 w-5 shrink-0" />

                        <Badge
                          variant="secondary"
                          className={cn(
                            "shrink-0 border-0 px-2 py-0.5",
                            card.badgeClass
                          )}
                        >
                          {card.count}
                        </Badge>
                      </div>

                      <p className="mt-4 min-w-0 text-sm font-semibold leading-5">
                        {card.title}
                      </p>
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Active Section Panel ── */}
        <div className="min-h-[360px] w-full min-w-0 max-w-full">
          {renderActiveSection()}
        </div>
      </div>

      {/* ── Delete Confirmation Dialog ── */}
      <AlertDialog
        open={deleteConfirmRequest !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirmRequest(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete License Request</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the pending license request for{" "}
              <span className="font-medium text-foreground">
                {deleteConfirmRequest?.email}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={confirmDeleteRequest}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
