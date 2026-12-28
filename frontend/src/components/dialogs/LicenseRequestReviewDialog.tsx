/**
 * LicenseRequestReviewDialog
 *
 * Single-screen license assignment workflow for incoming License Requests.
 * The user manages Hardware IDs, selects a User Group, builds Profile
 * assignments, reviews an inline summary, and finalises (or rejects) the
 * request — all without a "Continue" step.
 *
 * isSuperuser={false}: strict read-only mode — all mutation controls hidden.
 *
 * Backend mapping stubs (Phase 3 — Spring Boot):
 *   POST /api/license-requests/{id}/approve  → LicenseApproval
 *   POST /api/license-requests/{id}/reject   → LicenseRequest (status)
 *   GET  /api/user-groups                    → UserGroup[]
 *   GET  /api/profiles                       → ProfileOption[]
 *   GET  /api/profiles/{id}/roles            → RoleOption[]
 */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  useCompleteLicenseRequest,
} from "@/hooks/useLicenseRequests";
import { useAuthStore } from "@/stores/authStore";
import { useAccountScopeUserGroupsSummary } from "@/hooks/useAccountScopeUserGroups";
import { useAccountScopeProfilesSummary } from "@/hooks/useAccountScopeProfiles";
import type { LicenseRequestApiResponse } from "@/services/api/licenseRequests";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "@/components/ui/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Plus,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Public Exported Types
// ─────────────────────────────────────────────────────────────────────────────

export type LicenseRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "IMPORTED";

/** Structured details for the user who submitted the request. */
export interface RequestedUserDetails {
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  contact: string;
  locale: string;
  gdprConsent: boolean;
  /** Mandatory narrative reason supplied by the requester. */
  reason: string;
}

/** Structured details for the existing user account on record. */
export interface ExistingUserDetails {
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  contact: string;
  locale: string;
  gdprConsent: boolean;
  /** Optional order/reference number from the existing account. */
  orderNumber?: string;
}

/**
 * Full contract for a License Request item.
 * Imported by SystemUserDashboard and other consumers.
 */
