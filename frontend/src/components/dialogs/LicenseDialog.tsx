import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { HardwareId, License } from "@/models/usermodel";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { YearRangeDatePicker } from "@/components/ui/YearRangeDatePicker";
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
import { cn } from "@/lib/utils";
import { v4 } from "uuid";
import { ProductProfile } from "@/models/apimodel";
import { User } from "@/models/usermodel";

const toDateInputValue = (
  value: string | number | Date | null | undefined
): string => {
  if (value === null || value === undefined || value === "") return "";

  if (typeof value === "string") {
    const datePart = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (datePart) return datePart[1];
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getTodayDateString = (): string => new Date().toISOString().slice(0, 10);

const NEW_HARDWARE_ID_VALUE = "__new_hardware_id__";

interface LicenseDialogProps {
  open: boolean;
  profiles: ProductProfile[];
  onOpenChange: (open: boolean) => void;
  license?: License | null;
    user: User | null;
  onSave: (license: Partial<License>) => void;
  isSaving?: boolean;
  isUserLoading?: boolean;
}

export function LicenseDialog({
  open,
  profiles,
  onOpenChange,
  license,
    user,
  onSave,
  isSaving = false,
  isUserLoading = false,
}: LicenseDialogProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBusy = isSaving || isSubmitting;
  const [profileOpen, setProfileOpen] = useState(false);
  const [isNewHardwareId, setIsNewHardwareId] = useState(false);

  const sortedProfiles = useMemo(
    () =>
      [...(profiles ?? [])].sort((a, b) =>
        (a?.name ?? "").localeCompare(b?.name ?? "", undefined, {
          numeric: true,
          sensitivity: "base",
        })
      ),
    [profiles]
  );

  const hardwareIdOptions = useMemo(() => {
    const values = [
      ...(user?.hardwareIds ?? []),
      ...(user?.licenses ?? []).map((l) => l.hardwareId),
    ]
      .map((item) =>
        (item?.hardwareIdString ?? item?.hardwareId ?? "").toString().trim()
      )
      .filter((value) => value.length > 0);
    return Array.from(new Set(values));
  }, [user]);

  const [hardwareIdValue, setHardwareIdValue] = useState<string>(
    license?.hardwareId
      ? (license.hardwareId.hardwareIdString ?? license.hardwareId.hardwareId ?? "")
      : ""
  );
  const [hardwareIdDetails, setHardwareIdDetails] = useState<string>(
    license?.hardwareId?.details ?? ""
  );
  const [expirationDate, setExpirationDate] = useState<string>(() =>
    toDateInputValue(license?.expirationDate)
  );
  const [maintenanceDate, setMaintenanceDate] = useState<string>(() =>
    toDateInputValue(license?.maintenanceDate)
  );
  const [profile, setProfile] = useState<ProductProfile | undefined>(() => {
    if (license?.productProfile) {
      // GET /users/f returns lightweight ProductProfile ({ id, name }).
      // Look up the full ProductProfile from the profiles prop so that
      // profileRoles, features, etc. are available in the dialog.
      const fullProfile = profiles.find(
        (p) => p.id === (license.productProfile as { id: number }).id
      );
      return fullProfile ?? (license.productProfile as ProductProfile);
    }
    return undefined;
  });
  const [roleId, setRoleId] = useState<string>(
    license?.profileRole?.id?.toString()
  );
  useEffect(() => {
    if (license) {
      setExpirationDate(toDateInputValue(license?.expirationDate));
      setMaintenanceDate(toDateInputValue(license?.maintenanceDate));
      setHardwareIdValue(
        license?.hardwareId
          ? (license.hardwareId.hardwareIdString ?? license.hardwareId.hardwareId ?? "")
          : ""
      );
      setHardwareIdDetails(license?.hardwareId?.details ?? "");
      // Resolve the full ProductProfile from the profiles prop by ID so that
      // profileRoles is available for the Role dropdown. The lightweight
      // license.productProfile from /users/f only contains { id, name }.
      const profileId = license.productProfile?.id;
      const fullProfile = profileId != null
        ? profiles.find((p) => Number(p.id) === Number(profileId))
        : undefined;
      setProfile(fullProfile ?? (license.productProfile as ProductProfile));
      setRoleId(license?.profileRole?.id?.toString() || undefined);
    }
  }, [license, profiles]);

  // Add mode: start from a blank form each time the dialog opens. This must not
  // depend on `profiles`, whose identity can change while the user is typing.
  useEffect(() => {
    if (open && !license) {
      setExpirationDate("");
      setMaintenanceDate("");
      setHardwareIdValue("");
      setHardwareIdDetails("");
      setIsNewHardwareId(false);
      setProfile(undefined);
      setRoleId("");
    }
  }, [open, license]);

  const selectedHardwareId = hardwareIdValue.trim();

  // Profile availability is per hardware ID: only licenses on the selected
  // hardware ID block a profile; the same profile on another hardware ID does not.
  const assignedProfileIds = useMemo(() => {
    const ids = new Set<number>();
    if (!selectedHardwareId) return ids;
    (user?.licenses ?? []).forEach((existing) => {
      const existingHardwareId = (
        existing.hardwareId?.hardwareIdString ??
        existing.hardwareId?.hardwareId ??
        ""
      )
        .toString()
        .trim();
      const profileId = existing.productProfile?.id;
      if (existingHardwareId === selectedHardwareId && profileId != null) {
        ids.add(Number(profileId));
      }
    });
    return ids;
  }, [user, selectedHardwareId]);

  const availableProfiles = useMemo(
    () =>
      license
        ? sortedProfiles
        : sortedProfiles.filter((item) => !assignedProfileIds.has(Number(item.id))),
    [license, sortedProfiles, assignedProfileIds]
  );

  const allProfilesAssigned =
    !license &&
    !!selectedHardwareId &&
    sortedProfiles.length > 0 &&
    availableProfiles.length === 0;

  // Changing the hardware ID can make the chosen profile a duplicate.
  useEffect(() => {
    if (!license && profile && assignedProfileIds.has(Number(profile.id))) {
      setProfile(undefined);
      setRoleId("");
    }
  }, [license, profile, assignedProfileIds]);

  const showNewHardwareIdInput = isNewHardwareId || hardwareIdOptions.length === 0;

  const handleSave = async () => {
    if (isBusy || (isUserLoading && !license)) return;

    setIsSubmitting(true);
    try {
      if (!license) {
        // ── Create ──
        const normalizedHardwareId = hardwareIdValue.trim();

        if (!normalizedHardwareId) {
          toast({
            title: t("common.error"),
            description: "Hardware ID is required",
            variant: "destructive",
          });
          return;
        }

        if (profile && assignedProfileIds.has(Number(profile.id))) {
          toast({
            title: t("common.error"),
            description: "This profile is already assigned to the selected hardware ID.",
            variant: "destructive",
          });
          return;
        }

        const getHardwareIdValue = (item: HardwareId) =>
          item.hardwareIdString ?? item.hardwareId ?? "";

        const existingHardwareId = user?.hardwareIds?.find(
          (item) =>
            getHardwareIdValue(item).trim() === normalizedHardwareId
        );

        const resolvedHardwareId: HardwareId = existingHardwareId
          ? {
              "@id": existingHardwareId["@id"] ?? "",
              id: Number(existingHardwareId.id),
              hardwareIdString: normalizedHardwareId,
              hardwareId: normalizedHardwareId,
            }
          : {
              "@id": "",
              id: 0,
              hardwareIdString: normalizedHardwareId,
              hardwareId: normalizedHardwareId,
              details: hardwareIdDetails.trim() || undefined,
            };

        const newLicense: License = {
          "@id": v4(),
          id: null,
          hardwareId: resolvedHardwareId,
          user: null,
          expirationDate: expirationDate,
          maintenanceDate: maintenanceDate,
          enabled: true,
          productProfile: profile,
          profileRole: profile?.profileRoles.find(
            (role) => role.id === Number(roleId)
          ),
          createdDate: new Date().toISOString().split("T")[0],
          modifiedDate: new Date().toISOString().split("T")[0],
        };
        await onSave(newLicense);
      } else {
        // ── Edit ──
        const selectedRole = profile?.profileRoles.find(
          (role) => role.id === Number(roleId)
        );

                const updatedLicense: Partial<License> = {
          id: license.id,
          hardwareId: license.hardwareId,
          productProfile: license.productProfile,
          profileRole: selectedRole,
          expirationDate: expirationDate,
          maintenanceDate: maintenanceDate || license.maintenanceDate,
          enabled: license.enabled,
        };

        await onSave(updatedLicense);
      }
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error?.message || "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={isSaving ? () => {} : onOpenChange}>
      <DialogContent
        className="sm:max-w-[500px] bg-card h-auto max-h-[90vh] top-[50%] translate-y-[-50%]"
        onPointerDownOutside={isSaving ? (e) => e.preventDefault() : undefined}
        onEscapeKeyDown={isSaving ? (e) => e.preventDefault() : undefined}
      >
        <DialogHeader>
          <DialogTitle>
            {license ? t("common.edit") : t("common.add")} License
          </DialogTitle>
          <DialogDescription>
            {license
              ? "Edit license details"
              : "Add a new license for this user"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4" aria-busy={isSaving || undefined}>
          <div className="space-y-2">
            <Label>Hardware IDs (minimum 1 required) *</Label>
            {license ? (
              <>
                <Input
                  value={hardwareIdValue}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-black dark:text-white">
                  Hardware ID cannot be changed for existing licenses
                </p>
              </>
            ) : (
              <>
                {hardwareIdOptions.length > 0 && (
                  <Select
                    value={isNewHardwareId ? NEW_HARDWARE_ID_VALUE : hardwareIdValue || undefined}
                    onValueChange={(val) => {
                      if (val === NEW_HARDWARE_ID_VALUE) {
                        setIsNewHardwareId(true);
                        setHardwareIdValue("");
                      } else {
                        setIsNewHardwareId(false);
                        setHardwareIdValue(val);
                      }
                    }}
                    disabled={isSaving}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select hardware ID" />
                    </SelectTrigger>
                    <SelectContent>
                      {hardwareIdOptions.map((hwId) => (
                        <SelectItem key={hwId} value={hwId}>
                          {hwId}
                        </SelectItem>
                      ))}
                      <SelectItem value={NEW_HARDWARE_ID_VALUE}>
                        + Enter a new hardware ID
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
                {showNewHardwareIdInput && (
                  <Input
                    value={hardwareIdValue}
                    onChange={(e) => setHardwareIdValue(e.target.value)}
                    placeholder="Enter new hardware ID"
                    disabled={isSaving}
                    autoComplete="off"
                  />
                )}
              </>
            )}
          </div>
          {showNewHardwareIdInput && (
            <div className="space-y-2">
              <Label htmlFor="hardwareIdDetails">Hardware ID Details</Label>
              <Input
                id="hardwareIdDetails"
                value={hardwareIdDetails}
                onChange={(e) => setHardwareIdDetails(e.target.value)}
                placeholder="Enter hardware ID details (optional)"
                disabled={isSaving}
                autoComplete="off"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="profile">Profile *</Label>
            <Popover open={profileOpen} onOpenChange={setProfileOpen} modal>
              <PopoverTrigger asChild>
                <Button
                  id="profile"
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={profileOpen}
                  className="w-full justify-between px-3 font-normal"
                  disabled={!!license || isSaving || !selectedHardwareId}
                >
                  <span
                    className={cn("min-w-0 flex-1 truncate text-left", !profile && "text-muted-foreground")}
                    title={profile?.name}
                  >
                    {profile?.name ??
                      (selectedHardwareId || license ? "Select profile" : "Select hardware ID first")}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                sideOffset={6}
                className="z-[100] w-[var(--radix-popover-trigger-width)] overflow-hidden p-0"
              >
                <Command className="w-full overflow-hidden">
                  <CommandInput placeholder="Search profile..." />
                  <CommandList className="max-h-56 overflow-y-auto">
                    <CommandEmpty>No profile found.</CommandEmpty>
                    <CommandGroup>
                      {availableProfiles.map((item) => (
                        <CommandItem
                          key={item.id}
                          value={`${item.name} ${item.id}`}
                          onSelect={() => {
                            setProfile(item);
                            setRoleId("");
                            setProfileOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4 shrink-0",
                              profile?.id === item.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <span className="truncate">{item.name}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {allProfilesAssigned && (
              <p className="text-xs text-warning">
                All available profiles are already assigned to this hardware ID.
              </p>
            )}
            {license && (
              <p className="text-xs text-black dark:text-white">
                Profile cannot be changed for existing licenses
              </p>
            )}
          </div>
          {profile && (
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select
                defaultValue={license?.profileRole?.id?.toString()}
                onValueChange={setRoleId}
                disabled={isSaving}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {profile?.profileRoles?.map((role) => (
                    <SelectItem key={role?.id} value={role?.id?.toString()}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(!profile?.profileRoles || profile.profileRoles.length === 0) && (
                <p className="text-xs text-black dark:text-white text-warning">
                  No roles found for the selected profile
                </p>
              )}
            </div>
          )}
                    <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expirationDate">Expiration Date *</Label>
              <YearRangeDatePicker
                id="expirationDate"
                value={expirationDate}
                onChange={(next) => {
                  setExpirationDate(next);
                  if (maintenanceDate && maintenanceDate > next) {
                    setMaintenanceDate("");
                  }
                }}
                disabled={isSaving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maintenanceDate">Maintenance Date</Label>
              <YearRangeDatePicker
                id="maintenanceDate"
                value={maintenanceDate}
                max={expirationDate || undefined}
                disabled={isSaving || !expirationDate}
                onChange={(next) => {
                  setMaintenanceDate(next);
                }}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} disabled={isBusy || (isUserLoading && !license)}>
            {isBusy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              isUserLoading && !license ? "Loading user data..." : t("common.save")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
