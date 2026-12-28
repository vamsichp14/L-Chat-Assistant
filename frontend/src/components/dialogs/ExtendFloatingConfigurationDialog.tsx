import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CalendarPlus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import type { ExpiringFloatingConfiguration } from "@/models/usermodel";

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

/** Formats an ISO date string as "28 Sep 2026". */
function formatDashboardDate(iso: string): string {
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

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type ExtensionMethod = "date" | "days";

interface ExtendFloatingConfigurationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  configuration: ExpiringFloatingConfiguration | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export function ExtendFloatingConfigurationDialog({
  open,
  onOpenChange,
  configuration,
}: ExtendFloatingConfigurationDialogProps) {
  // ── Extension method toggles ──────────────────────────────────────────────
  const [expMethod, setExpMethod] = useState<ExtensionMethod>("date");
  const [maintMethod, setMaintMethod] = useState<ExtensionMethod>("date");

  // ── Expiration extension fields ───────────────────────────────────────────
  const [newExpirationDate, setNewExpirationDate] = useState("");
  const [extendExpirationDays, setExtendExpirationDays] = useState("");

  // ── Synchronization ───────────────────────────────────────────────────────
  const [syncMaintenance, setSyncMaintenance] = useState(false);

  // ── Maintenance extension fields ──────────────────────────────────────────
  const [newMaintenanceDate, setNewMaintenanceDate] = useState("");
  const [extendMaintenanceDays, setExtendMaintenanceDays] = useState("");

  // ── Validation errors (per-field + general) ───────────────────────────────
  const [expError, setExpError] = useState<string | null>(null);
  const [maintError, setMaintError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // ── Date picker refs ──────────────────────────────────────────────────────
  const expDateRef = useRef<HTMLInputElement>(null);
  const maintDateRef = useRef<HTMLInputElement>(null);

  // ── Reset on open ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (open) {
      setExpMethod("date");
      setMaintMethod("date");
      setNewExpirationDate("");
      setExtendExpirationDays("");
      setSyncMaintenance(false);
      setNewMaintenanceDate("");
      setExtendMaintenanceDays("");
      setExpError(null);
      setMaintError(null);
      setGeneralError(null);
    }
  }, [open, configuration?.id]);

  // ── Derive calculated expiration date ─────────────────────────────────────
  const calculatedExpirationDate: string = (() => {
    if (!configuration) return "";
    if (expMethod === "date") return newExpirationDate;
    const days = Number(extendExpirationDays);
    if (!Number.isInteger(days) || days <= 0) return "";
    return addDays(configuration.expirationDate, days);
  })();

  // ── Derive calculated maintenance date ────────────────────────────────────
  const calculatedMaintenanceDate: string = (() => {
    if (!configuration) return "";
    if (syncMaintenance) return calculatedExpirationDate;
    if (maintMethod === "date") return newMaintenanceDate;
    const days = Number(extendMaintenanceDays);
    if (!Number.isInteger(days) || days <= 0) return "";
    return addDays(configuration.maintenanceDate, days);
  })();

  // ── Sync maintenance when checkbox is on and expiration changes ───────────
  useEffect(() => {
    if (syncMaintenance) {
      setNewMaintenanceDate("");
      setExtendMaintenanceDays("");
    }
  }, [syncMaintenance]);

  // ── Validation ────────────────────────────────────────────────────────────
  function validate(): boolean {
    if (!configuration) return false;

    let valid = true;
    setExpError(null);
    setMaintError(null);
    setGeneralError(null);

    // Expiration validation
    if (expMethod === "date") {
      if (newExpirationDate) {
        if (newExpirationDate < configuration.expirationDate) {
          setExpError(
            "New expiration date cannot be earlier than the current date."
          );
          valid = false;
        }
      }
    } else {
      if (extendExpirationDays) {
        const days = Number(extendExpirationDays);
        if (!Number.isInteger(days) || days <= 0) {
          setExpError("Days must be a positive whole number.");
          valid = false;
        }
      }
    }

    // Maintenance validation (only when not synced)
    if (!syncMaintenance) {
      if (maintMethod === "date") {
        if (newMaintenanceDate) {
          if (newMaintenanceDate < configuration.maintenanceDate) {
            setMaintError(
              "New maintenance date cannot be earlier than the current date."
            );
            valid = false;
          }
        }
      } else {
        if (extendMaintenanceDays) {
          const days = Number(extendMaintenanceDays);
          if (!Number.isInteger(days) || days <= 0) {
            setMaintError("Days must be a positive whole number.");
            valid = false;
          }
        }
      }
    }

    // At least one extension must be provided
    const hasExpExtension =
      expMethod === "date"
        ? newExpirationDate !== ""
        : extendExpirationDays !== "";
    const hasMaintExtension =
      syncMaintenance ||
      (maintMethod === "date"
        ? newMaintenanceDate !== ""
        : extendMaintenanceDays !== "");

    if (!hasExpExtension && !hasMaintExtension) {
      setGeneralError(
        "At least one extension (Expiration or Maintenance) must be provided."
      );
      valid = false;
    }

    // Maintenance must not exceed expiration
    if (
      calculatedMaintenanceDate &&
      calculatedExpirationDate &&
      calculatedMaintenanceDate > calculatedExpirationDate
    ) {
      setMaintError(
        "Maintenance date cannot be later than the expiration date."
      );
      valid = false;
    }

    return valid;
  }

  const handleApply = () => {
    if (!validate()) return;

    // Backend integration is pending — surface a toast and leave dialog open.
    toast({
      title: "Validation passed",
      description:
        "Frontend validation completed. Backend integration is pending.",
    });
  };

  if (!configuration) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-primary" />
            Extend Configuration
          </DialogTitle>
          <DialogDescription>
            {configuration.userGroupName} · {configuration.profileName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* ── Expiration Extension ── */}
          <div className="space-y-3 rounded-lg border border-border/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
              Expiration Extension
            </p>

            {/* Method selector */}
            <div className="flex gap-1 rounded-md border border-border/60 p-1">
              <button
                type="button"
                onClick={() => {
                  setExpMethod("date");
                  setExtendExpirationDays("");
                  setExpError(null);
                }}
                className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  expMethod === "date"
                    ? "bg-primary text-primary-foreground"
                    : "text-black dark:text-white hover:text-foreground"
                }`}
              >
                Specific Date
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpMethod("days");
                  setNewExpirationDate("");
                  setExpError(null);
                }}
                className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  expMethod === "days"
                    ? "bg-primary text-primary-foreground"
                    : "text-black dark:text-white hover:text-foreground"
                }`}
              >
                Number of Days
              </button>
            </div>

            {/* Conditional input */}
            {expMethod === "date" ? (
              <div className="space-y-1.5">
                <Label htmlFor="fc-new-expiration-date" className="text-sm">
                  New Expiration Date
                </Label>
                <Input
                  id="fc-new-expiration-date"
                  ref={expDateRef}
                  type="date"
                  value={newExpirationDate}
                  min={configuration.expirationDate}
                  onChange={(e) => {
                    setNewExpirationDate(e.target.value);
                    setExpError(null);
                  }}
                  onClick={() => expDateRef.current?.showPicker?.()}
                  className="cursor-pointer"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="fc-extend-expiration-days" className="text-sm">
                  Extend by Days
                </Label>
                <Input
                  id="fc-extend-expiration-days"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 30"
                  value={extendExpirationDays}
                  onChange={(e) => {
                    setExtendExpirationDays(e.target.value);
                    setExpError(null);
                  }}
                />
              </div>
            )}

            {expError && (
              <p className="text-xs text-destructive">{expError}</p>
            )}
          </div>

          {/* ── Synchronize Maintenance checkbox ── */}
          <div className="flex items-center gap-3 px-1">
            <input
              id="fc-sync-maintenance"
              type="checkbox"
              className="h-4 w-4 rounded border-border accent-primary"
              checked={syncMaintenance}
              onChange={(e) => {
                setSyncMaintenance(e.target.checked);
                setMaintError(null);
              }}
            />
            <Label
              htmlFor="fc-sync-maintenance"
              className="cursor-pointer text-sm"
            >
              Synchronize Maintenance with Expiration
            </Label>
          </div>

          {/* ── Maintenance Extension (hidden when synced) ── */}
          {!syncMaintenance && (
            <div className="space-y-3 rounded-lg border border-border/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Maintenance Extension
              </p>

              {/* Method selector */}
              <div className="flex gap-1 rounded-md border border-border/60 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMaintMethod("date");
                    setExtendMaintenanceDays("");
                    setMaintError(null);
                  }}
                  className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    maintMethod === "date"
                      ? "bg-primary text-primary-foreground"
                      : "text-black dark:text-white hover:text-foreground"
                  }`}
                >
                  Specific Date
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMaintMethod("days");
                    setNewMaintenanceDate("");
                    setMaintError(null);
                  }}
                  className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    maintMethod === "days"
                      ? "bg-primary text-primary-foreground"
                      : "text-black dark:text-white hover:text-foreground"
                  }`}
                >
                  Number of Days
                </button>
              </div>

              {/* Conditional input */}
              {maintMethod === "date" ? (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fc-new-maintenance-date"
                    className="text-sm"
                  >
                    New Maintenance Date
                  </Label>
                  <Input
                    id="fc-new-maintenance-date"
                    ref={maintDateRef}
                    type="date"
                    value={newMaintenanceDate}
                    min={configuration.maintenanceDate}
                    onChange={(e) => {
                      setNewMaintenanceDate(e.target.value);
                      setMaintError(null);
                    }}
                    onClick={() => maintDateRef.current?.showPicker?.()}
                    className="cursor-pointer"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fc-extend-maintenance-days"
                    className="text-sm"
                  >
                    Extend by Days
                  </Label>
                  <Input
                    id="fc-extend-maintenance-days"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="e.g. 30"
                    value={extendMaintenanceDays}
                    onChange={(e) => {
                      setExtendMaintenanceDays(e.target.value);
                      setMaintError(null);
                    }}
                  />
                </div>
              )}

              {maintError && (
                <p className="text-xs text-destructive">{maintError}</p>
              )}
            </div>
          )}

          {/* ── Extension Preview ── */}
          {(calculatedExpirationDate || calculatedMaintenanceDate) && (
            <div className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white">
                Extension Preview
              </p>
              {calculatedExpirationDate && (
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-foreground">
                    Expiration
                  </p>
                  <p className="text-xs text-black dark:text-white">
                    Current:{" "}
                    <span className="text-foreground">
                      {formatDashboardDate(configuration.expirationDate)}
                    </span>
                  </p>
                  <p className="text-xs text-black dark:text-white">
                    New:{" "}
                    <span className="font-medium text-foreground">
                      {formatDashboardDate(calculatedExpirationDate)}
                    </span>
                  </p>
                </div>
              )}
              {calculatedMaintenanceDate && (
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-foreground">
                    Maintenance
                  </p>
                  <p className="text-xs text-black dark:text-white">
                    Current:{" "}
                    <span className="text-foreground">
                      {formatDashboardDate(configuration.maintenanceDate)}
                    </span>
                  </p>
                  <p className="text-xs text-black dark:text-white">
                    New:{" "}
                    <span className="font-medium text-foreground">
                      {formatDashboardDate(calculatedMaintenanceDate)}
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ── General validation error ── */}
          {generalError && (
            <Alert variant="destructive">
              <AlertDescription>{generalError}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleApply}>
            <CalendarPlus className="mr-2 h-4 w-4" />
            Apply Extension
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
