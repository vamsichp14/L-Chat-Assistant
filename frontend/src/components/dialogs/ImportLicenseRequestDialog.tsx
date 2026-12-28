import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { usersApi } from "@/services/api/users";
import type { User } from "@/models/usermodel";
import { useAccountScopeUserGroupsSummary } from "@/hooks/useAccountScopeUserGroups";
import { useAccountScopeProfilesSummary } from "@/hooks/useAccountScopeProfiles";
import type { ProductProfile } from "@/models/apimodel";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronsUpDown,
  FileX2,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useCreateLicenseRequest,
  useCompleteLicenseRequest,
} from "@/hooks/useLicenseRequests";
import type { CompleteLicenseRequestInput } from "@/hooks/useLicenseRequests";
import type { LicenseRequestApiResponse } from "@/services/api/licenseRequests";
import { useAuthStore } from "@/stores/authStore";

// ─── Upload Profile Constants ─────────────────────────────────────────────────

const ACCEPTED_FILE_EXTENSIONS = [".lrq", ".json", ".txt"];
const ACCEPTED_FILE_TYPES = ".lrq,.json,.txt,application/json,text/plain";
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// ─── Types ────────────────────────────────────────────────────────────────────

type ValidationError =
  | "NO_FILE"
  | "INVALID_TYPE"
  | "EMPTY_FILE"
  | "FILE_TOO_LARGE"
  | "PARSE_ERROR"
    | "MISSING_FIELDS";


const VALIDATION_MESSAGES: Record<ValidationError, string> = {
  NO_FILE: "Please select a License Request file.",
  INVALID_TYPE: "Only License Request files (.lrq, .json, or .txt) are supported.",
  EMPTY_FILE: "The selected file is empty.",
  FILE_TOO_LARGE: "The selected file exceeds the 10 MB size limit.",
  PARSE_ERROR:
    "Unable to read the license request file. Select a valid License Request file.",
  MISSING_FIELDS:
    "The selected file is missing one or more required fields: email, hardwareId, or featureName.",
};

// ─── User lookup status ───────────────────────────────────────────────────────

type UserLookupStatus = "idle" | "loading" | "existing" | "new" | "error";

// ─── Parsed request type ──────────────────────────────────────────────────────

interface ParsedLicenseRequest {
  firstName: string;
  lastName: string;
  /** Required by PUT /request @NotBlank — never display, log, or expose. */
  password: string;
  email: string;
  company: string;
  contact: string;
  local: string;
  hardwareId: string;
  featureName: string;
  featureVersion: string;
  reasonofRequest: number;
  orderNumber: string;
  otherRequestComments: string;
  gdprConsentStatus: string;
    receivedOn: string | null;
  /** True when the file had no password and a temporary one was generated. */
  passwordGenerated: boolean;
}

/**
 * POST /request rejects a blank password (LicenseRequestServiceImpl.valid), and
 * the same value becomes the new License User's password on approval. When the
 * imported file carries none, generate a random one; the user sets their own
 * through the password-reset flow.
 */
function generateTemporaryPassword(length = 20): string {
  const alphabet =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"] as const;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function validateFile(file: File): ValidationError | null {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  const mime = file.type;

  if (!ACCEPTED_FILE_EXTENSIONS.includes(ext)) return "INVALID_TYPE";
  // .lrq has no registered MIME type — allow empty/unknown MIME for it
  if (
    mime !== "" &&
    !["application/json", "text/plain", "text/json", "application/octet-stream"].includes(mime)
  ) {
    // Only reject if extension is also not .lrq
    if (ext !== ".lrq") return "INVALID_TYPE";
  }
  if (file.size === 0) return "EMPTY_FILE";
  if (file.size > MAX_FILE_SIZE) return "FILE_TOO_LARGE";
  return null;
}

/**
 * Maps a GDPR consent ordinal (0/1/2) or string name to a display label.
 * Treats the lrq field which may be a string like "ACCEPTED" or ordinal number.
 */
function gdprConsentLabel(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return "PENDING";
  if (typeof raw === "number") {
    return raw === 0 ? "PENDING" : raw === 1 ? "ACCEPTED" : raw === 2 ? "EXEMPTED" : "PENDING";
  }
  const s = String(raw).trim().toUpperCase();
  if (s === "ACCEPTED" || s === "EXEMPTED" || s === "PENDING") return s;
  return "PENDING";
}

/**
 * Maps a gdprConsentStatus string to the ordinal required by the API.
 * 0 = PENDING, 1 = ACCEPTED, 2 = EXEMPTED
 */
function gdprConsentOrdinal(status: string): 0 | 1 | 2 {
  const s = status.trim().toUpperCase();
  if (s === "ACCEPTED") return 1;
  if (s === "EXEMPTED") return 2;
  return 0;
}

// ─── ImportedDetail ───────────────────────────────────────────────────────────

interface ImportedDetailProps {
  label: string;
  value: string | number | null | undefined;
}

const ImportedDetail = ({ label, value }: ImportedDetailProps) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-black dark:text-white">
        {label}
      </p>
      <p className="mt-1 break-words text-sm text-foreground">{String(value)}</p>
    </div>
  );
};

// ─── Date helpers ─────────────────────────────────────────────────────────────

