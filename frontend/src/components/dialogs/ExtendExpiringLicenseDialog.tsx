import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CalendarDays, CalendarPlus } from "lucide-react";
import type { ExpiringLicensePageItem } from "@/services/api/licenses";

// ─────────────────────────────────────────────────────────────────────────────
// Public types
// ─────────────────────────────────────────────────────────────────────────────

export interface ApplyLicenseExtensionInput {
  userId: number;
  email: string;
  licenseId: number;
  expirationDate: number;
  maintenanceDate: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function parseIsoDate(value: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toInputDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatDisplay(iso: string): string {
  const d = parseIsoDate(iso);
  if (!d) return iso || "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function addDays(iso: string, days: number): string {
  const d = parseIsoDate(iso);
  if (!d || days <= 0) return iso;
  d.setDate(d.getDate() + days);
  return toInputDate(d);
}

// Converts a yyyy-MM-dd string to epoch ms at 23:59:59 local time,
// matching the license-valid-through timestamp convention.
function toEpochMilliseconds(dateValue: string): number {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 0).getTime();
}

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface ExtendExpiringLicenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  license: ExpiringLicensePageItem | null;
  onApply: (input: ApplyLicenseExtensionInput) => Promise<void> | void;
  isApplying?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export function ExtendExpiringLicenseDialog({
  open,
  onOpenChange,
  license,
  onApply,
  isApplying = false,
}: ExtendExpiringLicenseDialogProps) {
  // ── Editable field state ──────────────────────────────────────────────────
  const [newExpirationDate, setNewExpirationDate] = useState("");
  const [extendExpirationDays, setExtendExpirationDays] = useState("");
  const [syncMaintenance, setSyncMaintenance] = useState(false);
  const [newMaintenanceDate, setNewMaintenanceDate] = useState("");
  const [extendMaintenanceDays, setExtendMaintenanceDays] = useState("");

  // ── Validation ────────────────────────────────────────────────────────────
  const [validationError, setValidationError] = useState<string | null>(null);

  // ── Date picker refs (showPicker() approach) ──────────────────────────────
  const expDateRef = useRef<HTMLInputElement>(null);
  const maintDateRef = useRef<HTMLInputElement>(null);

  // Reset form whenever the dialog opens with a new license
  useEffect(() => {
    if (open) {
      setNewExpirationDate("");
      setExtendExpirationDays("");
      setSyncMaintenance(false);
      setNewMaintenanceDate("");
      setExtendMaintenanceDays("");
      setValidationError(null);
    }
  }, [open, license?.id]);

  // Sync maintenance date from expiration date when the checkbox is on
  useEffect(() => {
    if (syncMaintenance) {
      if (newExpirationDate) {
        setNewMaintenanceDate(newExpirationDate);
        setExtendMaintenanceDays("");
      } else if (extendExpirationDays) {
        setExtendMaintenanceDays(extendExpirationDays);
        setNewMaintenanceDate("");
      }
    }
  }, [syncMaintenance, newExpirationDate, extendExpirationDays]);

  if (!license) return null;

  // ── Derived previews ──────────────────────────────────────────────────────
  const previewExpiration =
    newExpirationDate ||
    (extendExpirationDays
      ? addDays(license.expirationDate, Number(extendExpirationDays))
      : null);

  const previewMaintenance =
    newMaintenanceDate ||
    (extendMaintenanceDays
      ? addDays(license.maintenanceDate, Number(extendMaintenanceDays))
      : null);

  // ── Validation ────────────────────────────────────────────────────────────
  function validate(): string | null {
    const hasExpChange = newExpirationDate || extendExpirationDays;
    const hasMaintChange = newMaintenanceDate || extendMaintenanceDays;

    if (!hasExpChange && !hasMaintChange) {
      return "Provide at least one new date or number of extension days.";
    }

    if (newExpirationDate && extendExpirationDays) {
      return "Specify either a new expiration date or number of days — not both.";
    }
    if (newMaintenanceDate && extendMaintenanceDays) {
      return "Specify either a new maintenance date or number of days — not both.";
    }

    if (extendExpirationDays) {
      const days = Number(extendExpirationDays);
      if (!Number.isInteger(days) || days <= 0) {
        return "Expiration extension days must be a positive whole number.";
      }
    }
    if (extendMaintenanceDays) {
      const days = Number(extendMaintenanceDays);
      if (!Number.isInteger(days) || days <= 0) {
        return "Maintenance extension days must be a positive whole number.";
      }
    }

    if (newExpirationDate && license.expirationDate) {
      if (newExpirationDate < license.expirationDate) {
        return "New expiration date cannot be earlier than the current expiration date.";
      }
    }
    if (newMaintenanceDate && license.maintenanceDate) {
      if (newMaintenanceDate < license.maintenanceDate) {
        return "New maintenance date cannot be earlier than the current maintenance date.";
      }
    }

    // Maintenance must not exceed expiration
    if (previewMaintenance && previewExpiration) {
      if (previewMaintenance > previewExpiration) {
        return "Maintenance date cannot be later than the expiration date.";
      }
    }

    return null;
  }

  const handleApply = async () => {
    const err = validate();
    if (err) {
      setValidationError(err);
      return;
    }

    if (!license) {
      setValidationError("The selected license could not be resolved.");
      return;
    }

    setValidationError(null);

    const effectiveMaintenanceDate = syncMaintenance
      ? newExpirationDate
      : newMaintenanceDate;

    await onApply({
      userId: license.userId,
      email: license.email,
      licenseId: license.id,
      expirationDate: toEpochMilliseconds(newExpirationDate),
      maintenanceDate: toEpochMilliseconds(effectiveMaintenanceDate),
    });
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!isApplying) onOpenChange(next); }}>
      <DialogContent className="max-h-[90vh] w-full max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-primary" />
            <span>
              Extend License
              {license.profile && (
                <span className="ml-1.5 font-normal text-black dark:text-white">
                  · {license.profile}
                  {license.hardwareId && ` · ${license.hardwareId}`}
                </span>
              )}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* ── Expiration Extension ── */}
          <div className="space-y-3 rounded-lg border border-border/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
              Expiration
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="new-expiration-date" className="text-sm">
                  New Expiration Date
                </Label>
                <div className="relative">
                  <Input
                    id="new-expiration-date"
                    ref={expDateRef}
                    type="date"
                    value={newExpirationDate}
                    min={license.expirationDate}
                    onChange={(e) => {
                      setNewExpirationDate(e.target.value);
                      setExtendExpirationDays("");
                    }}
                    onClick={() => expDateRef.current?.showPicker?.()}
                    className="cursor-pointer pr-10"
                  />
                  <button
                    type="button"
                    aria-label="Open new expiration date calendar"
                    onClick={() => expDateRef.current?.showPicker?.()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white transition-colors hover:text-foreground"
                  >
                    <CalendarDays className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="extend-expiration-days" className="text-sm">
                  Extend by Days
                </Label>
                <Input
                  id="extend-expiration-days"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 365"
                  value={extendExpirationDays}
                  onChange={(e) => {
                    setExtendExpirationDays(e.target.value);
                    setNewExpirationDate("");
                  }}
                />
              </div>
            </div>

            {previewExpiration && (
              <p className="text-xs text-black dark:text-white">
                Preview:{" "}
                <span className="font-medium text-foreground">
                  {formatDisplay(previewExpiration)}
                </span>
              </p>
            )}
          </div>

          {/* ── Synchronise checkbox ── */}
          <div className="flex items-center gap-3 px-1">
            <input
              id="sync-maintenance"
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-primary"
              checked={syncMaintenance}
              onChange={(e) => setSyncMaintenance(e.target.checked)}
            />
            <Label htmlFor="sync-maintenance" className="cursor-pointer text-sm">
              Synchronise Maintenance Date with Expiration
            </Label>
          </div>

          {/* ── Maintenance Extension ── */}
          <div className="space-y-3 rounded-lg border border-border/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
              Maintenance
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="new-maintenance-date" className="text-sm">
                  New Maintenance Date
                </Label>
                <div className="relative">
                  <Input
                    id="new-maintenance-date"
                    ref={maintDateRef}
                    type="date"
                    value={newMaintenanceDate}
                    min={license.maintenanceDate}
                    disabled={syncMaintenance}
                    onChange={(e) => {
                      setNewMaintenanceDate(e.target.value);
                      setExtendMaintenanceDays("");
                    }}
                    onClick={() => maintDateRef.current?.showPicker?.()}
                    className="cursor-pointer pr-10 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <button
                    type="button"
                    aria-label="Open new maintenance date calendar"
                    disabled={syncMaintenance}
                    onClick={() => maintDateRef.current?.showPicker?.()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-black dark:text-white transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CalendarDays className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="extend-maintenance-days" className="text-sm">
                  Extend by Days
                </Label>
                <Input
                  id="extend-maintenance-days"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 365"
                  value={extendMaintenanceDays}
                  disabled={syncMaintenance}
                  onChange={(e) => {
                    setExtendMaintenanceDays(e.target.value);
                    setNewMaintenanceDate("");
                  }}
                  className="disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>

            {previewMaintenance && (
              <p className="text-xs text-black dark:text-white">
                Preview:{" "}
                <span className="font-medium text-foreground">
                  {formatDisplay(previewMaintenance)}
                </span>
              </p>
            )}
          </div>

          {/* ── Validation Error ── */}
          {validationError && (
            <Alert variant="destructive">
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleApply} disabled={isApplying}>
            {isApplying ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CalendarPlus className="mr-2 h-4 w-4" />
            )}
            {isApplying ? "Applying..." : "Apply Extension"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