export interface LicenseRequestItem {
  id: string;
  /** Human-readable reference code, e.g. "LR-2024-0042" */
  requestReference: string;
  /** Hardware ID string tied to this request */
  hardwareId: string;
  requestDate: string;
  status: LicenseRequestStatus;
  feature: string;
  version: string;
  notes?: string;
  /** Full profile of the submitting user */
  requestedUserDetails: RequestedUserDetails;
  /** Full profile of the matching existing user account */
  existingUserDetails: ExistingUserDetails;
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal Types — all IDs are numeric to match backend entities
// ─────────────────────────────────────────────────────────────────────────────

/** A validated assignment row pushed to the assignments table. */
interface Assignment {
  /** UUID used only as React key — not sent to the backend. */
  id: string;
  profileId: number;
  profileName: string;
  /** Resolved role ID — required by the Complete mutation. */
  roleId: number;
  roleName: string;
  expirationDate: string;
  maintenanceDate: string;
}

/**
 * Per-field validation error map for the assignment builder form.
 * All keys are optional; absence means no error for that field.
 */
interface AssignmentFormErrors {
  profile?: string;
  role?: string;
  expirationDate?: string;
  maintenanceDate?: string;
  duplicate?: string;
}

type ConfirmationGate = "APPROVE" | "REJECT" | null;

// ─────────────────────────────────────────────────────────────────────────────
// Timezone-Safe Date Helper
// Returns today's date as a YYYY-MM-DD string adjusted for the local timezone
// offset so the HTML5 `min` attribute never incorrectly blocks today's date
// in environments where `new Date().toISOString()` would emit UTC yesterday.
// ─────────────────────────────────────────────────────────────────────────────

const getTodayDateValue = (): string => {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - timezoneOffset).toISOString().split("T")[0];
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-Components
// ─────────────────────────────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1 text-xs text-destructive">
      <AlertCircle className="h-3 w-3 shrink-0" />
      {message}
    </p>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dialog Props
// ─────────────────────────────────────────────────────────────────────────────

export interface LicenseRequestReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: LicenseRequestItem | null;
  /**
   * Raw backend API response for the selected request.
   * Required to carry `password` and other fields not present in
   * LicenseRequestItem into the Complete mutation payload.
   * Must never be logged or displayed.
   */
  apiResponse?: LicenseRequestApiResponse | null;
  /**
   * Superuser flag.
   * true  → full mutation access (Complete, Reject).
   * false → strict read-only mode; all mutation controls hidden.
   */
  isSuperuser?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export function LicenseRequestReviewDialog({
  open,
  onOpenChange,
  request,
  apiResponse,
  isSuperuser = true,
}: LicenseRequestReviewDialogProps) {

  // ── Auth ──────────────────────────────────────────────────────────────────
  const preferredUsername = useAuthStore((s) => s.user?.username ?? "");
  const completeMutation = useCompleteLicenseRequest();

  // ── Live reference data ───────────────────────────────────────────────────
  const { data: accountGroupsData = [] } = useAccountScopeUserGroupsSummary();
  const { data: accountProfilesData = [] } = useAccountScopeProfilesSummary();

  // ── Hardware IDs ──────────────────────────────────────────────────────────
  const [hardwareIds, setHardwareIds] = useState<string[]>([]);
  const [hardwareIdInput, setHardwareIdInput] = useState<string>("");
  const [hardwareIdError, setHardwareIdError] = useState<string>("");

  // ── User Group ────────────────────────────────────────────────────────────
  const [groupSearch, setGroupSearch] = useState<string>("");
  // Stored as number — Group.id is numeric in the backend entity.
  const [selectedGroupId, setSelectedGroupId] = useState<number>(0);
  const [groupError, setGroupError] = useState<boolean>(false);

  // ── Assignment builder ────────────────────────────────────────────────────
  // formProfile stores the numeric ProductProfile id as a string for <Select>.
  const [formProfile, setFormProfile] = useState<string>("");
  // formRole stores the numeric ProfileRole id as a string for <Select>.
  // Empty string = not yet selected; "auto" = single role auto-resolved at submit.
  const [formRole, setFormRole] = useState<string>("");
  const [formExpiration, setFormExpiration] = useState<string>("");
  const [formMaintenance, setFormMaintenance] = useState<string>("");
  const [formErrors, setFormErrors] = useState<AssignmentFormErrors>({});
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  // ── Confirmation gate ────────────────────────────────────────────────────
  const [confirmGate, setConfirmGate] = useState<ConfirmationGate>(null);

  // ── Rejection reason ──────────────────────────────────────────────────────
  const [rejectionReason, setRejectionReason] = useState<string>("");
  const [rejectionReasonDraft, setRejectionReasonDraft] = useState<string>("");
  const [rejectionReasonError, setRejectionReasonError] =
    useState<boolean>(false);

  // ─────────────────────────────────────────────────────────────────────────
  // Full Reset
  // Triggered: Cancel / X / backdrop / confirmed Complete or Reject
  // ─────────────────────────────────────────────────────────────────────────

  const fullReset = () => {
    setHardwareIds([]);
    setHardwareIdInput("");
    setHardwareIdError("");
    setGroupSearch("");
    setSelectedGroupId(0);
    setGroupError(false);
    setFormProfile("");
    setFormRole("");
    setFormExpiration("");
    setFormMaintenance("");
    setFormErrors({});
    setAssignments([]);
    setConfirmGate(null);
    setRejectionReason("");
    setRejectionReasonDraft("");
    setRejectionReasonError(false);
  };

  // Reset whenever a new request is loaded — prevents bleed from prior review
  useEffect(() => {
    if (open && request) {
      fullReset();
      // Seed the Hardware ID list from the request payload
      if (request.hardwareId) {
        setHardwareIds([request.hardwareId]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.id, open]);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) fullReset();
    onOpenChange(isOpen);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Derived values
  // ─────────────────────────────────────────────────────────────────────────

  // Groups from account-scoped API — filter by search term.
  const filteredGroups = useMemo(() =>
    accountGroupsData
      .filter((g) => g.name.toLowerCase().includes(groupSearch.toLowerCase())),
    [accountGroupsData, groupSearch]
  );

  const selectedGroupName =
    accountGroupsData.find((g) => g.id === selectedGroupId)?.name ?? "";

  // Profiles from account-scoped summary API — flat list mapped to ProductProfile shape.
  const profileOptions = useMemo(() =>
    accountProfilesData.map((p) => ({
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
    })),
    [accountProfilesData]
  );

  // Roles for the currently selected profile.
  const rolesForSelectedProfile = useMemo(() => {
    if (!formProfile) return [];
    const profileId = Number(formProfile);
    const profile = profileOptions.find((p) => p.id === profileId);
    return profile?.profileRoles ?? [];
  }, [formProfile, profileOptions]);

  /**
   * Memoized lower bound for both date pickers — computed once per dialog
   * mount using the timezone-safe helper.
   */
  const minimumAssignmentDate = useMemo(() => getTodayDateValue(), []);

  // ── DOM refs for native calendar picker triggers ─────────────────────────
  const expirationInputRef = useRef<HTMLInputElement>(null);
  const maintenanceInputRef = useRef<HTMLInputElement>(null);

  /**
   * Programmatically opens the browser-native date picker calendar popup.
   * Uses `showPicker()` where available; falls back to `.focus()`.
   */
  const openDatePicker = (input: HTMLInputElement | null): void => {
    if (!input || input.disabled) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Hardware ID Actions
  // ─────────────────────────────────────────────────────────────────────────

  const handleAddHardwareId = () => {
    const trimmed = hardwareIdInput.trim();
    if (!trimmed) {
      setHardwareIdError("Hardware ID cannot be blank.");
      return;
    }
    if (hardwareIds.includes(trimmed)) {
      setHardwareIdError("This Hardware ID has already been added.");
      return;
    }
    setHardwareIds((prev) => [...prev, trimmed]);
    setHardwareIdInput("");
    setHardwareIdError("");
  };

  const handleRemoveHardwareId = (id: string) => {
    setHardwareIds((prev) => prev.filter((h) => h !== id));
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Global Validation
  // ─────────────────────────────────────────────────────────────────────────

  const isAssignmentValid =
    hardwareIds.length > 0 &&
    selectedGroupId > 0 &&
    assignments.length > 0;

  // ─────────────────────────────────────────────────────────────────────────
  // Assignment Form Validation
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Validates the profile assignment form using numeric IDs.
   * Adaptive role handling:
   *   0 roles → error (block add)
   *   1 role  → auto-selected, no selector shown
   *   >1 roles → selector shown, user must choose
   */
  const validateAssignmentForm = (): AssignmentFormErrors => {
    const errors: AssignmentFormErrors = {};
    const today = getTodayDateValue();
    const profileId = Number(formProfile);

    if (!formProfile || !Number.isFinite(profileId) || profileId <= 0) {
      errors.profile = "A valid Profile is required.";
    } else {
      // Role validation
      if (rolesForSelectedProfile.length === 0) {
        errors.role = "The selected Profile has no Roles — it cannot be assigned.";
      } else if (rolesForSelectedProfile.length > 1) {
        const roleId = Number(formRole);
        if (!formRole || !Number.isFinite(roleId) || roleId <= 0) {
          errors.role = "A Role must be selected for this Profile.";
        } else {
          const roleBelongsToProfile = rolesForSelectedProfile.some(
            (r) => r.id === roleId
          );
          if (!roleBelongsToProfile) {
            errors.role = "The selected Role does not belong to this Profile.";
          }
        }
      }
      // 1 role — auto-selected at submit, no error needed

      // Duplicate check by numeric profileId
      if (!errors.profile) {
        const duplicate = assignments.some((a) => a.profileId === profileId);
        if (duplicate) {
          errors.duplicate = "This Profile has already been assigned.";
        }
      }
    }

    if (!formExpiration.trim()) {
      errors.expirationDate = "Expiration date is required.";
    } else if (formExpiration < today) {
      errors.expirationDate = "Expiration date cannot be in the past.";
    }

    if (!formMaintenance.trim()) {
      errors.maintenanceDate = "Maintenance date is required.";
    } else if (formMaintenance < today) {
      errors.maintenanceDate = "Maintenance date cannot be in the past.";
    }

    if (
      formExpiration &&
      formMaintenance &&
      !errors.expirationDate &&
      !errors.maintenanceDate &&
      formMaintenance > formExpiration
    ) {
      errors.maintenanceDate =
        "Maintenance date cannot be later than the expiration date.";
    }

    return errors;
  };

  const handleAddAssignment = () => {
    const errors = validateAssignmentForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const profileId = Number(formProfile);
    const selectedProfile = profileOptions.find((p) => p.id === profileId);
    const profileName = selectedProfile?.name ?? String(profileId);

    // Adaptive role resolution:
    //   1 role  → auto-select silently
    //   >1 roles → use formRole (validated above)
    let resolvedRole = rolesForSelectedProfile.length === 1
      ? rolesForSelectedProfile[0]
      : rolesForSelectedProfile.find((r) => r.id === Number(formRole));

    if (!resolvedRole) return; // should not reach here after validation

    setAssignments((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        profileId,
        profileName,
        roleId: resolvedRole.id,
        roleName: resolvedRole.name,
        expirationDate: formExpiration,
        maintenanceDate: formMaintenance,
      },
    ]);

    // Clear builder fields — preserve group and hardware IDs
    setFormProfile("");
    setFormRole("");
    setFormExpiration("");
    setFormMaintenance("");
    setFormErrors({});
  };

  const handleRemoveAssignment = (id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleProfileChange = (value: string) => {
    setFormProfile(value);
    setFormRole(""); // clear role when profile changes
    setFormErrors((prev) => ({
      ...prev,
      profile: undefined,
      role: undefined,
      duplicate: undefined,
    }));
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Submission Gates
  // ─────────────────────────────────────────────────────────────────────────

  const handleApproveClick = () => {
    if (!isAssignmentValid) {
      // The inline alert already communicates the issue; open the gate only
      // when the form is complete.
      return;
    }
    setConfirmGate("APPROVE");
  };

  const handleRejectClick = () => {
    setRejectionReasonDraft("");
    setRejectionReasonError(false);
    setConfirmGate("REJECT");
  };

  const handleGateRejectConfirm = () => {
    if (!rejectionReasonDraft.trim()) {
      setRejectionReasonError(true);
      return;
    }
    setRejectionReason(rejectionReasonDraft);
    setRejectionReasonError(false);
    handleConfirmedReject();
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Confirmed Actions
  // Backend stubs (Phase 3):
  //   POST /api/license-requests/{id}/approve → LicenseApproval
  //   POST /api/license-requests/{id}/reject  → LicenseRequest (status)
  // ─────────────────────────────────────────────────────────────────────────

  const handleConfirmedApprove = () => {
    if (!apiResponse) {
      toast({
        title: "Cannot complete",
        description:
          "The original request data is unavailable. Close and reopen the dialog.",
        variant: "destructive",
      });
      setConfirmGate(null);
      return;
    }

    // All IDs are already numeric from the live API data — no conversion needed.
    const profileAssignments = assignments.map((a) => ({
      profileId: a.profileId,
      roleId: a.roleId,
      expirationDate: a.expirationDate,
      maintenanceDate: a.maintenanceDate,
    }));

    setConfirmGate(null);

    completeMutation.mutate(
      {
        apiResponse,
        preferredUsername,
        selectedHardwareIdStrings: hardwareIds,
        groupId: selectedGroupId,
        profileAssignments,
      },
      {
        onSuccess: () => {
          toast({
            title: "License Request completed",
            description: "License assignments have been applied and the request has been processed.",
          });
          fullReset();
          onOpenChange(false);
        },
        onError: (error) => {
          toast({
            title: "Completion failed",
            description:
              error instanceof Error
                ? error.message
                : "An unexpected error occurred. Please try again.",
            variant: "destructive",
          });
          // Keep the dialog open so the operator can see the error and decide.
        },
      }
    );
  };

  const handleConfirmedReject = () => {
    // TODO Phase 3: useLicenseRequests.reject(request.id, { reason: rejectionReason })
    void rejectionReason; // consumed by backend stub above
    setConfirmGate(null);
    toast({
      title: "Request Rejected",
      description:
        "The request passed frontend validation. Backend rejection integration is pending.",
      variant: "destructive",
    });
    fullReset();
    onOpenChange(false);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Guard
  // ─────────────────────────────────────────────────────────────────────────

  if (!request) return null;

  const { requestedUserDetails: req } = request;

  // ─────────────────────────────────────────────────────────────────────────
  // Combined Assignment Content
  // ─────────────────────────────────────────────────────────────────────────

  const renderAssignmentContent = () => (
    <div className="space-y-6">

      {/* ── Block 1: Hardware IDs ── */}
      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
          <ClipboardList className="h-3.5 w-3.5" />
          Hardware IDs{" "}
          {isSuperuser && <span className="text-destructive">*</span>}
        </p>

        {isSuperuser && (
          <div className="min-w-0 rounded-lg border border-border p-4">
            <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <Input
                  value={hardwareIdInput}
                  onChange={(event) => {
                    setHardwareIdInput(event.target.value);
                    if (hardwareIdError) setHardwareIdError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddHardwareId();
                    }
                  }}
                  placeholder="Enter Hardware ID..."
                  className="h-10 w-full"
                  aria-invalid={Boolean(hardwareIdError)}
                />
                {hardwareIdError && (
                  <p className="mt-1.5 text-sm text-destructive">
                    {hardwareIdError}
                  </p>
                )}
              </div>

              <Button
                type="button"
                className="h-10 shrink-0 sm:min-w-[96px]"
                onClick={handleAddHardwareId}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add
              </Button>
            </div>

            {hardwareIds.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {hardwareIds.map((hardwareId) => (
                  <Badge
                    key={hardwareId}
                    variant="secondary"
                    className="flex max-w-full items-center gap-2 px-3 py-1.5"
                  >
                    <span className="max-w-[240px] truncate font-mono">
                      {hardwareId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHardwareId(hardwareId)}
                      aria-label={`Remove Hardware ID ${hardwareId}`}
                      className="shrink-0 rounded-sm text-black dark:text-white hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {!isSuperuser && hardwareIds.length === 0 && (
          <div className="flex h-10 items-center justify-center rounded-md border border-dashed border-border bg-muted/10 text-xs text-black dark:text-white">
            No Hardware IDs added yet.
          </div>
        )}

        {!isSuperuser && hardwareIds.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {hardwareIds.map((hid) => (
              <Badge
                key={hid}
                variant="secondary"
                className="font-mono text-xs"
              >
                {hid}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* ── Block 2: User Group (compact radio-style rows) ── */}
      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
          <Users className="h-3.5 w-3.5" />
          Assign to User Group{" "}
          {isSuperuser && <span className="text-destructive">*</span>}
        </p>

        {isSuperuser && (
          <Input
            placeholder="Search groups…"
            value={groupSearch}
            onChange={(e) => {
              setGroupSearch(e.target.value);
              setGroupError(false);
            }}
            className="h-8 text-sm"
          />
        )}

        <ScrollArea className="h-32 rounded-md border border-border">
          {filteredGroups.length === 0 ? (
            <p className="px-3 py-4 text-center text-sm text-black dark:text-white">
              No groups match your search.
            </p>
          ) : (
            <div className="py-1">
              {filteredGroups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  disabled={!isSuperuser}
                  onClick={() => {
                    if (!isSuperuser) return;
                    setSelectedGroupId(group.id);
                    setGroupError(false);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm transition-colors ${
                    !isSuperuser
                      ? "cursor-default opacity-60"
                      : "hover:bg-muted/50"
                  } ${
                    selectedGroupId === group.id && group.id > 0
                      ? "bg-primary/10 font-medium text-primary"
                      : "text-foreground"
                  }`}
                >
                  {group.name}
                  {selectedGroupId === group.id && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  )}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>

        {selectedGroupId && (
          <p className="text-xs text-black dark:text-white">
            Selected:{" "}
            <span className="font-medium text-foreground">
              {selectedGroupName}
            </span>
          </p>
        )}

        {groupError && (
          <Alert variant="destructive" className="py-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              A User Group must be selected before completing.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* ── Block 3: Profile Assignment Builder ── */}
      {isSuperuser && (
        <div className="space-y-3 rounded-lg border border-border p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
            Add Profile{" "}
            <span className="text-destructive">*</span>
          </p>

          {formErrors.duplicate && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                {formErrors.duplicate}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Profile selector */}
            <div className="space-y-1">
              <Label className="text-xs">
                Profile <span className="text-destructive">*</span>
              </Label>
              <Select value={formProfile} onValueChange={handleProfileChange}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Select profile" />
                </SelectTrigger>
                <SelectContent>
                  {profileOptions.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={formErrors.profile} />
            </div>

            {/* Role selector — shown only when profile has multiple roles */}
            {formProfile && rolesForSelectedProfile.length > 1 && (
              <div className="space-y-1">
                <Label className="text-xs">
                  Role <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formRole}
                  onValueChange={(value) => {
                    setFormRole(value);
                    setFormErrors((prev) => ({ ...prev, role: undefined }));
                  }}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {rolesForSelectedProfile.map((r) => (
                      <SelectItem key={r.id} value={String(r.id)}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={formErrors.role} />
              </div>
            )}

            {/* Auto-role notice — shown when profile has exactly one role */}
            {formProfile && rolesForSelectedProfile.length === 1 && (
              <div className="space-y-1">
                <Label className="text-xs text-black dark:text-white">Role</Label>
                <p className="flex h-8 items-center text-sm text-black dark:text-white">
                  {rolesForSelectedProfile[0].name}{" "}
                  <span className="ml-1 text-xs">(auto-selected)</span>
                </p>
              </div>
            )}

            {/* Expiration Date */}
            <div className="space-y-1">
              <Label htmlFor="license-expiration-date" className="text-xs">
                Expiration Date <span className="text-destructive">*</span>
              </Label>
              <Input
                ref={expirationInputRef}
                id="license-expiration-date"
                type="date"
                value={formExpiration}
                aria-invalid={Boolean(formErrors.expirationDate)}
                className="h-8 cursor-pointer text-sm"
                onClick={() => openDatePicker(expirationInputRef.current)}
                onChange={(e) => {
                  const newExpiration = e.target.value;
                  setFormExpiration(newExpiration);
                  // Auto-clear maintenance when it would now precede the new ceiling
                  if (
                    formMaintenance &&
                    newExpiration &&
                    formMaintenance > newExpiration
                  ) {
                    setFormMaintenance("");
                  }
                  setFormErrors((prev) => ({
                    ...prev,
                    expirationDate: undefined,
                    maintenanceDate: undefined,
                  }));
                }}
              />
              <FieldError message={formErrors.expirationDate} />
            </div>

            {/* Maintenance Date */}
            <div className="space-y-1">
              <Label htmlFor="license-maintenance-date" className="text-xs">
                Maintenance Date <span className="text-destructive">*</span>
              </Label>
              <Input
                ref={maintenanceInputRef}
                id="license-maintenance-date"
                type="date"
                value={formMaintenance}
                max={formExpiration || undefined}
                disabled={!formExpiration}
                aria-invalid={Boolean(formErrors.maintenanceDate)}
                className="h-8 cursor-pointer text-sm disabled:cursor-not-allowed"
                onClick={() => openDatePicker(maintenanceInputRef.current)}
                onChange={(e) => {
                  setFormMaintenance(e.target.value);
                  setFormErrors((prev) => ({
                    ...prev,
                    maintenanceDate: undefined,
                  }));
                }}
              />
              <FieldError message={formErrors.maintenanceDate} />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              onClick={handleAddAssignment}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Profile
            </Button>
          </div>
        </div>
      )}

      {/* ── Block 4: Selected Profiles List ── */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
          Selected Profiles
          {assignments.length > 0 && (
            <span className="ml-1 text-foreground">({assignments.length})</span>
          )}
        </p>

        {assignments.length === 0 ? (
          <div className="flex h-12 items-center justify-center rounded-md border border-dashed border-border bg-muted/10 text-xs text-black dark:text-white">
            No Profile assignments have been added.
          </div>
        ) : (
          <div className="overflow-hidden rounded-md border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-black dark:text-white">
                    Profile
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-black dark:text-white">
                    Expiration Date
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-black dark:text-white">
                    Maintenance Date
                  </th>
                  {isSuperuser && <th className="w-10" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {assignments.map((a) => (
                  <tr key={a.id} className="bg-background hover:bg-muted/20">
                    <td className="px-3 py-2">
                      <Badge variant="secondary" className="text-xs">
                        {a.profileName}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-black dark:text-white">
                      {a.expirationDate}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-black dark:text-white">
                      {a.maintenanceDate}
                    </td>
                    {isSuperuser && (
                      <td className="px-2 py-2 text-right">
                        <TooltipProvider delayDuration={300}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                                onClick={() => handleRemoveAssignment(a.id)}
                                aria-label="Remove assignment"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                              Remove assignment
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Block 5: Inline Compact Summary Panel ── */}
      <div className="rounded-lg border border-border bg-muted/50 p-4">
        <h3 className="font-semibold text-foreground">Assignment Summary</h3>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <p className="text-black dark:text-white">Hardware IDs</p>
            <p className="font-medium text-foreground">
              {hardwareIds.length} selected
            </p>
          </div>
          <div>
            <p className="text-black dark:text-white">User Group</p>
            <p className="font-medium text-foreground">
              {selectedGroupName || "Not selected"}
            </p>
          </div>
          <div>
            <p className="text-black dark:text-white">Profiles</p>
            <p className="font-medium text-foreground">
              {assignments.length} selected
            </p>
          </div>
        </div>
      </div>

      {/* ── Inline Validation Alert (superuser only) ── */}
      {isSuperuser && !isAssignmentValid && (
        <Alert variant="destructive" className="py-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Add at least one Hardware ID, select a User Group, and add at least
            one Profile before completing.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Confirmation Gates
  // Rendered outside the main Dialog to avoid Radix z-index collisions.
  // ─────────────────────────────────────────────────────────────────────────

  const renderApprovalGate = () => (
    <AlertDialog
      open={confirmGate === "APPROVE"}
      onOpenChange={(isOpen) => !isOpen && setConfirmGate(null)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            Complete License Request?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm">
              <p>
                Complete this License Request? The selected User Group and
                License assignments will be applied.
              </p>
              <div className="rounded-md border border-border bg-muted/20 p-2 text-xs">
                <p>
                  <span className="font-medium">Group: </span>
                  {selectedGroupName}
                </p>
                <p>
                  <span className="font-medium">Hardware IDs: </span>
                  {hardwareIds.length}
                </p>
                <p>
                  <span className="font-medium">Assignments: </span>
                  {assignments.length} license assignment
                  {assignments.length !== 1 ? "s" : ""}
                </p>
              </div>
              <p className="italic text-black dark:text-white">
                The request passed frontend validation. Backend approval
                integration is pending.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirmedApprove}>
            Confirm Completion
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const renderRejectionGate = () => (
    <AlertDialog
      open={confirmGate === "REJECT"}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setConfirmGate(null);
          setRejectionReasonError(false);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-destructive" />
            Reject License Request?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm">
              <p>
                This action will reject the license request from:{" "}
                <span className="font-medium text-foreground">
                  {req.firstName} {req.lastName} ({req.email})
                </span>
              </p>

              {/* Rejection reason capture — required before confirming */}
              <div className="space-y-1.5">
                <Label className="text-xs">
                  Reason for rejection{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  placeholder="Provide a clear reason for rejection…"
                  value={rejectionReasonDraft}
                  onChange={(e) => {
                    setRejectionReasonDraft(e.target.value);
                    if (e.target.value.trim()) setRejectionReasonError(false);
                  }}
                  className="min-h-[72px] resize-none text-sm"
                  autoFocus
                />
                <FieldError
                  message={
                    rejectionReasonError
                      ? "A rejection reason is required before rejecting."
                      : undefined
                  }
                />
              </div>

              <p className="italic text-black dark:text-white">
                The request passed frontend validation. Backend rejection
                integration is pending.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={() => {
              setRejectionReasonDraft("");
              setRejectionReasonError(false);
            }}
          >
            Cancel
          </AlertDialogCancel>
          {/*
           * Use a plain Button instead of AlertDialogAction to prevent
           * Radix from auto-closing before our inline validation runs.
           */}
          <Button
            type="button"
            variant="destructive"
            onClick={handleGateRejectConfirm}
          >
            Confirm Rejection
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      {renderApprovalGate()}
      {renderRejectionGate()}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="flex max-h-[90vh] w-full flex-col overflow-hidden bg-card sm:max-w-[680px]">
          <DialogHeader className="shrink-0">
            <DialogTitle className="text-base">
              License Request{" "}
              <span className="font-mono text-sm font-normal text-black dark:text-white">
                {request.requestReference}
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-1 py-2">
            {renderAssignmentContent()}
          </div>

          <DialogFooter className="shrink-0 gap-2 border-t border-border pt-4">
            {isSuperuser ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={completeMutation.isPending}
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={completeMutation.isPending}
                  onClick={handleRejectClick}
                  className="gap-1"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>

                <Button
                  type="button"
                  disabled={!isAssignmentValid || completeMutation.isPending}
                  onClick={handleApproveClick}
                  className="gap-1"
                >
                  {completeMutation.isPending ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Completing…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Complete
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