const getTodayDateString = (): string => new Date().toISOString().slice(0, 10);

// ─── Dropdown portal props ────────────────────────────────────────────────────
// Matches the pattern used by InlineLicenseAssignment so menus escape the
// scrollable dialog body and render at the correct z-index.

const dropdownContentProps = {
  position: "popper" as const,
  side: "bottom" as const,
  align: "start" as const,
  sideOffset: 4,
  avoidCollisions: true,
  collisionPadding: 16,
  className: "z-[100] max-h-[260px] overflow-y-auto",
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface ImportLicenseRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ImportLicenseRequestDialog({
  open,
  onOpenChange,
}: ImportLicenseRequestDialogProps) {
  // ── Auth ──
  const currentUsername = useAuthStore((s) => s.user?.username ?? "");

  // ── Mutations ──
  // Stage 1: POST /request — create the imported License Request
  const createLicenseRequest = useCreateLicenseRequest();
  // Stage 2: full approval sequence (API 0-4) — reuses the existing mutation
  const completeMutation = useCompleteLicenseRequest();

  // ── Internal state ──
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] =
    useState<ValidationError | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [parsedRequest, setParsedRequest] =
    useState<ParsedLicenseRequest | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [userLookupStatus, setUserLookupStatus] =
    useState<UserLookupStatus>("idle");
  const [existingUser, setExistingUser] = useState<User | null>(null);
  const [userLookupError, setUserLookupError] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<number>(0);
  const [groupPopoverOpen, setGroupPopoverOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<number>(0);
  const [profilePopoverOpen, setProfilePopoverOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<number>(0);
  const [expirationDate, setExpirationDate] = useState("");
  const [maintenanceDate, setMaintenanceDate] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  // True while both stages are running (prevents double-click and dialog close)
  const [isApproving, setIsApproving] = useState(false);

  // ── Per-field inline validation errors ────────────────────────────────────
  const [fieldErrors, setFieldErrors] = useState<{
    group?: string;
    profile?: string;
    expirationDate?: string;
    maintenanceDate?: string;
  }>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const expirationRef = useRef<HTMLInputElement>(null);
  const maintenanceRef = useRef<HTMLInputElement>(null);
  // Refs for scrolling to first invalid field
  const groupTriggerRef = useRef<HTMLButtonElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);

  // ── Groups + Profiles — account-scoped for all roles ─────────────────────
  // User Groups: useAccountScopeUserGroupsSummary().
  // Profiles: useAccountScopeProfilesSummary().
  const { data: accountGroupsData = [], isLoading: isGroupsLoading, isError: isGroupsError } =
    useAccountScopeUserGroupsSummary();
  const {
    data: accountProfilesData = [],
    isLoading: isProfilesLoading,
    isError: isProfilesError,
    refetch: refetchProfiles,
  } = useAccountScopeProfilesSummary();

  const availableGroups = useMemo(() => {
    // Existing user: the group is fixed to the user's current group.
    const existingGroup = existingUser?.group;
    const groupSource =
      existingGroup?.id != null
        ? [{ id: existingGroup.id, name: existingGroup.name }]
        : accountGroupsData;
    return groupSource.map((g) => ({
      id: g.id,
      name: g.name,
      "@id": String(g.id),
      comment: null,
      parent: null,
      children: [],
      floatingLicenseConfigs: [],
      enabled: true,
      isCustomerConfig: false,
    }));
  }, [accountGroupsData, existingUser]);

  // Base profiles from account-scoped summary API — all roles.
  const baseProfiles = useMemo<ProductProfile[]>(() => {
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
    })) as ProductProfile[];
  }, [accountProfilesData]);

  // When the imported user already exists, collect the profiles already
  // assigned to them from their license records (license.productProfile),
  // deduplicated by numeric id.
  const existingUserProfiles = useMemo<ProductProfile[]>(() => {
    if (!existingUser || !Array.isArray(existingUser.licenses)) return [];
    const seen = new Set<number>();
    const profiles: ProductProfile[] = [];
    for (const lic of existingUser.licenses) {
      const pp = lic.productProfile;
      if (!pp || typeof pp.id !== "number" || pp.id <= 0) continue;
      if (seen.has(pp.id)) continue;
      seen.add(pp.id);
      profiles.push(pp);
    }
    return profiles;
  }, [existingUser]);

  // Existing user: profiles already assigned to them are not offered again.
  const availableProfiles = useMemo<ProductProfile[]>(() => {
    if (existingUserProfiles.length === 0) return baseProfiles;
    const allocatedIds = new Set(existingUserProfiles.map((p) => Number(p.id)));
    return baseProfiles.filter((p) => !allocatedIds.has(Number(p.id)));
  }, [baseProfiles, existingUserProfiles]);

  const selectedProfile = useMemo(
    () => availableProfiles.find((p) => Number(p.id) === selectedProfileId) ?? null,
    [availableProfiles, selectedProfileId]
  );

  // Roles live on profileRoles — same property on both ProductProfile and ApprovalScopeProfile
  const rolesForProfile: any[] = (selectedProfile as any)?.profileRoles ?? [];

  // Auto-select role when exactly one is available; clear when profile changes
  useEffect(() => {
    const profileRoles: any[] = (selectedProfile as any)?.profileRoles ?? [];
    setSelectedRoleId(profileRoles.length === 1 ? profileRoles[0].id : 0);
  }, [selectedProfile]);

  // Preselect the existing user's group when the lookup resolves
  useEffect(() => {
    if (userLookupStatus === "existing" && existingUser?.group?.id != null) {
      setSelectedGroupId(existingUser.group.id);
    }
  }, [userLookupStatus, existingUser]);

  // ── Full reset on close ──
  const resetState = useCallback(() => {
    setSelectedFile(null);
    setValidationError(null);
    setIsImporting(false);
    setParsedRequest(null);
    setIsDragOver(false);
    setUserLookupStatus("idle");
    setExistingUser(null);
    setUserLookupError(null);
    setSelectedGroupId(0);
    setGroupPopoverOpen(false);
    setSelectedProfileId(0);
    setProfilePopoverOpen(false);
    setSelectedRoleId(0);
    setExpirationDate("");
    setMaintenanceDate("");
    setSubmitError(null);
    setFieldErrors({});
    setIsApproving(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleOpenChange = (isOpen: boolean) => {
    // Block close while a critical mutation is running (either stage)
    if (!isOpen && isApproving) return;
    if (!isOpen) resetState();
    onOpenChange(isOpen);
  };

  // ── File acceptance ──
  const acceptFile = (file: File) => {
    const error = validateFile(file);
    if (error) {
      setSelectedFile(null);
      setValidationError(error);
      setParsedRequest(null);
      return;
    }
    setSelectedFile(file);
    setParsedRequest(null);
    setValidationError(null);
  };

  // ── Browse button ──
  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) acceptFile(file);
  };

  // ── Drag-and-drop handlers ──
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) acceptFile(file);
  };

  // ── Clear / replace selected file ──
  const handleClearFile = () => {
    setSelectedFile(null);
    setValidationError(null);
    setIsImporting(false);
    setParsedRequest(null);
    setUserLookupStatus("idle");
    setExistingUser(null);
    setUserLookupError(null);
    setSelectedGroupId(0);
    setGroupPopoverOpen(false);
    setSelectedProfileId(0);
    setProfilePopoverOpen(false);
    setSelectedRoleId(0);
    setExpirationDate("");
    setMaintenanceDate("");
    setSubmitError(null);
    setFieldErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── User lookup ──
  const lookupImportedUser = async (email: string) => {
    setUserLookupStatus("loading");
    setExistingUser(null);
    setUserLookupError(null);

    try {
      const user = await usersApi.getByEmail(email);

      if (user === null) {
        // 404 is the expected path for a new user — not an error
        setUserLookupStatus("new");
      } else {
        setExistingUser(user);
        setUserLookupStatus("existing");
      }
    } catch {
      // Only treat non-404 failures as errors; getByEmail already returns null for 404
      setUserLookupStatus("error");
      setUserLookupError(
        "The imported user could not be checked. Please try again."
      );
    }
  };

  // ── File parsing and validation ──
  const handleImport = async () => {
    if (!selectedFile) {
      setValidationError("NO_FILE");
      return;
    }

    setIsImporting(true);
    setValidationError(null);
    setParsedRequest(null);

    try {
      const rawText = await selectedFile.text();
      const normalizedText = rawText.replace(/^\uFEFF/, "").trim();

      if (!normalizedText) {
        setValidationError("EMPTY_FILE");
        return;
      }

      const parsed: unknown = JSON.parse(normalizedText);

      if (
        parsed === null ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        setValidationError("PARSE_ERROR");
        return;
      }

      const value = parsed as Record<string, unknown>;

      const email =
        typeof value.email === "string" ? value.email.trim() : "";
      const hardwareId =
        typeof value.hardwareId === "string" ? value.hardwareId.trim() : "";
      const featureName =
        typeof value.featureName === "string" ? value.featureName.trim() : "";

      if (!email || !hardwareId || !featureName) {
                setValidationError("MISSING_FIELDS");
        return;
      }

      
      const filePassword =
        typeof value.password === "string" ? value.password : "";
      const passwordGenerated = !filePassword.trim();



      // Map .lrq field names to internal shape.
      // The .lrq uses "contact" and "local"; older exports use "contactPerson"/"locale".
      const normalizedRequest: ParsedLicenseRequest = {
        firstName:
          typeof value.firstName === "string" ? value.firstName.trim() : "",
        lastName:
          typeof value.lastName === "string" ? value.lastName.trim() : "",
        // password is required by PUT /request @NotBlank — never display or log
                password: passwordGenerated ? generateTemporaryPassword() : filePassword,
        passwordGenerated,
        email,
        company:
          typeof value.company === "string" ? value.company.trim() : "",
        // Support both "contact" (lrq native) and legacy "contactPerson"
        contact:
          typeof value.contact === "string"
            ? value.contact.trim()
            : typeof value.contactPerson === "string"
            ? value.contactPerson.trim()
            : "",
        // Support both "local" (lrq native) and legacy "locale"
        local:
          typeof value.local === "string"
            ? value.local.trim()
            : typeof value.locale === "string"
            ? value.locale.trim()
            : "",
        hardwareId,
        featureName,
        featureVersion:
          typeof value.featureVersion === "string"
            ? value.featureVersion.trim()
            : "",
        reasonofRequest:
          typeof value.reasonofRequest === "number"
            ? value.reasonofRequest
            : 0,
        orderNumber:
          typeof value.orderNumber === "string"
            ? value.orderNumber.trim()
            : "",
        otherRequestComments:
          typeof value.otherRequestComments === "string"
            ? value.otherRequestComments.trim()
            : "",
        gdprConsentStatus: gdprConsentLabel(
          value.gdprConsentStatus as string | number | null | undefined
        ),
        receivedOn:
          typeof value.receivedOn === "string" ? value.receivedOn : null,
      };

      setParsedRequest(normalizedRequest);

      await lookupImportedUser(normalizedRequest.email);
    } catch {
      setValidationError("PARSE_ERROR");
    } finally {
      setIsImporting(false);
    }
  };

  // ── Direct Approve: Stage 1 (POST /request) → Stage 2 (approval mutation) ──
  //
  // This is a two-stage operation. The two stages are not one backend transaction:
  //   Stage 1: POST /request — create and persist the License Request.
  //   Stage 2: useCompleteLicenseRequest — full approval (API 0-4).
  //
  // If Stage 1 succeeds but Stage 2 fails, the created request remains in
  // Pending License Requests and must be approved from there. Do NOT retry POST.
  const handleApprove = async () => {
    if (!parsedRequest) return;

    // ── Visible per-field validation ────────────────────────────────────────
    // Run before any API call. Collect all errors, show them inline, then
    // focus the first invalid field.
    const errors: typeof fieldErrors = {};

    if (selectedGroupId <= 0) {
      errors.group = "User Group is required.";
    }
    if (selectedProfileId <= 0) {
      errors.profile = "Profile is required.";
    }
    if (!expirationDate) {
      errors.expirationDate = "Expiration Date is required.";
    }
    if (!maintenanceDate) {
      errors.maintenanceDate = "Maintenance Date is required.";
    } else if (expirationDate && maintenanceDate > expirationDate) {
      errors.maintenanceDate = "Maintenance Date cannot be later than Expiration Date.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      // Scroll to / focus the first invalid field
      if (errors.group) {
        groupTriggerRef.current?.scrollIntoView({ block: "nearest" });
        groupTriggerRef.current?.focus();
      } else if (errors.profile) {
        profileTriggerRef.current?.scrollIntoView({ block: "nearest" });
        profileTriggerRef.current?.focus();
      } else if (errors.expirationDate) {
        expirationRef.current?.scrollIntoView({ block: "nearest" });
        expirationRef.current?.focus();
      } else if (errors.maintenanceDate) {
        maintenanceRef.current?.scrollIntoView({ block: "nearest" });
        maintenanceRef.current?.focus();
      }
      return;
    }

    // selectedRoleId: the existing auto-select effect sets it when exactly one
    // role exists. If it is still 0 after a valid profile is selected, something
    // is wrong with the profile data — surface it without calling the API.
    if (selectedRoleId <= 0) {
      setSubmitError(
        "A Role could not be resolved for the selected Profile. " +
        "Please select a Profile that has at least one Role."
      );
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsApproving(true);

    // ── Stage 1: POST /request ──────────────────────────────────────────────
    let createdRequest: LicenseRequestApiResponse;

    try {
      createdRequest = await createLicenseRequest.mutateAsync({
        userName: null,
        receivedOn: parsedRequest.receivedOn,
        firstName: parsedRequest.firstName,
        lastName: parsedRequest.lastName,
        email: parsedRequest.email,
        company: parsedRequest.company || null,
        contact: parsedRequest.contact || null,
        hardwareId: parsedRequest.hardwareId,
        featureName: parsedRequest.featureName,
        featureVersion: parsedRequest.featureVersion,
        local: parsedRequest.local || null,
        reasonofRequest: parsedRequest.reasonofRequest,
        orderNumber: parsedRequest.orderNumber || null,
        otherRequestComments: parsedRequest.otherRequestComments || null,
        gdprConsentStatus: gdprConsentOrdinal(parsedRequest.gdprConsentStatus),
        password: parsedRequest.password,
        enabled: true,
      });
    } catch (err: unknown) {
      // ── 409 Conflict — an existing pending request for this .lrq already exists ──
      // Do not approve the conflicting request automatically. Show its ID (safe),
      // refresh pending requests, and keep the dialog open.
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const conflictBody = err.response.data as Record<string, unknown> | null;
        // Extract a safe numeric ID from the conflict response when available.
        const conflictId =
          conflictBody != null &&
          typeof conflictBody === "object" &&
          typeof conflictBody.id === "number" &&
          conflictBody.id > 0
            ? conflictBody.id
            : null;

        setSubmitError(
          conflictId != null
            ? `License Request Already Exists (ID: ${conflictId}). ` +
              "The existing request has not been approved automatically. " +
              "Review it in Pending License Requests before proceeding."
            : "License Request Already Exists. " +
              "The existing request has not been approved automatically. " +
              "Review it in Pending License Requests before proceeding."
        );

        // Refresh pending list so the existing request is visible
        void createLicenseRequest.reset?.();
        setIsApproving(false);
        return;
      }

      // Other POST failure — approval has not started; safe to report and stop.
      const message =
        err instanceof Error
          ? err.message
          : "The License Request could not be created. Please try again.";
      setSubmitError(message);
      setIsApproving(false);
      return;
    }

    // Guard: the persisted ID must be a valid positive integer.
    // Never proceed with id 0, @id, or undefined — the approval mutation
    // requires the backend-assigned numeric ID for PUT /request.
    if (!createdRequest.id || createdRequest.id <= 0) {
      setSubmitError(
        "The License Request was created but did not return a valid ID. " +
        "The request is available in Pending License Requests."
      );
      setIsApproving(false);
      return;
    }

    // ── Stage 2: Approval — useCompleteLicenseRequest ──────────────────────
    // Build the exact same input shape as InlineLicenseAssignment.handleApproveRequest.
    // Uses the persisted ID from Stage 1 — never 0 or @id.
    const profile = selectedProfile as any;
    const role = rolesForProfile.find((r: any) => r.id === selectedRoleId) as any;

    if (!profile || !role) {
      setSubmitError(
        "The License Request was imported (ID: " + createdRequest.id + ") but the " +
        "selected Profile or Role could not be resolved. " +
        "Approve the request from Pending License Requests."
      );
      setIsApproving(false);
      return;
    }

    const approvalInput: CompleteLicenseRequestInput = {
      apiResponse: createdRequest,
      preferredUsername: currentUsername,
      selectedHardwareIdStrings: [parsedRequest.hardwareId],
      groupId: selectedGroupId,
      profileAssignments: [
        {
          profileId: Number(profile.id),
          profileName: String(profile.name),
          roleId: Number(role.id),
          roleName: String(role.name),
          expirationDate,
          maintenanceDate,
        },
      ],
      // Pass the pre-resolved user so useCompleteLicenseRequest skips the
      // duplicate GET /users/{email} call (API 1 already ran in lookupImportedUser).
      // existingUser=User → reuse; existingUser=null → new user (POST /users).
      resolvedExistingUser: existingUser,
    };

    try {
      await completeMutation.mutateAsync(approvalInput);

      // ── Both stages succeeded — matches legacy InlineLicenseAssignment behavior ──
      // Legacy callers (InlineLicenseAssignment, LicenseRequestReviewDialog) treat
      // the mutation resolving without throwing as the complete success condition.
      // The return value is not inspected. Replicate that exactly.
      toast.success("License Request approved successfully.");
      handleOpenChange(false);
    } catch (err: unknown) {
      // ── Partial success: Stage 1 succeeded, Stage 2 failed ─────────────
      // The created request remains in Pending License Requests.
      // Do NOT delete it, do NOT retry POST /request.
      // Surface a safe message with the persisted ID so the user can complete
      // the approval manually from Pending License Requests.
      const approvalMessage =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred during approval.";

      setSubmitError(
        `The License Request was imported (ID: ${createdRequest.id}) but could not be approved: ` +
        `${approvalMessage} ` +
        "It remains available in Pending License Requests for manual approval."
      );
      setIsApproving(false);
    }
  };

  // ─── Derived ────────────────────────────────────────────────────────────────

  const isProcessing = isImporting || isApproving;
  const isSuccess = parsedRequest !== null;

  // canApprove: button is enabled whenever a file is parsed and the lookup
  // has completed (existing or new). Validation runs on click and shows inline
  // errors — the button is not disabled for missing fields so the user gets
  // explicit feedback rather than a silently disabled button.
  const canApprove =
    parsedRequest !== null &&
    (userLookupStatus === "existing" || userLookupStatus === "new") &&
    !isApproving;

  // File badge label based on extension
  const fileBadgeLabel = selectedFile
    ? selectedFile.name.slice(selectedFile.name.lastIndexOf(".") + 1).toUpperCase().slice(0, 4)
    : "LRQ";

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileInputChange}
      />

      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        {/* ── Header ── */}
        <DialogHeader className="shrink-0 border-b border-border px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <Upload className="h-5 w-5 text-primary" />
            Import License Request from File
          </DialogTitle>
          <DialogDescription className="text-sm text-black dark:text-white">
            Import a .lrq file, enter the License Assignment, and approve in one step.
          </DialogDescription>
        </DialogHeader>

        {/* ── Scrollable body ── */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">

          {/* ── Drop zone ── */}
          {!parsedRequest && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={[
                "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition-colors",
                isDragOver
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/30",
              ].join(" ")}
              onClick={handleBrowseClick}
              role="button"
              tabIndex={0}
              aria-label="Select a License Request file"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleBrowseClick();
              }}
            >
              <Upload className="h-8 w-8 text-black dark:text-white" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Drag and drop a .lrq file here
                </p>
                <p className="mt-1 text-xs text-black dark:text-white">
                  or click to browse
                </p>
              </div>
            </div>
          )}

          {/* ── Selected file badge ── */}
          {selectedFile && (
            <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-2">
              <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-semibold uppercase text-primary">
                {fileBadgeLabel}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground" title={selectedFile.name}>
                  {selectedFile.name}
                </p>
                <p className="text-xs text-black dark:text-white">{formatBytes(selectedFile.size)}</p>
              </div>
              <button
                type="button"
                aria-label="Remove selected file"
                disabled={isProcessing}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearFile();
                }}
                className="shrink-0 rounded p-1 text-black dark:text-white hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* ── Validation error ── */}
          {validationError && (
            <Alert variant="destructive" className="py-3">
              <FileX2 className="h-4 w-4" />
              <AlertTitle className="text-sm">Invalid File</AlertTitle>
              <AlertDescription className="text-sm">
                {VALIDATION_MESSAGES[validationError]}
              </AlertDescription>
            </Alert>
          )}

          {/* ── Parsed request summary + License Assignment ── */}
          {parsedRequest && (
            <div className="space-y-4">
              {/* Requester summary */}
              <div className="rounded-md border border-border bg-muted/20 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
                  Imported Request
                </p>
                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <ImportedDetail
                    label="Name"
                    value={
                      [parsedRequest.firstName, parsedRequest.lastName]
                        .filter(Boolean)
                        .join(" ") || undefined
                    }
                  />
                  <ImportedDetail label="Email" value={parsedRequest.email} />
                  <ImportedDetail label="Company" value={parsedRequest.company} />
                  <ImportedDetail label="Hardware ID" value={parsedRequest.hardwareId} />
                  <ImportedDetail label="Feature" value={parsedRequest.featureName} />
                  <ImportedDetail label="Version" value={parsedRequest.featureVersion} />
                  <ImportedDetail label="GDPR Consent" value={parsedRequest.gdprConsentStatus} />
                  <ImportedDetail label="Reason" value={parsedRequest.reasonofRequest} />
                </div>
              </div>

              {/* User lookup status */}
              {userLookupStatus === "loading" && (
                <div className="flex items-center gap-2 text-sm text-black dark:text-white">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Checking for existing License User…
                </div>
              )}
              {userLookupStatus === "existing" && (
                <div className="flex items-center gap-2 rounded-md bg-blue-500/10 px-3 py-2 text-sm text-blue-700 dark:text-blue-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="font-medium">Existing user found</span> — licenses will be added to their account.
                  </span>
                </div>
              )}
                            {userLookupStatus === "new" && (
                <div className="flex items-center gap-2 rounded-md bg-green-500/10 px-3 py-2 text-sm text-green-700 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="font-medium">New user</span> — a License User account will be created during approval.
                    {parsedRequest.passwordGenerated &&
                      " The file has no password, so a random temporary password will be set; the user can reset it via Forgot Password."}
                  </span>
                </div>
              )}

              {/* License Assignment — shown once file is parsed; values are reused for approval */}
              {(userLookupStatus === "existing" || userLookupStatus === "new") && (
                <div className="space-y-4 rounded-md border border-border bg-muted/20 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-black dark:text-white">
                    License Assignment
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {/* User Group */}
                    <div className="min-w-0 space-y-2">
                      <Label htmlFor="import-group" className="text-sm font-medium text-foreground">
                        User Group
                        <span className="ml-1 text-destructive">*</span>
                      </Label>
                      {isGroupsLoading ? (
                        <div className="flex h-10 items-center gap-2 text-sm text-black dark:text-white">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading groups…
                        </div>
                      ) : isGroupsError ? (
                        <p className="text-sm text-destructive">Unable to load groups.</p>
                      ) : (
                        <Popover open={groupPopoverOpen} onOpenChange={setGroupPopoverOpen}>
                          <div className="flex gap-1">
                            <PopoverTrigger asChild>
                              <Button
                                ref={groupTriggerRef}
                                id="import-group"
                                type="button"
                                variant="outline"
                                role="combobox"
                                aria-expanded={groupPopoverOpen}
                                aria-invalid={!!fieldErrors.group}
                                className={cn(
                                  "h-10 min-w-0 flex-1 justify-between bg-background px-3 font-normal",
                                  fieldErrors.group && "border-destructive ring-1 ring-destructive"
                                )}
                              >
                                <span
                                  className={cn(
                                    "min-w-0 flex-1 truncate text-left",
                                    selectedGroupId === 0 && "text-black dark:text-white"
                                  )}
                                  title={
                                    selectedGroupId > 0
                                      ? (availableGroups.find((g: any) => g.id === selectedGroupId)?.name ?? "Select User Group")
                                      : "Select User Group"
                                  }
                                >
                                  {selectedGroupId > 0
                                    ? (availableGroups.find((g: any) => g.id === selectedGroupId)?.name ?? "Select User Group")
                                    : "Select User Group"}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            {/* Clear button — only shown when a group is selected */}
                            {selectedGroupId > 0 && userLookupStatus !== "existing" && (
                              <button
                                type="button"
                                aria-label="Clear selected User Group"
                                className="flex h-10 w-8 shrink-0 items-center justify-center rounded-md border border-input bg-background text-black dark:text-white hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => {
                                  setSelectedGroupId(0);
                                  setSelectedProfileId(0);
                                  setSelectedRoleId(0);
                                  setSubmitError(null);
                                  setFieldErrors((prev) => ({ ...prev, group: undefined }));
                                }}
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          {fieldErrors.group && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                              {fieldErrors.group}
                            </p>
                          )}
                          <PopoverContent
                            align="start"
                            sideOffset={4}
                            avoidCollisions
                            collisionPadding={16}
                            className="z-[100] w-[var(--radix-popover-trigger-width)] overflow-hidden p-0"
                          >
                            <Command>
                              <CommandInput placeholder="Search user groups..." className="h-10" />
                              <CommandList className="max-h-[200px] overflow-y-auto">
                                <CommandEmpty>No user groups found.</CommandEmpty>
                                <CommandGroup>
                                  {availableGroups.map((group: any) => (
                                    <CommandItem
                                      key={group.id}
                                      value={group.name}
                                      onSelect={() => {
                                        if (group.id !== selectedGroupId) {
                                          setSelectedProfileId(0);
                                          setSelectedRoleId(0);
                                        }
                                        setSelectedGroupId(group.id);
                                        setSubmitError(null);
                                        setFieldErrors((prev) => ({ ...prev, group: undefined }));
                                        setGroupPopoverOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4 shrink-0",
                                          selectedGroupId === group.id ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      <span className="min-w-0 flex-1 truncate" title={group.name}>
                                        {group.name}
                                      </span>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      )}
                    </div>

                    {/* Profile */}
                    <div className="min-w-0 space-y-2">
                      <Label htmlFor="import-profile" className="text-sm font-medium text-foreground">
                        Profile
                        <span className="ml-1 text-destructive">*</span>
                      </Label>
                      {isProfilesLoading ? (
                        <div className="flex h-10 items-center gap-2 text-sm text-black dark:text-white">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading profiles…
                        </div>
                      ) : isProfilesError ? (
                        <p className="text-sm text-destructive">Unable to load profiles.</p>
                      ) : (
                        <Popover open={profilePopoverOpen} onOpenChange={setProfilePopoverOpen}>
                          <div className="flex gap-1">
                            <PopoverTrigger asChild>
                              <Button
                                ref={profileTriggerRef}
                                id="import-profile"
                                type="button"
                                variant="outline"
                                role="combobox"
                                aria-expanded={profilePopoverOpen}
                                aria-invalid={!!fieldErrors.profile}
                                className={cn(
                                  "h-10 min-w-0 flex-1 justify-between bg-background px-3 font-normal",
                                  fieldErrors.profile && "border-destructive ring-1 ring-destructive"
                                )}
                              >
                                <span
                                  className={cn(
                                    "min-w-0 flex-1 truncate text-left",
                                    selectedProfileId === 0 && "text-black dark:text-white"
                                  )}
                                  title={
                                    selectedProfileId > 0
                                      ? (availableProfiles.find((p: any) => p.id === selectedProfileId)?.name ?? "Select Profile")
                                      : "Select Profile"
                                  }
                                >
                                  {selectedProfileId > 0
                                    ? (availableProfiles.find((p: any) => p.id === selectedProfileId)?.name ?? "Select Profile")
                                    : "Select Profile"}
                                </span>
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            {/* Clear button — only shown when a profile is selected */}
                            {selectedProfileId > 0 && (
                              <button
                                type="button"
                                aria-label="Clear selected Profile"
                                className="flex h-10 w-8 shrink-0 items-center justify-center rounded-md border border-input bg-background text-black dark:text-white hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => {
                                  setSelectedProfileId(0);
                                  setSelectedRoleId(0);
                                  setSubmitError(null);
                                  setFieldErrors((prev) => ({ ...prev, profile: undefined }));
                                }}
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          {fieldErrors.profile && (
                            <p role="alert" className="mt-1 text-xs text-destructive">
                              {fieldErrors.profile}
                            </p>
                          )}
                          <PopoverContent
                            align="start"
                            sideOffset={4}
                            avoidCollisions
                            collisionPadding={16}
                            className="z-[100] w-[var(--radix-popover-trigger-width)] overflow-hidden p-0"
                          >
                            <Command>
                              <CommandInput placeholder="Search profiles..." className="h-10" />
                              <CommandList className="max-h-[200px] overflow-y-auto">
                                <CommandEmpty>
                                  {userLookupStatus === "existing"
                                    ? "No other profiles available for this user."
                                    : "No profiles found."}
                                </CommandEmpty>
                                <CommandGroup>
                                  {availableProfiles.map((profile: any) => (
                                    <CommandItem
                                      key={profile.id}
                                      value={profile.name}
                                      onSelect={() => {
                                        setSelectedProfileId(profile.id);
                                        setSelectedRoleId(0);
                                        setSubmitError(null);
                                        setFieldErrors((prev) => ({ ...prev, profile: undefined }));
                                        setProfilePopoverOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4 shrink-0",
                                          selectedProfileId === profile.id ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      <span className="min-w-0 flex-1 truncate" title={profile.name}>
                                        {profile.name}
                                      </span>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      )}
                    </div>

                    {/* Role — shown only after a Profile is selected */}
                    {selectedProfileId > 0 && (
                      <div className="min-w-0 space-y-2">
                        <Label htmlFor="import-role" className="text-sm font-medium text-foreground">
                          Role
                          <span className="ml-1 text-destructive">*</span>
                        </Label>
                        {rolesForProfile.length === 0 ? (
                          <p className="text-sm text-black dark:text-white">No roles available for this profile.</p>
                        ) : (
                          <Select
                            value={selectedRoleId > 0 ? String(selectedRoleId) : undefined}
                            onValueChange={(value) => {
                              const id = Number(value);
                              setSelectedRoleId(Number.isInteger(id) && id > 0 ? id : 0);
                              setSubmitError(null);
                            }}
                          >
                            <SelectTrigger id="import-role" className="h-10 w-full min-w-0 bg-background">
                              <SelectValue placeholder="Select Role" />
                            </SelectTrigger>
                            <SelectContent {...dropdownContentProps}>
                              {rolesForProfile.map((role: any) => (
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
                    )}

                    {/* Expiration Date */}
                    <div className="min-w-0 space-y-2">
                      <label htmlFor="import-expiration-date" className="text-sm font-medium text-foreground">
                        Expiration Date
                        <span className="ml-1 text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <Input
                          ref={expirationRef}
                          id="import-expiration-date"
                          type="date"
                          value={expirationDate}
                          aria-invalid={!!fieldErrors.expirationDate}
                          className={cn(
                            "h-10 w-full pr-10",
                            fieldErrors.expirationDate && "border-destructive ring-1 ring-destructive"
                          )}
                          onClick={() => expirationRef.current?.showPicker?.()}
                          onChange={(e) => {
                            const next = e.target.value;
                            setExpirationDate(next);
                            if (maintenanceDate && maintenanceDate > next) {
                              setMaintenanceDate("");
                            }
                            setSubmitError(null);
                            setFieldErrors((prev) => ({ ...prev, expirationDate: undefined }));
                          }}
                        />
                        <button
                          type="button"
                          aria-label="Open expiration date calendar"
                          onClick={() => expirationRef.current?.showPicker?.()}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white transition-colors hover:text-foreground"
                        >
                          <CalendarDays className="h-4 w-4" />
                        </button>
                      </div>
                      {fieldErrors.expirationDate && (
                        <p role="alert" className="mt-1 text-xs text-destructive">
                          {fieldErrors.expirationDate}
                        </p>
                      )}
                    </div>

                    {/* Maintenance Date */}
                    <div className="min-w-0 space-y-2">
                      <label htmlFor="import-maintenance-date" className="text-sm font-medium text-foreground">
                        Maintenance Date
                        <span className="ml-1 text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <Input
                          ref={maintenanceRef}
                          id="import-maintenance-date"
                          type="date"
                          max={expirationDate || undefined}
                          value={maintenanceDate}
                          disabled={!expirationDate}
                          aria-invalid={!!fieldErrors.maintenanceDate}
                          className={cn(
                            "h-10 w-full pr-10",
                            fieldErrors.maintenanceDate && "border-destructive ring-1 ring-destructive"
                          )}
                          onClick={() => maintenanceRef.current?.showPicker?.()}
                          onChange={(e) => {
                            setMaintenanceDate(e.target.value);
                            setSubmitError(null);
                            setFieldErrors((prev) => ({ ...prev, maintenanceDate: undefined }));
                          }}
                        />
                        <button
                          type="button"
                          aria-label="Open maintenance date calendar"
                          disabled={!expirationDate}
                          onClick={() => maintenanceRef.current?.showPicker?.()}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <CalendarDays className="h-4 w-4" />
                        </button>
                      </div>
                      {fieldErrors.maintenanceDate && (
                        <p role="alert" className="mt-1 text-xs text-destructive">
                          {fieldErrors.maintenanceDate}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── User lookup error ── */}
          {userLookupStatus === "error" && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3">
              <p className="text-sm font-semibold text-destructive">
                Unable to verify the License User
              </p>
              <p className="mt-1 text-sm text-black dark:text-white">
                {userLookupError}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  if (parsedRequest) {
                    void lookupImportedUser(parsedRequest.email);
                  }
                }}
              >
                Retry
              </Button>
            </div>
          )}

          {/* ── Operation error (create failure, 409 conflict, or partial-success) ── */}
          {submitError && (
            <Alert variant="destructive" className="py-3">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="text-sm">
                {submitError.startsWith("License Request Already Exists")
                  ? "License Request Already Exists"
                  : submitError.includes("imported but could not be approved")
                  ? "Partial Success — Manual Approval Required"
                  : "Approve Failed"}
              </AlertTitle>
              <AlertDescription className="text-sm">{submitError}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* ── Footer ── */}
        <DialogFooter className="shrink-0 gap-2 border-t border-border px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isApproving}
          >
            Cancel
          </Button>

          {/* Validate File — shown until the .lrq is parsed */}
          {!parsedRequest ? (
            <Button
              type="button"
              onClick={() => void handleImport()}
              disabled={isImporting || selectedFile === null}
              className="gap-2"
            >
              {isImporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Validating…
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Validate File
                </>
              )}
            </Button>
          ) : (
            // Approve Request — replaces "Submit Request"; runs both stages in sequence
            <Button
              type="button"
              onClick={() => void handleApprove()}
              disabled={!canApprove}
              className="gap-2"
            >
              {isApproving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Approving Request…
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Request
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
