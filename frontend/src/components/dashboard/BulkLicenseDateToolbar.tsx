import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { YearRangeDatePicker } from "@/components/ui/YearRangeDatePicker";

// ─── applyDateChange (pure helper) ─────────────────────────────────────────────

/**
 * Apply a date update to an existing ISO 8601 date string.
 *
 * `update` may be:
 * - ``          (no change — return existing)
 * - `±N`        where N is days offset (return existing ± N calendar days)
 *   If the offset expression is unparseable, the edit is treated as no-op.
 * - any string  interpreted as a date picker value (YYYY-MM-DD)
 */
export const applyDateChange = (
  existingDate: string,
  dateUpdate: string | null | undefined,
): string => {
  const raw = (dateUpdate ?? "").trim();
  if (!raw) return existingDate;

  // Relative-offset pattern: `+N` or `-N` (days)
  if (/^[+\\-]\\d+$/.test(raw)) {
    try {
      const original = new Date(existingDate);
      if (isNaN(original.getTime())) return existingDate;
      const offset = Number(raw);
      const adjusted = new Date(original);
      adjusted.setUTCDate(adjusted.getUTCDate() + offset);
      return adjusted.toISOString().slice(0, 10);
    } catch {
      return existingDate;
    }
  }

  // Absolute date from picker (YYYY-MM-DD) — use as the new date directly,
  // preserving the existing timestamp portion.
  try {
    const original = new Date(existingDate);
    if (isNaN(original.getTime())) return raw; // fallback when original is not a date
    const [year, month, day] = raw.split("-").map(Number);
    if (!year || !month || !day) return existingDate; // not a valid date string
    original.setUTCFullYear(year, month - 1, day);
    return original.toISOString().slice(0, 10);
  } catch {
    return existingDate;
  }
};

// ─── BulkDateUpdate ────────────────────────────────────────────────────────────

export type BulkDateUpdate = {
  /** ISO date (YYYY-MM-DD) or relative-offset string; null when no change. */
  expiration?: string | null;
  /** ISO date (YYYY-MM-DD) or relative-offset string; null when no change. */
  maintenance?: string | null;
};

// ─── BulkLicenseDateToolbar ────────────────────────────────────────────────────

interface BulkLicenseDateToolbarProps {
  selectedCount: number;
  totalCount: number;
  isApplying: boolean;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onApply: (update: BulkDateUpdate) => void;
}

/** Toolbar shown when at least one license row is selected. */
export const BulkLicenseDateToolbar = ({
  selectedCount,
  totalCount,
  isApplying,
  onSelectAll,
  onClearSelection,
  onApply,
}: BulkLicenseDateToolbarProps) => {
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [expiration, setExpiration] = React.useState("");
  const [maintenance, setMaintenance] = React.useState("");
  const [synchronizeDates, setSynchronizeDates] = React.useState(false);

  const allSelected = selectedCount >= totalCount && totalCount > 0;

  React.useEffect(() => {
    if (!expiration && synchronizeDates) {
      setSynchronizeDates(false);
    }
  }, [expiration, synchronizeDates]);

  const handleApply = () => {
    if (isApplying) return;
    if (!expiration && !maintenance) return;

    onApply({
      expiration: expiration || null,
      maintenance: (synchronizeDates ? expiration : maintenance) || null,
    });

    // Keep the toolbar visible so the user can immediately see the outcome.
    // Reset the panel state so a second bulk update starts fresh.
    setExpiration("");
    setMaintenance("");
    setSynchronizeDates(false);
    setPanelOpen(false);
  };

  return (
    <div>
      <div
        className={cn(
          "rounded-lg border border-primary/30 bg-primary/5 px-3 py-2",
          "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
        )}
      >
        <span className="text-sm font-medium">
          {selectedCount} {selectedCount === 1 ? "license" : "licenses"} selected
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={allSelected}
            onClick={onSelectAll}
          >
            Select All
          </Button>

          <Button variant="outline" size="sm" onClick={onClearSelection}>
            Clear Selection
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={panelOpen}
            onClick={() => setPanelOpen(true)}
          >
            Update Dates
          </Button>
        </div>
      </div>

      {panelOpen && (
        <div className="rounded-lg border border-border/60 bg-muted/20 p-4 mt-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Update Dates</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPanelOpen(false)}
              disabled={isApplying}
            >
              <X />
              Cancel
            </Button>
          </div>

          {/* Date inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="bulk-license-expiration">Expiration Date</Label>
              <YearRangeDatePicker
                id="bulk-license-expiration"
                value={expiration}
                onChange={setExpiration}
                disabled={isApplying}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-license-maintenance">Maintenance Date</Label>
              <YearRangeDatePicker
                id="bulk-license-maintenance"
                value={synchronizeDates ? expiration : maintenance}
                max={expiration || undefined}
                disabled={isApplying || synchronizeDates}
                onChange={(val) => setMaintenance(val)}
              />
            </div>
          </div>

          {/* Synchronize checkbox */}
          <div className="flex items-center gap-2 pt-4">
            <input
              id="bulk-license-synchronize"
              type="checkbox"
              className="accent-primary"
              checked={synchronizeDates}
              disabled={isApplying || !expiration}
              onChange={(e) => setSynchronizeDates(e.target.checked)}
            />
            <Label
              htmlFor="bulk-license-synchronize"
              className="cursor-pointer font-normal"
            >
              Use expiration date for maintenance
            </Label>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-4 mt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isApplying}
              onClick={() => setPanelOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={
                isApplying ||
                (!expiration && !maintenance)
              }
              onClick={() => {
                void handleApply();
              }}
            >
              {isApplying ? "Updating…" : "Update Dates"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
