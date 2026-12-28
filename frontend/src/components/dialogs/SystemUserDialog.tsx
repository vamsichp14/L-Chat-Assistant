import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export interface SystemUserFormData {
  userName: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  password: string;
  superuser: boolean;
  profiles: string[];
  userGroups: string[];
}

interface SystemUserDialogProps {
  open: boolean;
  onOpenChange: (
    open: boolean
  ) => void;
  user?: SystemUserFormData | null;
  onSave: (
    systemUser: SystemUserFormData
  ) => Promise<void> | void;
  profileOptions?: string[];
  userGroupOptions?: string[];
  profilesLoading?: boolean;
  userGroupsLoading?: boolean;
}

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-@#$%^&*()_+!])[A-Za-z\d\-@#$%^&*()_+!]{8,20}$/;

interface MultiSelectProps {
  label: string;
  placeholder: string;
  loadingText: string;
  searchPlaceholder: string;
  emptyText: string;
  options: string[];
  selectedValues: string[];
  onSelectedValuesChange: (
    values: string[]
  ) => void;
  loading?: boolean;
  disabled?: boolean;
}

const MultiSelect = ({
  label,
  placeholder,
  loadingText,
  searchPlaceholder,
  emptyText,
  options,
  selectedValues,
  onSelectedValuesChange,
  loading = false,
  disabled = false,
}: MultiSelectProps) => {
  const [open, setOpen] =
    useState(false);

  const availableOptions =
    useMemo(() => {
      const validOptions = options
        .map((option) =>
          option.trim()
        )
        .filter(
          (option) =>
            option.length > 0
        );

      return Array.from(
        new Set(validOptions)
      ).sort(
        (
          firstOption,
          secondOption
        ) =>
          firstOption.localeCompare(
            secondOption,
            undefined,
            {
              sensitivity: "base",
            }
          )
      );
    }, [options]);

  const allSelected =
    availableOptions.length > 0 &&
    availableOptions.every(
      (option) =>
        selectedValues.includes(
          option
        )
    );

  const toggleValue = (
    value: string
  ) => {
    if (
      selectedValues.includes(value)
    ) {
      onSelectedValuesChange(
        selectedValues.filter(
          (selectedValue) =>
            selectedValue !== value
        )
      );

      return;
    }

    onSelectedValuesChange([
      ...selectedValues,
      value,
    ]);
  };

  const handleSelectAll = () => {
    onSelectedValuesChange([
      ...availableOptions,
    ]);
  };

  const handleClearAll = () => {
    onSelectedValuesChange([]);
  };

  const triggerText = () => {
    if (loading) {
      return loadingText;
    }

    if (
      selectedValues.length === 0
    ) {
      return placeholder;
    }

    if (
      selectedValues.length === 1
    ) {
      return selectedValues[0];
    }

    return `${selectedValues.length} selected`;
  };

  const isDisabled =
    disabled ||
    loading ||
    availableOptions.length === 0;

  return (
    <div className="space-y-2">
      <Label>{label}</Label>

      <Popover
        open={open}
        onOpenChange={setOpen}
        modal
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="min-h-10 w-full justify-between px-3"
            disabled={isDisabled}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-left",
                selectedValues.length ===
                  0 &&
                  "text-black dark:text-white"
              )}
              title={triggerText()}
            >
              {triggerText()}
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
            <CommandInput
              placeholder={
                searchPlaceholder
              }
              className="h-11 placeholder:text-black dark:placeholder:text-white"
            />

            <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                onClick={
                  handleSelectAll
                }
                disabled={
                  allSelected
                }
              >
                <Check className="mr-1.5 h-3.5 w-3.5" />
                Select All
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                onClick={
                  handleClearAll
                }
                disabled={
                  selectedValues.length ===
                  0
                }
              >
                Clear All
              </Button>
            </div>

            <CommandList className="max-h-56 overflow-y-auto p-1">
              <CommandEmpty className="py-6 text-center text-sm text-black dark:text-white">
                {emptyText}
              </CommandEmpty>

              <CommandGroup className="p-0">
                {availableOptions.map(
                  (option) => {
                    const isSelected =
                      selectedValues.includes(
                        option
                      );

                    return (
                      <CommandItem
                        key={option}
                        value={option}
                        onSelect={() =>
                          toggleValue(
                            option
                          )
                        }
                        className="my-0.5 min-h-10 cursor-pointer rounded-md px-2 py-2"
                      >
                        <div
                          className={cn(
                            "mr-3 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/40 bg-background"
                          )}
                        >
                          {isSelected && (
                            <Check className="h-3 w-3" />
                          )}
                        </div>

                        <span
                          className="min-w-0 flex-1 truncate"
                          title={option}
                        >
                          {option}
                        </span>
                      </CommandItem>
                    );
                  }
                )}
              </CommandGroup>
            </CommandList>

            <div className="flex items-center justify-between border-t bg-muted/30 px-3 py-2">
              <span className="text-xs text-muted-foreground">
                {
                  selectedValues.length
                }{" "}
                selected
              </span>

              <Button
                type="button"
                size="sm"
                className="h-8 px-4"
                onClick={() =>
                  setOpen(false)
                }
              >
                Done
              </Button>
            </div>
          </Command>
        </PopoverContent>
      </Popover>

      {!loading &&
        availableOptions.length ===
          0 && (
          <p className="text-xs text-muted-foreground">
            No options are currently
            available.
          </p>
        )}

      {selectedValues.length > 0 && (
        <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto rounded-md border bg-muted/20 p-2">
          {selectedValues
            .slice(0, 4)
            .map((value) => (
              <Badge
                key={value}
                variant="secondary"
                className="max-w-[180px] truncate"
                title={value}
              >
                {value}
              </Badge>
            ))}

          {selectedValues.length >
            4 && (
            <Badge variant="outline">
              +
              {selectedValues.length -
                4}
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

export function SystemUserDialog({
  open,
  onOpenChange,
  user,
  onSave,
  profileOptions = [],
  userGroupOptions = [],
  profilesLoading = false,
  userGroupsLoading = false,
}: SystemUserDialogProps) {
  const isEditMode =
    Boolean(user);

  const [
    userName,
    setUserName,
  ] = useState("");

  const [
    firstName,
    setFirstName,
  ] = useState("");

  const [
    lastName,
    setLastName,
  ] = useState("");

  const [
    company,
    setCompany,
  ] = useState("");

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    repeatPassword,
    setRepeatPassword,
  ] = useState("");

  const [
    superuser,
    setSuperuser,
  ] = useState(false);

  const [
    selectedProfiles,
    setSelectedProfiles,
  ] = useState<string[]>([]);

  const [
    selectedUserGroups,
    setSelectedUserGroups,
  ] = useState<string[]>([]);

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    showRepeatPassword,
    setShowRepeatPassword,
  ] = useState(false);

  const [
    isSaving,
    setIsSaving,
  ] = useState(false);

  const [
    hasSubmitted,
    setHasSubmitted,
  ] = useState(false);

  const resetForm = () => {
    setUserName("");
    setFirstName("");
    setLastName("");
    setCompany("");
    setEmail("");
    setPassword("");
    setRepeatPassword("");
    setSuperuser(false);
    setSelectedProfiles([]);
    setSelectedUserGroups([]);
    setShowPassword(false);
    setShowRepeatPassword(false);
    setHasSubmitted(false);
  };

  useEffect(() => {
    if (!open) {
      resetForm();
      return;
    }

    if (user) {
      setUserName(
        user.userName ?? ""
      );

      setFirstName(
        user.firstName ?? ""
      );

      setLastName(
        user.lastName ?? ""
      );

      setCompany(
        user.company ?? ""
      );

      setEmail(
        user.email ?? ""
      );

      /*
       * Never load or display the existing
       * password. The current backend PUT
       * operation requires a new password.
       */
      setPassword("");
      setRepeatPassword("");

      setSuperuser(
        user.superuser ?? false
      );

      setSelectedProfiles(
        user.profiles ?? []
      );

      setSelectedUserGroups(
        user.userGroups ?? []
      );

      setShowPassword(false);
      setShowRepeatPassword(false);
      setHasSubmitted(false);

      return;
    }

    resetForm();
  }, [
    open,
    user,
  ]);

  const isUserNameValid =
    userName.trim().length > 0;

  const isEmailValid =
    useMemo(
      () =>
        EMAIL_REGEX.test(
          email.trim()
        ),
      [email]
    );

    const isPasswordValid =
    useMemo(() => {
      if (isEditMode) {
        return true;
      }

      return PASSWORD_REGEX.test(
        password
      );
    }, [
      isEditMode,
      password,
    ]);

  const doPasswordsMatch =
    useMemo(() => {
      if (isEditMode) {
        return true;
      }

      return (
        password.length > 0 &&
        repeatPassword.length > 0 &&
        password === repeatPassword
      );
    }, [
      isEditMode,
      password,
      repeatPassword,
    ]);

  const isFormValid = isEditMode
    ? true
    : isUserNameValid &&
      isEmailValid &&
      isPasswordValid &&
      doPasswordsMatch;

  const handleDialogChange = (
    nextOpen: boolean
  ) => {
    if (isSaving) {
      return;
    }

    onOpenChange(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  };

  const handleSave = async () => {
    setHasSubmitted(true);

    if (!isFormValid) {
      toast({
        title: isEditMode
          ? "Unable to update system user"
          : "Unable to create system user",
        description:
          "Please complete all mandatory fields and correct the highlighted values.",
        variant: "destructive",
      });

      return;
    }

    const payload: SystemUserFormData = {
      userName: userName.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      company: company.trim(),
      email: email.trim(),
      password,
      superuser,
      profiles: selectedProfiles,
      userGroups: selectedUserGroups,
    };

    try {
      setIsSaving(true);

      await onSave(payload);

      /*
       * The mutation hook displays the
       * success message.
       */
      onOpenChange(false);
      resetForm();
    } catch {
      /*
       * Keep the dialog open after failure.
       * The mutation hook displays the
       * backend error message.
       */
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={
        handleDialogChange
      }
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-card sm:max-w-[640px]">
        <DialogHeader>
                    <DialogTitle>
            {isEditMode
              ? "Edit Assignments"
              : "Create System User"}
          </DialogTitle>

          <DialogDescription className="text-black dark:text-white">
            {isEditMode
              ? `Manage Profiles and User Groups for ${user?.userName ?? "this user"}.`
              : "Enter the system user details and assignments. Username, email, and password are mandatory."}
          </DialogDescription>
        </DialogHeader>

                <div className="space-y-5 py-4">
          {!isEditMode && (
            <>
              <div className="space-y-2">
                <Label htmlFor="system-user-name">
                  Username *
                </Label>

                <Input
                  id="system-user-name"
                  value={userName}
                  onChange={(event) =>
                    setUserName(
                      event.target.value
                    )
                  }
                  placeholder="Enter username"
                  aria-invalid={
                    hasSubmitted &&
                    !isUserNameValid
                  }
                  disabled={isSaving}
                  className="placeholder:text-black dark:placeholder:text-white"
                />

                {hasSubmitted &&
                  !isUserNameValid && (
                    <p className="text-sm text-destructive">
                      Username is
                      mandatory.
                    </p>
                  )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="system-user-first-name">
                    First Name
                  </Label>

                  <Input
                    id="system-user-first-name"
                    value={firstName}
                    onChange={(event) =>
                      setFirstName(
                        event.target.value
                      )
                    }
                    placeholder="Enter first name"
                    disabled={isSaving}
                    className="placeholder:text-black dark:placeholder:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="system-user-last-name">
                    Last Name
                  </Label>

                  <Input
                    id="system-user-last-name"
                    value={lastName}
                    onChange={(event) =>
                      setLastName(
                        event.target.value
                      )
                    }
                    placeholder="Enter last name"
                    disabled={isSaving}
                    className="placeholder:text-black dark:placeholder:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="system-user-company">
                    Company
                  </Label>

                  <Input
                    id="system-user-company"
                    value={company}
                    onChange={(event) =>
                      setCompany(
                        event.target.value
                      )
                    }
                    placeholder="Enter company"
                    disabled={isSaving}
                    className="placeholder:text-black dark:placeholder:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="system-user-email">
                    Email *
                  </Label>

                  <Input
                    id="system-user-email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(
                        event.target.value
                      )
                    }
                    placeholder="user@example.com"
                    aria-invalid={
                      hasSubmitted &&
                      !isEmailValid
                    }
                    disabled={isSaving}
                    className="placeholder:text-black dark:placeholder:text-white"
                  />

                  {hasSubmitted &&
                    !email.trim() && (
                      <p className="text-sm text-destructive">
                        Email is mandatory.
                      </p>
                    )}

                  {hasSubmitted &&
                    email.trim() &&
                    !isEmailValid && (
                      <p className="text-sm text-destructive">
                        Enter a valid email
                        address.
                      </p>
                    )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="system-user-password">
                  Password *
                </Label>

                <div className="relative">
                  <Input
                    id="system-user-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(event) =>
                      setPassword(
                        event.target.value
                      )
                    }
                    placeholder="Enter password"
                    className="pr-10 placeholder:text-black dark:placeholder:text-white"
                    aria-invalid={
                      hasSubmitted &&
                      !isPasswordValid
                    }
                    disabled={isSaving}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full w-10 text-muted-foreground"
                    onClick={() =>
                      setShowPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={isSaving}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="rounded-md border bg-muted/30 p-3">
                  <p className="text-xs font-medium">
                    Password requirements
                  </p>

                  <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-black dark:text-white">
                    <li>
                      8 to 20 characters
                    </li>
                    <li>
                      At least one uppercase
                      letter
                    </li>
                    <li>
                      At least one lowercase
                      letter
                    </li>
                    <li>
                      At least one number
                    </li>
                    <li>
                      At least one special
                      character
                    </li>
                  </ul>
                </div>

                {hasSubmitted &&
                  !isPasswordValid && (
                    <p className="text-sm text-destructive">
                      Password does not
                      satisfy all
                      requirements.
                    </p>
                  )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="system-user-repeat-password">
                  Confirm Password *
                </Label>

                <div className="relative">
                  <Input
                    id="system-user-repeat-password"
                    type={
                      showRepeatPassword
                        ? "text"
                        : "password"
                    }
                    value={repeatPassword}
                    onChange={(event) =>
                      setRepeatPassword(
                        event.target.value
                      )
                    }
                    placeholder="Re-enter password"
                    className="pr-10 placeholder:text-black dark:placeholder:text-white"
                    aria-invalid={
                      hasSubmitted &&
                      !doPasswordsMatch
                    }
                    disabled={isSaving}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full w-10 text-muted-foreground"
                    onClick={() =>
                      setShowRepeatPassword(
                        (current) =>
                          !current
                      )
                    }
                    aria-label={
                      showRepeatPassword
                        ? "Hide repeated password"
                        : "Show repeated password"
                    }
                    disabled={isSaving}
                  >
                    {showRepeatPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {hasSubmitted &&
                  !doPasswordsMatch && (
                    <p className="text-sm text-destructive">
                      Passwords must match.
                    </p>
                  )}
              </div>

              <div className="space-y-2">
                <Label>
                  User Type
                </Label>

                <div className="flex items-center gap-3 rounded-md border p-3">
                  <Checkbox
                    id="system-user-superuser"
                    checked={superuser}
                    onCheckedChange={(
                      checked
                    ) =>
                      setSuperuser(
                        checked === true
                      )
                    }
                    disabled={isSaving}
                  />

                  <Label
                    htmlFor="system-user-superuser"
                    className="cursor-pointer font-normal"
                  >
                    Superuser
                  </Label>
                </div>
              </div>
            </>
          )}

          {/*
          {isEditMode && (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              Profile and User Group updates are unavailable. The existing API
              requires a password on every update. This will be enabled once the
              backend exposes an assignment-only endpoint.
            </div>
          )}
          */}

          <div className="space-y-5">
            <MultiSelect
              label="Profiles"
              placeholder="Select profiles"
              loadingText="Loading profiles..."
              searchPlaceholder="Search profiles..."
              emptyText="No profiles found."
              options={
                profileOptions
              }
              selectedValues={
                selectedProfiles
              }
              onSelectedValuesChange={
                setSelectedProfiles
              }
              loading={
                profilesLoading
              }
              disabled={isSaving}
            />

            <MultiSelect
              label="User Groups"
              placeholder="Select user groups"
              loadingText="Loading user groups..."
              searchPlaceholder="Search user groups..."
              emptyText="No user groups found."
              options={
                userGroupOptions
              }
              selectedValues={
                selectedUserGroups
              }
              onSelectedValuesChange={
                setSelectedUserGroups
              }
              loading={
                userGroupsLoading
              }
              disabled={isSaving}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              handleDialogChange(
                false
              )
            }
            disabled={isSaving}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving
              ? "Creating..."
              : isEditMode
                ? "Update"
                : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}