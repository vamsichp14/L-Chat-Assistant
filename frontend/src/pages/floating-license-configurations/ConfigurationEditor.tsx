import { useState, useEffect, useMemo } from "react";
import { format, parse, isValid } from "date-fns";
import { CalendarDays, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { YearRangeDatePicker } from "@/components/ui/YearRangeDatePicker";
import { cn } from "@/lib/utils";
import type {
  FloatingConfigurationView,
  FloatingConfigurationEditorValues,
  FloatingConfigGroupView,
} from "./mockData";

// ─── Exported constants ────────────────────────────────────────────────────────

export const EMPTY_EDITOR_VALUES: FloatingConfigurationEditorValues = {
  groupId: "",
  productProfileId: "",
  profileRoleId: "",
  numberOfLicenses: "",
  maxCheckoutTimeInHours: "",
  availableForCheckout: true,
  expirationDate: "",
  maintenanceDate: "",
};

// ─── Local types ───────────────────────────────────────────────────────────────

interface ConfigurationEditorProps {
  mode: "create" | "edit";
  editingConfiguration: FloatingConfigurationView | null;
  allConfigurations: FloatingConfigurationView[];
  groupHierarchy: FloatingConfigGroupView[];
  initialGroupId: number | null;
  /** Real profile list — overrides the mock-derived computation in both Create and Edit. */
  overrideProfileOptions?: { id: number; name: string }[];
  /** Real role list — overrides the mock-derived computation in both Create and Edit.
   *  The page updates this whenever the selected profile changes. */
  overrideRoleOptions?: { id: number; name: string }[];
  /** Called with raw form values on Create so the page can call the API directly. */
  onCreateSave?: (values: FloatingConfigurationEditorValues) => void;
  /** Called with raw form values on Edit so the page can call the API directly. */
  onEditSave?: (values: FloatingConfigurationEditorValues) => Promise<void>;
  onSave: (values: FloatingConfigurationView) => void;
  onCancel: () => void;
  /** True while a Create or Update mutation is in-flight — disables the Save button. */
  isSaving?: boolean;
  /** Forwarded profile-change event so the page can update role options. */
  onProfileChange?: (profileId: string) => void;
}

type EditorErrors = {
  groupId?: string;
  productProfileId?: string;
  profileRoleId?: string;
  numberOfLicenses?: string;
  maxCheckoutTimeInHours?: string;
};

type FlatGroup = {
  id: number;
  name: string;
  depth: number;
};

// ─── Helpers ───────────────────────────────────────────────────────────────────

function flattenGroups(
  nodes: FloatingConfigGroupView[],
  depth = 0,
): FlatGroup[] {
  const result: FlatGroup[] = [];
  for (const node of nodes) {
    result.push({ id: node.id, name: node.name, depth });
    if (node.children.length > 0) {
      result.push(...flattenGroups(node.children, depth + 1));
    }
  }
  return result;
}

function indentName(name: string, depth: number): string {
  if (depth === 0) return name;
  return "\u2003".repeat(depth) + name;
}

/** Convert an ISO date string (or date-like) to DD-MM-YYYY for display. */
function toDisplayDate(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return format(d, "dd-MM-yyyy");
}

/** Convert a DD-MM-YYYY string back to ISO (YYYY-MM-DD) for the API. */
function toISODate(value: string): string {
  if (!value) return "";
  const parsed = parse(value, "dd-MM-yyyy", new Date());
  if (!isValid(parsed)) return "";
  return format(parsed, "yyyy-MM-dd");
}

/** Convert the picker's YYYY-MM-DD value to the editor's DD-MM-YYYY state. */
function pickerToDisplayDate(value: string): string {
  if (!value) return "";
  const parsed = parse(value, "yyyy-MM-dd", new Date());
  return isValid(parsed) ? format(parsed, "dd-MM-yyyy") : "";
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const ConfigurationEditor = ({
  mode,
  editingConfiguration,
  allConfigurations,
  groupHierarchy,
  initialGroupId,
  overrideProfileOptions,
  overrideRoleOptions,
  onCreateSave,
  onEditSave,
  onSave,
  onCancel,
  isSaving = false,
  onProfileChange,
}: ConfigurationEditorProps) => {
  // ── Derive initial values from props ──────────────────────────────────────

  function buildInitialValues(): FloatingConfigurationEditorValues {
    if (mode === "edit" && editingConfiguration !== null) {
      return {
        groupId: String(editingConfiguration.groupId),
        productProfileId: String(editingConfiguration.productProfileId),
        profileRoleId: String(editingConfiguration.profileRoleId),
        numberOfLicenses: String(editingConfiguration.numberOfLicenses),
        maxCheckoutTimeInHours: String(
          editingConfiguration.maxCheckoutTimeInHours,
        ),
        availableForCheckout: editingConfiguration.availableForCheckout,
        expirationDate: toDisplayDate(editingConfiguration.expirationDate),
        maintenanceDate: toDisplayDate(editingConfiguration.maintenanceDate),
      };
    }
    return { ...EMPTY_EDITOR_VALUES, groupId: String(initialGroupId ?? "") };
  }

  const [values, setValues] =
    useState<FloatingConfigurationEditorValues>(buildInitialValues);
  const [errors, setErrors] = useState<EditorErrors>({});

  // Re-initialise when the editing target changes (e.g. user picks a different row)
  useEffect(() => {
    setValues(buildInitialValues());
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, editingConfiguration, initialGroupId]);

  // ── Derived option lists ──────────────────────────────────────────────────

  const flatGroups = useMemo(
    () => flattenGroups(groupHierarchy),
    [groupHierarchy],
  );

  const profileOptions = useMemo(() => {
    if (overrideProfileOptions) return overrideProfileOptions;
    const seen = new Map<number, string>();
    for (const c of allConfigurations) {
      if (!seen.has(c.productProfileId)) {
        seen.set(c.productProfileId, c.productProfileName);
      }
    }
    return Array.from(seen.entries())
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([id, name]) => ({ id, name }));
  }, [overrideProfileOptions, allConfigurations]);

  const roleOptions = useMemo(() => {
    if (overrideRoleOptions) return overrideRoleOptions;
    const source =
      values.productProfileId !== ""
        ? allConfigurations.filter(
            (c) => String(c.productProfileId) === values.productProfileId,
          )
        : allConfigurations;
    const seen = new Map<number, string>();
    for (const c of source) {
      if (!seen.has(c.profileRoleId)) {
        seen.set(c.profileRoleId, c.profileRoleName);
      }
    }
    return Array.from(seen.entries())
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([id, name]) => ({ id, name }));
  }, [overrideRoleOptions, allConfigurations, values.productProfileId]);

  // ── Field change handlers ─────────────────────────────────────────────────

  function handleChange<K extends keyof FloatingConfigurationEditorValues>(
    field: K,
    value: FloatingConfigurationEditorValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleProfileChange(profileId: string) {
    setValues((prev) => ({
      ...prev,
      productProfileId: profileId,
      profileRoleId: "",
    }));
    setErrors((prev) => ({
      ...prev,
      productProfileId: undefined,
      profileRoleId: undefined,
    }));
    onProfileChange?.(profileId);
  }

  // ── Reset ─────────────────────────────────────────────────────────────────

  function handleReset() {
    setValues(buildInitialValues());
    setErrors({});
  }

  // ── Validation ────────────────────────────────────────────────────────────

  function validate(): EditorErrors {
    const errs: EditorErrors = {};

    if (values.groupId === "") {
      errs.groupId = "Select a User Group.";
    }

    if (values.productProfileId === "") {
      errs.productProfileId = "Select a Product Profile.";
    }

    if (values.profileRoleId === "") {
      errs.profileRoleId = "Select a Profile Role.";
    } else if (values.productProfileId !== "" && !overrideRoleOptions) {
      // Cross-check is only meaningful when options come from the mock config list.
      // When real role options are supplied the backend enforces the constraint.
      const validRoleIds = allConfigurations
        .filter(
          (c) => String(c.productProfileId) === values.productProfileId,
        )
        .map((c) => String(c.profileRoleId));
      if (!validRoleIds.includes(values.profileRoleId)) {
        errs.profileRoleId =
          "Select a Profile Role that belongs to the selected Product Profile.";
      }
    }

    const parsedLicenses = parseInt(values.numberOfLicenses, 10);
    if (
      values.numberOfLicenses === "" ||
      isNaN(parsedLicenses) ||
      parsedLicenses <= 0 ||
      String(parsedLicenses) !== values.numberOfLicenses.trim()
    ) {
      errs.numberOfLicenses = "Enter a valid whole number greater than zero.";
    } else if (
      mode === "edit" &&
      editingConfiguration !== null &&
      parsedLicenses < editingConfiguration.numberOfOccupiedLicenses
    ) {
      errs.numberOfLicenses = `License capacity cannot be less than the occupied license count (${editingConfiguration.numberOfOccupiedLicenses}).`;
    }

    const parsedCheckout = parseInt(values.maxCheckoutTimeInHours, 10);
    if (
      values.maxCheckoutTimeInHours === "" ||
      isNaN(parsedCheckout) ||
      parsedCheckout <= 0 ||
      String(parsedCheckout) !== values.maxCheckoutTimeInHours.trim()
    ) {
      errs.maxCheckoutTimeInHours =
        "Enter a valid checkout time greater than zero.";
    }

    return errs;
  }

  // ── Save ──────────────────────────────────────────────────────────────────

  async function handleSave() {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const today = todayISO();
    const parsedLicenses = parseInt(values.numberOfLicenses, 10);
    const parsedCheckout = parseInt(values.maxCheckoutTimeInHours, 10);
    const parsedGroupId = parseInt(values.groupId, 10);
    const parsedProfileId = parseInt(values.productProfileId, 10);
    const parsedRoleId = parseInt(values.profileRoleId, 10);

    const groupFlat = flatGroups.find((g) => g.id === parsedGroupId);
    const groupName =
      groupFlat?.name ??
      allConfigurations.find((c) => c.groupId === parsedGroupId)?.groupName ??
      "";

    const profileName =
      allConfigurations.find((c) => c.productProfileId === parsedProfileId)
        ?.productProfileName ?? "";

    const roleName =
      allConfigurations.find((c) => c.profileRoleId === parsedRoleId)
        ?.profileRoleName ?? "";

    const expirationDate = values.expirationDate !== "" ? toISODate(values.expirationDate) : null;
    const maintenanceDate =
      values.maintenanceDate !== "" ? toISODate(values.maintenanceDate) : null;

    // Convert display dates back to ISO for the API payload.
    const isoValues = {
      ...values,
      expirationDate: expirationDate ?? "",
      maintenanceDate: maintenanceDate ?? "",
    };

    // Create mode: delegate to onCreateSave when provided so the page sends
    // the API request directly without constructing a mock FloatingConfigurationView.
    if (mode === "create" && onCreateSave) {
      onCreateSave(isoValues);
      return;
    }

    // Edit mode: delegate to onEditSave when provided so the page can call PUT.
    // Editor stays open on error — onEditSave is responsible for error handling.
    if (mode === "edit" && onEditSave) {
      await onEditSave(isoValues);
      return;
    }

    let built: FloatingConfigurationView;

    if (mode === "create") {
      built = {
        id: Date.now(),
        groupId: parsedGroupId,
        groupName,
        productProfileId: parsedProfileId,
        productProfileName: profileName,
        profileRoleId: parsedRoleId,
        profileRoleName: roleName,
        numberOfLicenses: parsedLicenses,
        numberOfOccupiedLicenses: 0,
        maxCheckoutTimeInHours: parsedCheckout,
        availableForCheckout: values.availableForCheckout,
        expirationDate,
        maintenanceDate,
        createdDate: today,
        modifiedDate: today,
        features: [],
      };
    } else {
      const base = editingConfiguration!;
      built = {
        ...base,
        groupId: parsedGroupId,
        groupName,
        productProfileId: parsedProfileId,
        productProfileName: profileName,
        profileRoleId: parsedRoleId,
        profileRoleName: roleName,
        numberOfLicenses: parsedLicenses,
        maxCheckoutTimeInHours: parsedCheckout,
        availableForCheckout: values.availableForCheckout,
        expirationDate,
        maintenanceDate,
        modifiedDate: today,
      };
    }

    onSave(built);
  }

  // ── Render helpers ────────────────────────────────────────────────────────

  const title =
    mode === "create"
      ? "Create Floating License Configuration"
      : "Edit Floating License Configuration";

  const selectClass = cn(
    "h-9 w-full rounded-md border border-input bg-background px-3 text-sm",
    "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
  );

  const inputClass = "h-9 w-full";

  // ── JSX ───────────────────────────────────────────────────────────────────

  return (
    <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Button variant="ghost" size="sm" onClick={onCancel} type="button">
          <X className="mr-1" />
          Cancel
        </Button>
      </div>

      {/* Fields grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* User Group — read-only in Edit mode; group reassignment is not supported via this form */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-groupId">User Group</Label>
          {mode === "edit" ? (
            <select
              id="flc-editor-groupId"
              className={selectClass}
              value={values.groupId}
              disabled
            >
              {flatGroups.map((g) => (
                <option key={g.id} value={String(g.id)}>
                  {indentName(g.name, g.depth)}
                </option>
              ))}
            </select>
          ) : (
            <>
              <select
                id="flc-editor-groupId"
                className={cn(selectClass, errors.groupId && "border-destructive")}
                value={values.groupId}
                onChange={(e) => handleChange("groupId", e.target.value)}
                aria-invalid={!!errors.groupId}
                aria-describedby={errors.groupId ? "flc-editor-groupId-error" : undefined}
              >
                <option value="">Select a group…</option>
                {flatGroups.map((g) => (
                  <option key={g.id} value={String(g.id)}>
                    {indentName(g.name, g.depth)}
                  </option>
                ))}
              </select>
              {errors.groupId && (
                <p
                  id="flc-editor-groupId-error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {errors.groupId}
                </p>
              )}
            </>
          )}
        </div>

        {/* Product Profile */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-productProfileId">
            Product Profile <span aria-hidden="true" className="text-destructive">*</span>
          </Label>
          <select
            id="flc-editor-productProfileId"
            className={cn(
              selectClass,
              errors.productProfileId && "border-destructive",
            )}
            value={values.productProfileId}
            onChange={(e) => handleProfileChange(e.target.value)}
            aria-invalid={!!errors.productProfileId}
            aria-describedby={
              errors.productProfileId
                ? "flc-editor-productProfileId-error"
                : undefined
            }
          >
            <option value="">Select a profile…</option>
            {profileOptions.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </select>
          {errors.productProfileId && (
            <p
              id="flc-editor-productProfileId-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.productProfileId}
            </p>
          )}
        </div>

        {/* Profile Role */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-profileRoleId">
            Profile Role <span aria-hidden="true" className="text-destructive">*</span>
          </Label>
          <select
            id="flc-editor-profileRoleId"
            className={cn(
              selectClass,
              errors.profileRoleId && "border-destructive",
            )}
            value={values.profileRoleId}
            onChange={(e) => handleChange("profileRoleId", e.target.value)}
            aria-invalid={!!errors.profileRoleId}
            aria-describedby={
              errors.profileRoleId
                ? "flc-editor-profileRoleId-error"
                : undefined
            }
          >
            <option value="">Select a role…</option>
            {roleOptions.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </select>
          {errors.profileRoleId && (
            <p
              id="flc-editor-profileRoleId-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.profileRoleId}
            </p>
          )}
        </div>

        {/* Number of Licenses */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-numberOfLicenses">
            Number of Licenses <span aria-hidden="true" className="text-destructive">*</span>
          </Label>
          <Input
            id="flc-editor-numberOfLicenses"
            type="number"
            min="1"
            step="1"
            className={cn(inputClass, errors.numberOfLicenses && "border-destructive")}
            value={values.numberOfLicenses}
            onChange={(e) => handleChange("numberOfLicenses", e.target.value)}
            aria-invalid={!!errors.numberOfLicenses}
            aria-describedby={
              errors.numberOfLicenses
                ? "flc-editor-numberOfLicenses-error"
                : undefined
            }
          />
          {errors.numberOfLicenses && (
            <p
              id="flc-editor-numberOfLicenses-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.numberOfLicenses}
            </p>
          )}
        </div>

        {/* Max Checkout Time */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-maxCheckoutTimeInHours">
            Max Checkout Time (hours) <span aria-hidden="true" className="text-destructive">*</span>
          </Label>
          <Input
            id="flc-editor-maxCheckoutTimeInHours"
            type="number"
            min="1"
            step="1"
            className={cn(
              inputClass,
              errors.maxCheckoutTimeInHours && "border-destructive",
            )}
            value={values.maxCheckoutTimeInHours}
            onChange={(e) =>
              handleChange("maxCheckoutTimeInHours", e.target.value)
            }
            aria-invalid={!!errors.maxCheckoutTimeInHours}
            aria-describedby={
              errors.maxCheckoutTimeInHours
                ? "flc-editor-maxCheckoutTimeInHours-error"
                : undefined
            }
          />
          {errors.maxCheckoutTimeInHours && (
            <p
              id="flc-editor-maxCheckoutTimeInHours-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.maxCheckoutTimeInHours}
            </p>
          )}
        </div>

        {/* Available for Checkout */}
        <div className="space-y-1">
          <Label>Available for Checkout</Label>
          <div className="flex h-9 items-center gap-4">
            <label className="flex cursor-pointer items-center gap-1.5 text-sm">
              <input
                type="radio"
                name="flc-editor-availableForCheckout"
                value="true"
                checked={values.availableForCheckout === true}
                onChange={() => handleChange("availableForCheckout", true)}
                className="accent-primary"
              />
              Available
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-sm">
              <input
                type="radio"
                name="flc-editor-availableForCheckout"
                value="false"
                checked={values.availableForCheckout === false}
                onChange={() => handleChange("availableForCheckout", false)}
                className="accent-primary"
              />
              Unavailable
            </label>
          </div>
        </div>

        {/* Expiration Date */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-expirationDate" className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            Expiration Date
          </Label>
          <YearRangeDatePicker
            id="flc-editor-expirationDate"
            value={toISODate(values.expirationDate)}
            onChange={(next) => handleChange("expirationDate", pickerToDisplayDate(next))}
          />
        </div>

        {/* Maintenance Date */}
        <div className="space-y-1">
          <Label htmlFor="flc-editor-maintenanceDate" className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            Maintenance Date
          </Label>
          <YearRangeDatePicker
            id="flc-editor-maintenanceDate"
            value={toISODate(values.maintenanceDate)}
            onChange={(next) => handleChange("maintenanceDate", pickerToDisplayDate(next))}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 pt-2">
        <Button variant="outline" size="sm" onClick={handleReset} type="button">
          Reset
        </Button>
        <Button size="sm" onClick={() => { void handleSave(); }} type="button" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save Configuration"}
        </Button>
      </div>
    </div>
  );
};
