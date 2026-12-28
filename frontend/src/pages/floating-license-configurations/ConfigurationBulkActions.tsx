import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ─── SelectionToolbar ─────────────────────────────────────────────────────────

interface SelectionToolbarProps {
  count: number;
  totalVisible: number;
  allSelected: boolean;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onOpenDates: () => void;
  onOpenCapacity: () => void;
  onOpenDelete: () => void;
}

export const SelectionToolbar = ({
  count,
  allSelected,
  onSelectAll,
  onClearSelection,
  onOpenDates,
  onOpenCapacity,
  onOpenDelete,
}: SelectionToolbarProps) => {
  return (
    <div
      className={cn(
        "rounded-lg border border-primary/30 bg-primary/5 px-3 py-2",
        "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
      )}
    >
      <span className="text-sm font-medium">
        {count} {count === 1 ? "configuration" : "configurations"} selected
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

        <Button variant="outline" size="sm" onClick={onOpenDates}>
          Update Dates
        </Button>

        <Button variant="outline" size="sm" onClick={onOpenCapacity}>
          Update Capacity
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="text-destructive border-destructive/60 hover:text-destructive"
          onClick={onOpenDelete}
        >
          Delete
        </Button>
      </div>
    </div>
  );
};

// ─── BulkDatePanel ────────────────────────────────────────────────────────────

export type BulkDateUpdate = {
  expirationDate: string | null;
  maintenanceDate: string | null;
};

interface BulkDatePanelProps {
  onApply: (updates: BulkDateUpdate) => Promise<void>;
  onCancel: () => void;
  /** True while the bulk-date mutation is in-flight. */
  isSaving?: boolean;
}

export const BulkDatePanel = ({
  onApply,
  onCancel,
  isSaving = false,
}: BulkDatePanelProps) => {
  const [expirationDate, setExpirationDate] = React.useState("");
  const [maintenanceDate, setMaintenanceDate] = React.useState("");
  const [synchronizeDates, setSynchronizeDates] = React.useState(false);

  // Turn off synchronization automatically when expiration is cleared.
  React.useEffect(() => {
    if (!expirationDate && synchronizeDates) {
      setSynchronizeDates(false);
    }
  }, [expirationDate, synchronizeDates]);

  const effectiveMaintenanceDate = synchronizeDates
    ? expirationDate
    : maintenanceDate;

  const applyDisabled =
    isSaving || (!expirationDate && !effectiveMaintenanceDate);

  const handleApply = async () => {
    if (applyDisabled) return;
    await onApply({
      expirationDate: expirationDate || null,
      maintenanceDate: effectiveMaintenanceDate || null,
    });
  };

  return (
    <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Update Dates</h3>
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSaving}>
          <X />
          Cancel
        </Button>
      </div>

      {/* Date inputs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Expiration */}
        <div className="space-y-1.5">
          <Label htmlFor="bulk-expiration-date">Expiration Date</Label>
          <Input
            id="bulk-expiration-date"
            type="date"
            value={expirationDate}
            onChange={(e) => setExpirationDate(e.target.value)}
            disabled={isSaving}
            className="h-9 max-w-sm cursor-pointer"
          />
        </div>

        {/* Maintenance */}
        <div className="space-y-1.5">
          <Label htmlFor="bulk-maintenance-date">Maintenance Date</Label>
          <Input
            id="bulk-maintenance-date"
            type="date"
            value={synchronizeDates ? expirationDate : maintenanceDate}
            onChange={(e) => setMaintenanceDate(e.target.value)}
            disabled={isSaving || synchronizeDates}
            className="h-9 max-w-sm cursor-pointer"
          />
        </div>
      </div>

      {/* Synchronize checkbox */}
      <div className="flex items-center gap-2 pt-4">
        <input
          id="bulk-synchronize-dates"
          type="checkbox"
          className="accent-primary"
          checked={synchronizeDates}
          disabled={isSaving || !expirationDate}
          onChange={(e) => setSynchronizeDates(e.target.checked)}
        />
        <Label htmlFor="bulk-synchronize-dates" className="cursor-pointer font-normal">
          Use expiration date for maintenance
        </Label>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 pt-4 mt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={applyDisabled}
          onClick={() => { void handleApply(); }}
        >
          {isSaving ? "Updating…" : "Update Dates"}
        </Button>
      </div>
    </div>
  );
};

// ─── BulkCapacityPanel ────────────────────────────────────────────────────────

export type BulkCapacityUpdate = {
  numberOfLicenses: number | null;
  maxCheckoutTimeInHours: number | null;
};

interface BulkCapacityPanelProps {
  selectedCount: number;
  isSaving?: boolean;
  onApply: (updates: BulkCapacityUpdate) => Promise<void>;
  onCancel: () => void;
}

export const BulkCapacityPanel = ({
  isSaving = false,
  onApply,
  onCancel,
}: BulkCapacityPanelProps) => {
  const [numberOfLicenses, setNumberOfLicenses] = React.useState("");
  const [maxCheckoutTimeInHours, setMaxCheckoutTimeInHours] = React.useState("");

  const licenseValue =
    numberOfLicenses === "" ? null : Number(numberOfLicenses);
  const checkoutValue =
    maxCheckoutTimeInHours === "" ? null : Number(maxCheckoutTimeInHours);

  const invalidLicenses =
    licenseValue !== null &&
    (!Number.isInteger(licenseValue) || licenseValue <= 0);

  const invalidCheckoutTime =
    checkoutValue !== null &&
    (!Number.isInteger(checkoutValue) || checkoutValue < 0);

  const applyDisabled =
    isSaving ||
    (licenseValue === null && checkoutValue === null) ||
    invalidLicenses ||
    invalidCheckoutTime;

  const handleApply = async () => {
    if (applyDisabled) return;
    await onApply({
      numberOfLicenses: licenseValue,
      maxCheckoutTimeInHours: checkoutValue,
    });
  };

  return (
    <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Update Capacity</h3>
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSaving}>
          <X />
          Cancel
        </Button>
      </div>

      {/* Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="bulk-license-capacity">Number of Licenses</Label>
          <Input
            id="bulk-license-capacity"
            type="number"
            min={1}
            step={1}
            placeholder="Leave empty to keep existing"
            value={numberOfLicenses}
            onChange={(e) => setNumberOfLicenses(e.target.value)}
            disabled={isSaving}
            className="h-9"
          />
          {invalidLicenses && (
            <p className="text-xs text-destructive mt-1" role="alert">
              Number of Licenses must be greater than zero.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bulk-checkout-time">Maximum Checkout Time (hours)</Label>
          <Input
            id="bulk-checkout-time"
            type="number"
            min={0}
            step={1}
            placeholder="Leave empty to keep existing"
            value={maxCheckoutTimeInHours}
            onChange={(e) => setMaxCheckoutTimeInHours(e.target.value)}
            disabled={isSaving}
            className="h-9"
          />
          {invalidCheckoutTime && (
            <p className="text-xs text-destructive mt-1" role="alert">
              Maximum Checkout Time cannot be negative.
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 pt-4 mt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={applyDisabled}
          onClick={() => { void handleApply(); }}
        >
          {isSaving ? "Updating…" : "Update Capacity"}
        </Button>
      </div>
    </div>
  );
};
