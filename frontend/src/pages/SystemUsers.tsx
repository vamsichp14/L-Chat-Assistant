import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAssistantFocus } from "@/hooks/useAssistantFocus";
import { AssistantFocusNotice } from "@/components/assistant/AssistantFocusNotice";
import {
  Check,
  ChevronsUpDown,
  Edit,
  Loader2,
  Search,
  Trash,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  DataTable,
  type Column,
} from "@/components/common/DataTable";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SystemUserDialog,
  type SystemUserFormData,
} from "@/components/dialogs/SystemUserDialog";
import {
  UserGroupsFilter,
  type UserGroupTreeItem,
} from "@/components/filters/UserGroupsFilter";
import {
  useCreateSystemUser,
  useDeleteSystemUser,
  useSystemUsers,
  useUpdateSystemUser,
} from "@/hooks/useSystemUsers";
import { useAccountScopeProfilesSummary } from "@/hooks/useAccountScopeProfiles";
import { useGroups } from "@/hooks/useGroups";
import type {
  Group,
} from "@/models/usermodel";
import type {
  ProductProfile,
} from "@/models/apimodel";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

interface SystemUserRow {
  id: number;
  systemUserId: string | number | null;
  uuid: string;
  role: string;
    userName: string;
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  userGroups: string[];
  profiles: string[];
}

interface CollectionBadgesProps {
  values: string[];
  emptyText: string;
  /** "group" → lime-green label style; "profile" → primary/lime label style */
  colorVariant?: "group" | "profile";
  visibleLimit?: number;
  expanded?: boolean;
  onToggleExpanded?: () => void;
}

interface ProfilesFilterProps {
  options: string[];
  selectedProfiles: string[];
  onSelectedProfilesChange: (
    profiles: string[]
  ) => void;
  loading: boolean;
  disabled?: boolean;
}

interface ApiGroupRecord {
  referenceId: string;
  name: string;
  parentReferenceId:
    | string
    | null;
  childReferenceIds:
    Set<string>;
}

interface UserGroupMappingResult {
  tree: UserGroupTreeItem[];
  namesByReference:
    Map<string, string>;
}

const isRecord = (
  value: unknown
): value is Record<
  string,
  unknown
> => {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
};

const getString = (
  value: unknown
): string => {
  return typeof value === "string"
    ? value.trim()
    : "";
};

const isEntityNameValid = (
  value: string
): boolean => {
  const normalizedValue =
    value.trim().toLowerCase();

  return (
    normalizedValue.length > 0 &&
    normalizedValue !== "null" &&
    normalizedValue !==
      "undefined"
  );
};

const getEntityName = (
  value: unknown
): string => {
  if (
    typeof value === "string"
  ) {
    return value.trim();
  }

  if (!isRecord(value)) {
    return "";
  }

  const directName =
    getString(value.name) ||
    getString(value.label) ||
    getString(value.userName) ||
    getString(value.roleName) ||
    getString(value.profileName) ||
    getString(value.groupName);

  if (directName) {
    return directName;
  }

  if (
    isRecord(
      value.productProfile
    )
  ) {
    return getEntityName(
      value.productProfile
    );
  }

  if (
    isRecord(value.profile)
  ) {
    return getEntityName(
      value.profile
    );
  }

  if (
    isRecord(value.group)
  ) {
    return getEntityName(
      value.group
    );
  }

  return "";
};

const isGroupObject = (
  value: unknown
): value is Record<
  string,
  unknown
> => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.name ===
      "string" &&
    (
      "parent" in value ||
      "children" in value
    )
  );
};

const createUserGroupMapping = (
  apiGroups: unknown
): UserGroupMappingResult => {
  if (
    !Array.isArray(apiGroups)
  ) {
    return {
      tree: [],
      namesByReference:
        new Map<
          string,
          string
        >(),
    };
  }

  const registry =
    new Map<
      string,
      ApiGroupRecord
    >();

  const processingReferences =
    new Set<string>();

  const registerGroup = (
    value: unknown,
    fallbackReferenceId:
      string
  ): string => {
    if (
      typeof value ===
      "string"
    ) {
      return value.trim();
    }

    if (
      !isGroupObject(value)
    ) {
      return "";
    }

    const name =
      getString(value.name);

    if (
      !isEntityNameValid(name)
    ) {
      return "";
    }

    const referenceId =
      getString(value["@id"]) ||
      `group-${String(
        value.id ??
          fallbackReferenceId
      )}`;

    if (
      processingReferences.has(
        referenceId
      )
    ) {
      return referenceId;
    }

    const existingRecord =
      registry.get(
        referenceId
      );

    const groupRecord:
      ApiGroupRecord =
        existingRecord ?? {
          referenceId,
          name,
          parentReferenceId:
            null,
          childReferenceIds:
            new Set<string>(),
        };

    groupRecord.name = name;

    registry.set(
      referenceId,
      groupRecord
    );

    processingReferences.add(
      referenceId
    );

    try {
      const rawParent =
        value.parent;

      if (
        typeof rawParent ===
        "string"
      ) {
        const parentReferenceId =
          rawParent.trim();

        groupRecord.parentReferenceId =
          parentReferenceId ||
          null;
      } else if (
        isGroupObject(
          rawParent
        )
      ) {
        const parentReferenceId =
          registerGroup(
            rawParent,
            `${referenceId}-parent`
          );

        groupRecord.parentReferenceId =
          parentReferenceId ||
          null;
      }

      if (
        Array.isArray(
          value.children
        )
      ) {
        value.children.forEach(
          (
            child,
            childIndex
          ) => {
            const childReferenceId =
              registerGroup(
                child,
                `${referenceId}-child-${childIndex}`
              );

            if (
              childReferenceId &&
              childReferenceId !==
                referenceId
            ) {
              groupRecord.childReferenceIds.add(
                childReferenceId
              );
            }
          }
        );
      }
    } finally {
      processingReferences.delete(
        referenceId
      );
    }

    return referenceId;
  };

  apiGroups.forEach(
    (
      group,
      groupIndex
    ) => {
      registerGroup(
        group,
        `api-group-${groupIndex}`
      );
    }
  );

  registry.forEach(
    (group) => {
      if (
        !group.parentReferenceId
      ) {
        return;
      }

      const parentGroup =
        registry.get(
          group.parentReferenceId
        );

      if (
        parentGroup &&
        parentGroup.referenceId !==
          group.referenceId
      ) {
        parentGroup.childReferenceIds.add(
          group.referenceId
        );
      }
    }
  );

  const buildTreeItem = (
    referenceId: string,
    ancestorReferences:
      Set<string>
  ):
    | UserGroupTreeItem
    | null => {
    if (
      ancestorReferences.has(
        referenceId
      )
    ) {
      return null;
    }

    const group =
      registry.get(
        referenceId
      );

    if (!group) {
      return null;
    }

    const nextAncestorReferences =
      new Set(
        ancestorReferences
      );

    nextAncestorReferences.add(
      referenceId
    );

    const children =
      Array.from(
        group.childReferenceIds
      )
        .map(
          (
            childReferenceId
          ) =>
            buildTreeItem(
              childReferenceId,
              nextAncestorReferences
            )
        )
        .filter(
          (
            child
          ): child is UserGroupTreeItem =>
            child !== null
        )
        .sort(
          (
            firstChild,
            secondChild
          ) =>
            firstChild.name.localeCompare(
              secondChild.name,
              undefined,
              {
                sensitivity:
                  "base",
              }
            )
        );

    return {
      id: group.referenceId,
      name: group.name,
      children,
    };
  };

  const rootGroups =
    Array.from(
      registry.values()
    ).filter((group) => {
      return (
        !group.parentReferenceId ||
        !registry.has(
          group.parentReferenceId
        )
      );
    });

  const groupsToBuild =
    rootGroups.length > 0
      ? rootGroups
      : Array.from(
          registry.values()
        );

  const tree =
    groupsToBuild
      .map((group) =>
        buildTreeItem(
          group.referenceId,
          new Set<string>()
        )
      )
      .filter(
        (
          group
        ): group is UserGroupTreeItem =>
          group !== null
      )
      .sort(
        (
          firstGroup,
          secondGroup
        ) =>
          firstGroup.name.localeCompare(
            secondGroup.name,
            undefined,
            {
              sensitivity:
                "base",
            }
          )
      );

  const namesByReference =
    new Map<
      string,
      string
    >();

  registry.forEach(
    (group) => {
      namesByReference.set(
        group.referenceId,
        group.name
      );
    }
  );

  return {
    tree,
    namesByReference,
  };
};

const createGroupObjectsByName =
  (
    apiGroups: unknown
  ): Map<string, Group> => {
    const groupsByName =
      new Map<
        string,
        Group
      >();

    const registeredReferences =
      new Set<string>();

    const processingReferences =
      new Set<string>();

    const registerGroupObject =
      (
        value: unknown
      ): void => {
        if (
          !isGroupObject(value)
        ) {
          return;
        }

        const referenceId =
          getString(
            value["@id"]
          );

        if (
          referenceId &&
          processingReferences.has(
            referenceId
          )
        ) {
          return;
        }

        const name =
          getString(
            value.name
          );

        if (
          isEntityNameValid(
            name
          )
        ) {
          const existingGroup =
            groupsByName.get(
              name
            );

          if (
            !existingGroup ||
            (
              typeof value.id ===
                "number" &&
              Number.isFinite(
                value.id
              )
            )
          ) {
            groupsByName.set(
              name,
              value as unknown as Group
            );
          }
        }

        if (
          referenceId &&
          registeredReferences.has(
            referenceId
          )
        ) {
          return;
        }

        if (referenceId) {
          registeredReferences.add(
            referenceId
          );

          processingReferences.add(
            referenceId
          );
        }

        try {
          if (
            isGroupObject(
              value.parent
            )
          ) {
            registerGroupObject(
              value.parent
            );
          }

          if (
            Array.isArray(
              value.children
            )
          ) {
            value.children.forEach(
              registerGroupObject
            );
          }
        } finally {
          if (referenceId) {
            processingReferences.delete(
              referenceId
            );
          }
        }
      };

    if (
      Array.isArray(apiGroups)
    ) {
      apiGroups.forEach(
        registerGroupObject
      );
    }

    return groupsByName;
  };

const getCollectionNames = (
  value: unknown,
  referenceNames?: Map<
    string,
    string
  >
): string[] => {
  if (
    !Array.isArray(value)
  ) {
    return [];
  }

  const names = value
    .map((item) => {
      if (
        typeof item ===
        "string"
      ) {
        const referenceId =
          item.trim();

        if (
          referenceNames
        ) {
          return (
            referenceNames.get(
              referenceId
            ) ?? ""
          );
        }

        return "";
      }

      return getEntityName(
        item
      );
    })
    .filter(
      isEntityNameValid
    );

  return Array.from(
    new Set(names)
  );
};

const getSystemUserRole = (
  value: unknown
): string => {
  const roleName =
    getEntityName(
      value
    ).toLowerCase();

  if (
    roleName.includes(
      "super"
    ) ||
    roleName === "su"
  ) {
    return "Superuser";
  }

  return "Administrator";
};

const getNumericId = (
  value: unknown,
  fallbackId: number
): number => {
  if (
    typeof value ===
      "number" &&
    Number.isFinite(value)
  ) {
    return value;
  }

  if (
    typeof value ===
      "string" &&
    value.trim().length > 0
  ) {
    const parsedId =
      Number(value);

    if (
      !Number.isNaN(
        parsedId
      )
    ) {
      return parsedId;
    }
  }

  return fallbackId;
};

const getSystemUserDisplayName = (
  firstName: string,
  lastName: string,
  userName: string
): string => {
  const combinedName = `${firstName} ${lastName}`.trim();

  return combinedName || userName.trim();
};

const mapApiSystemUserToRow =
  (
    value: unknown,
    index: number,
    groupNamesByReference:
      Map<string, string>
  ): SystemUserRow => {
        if (!isRecord(value)) {
      return {
        id: index + 1,
        systemUserId: null,
        uuid: "",
        role:
          "Administrator",
                userName: "",
        displayName: "",
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        userGroups: [],
        profiles: [],
      };
    }

    const groups =
      value.groups ??
      value.userGroups ??
      value.usergroups;

    const profiles =
      value.profiles ??
      value.productProfiles;

        const role =
      value.systemUserRole ??
      value.role ??
      value.userRole;
    const userName =
      getString(value.userName) ||
      getString(value.username);
    const firstName = getString(value.firstName);
    const lastName =
      getString(value.lastName) ||
      getString(value.secondName);

    return {
      id: getNumericId(
        value.id,
        index + 1
      ),
      systemUserId:
        typeof value.id === "string" ||
        typeof value.id === "number"
          ? value.id
          : null,
      uuid: getString(
        value.uuid
      ),
      role:
        getSystemUserRole(
          role
        ),
            userName,
      displayName: getSystemUserDisplayName(
        firstName,
        lastName,
        userName
      ),
      firstName,
      lastName,
      email:
        getString(
          value.email
        ) ||
        getString(
          value.eMail
        ),
      company:
        getString(
          value.company
        ),
      userGroups:
        getCollectionNames(
          groups,
          groupNamesByReference
        ),
      profiles:
        getCollectionNames(
          profiles
        ),
    };
  };

const getSystemUserRowKey = (
  row: SystemUserRow
): string => {
  const stableId =
    row.systemUserId ??
    (row.uuid.trim() || null) ??
    row.id;

  if (
    stableId !== undefined &&
    stableId !== null &&
    String(stableId).trim()
  ) {
    return String(stableId);
  }

  return `${row.email || "no-email"}:${row.userName || "no-user"}`;
};

const CollectionBadges = ({
  values,
  emptyText,
  colorVariant,
  visibleLimit = 2,
  expanded = false,
  onToggleExpanded,
}: CollectionBadgesProps) => {
  const visibleValues = expanded
    ? values
    : values.slice(0, visibleLimit);
  const hiddenCount = Math.max(
    values.length - visibleLimit,
    0
  );
  const canExpand =
    hiddenCount > 0 &&
    typeof onToggleExpanded === "function";
  const isSingleValue = values.length === 1;
  const collectionLabel =
    colorVariant === "profile"
      ? "profiles"
      : "user groups";

  // Lime-green chip: used for User Groups — bg-primary (lime) with dark foreground
  const chipClass =
    colorVariant === "group"
      ? "max-w-[160px] truncate border border-lime-400/60 bg-lime-400/20 text-lime-800 dark:border-lime-400/40 dark:bg-lime-400/15 dark:text-lime-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors duration-150"
      : colorVariant === "profile"
      ? "max-w-[160px] truncate border border-[rgba(109,69,217,0.45)] bg-[rgba(109,69,217,0.10)] text-[#3B1B78] group-hover:bg-[rgba(109,69,217,0.18)] group-hover:border-[rgba(109,69,217,0.60)] group-hover:text-[#3B1B78] dark:bg-[rgba(167,139,250,0.15)] dark:border-[rgba(167,139,250,0.45)] dark:text-purple-200 dark:group-hover:bg-[rgba(167,139,250,0.25)] transition-colors duration-150"
      : "max-w-[160px] truncate";

  const overflowClass =
    colorVariant === "group"
      ? "whitespace-nowrap border border-lime-400/60 bg-lime-400/20 text-lime-800 dark:border-lime-400/40 dark:bg-lime-400/15 dark:text-lime-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors duration-150"
      : colorVariant === "profile"
      ? "whitespace-nowrap border border-[rgba(109,69,217,0.45)] bg-[rgba(109,69,217,0.10)] text-[#3B1B78] group-hover:bg-[rgba(109,69,217,0.18)] group-hover:border-[rgba(109,69,217,0.60)] group-hover:text-[#3B1B78] dark:bg-[rgba(167,139,250,0.15)] dark:border-[rgba(167,139,250,0.45)] dark:text-purple-200 dark:group-hover:bg-[rgba(167,139,250,0.25)] transition-colors duration-150"
      : "whitespace-nowrap";
  const showLessClass =
    "inline-flex h-auto items-center bg-transparent p-0 text-sm font-medium text-foreground underline-offset-4 hover:bg-transparent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  if (
    values.length === 0
  ) {
    return (
      <div className="flex w-full justify-center">
        <span className="text-sm text-black dark:text-white">
          {emptyText}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full min-w-0 max-w-full flex-wrap items-center gap-2",
        isSingleValue
          ? "justify-center"
          : "justify-start"
      )}
    >
      {visibleValues.map(
        (
          value,
          index
        ) => (
          <Badge
            key={`${value}-${index}`}
            variant="secondary"
            className={chipClass}
            title={value}
          >
            {value}
          </Badge>
        )
      )}

      {!expanded && canExpand && (
        <button
          type="button"
          className={`${overflowClass} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onToggleExpanded?.();
          }}
          aria-expanded={false}
          aria-label={`Show ${hiddenCount} more ${collectionLabel}`}
        >
          +{hiddenCount}
        </button>
      )}

      {expanded && canExpand && (
        <button
          type="button"
          className={showLessClass}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onToggleExpanded?.();
          }}
          aria-expanded={true}
          aria-label={`Show fewer ${collectionLabel}`}
        >
          Show less
        </button>
      )}
    </div>
  );
};

const ProfilesFilter = ({
  options,
  selectedProfiles,
  onSelectedProfilesChange,
  loading,
  disabled = false,
}: ProfilesFilterProps) => {
  const [open, setOpen] =
    useState(false);

  const allProfilesSelected =
    options.length > 0 &&
    options.every(
      (profile) =>
        selectedProfiles.includes(
          profile
        )
    );

  const toggleProfile = (
    profile: string
  ) => {
    if (
      selectedProfiles.includes(
        profile
      )
    ) {
      onSelectedProfilesChange(
        selectedProfiles.filter(
          (
            selectedProfile
          ) =>
            selectedProfile !==
            profile
        )
      );

      return;
    }

    onSelectedProfilesChange([
      ...selectedProfiles,
      profile,
    ]);
  };

  const buttonLabel =
    useMemo(() => {
      if (loading) {
        return "Loading profiles...";
      }

      if (
        selectedProfiles.length ===
        0
      ) {
        return "Profiles";
      }

      if (
        selectedProfiles.length ===
        1
      ) {
        return selectedProfiles[0];
      }

      return `${selectedProfiles.length} profiles selected`;
    }, [
      loading,
      selectedProfiles,
    ]);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger
        asChild
      >
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "h-10 w-full min-w-0 justify-between px-3 text-white font-medium [&_svg]:text-white",
            selectedProfiles.length > 0 &&
              "border-[#5B35C5] bg-[#6D45D9] hover:bg-[#5B35C5]"
          )}
          style={{ backgroundColor: "#6D45D9", borderColor: "#6D45D9", color: "#ffffff" }}
          disabled={
            disabled ||
            loading ||
            options.length === 0
          }
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-left text-white font-medium",
              loading && "flex items-center gap-2"
            )}
            title={
              buttonLabel
            }
          >
            {loading && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-white" />}
            {buttonLabel}
          </span>

          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-foreground/70 opacity-100" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="z-[100] w-[320px] overflow-hidden p-0"
      >
        <Command className="w-full">
          <CommandInput
            placeholder="Search profiles..."
            className="h-11 placeholder:text-black dark:placeholder:text-white"
          />

          <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs"
              onClick={() =>
                onSelectedProfilesChange(
                  [
                    ...options,
                  ]
                )
              }
              disabled={
                allProfilesSelected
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
              onClick={() =>
                onSelectedProfilesChange(
                  []
                )
              }
              disabled={
                selectedProfiles.length ===
                0
              }
            >
              Clear All
            </Button>
          </div>

          <CommandList className="max-h-64 overflow-y-auto p-1">
            <CommandEmpty className="py-6 text-center text-sm text-black dark:text-white">
              No profiles found.
            </CommandEmpty>

            <CommandGroup className="p-0">
              {options.map(
                (profile) => {
                  const isSelected =
                    selectedProfiles.includes(
                      profile
                    );

                  return (
                    <CommandItem
                      key={
                        profile
                      }
                      value={
                        profile
                      }
                      onSelect={() =>
                        toggleProfile(
                          profile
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
                        title={
                          profile
                        }
                      >
                        {
                          profile
                        }
                      </span>
                    </CommandItem>
                  );
                }
              )}
            </CommandGroup>
          </CommandList>

          <div className="flex items-center justify-between border-t bg-muted/30 px-3 py-2">
            <span className="text-xs text-black dark:text-white">
              {
                selectedProfiles.length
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
  );
};

export default function SystemUsers() {
  const {
    data:
      apiSystemUsers = [],
    isLoading:
      isSystemUsersLoading,
    isError:
      isSystemUsersError,
    refetch:
      refetchSystemUsers,
  } = useSystemUsers();

  const {
    highlightedId: assistantHighlightedUserId,
    notFoundMessage: assistantNotFoundMessage,
    dismissNotFound: dismissAssistantNotFound,
  } = useAssistantFocus({
    paramName: "userId",
    items: apiSystemUsers,
    isLoading: isSystemUsersLoading,
    recordLabel: "system user",
  });

  const createSystemUserMutation =
    useCreateSystemUser();

  const updateSystemUserMutation =
    useUpdateSystemUser();

  const deleteSystemUserMutation =
    useDeleteSystemUser();

  const {
    data:
      accountProfilesData = [],
    isLoading:
      profilesLoading,
    isError:
      profilesError,
  } = useAccountScopeProfilesSummary();

  const {
    data:
      userGroupsData = [],
    isLoading:
      userGroupsLoading,
    isError:
      userGroupsError,
    refetch:
      refetchUserGroups,
  } = useGroups();

  const userGroupMapping =
    useMemo<
      UserGroupMappingResult
    >(
      () =>
        createUserGroupMapping(
          userGroupsData
        ),
      [userGroupsData]
    );

  const groupObjectsByName =
    useMemo(() => {
      return createGroupObjectsByName(
        userGroupsData
      );
    }, [userGroupsData]);

  const userGroupOptions =
    useMemo<string[]>(
      () => {
        return Array.from(
          groupObjectsByName.keys()
        ).sort(
          (
            firstGroup,
            secondGroup
          ) =>
            firstGroup.localeCompare(
              secondGroup,
              undefined,
              {
                sensitivity:
                  "base",
              }
            )
        );
      },
      [
        groupObjectsByName,
      ]
    );

  const profileObjectsByName =
    useMemo(() => {
      const profilesByName =
        new Map<
          string,
          ProductProfile
        >();

      accountProfilesData.forEach(
        (summary) => {
          const profileName =
            summary.name?.trim();

          if (
            profileName &&
            !profilesByName.has(
              profileName
            )
          ) {
            profilesByName.set(
              profileName,
              {
                "@id": String(summary.id),
                id: summary.id,
                name: summary.name,
                description: "",
                profileRoles: summary.profileRoles as any[],
                features: [],
                profileAuthorizations: [],
                floatingLicenseConfig: [],
                licensePingbackTime: null,
                version: 0,
                pingbackTimeEnabled: false,
                isCustomerConfig: false,
              } as ProductProfile
            );
          }
        }
      );

      return profilesByName;
    }, [accountProfilesData]);

  const mappedApiSystemUsers =
    useMemo<
      SystemUserRow[]
    >(() => {
      return apiSystemUsers.map(
        (
          systemUser,
          index
        ) =>
          mapApiSystemUserToRow(
            systemUser,
            index,
            userGroupMapping
              .namesByReference
          )
      );
    }, [
      apiSystemUsers,
      userGroupMapping
        .namesByReference,
    ]);

  const profileOptions =
    useMemo<string[]>(
      () => {
        return Array.from(
          profileObjectsByName.keys()
        ).sort(
          (
            firstProfile,
            secondProfile
          ) =>
            firstProfile.localeCompare(
              secondProfile,
              undefined,
              {
                sensitivity:
                  "base",
              }
            )
        );
      },
      [
        profileObjectsByName,
      ]
    );

  const [
    searchValue,
    setSearchValue,
  ] = useState("");

  const [
    selectedProfiles,
    setSelectedProfiles,
  ] =
    useState<string[]>([]);

  const [
    selectedUserGroups,
    setSelectedUserGroups,
  ] =
    useState<string[]>([]);

  const [
    systemUsers,
    setSystemUsers,
  ] =
    useState<
      SystemUserRow[]
    >([]);

  const [
    systemUserDialogOpen,
    setSystemUserDialogOpen,
  ] = useState(false);

  const [
    editingSystemUser,
    setEditingSystemUser,
  ] =
    useState<
      SystemUserRow | null
    >(null);

  const [expandedCollectionKey, setExpandedCollectionKey] =
    useState<string | null>(null);

  const toggleCollectionExpansion = (key: string) => {
    setExpandedCollectionKey((current) =>
      current === key ? null : key
    );
  };


    

  useEffect(() => {
    if (
      !isSystemUsersLoading &&
      !isSystemUsersError
    ) {
      setSystemUsers(
        mappedApiSystemUsers
      );
    }
  }, [
    mappedApiSystemUsers,
    isSystemUsersLoading,
    isSystemUsersError,
  ]);

  const hasActiveFilters =
    searchValue.trim()
      .length > 0 ||
    selectedProfiles.length >
      0 ||
    selectedUserGroups.length >
      0;

  const hasActiveBadgeFilters =
    selectedProfiles.length >
      0 ||
    selectedUserGroups.length >
      0;

  const filteredSystemUsers =
    useMemo(() => {
      const normalizedSearch =
        searchValue
          .trim()
          .toLowerCase();

      return systemUsers.filter(
        (systemUser) => {
          const normalizedProfiles =
            systemUser.profiles.map(
              (profile) =>
                profile
                  .trim()
                  .toLowerCase()
            );

          const matchesProfiles =
            selectedProfiles.length ===
              0 ||
            selectedProfiles.some(
              (
                selectedProfile
              ) =>
                normalizedProfiles.includes(
                  selectedProfile
                    .trim()
                    .toLowerCase()
                )
            );

          if (
            !matchesProfiles
          ) {
            return false;
          }

          const normalizedGroups =
            systemUser.userGroups.map(
              (group) =>
                group
                  .trim()
                  .toLowerCase()
            );

          const matchesUserGroups =
            selectedUserGroups.length ===
              0 ||
            selectedUserGroups.some(
              (
                selectedGroup
              ) =>
                normalizedGroups.includes(
                  selectedGroup
                    .trim()
                    .toLowerCase()
                )
            );

          if (
            !matchesUserGroups
          ) {
            return false;
          }

          if (
            !normalizedSearch
          ) {
            return true;
          }

          const searchableValues =
            [
                            systemUser.displayName,
              systemUser.userName,
              systemUser.firstName,
              systemUser.lastName,
              `${systemUser.firstName} ${systemUser.lastName}`,
              systemUser.email,
              systemUser.company,
              systemUser.role,
              ...systemUser.userGroups,
              ...systemUser.profiles,
            ];

          return searchableValues.some(
            (value) =>
              value
                .toLowerCase()
                .includes(
                  normalizedSearch
                )
          );
        }
      );
    }, [
      systemUsers,
      searchValue,
      selectedProfiles,
      selectedUserGroups,
        ]);

  const displayedRowKeys = useMemo(
    () => filteredSystemUsers.map(getSystemUserRowKey),
    [filteredSystemUsers]
  );

  if (import.meta.env.DEV) {
    const hasInvalidOrDuplicateKey =
      displayedRowKeys.some(
        (key) => !key.trim()
      ) ||
      new Set(displayedRowKeys).size !==
        displayedRowKeys.length;

    if (hasInvalidOrDuplicateKey) {
      throw new Error(
        "System Users display rows must have unique expansion keys."
      );
    }
  }

  /*
  const handleAddSystemUser =
    () => {
      setEditingSystemUser(
        null
      );

      setSystemUserDialogOpen(
        true
      );
    };
  */

  const handleEditSystemUser =
    (
      systemUser:
        SystemUserRow
    ) => {
      setEditingSystemUser(
        systemUser
      );

      setSystemUserDialogOpen(
        true
      );
    };

  const handleDeleteSystemUser =
    async (
      systemUser:
        SystemUserRow
    ) => {
      await deleteSystemUserMutation.mutateAsync(
        systemUser.id
      );
    };
  

  const handleDialogOpenChange =
    (open: boolean) => {
      setSystemUserDialogOpen(
        open
      );

      if (!open) {
        setEditingSystemUser(
          null
        );
      }
    };

  const handleClearFilters =
    () => {
      setSearchValue("");
      setSelectedProfiles(
        []
      );
      setSelectedUserGroups(
        []
      );
    };

  const handleSaveSystemUser = async (
    formData: SystemUserFormData
  ) => {
    const selectedGroupObjects: Group[] = [];
    const missingGroupNames: string[] = [];

    formData.userGroups.forEach((groupName) => {
      const group = groupObjectsByName.get(groupName);
      if (group) selectedGroupObjects.push(group);
      else missingGroupNames.push(groupName);
    });

    if (missingGroupNames.length > 0) {
      throw new Error(
        `Unable to resolve User Groups: ${missingGroupNames.join(", ")}`
      );
    }

    const selectedProfileObjects: ProductProfile[] = [];
    const missingProfileNames: string[] = [];

    formData.profiles.forEach((profileName) => {
      const profile = profileObjectsByName.get(profileName);
      if (profile) selectedProfileObjects.push(profile);
      else missingProfileNames.push(profileName);
    });

    if (missingProfileNames.length > 0) {
      throw new Error(
        `Unable to resolve Profiles: ${missingProfileNames.join(", ")}`
      );
    }

    if (editingSystemUser) {
      await updateSystemUserMutation.mutateAsync({
        id: editingSystemUser.id,
        uuid:
          editingSystemUser.uuid ||
          undefined,
        userName:
          editingSystemUser.userName,
        firstName:
          editingSystemUser.firstName,
        lastName:
          editingSystemUser.lastName,
        email:
          editingSystemUser.email,
        company:
          editingSystemUser.company,
        contact: null,
        local: null,
        enabled: true,
        groups:
          selectedGroupObjects,
        profiles:
          selectedProfileObjects,
        systemUserRole:
          editingSystemUser.role
            .toLowerCase()
            .includes("super")
            ? {
                id: 2,
                name: "SUPER_USER",
              }
            : {
                id: 1,
                name: "ADMIN_USER",
              },
        isCustomerConfig: false,
        isPrivate: false,
        isDefault: false,
      });

      return;
    }

    await createSystemUserMutation.mutateAsync({
      userName: formData.userName.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      company: formData.company.trim(),
      contact: null,
      local: null,
      password: formData.password,
      enabled: true,
      groups: selectedGroupObjects,
      profiles: selectedProfileObjects,
      systemUserRole: formData.superuser
        ? ({ id: 2, name: "SUPER_USER" } as const)
        : ({ id: 1, name: "ADMIN_USER" } as const),
      isCustomerConfig: false,
      isPrivate: false,
      isDefault: false,
    });
  };

  const editingSystemUserFormData =
    useMemo<
      | SystemUserFormData
      | null
    >(
      () => {
        if (
          !editingSystemUser
        ) {
          return null;
        }

        return {
          userName:
            editingSystemUser.userName,
          firstName:
            editingSystemUser.firstName,
          lastName:
            editingSystemUser.lastName,
          company:
            editingSystemUser.company,
          email:
            editingSystemUser.email,
          password: "",
          superuser:
            editingSystemUser.role.toLowerCase() ===
            "superuser",
          profiles:
            editingSystemUser.profiles,
          userGroups:
            editingSystemUser.userGroups,
        };
      },
      [editingSystemUser]
    );

  const columns =
    useMemo<
      Column<
        SystemUserRow
      >[]
    >(
      () => [
        {
          key: "fullName",
          header: <span className="text-foreground">Name</span>,
          minWidth: "190px",
          sortable: false,
          render: (row) => {
            const isAssistantFocused =
              row.id !== undefined &&
              Number(row.id) === assistantHighlightedUserId;
            return (
              <div
                data-assistant-id={row.id}
                tabIndex={isAssistantFocused ? -1 : undefined}
                className={`w-full rounded-md text-center transition-all duration-300 ${
                  isAssistantFocused
                    ? "ring-2 ring-primary bg-primary/10 px-2 py-1"
                    : ""
                }`}
              >
                {row.displayName || (
                  <span className="text-black dark:text-white">
                    Not provided
                  </span>
                )}
              </div>
            );
          },
        },
        {
          key: "email",
          header: <span className="text-foreground">Email</span>,
          minWidth: "230px",
          sortable: false,
          render: (row) => (
            <div className="w-full min-w-0 break-words text-center">
              {row.email || (
                <span className="text-black dark:text-white">
                    Not provided
                </span>
              )}
            </div>
          ),
        },
        {
          key: "userGroups",
          header: <span className="text-foreground">User Groups</span>,
          minWidth: "230px",
          sortable: false,
          render: (row) => {
            const rowKey = getSystemUserRowKey(row);
            const groupsKey = `${rowKey}:groups`;

            return (
              <CollectionBadges
                values={
                  row.userGroups
                }
                emptyText="No groups"
                colorVariant="group"
                expanded={expandedCollectionKey === groupsKey}
                onToggleExpanded={() =>
                  toggleCollectionExpansion(groupsKey)
                }
              />
            );
          },
        },
        {
          key: "profiles",
          header: <span className="text-foreground">Profiles</span>,
          minWidth: "260px",
          sortable: false,
          render: (row) => {
            const rowKey = getSystemUserRowKey(row);
            const profilesKey = `${rowKey}:profiles`;

            return (
              <CollectionBadges
                values={
                  row.profiles
                }
                emptyText="No profiles"
                colorVariant="profile"
                expanded={expandedCollectionKey === profilesKey}
                onToggleExpanded={() =>
                  toggleCollectionExpansion(profilesKey)
                }
              />
            );
          },
        },
        {
          key: "actions",
          header: <span className="text-foreground">Actions</span>,
          minWidth: "140px",
          sortable: false,
          render: (row) => (
            <div className="flex w-full items-center justify-center gap-1">
              <Tooltip>
                <TooltipTrigger
                  asChild
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 transition-colors duration-150 hover:bg-[#A8E600]/30"
                    aria-label={`Edit ${row.userName}`}
                    onClick={() =>
                      handleEditSystemUser(
                        row
                      )
                    }
                  >
                    <Edit className="h-4 w-4 text-[#6D45D9]" />
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  Edit system user
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  asChild
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 transition-colors duration-150 hover:bg-red-500/20"
                    aria-label={`Delete ${row.userName}`}
                    onClick={() =>
                      handleDeleteSystemUser(
                        row
                      )
                    }
                    disabled={
                      deleteSystemUserMutation.isPending
                    }
                  >
                    <Trash className="h-4 w-4 text-destructive" />
                  </Button>
                </TooltipTrigger>

                <TooltipContent>
                  Delete system user
                </TooltipContent>
              </Tooltip>
            </div>
          ),
        },
            ],
      [expandedCollectionKey]
    );

  return (
    <div className="space-y-6 [&_[class*=text-muted-foreground]]:text-black dark:[&_[class*=text-muted-foreground]]:text-white">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-foreground">
          System Users
        </h1>

        {/*
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              tabIndex={0}
              className="inline-flex"
            >
              <Button
                type="button"
                onClick={
                  handleAddSystemUser
                }
                disabled
              >
                <Plus className="mr-2 h-4 w-4" />
                Add System User
              </Button>
            </span>
          </TooltipTrigger>

          <TooltipContent>
            Adding System Users is currently unavailable.
          </TooltipContent>
        </Tooltip>
        */}
      </div>

      {isSystemUsersError && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-destructive">
              Unable to load
              System Users
            </p>

            <p className="mt-1 text-sm text-black dark:text-white">
              The System Users
              API request failed.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void refetchSystemUsers();
            }}
          >
            Retry
          </Button>
        </div>
      )}

      {profilesError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4">
          <p className="font-medium text-destructive">
            Unable to load
            Profiles
          </p>

          <p className="mt-1 text-sm text-black dark:text-white">
            Profile filtering
            may be unavailable.
          </p>
        </div>
      )}

      {userGroupsError && (
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-destructive">
              Unable to load
              User Groups
            </p>

            <p className="mt-1 text-sm text-black dark:text-white">
              User Group
              filtering may be
              unavailable.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void refetchUserGroups();
            }}
          >
            Retry
          </Button>
        </div>
      )}

      <div className="rounded-lg border-2 border-primary/70 bg-primary/20 p-4 shadow-sm shadow-primary/20 dark:border-primary/60 dark:bg-primary/10 dark:shadow-primary/10">
        <div className="flex w-full flex-col gap-3 lg:flex-row lg:flex-nowrap lg:items-center">
          <div className="relative min-w-[280px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/70" />

            <Input
              value={
                searchValue
              }
              onChange={(
                event
              ) =>
                setSearchValue(
                  event.target
                    .value
                )
              }
              placeholder="Search system users..."
              className="h-10 w-full pl-10 pr-10 text-foreground placeholder:text-black dark:placeholder:text-white"
              disabled={
                isSystemUsersLoading ||
                isSystemUsersError
              }
            />

            {searchValue.length >
              0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2"
                onClick={() =>
                  setSearchValue(
                    ""
                  )
                }
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="w-full shrink-0 lg:w-[190px]">
            <ProfilesFilter
              options={
                profileOptions
              }
              selectedProfiles={
                selectedProfiles
              }
              onSelectedProfilesChange={
                setSelectedProfiles
              }
              loading={
                profilesLoading
              }
              disabled={
                isSystemUsersLoading ||
                isSystemUsersError ||
                profilesError
              }
            />
          </div>

          <div className="w-full shrink-0 lg:w-[190px]">
            <UserGroupsFilter
              groups={
                userGroupMapping.tree
              }
              selectedGroups={
                selectedUserGroups
              }
              onSelectedGroupsChange={
                setSelectedUserGroups
              }
              loading={
                userGroupsLoading
              }
              disabled={
                isSystemUsersLoading ||
                isSystemUsersError ||
                userGroupsError
              }
              triggerClassName={
                selectedUserGroups.length > 0
                  ? "border-[#5B35C5] bg-[#6D45D9] hover:bg-[#5B35C5] text-white font-medium [&_svg]:text-white"
                  : "bg-[#6D45D9] border-[#6D45D9] text-white font-medium [&_span]:text-white [&_svg]:text-white hover:bg-[#5B35C5]"
              }
            />
          </div>

          <Button
            type="button"
            onClick={
              handleClearFilters
            }
            disabled={
              !hasActiveFilters ||
              isSystemUsersLoading
            }
            className="h-10 w-full shrink-0 whitespace-nowrap px-4 text-white transition-colors lg:w-auto disabled:opacity-50"
            style={{ backgroundColor: "#6D45D9" }}
            onMouseEnter={(e) => { if (!e.currentTarget.disabled) { e.currentTarget.style.backgroundColor = "#A8E600"; e.currentTarget.style.color = "#1a1a2e"; } }}
            onMouseLeave={(e) => { if (!e.currentTarget.disabled) { e.currentTarget.style.backgroundColor = "#6D45D9"; e.currentTarget.style.color = "#ffffff"; } }}
          >
            <X className="mr-2 h-4 w-4" />
            Clear All
          </Button>
        </div>

        {hasActiveBadgeFilters && (
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
            {selectedProfiles.length >
              0 && (
              <Badge
                variant="secondary"
                className="max-w-[240px] gap-1"
              >
                <span className="truncate">
                  {selectedProfiles.length ===
                  1
                    ? selectedProfiles[0]
                    : `${selectedProfiles.length} profiles`}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedProfiles(
                      []
                    )
                  }
                  className="ml-1 shrink-0 rounded-sm hover:text-destructive"
                  aria-label="Clear profile filters"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}

            {selectedUserGroups.length >
              0 && (
              <Badge
                variant="secondary"
                className="max-w-[240px] gap-1"
              >
                <span className="truncate">
                  {selectedUserGroups.length ===
                  1
                    ? selectedUserGroups[0]
                    : `${selectedUserGroups.length} groups`}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedUserGroups(
                      []
                    )
                  }
                  className="ml-1 shrink-0 rounded-sm hover:text-destructive"
                  aria-label="Clear user group filters"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}

        {!isSystemUsersLoading && (
          <div className="mt-3 text-right text-sm text-black dark:text-white">
            Showing{" "}
            <span className="font-medium text-foreground">
              {filteredSystemUsers.length}
            </span>{" "}
            of{" "}
            <span className="font-medium text-foreground">
              {apiSystemUsers.length}
            </span>{" "}
            system users
          </div>
        )}
      </div>

      {isSystemUsersLoading && (
        <div className="flex min-h-[360px] items-center justify-center rounded-lg border-2 border-violet-500/80 bg-card dark:border-violet-400/80">
          <div className="flex flex-col items-center gap-3">
            <LoadingSpinner size="lg" />
            <p className="text-sm font-medium text-foreground">Loading System Users...</p>
          </div>
        </div>
      )}

      {!isSystemUsersLoading &&
        !isSystemUsersError && (
          <div className="overflow-hidden rounded-lg border-2 border-violet-500/80 dark:border-violet-400/80 [&_tr]:group [&_tr:hover]:!bg-[rgba(109,69,217,0.14)] dark:[&_tr:hover]:!bg-[rgba(109,69,217,0.28)] [&_tr:hover]:shadow-[inset_3px_0_0_#6D45D9] [&_tr]:transition-colors [&_tr]:duration-150">
            <AssistantFocusNotice
        message={assistantNotFoundMessage}
        onDismiss={dismissAssistantNotFound}
      />

      <DataTable
              data={
                filteredSystemUsers
              }
              columns={
                columns
              }
              hideSearch
              infiniteScroll
              initialVisibleRows={15}
              rowsPerScroll={15}
            />
          </div>
        )}

      <SystemUserDialog
        open={
          systemUserDialogOpen
        }
        onOpenChange={
          handleDialogOpenChange
        }
        user={
          editingSystemUserFormData
        }
        onSave={
          handleSaveSystemUser
        }
        profileOptions={
          profileOptions
        }
        userGroupOptions={
          userGroupOptions
        }
        profilesLoading={
          profilesLoading
        }
        userGroupsLoading={
          userGroupsLoading
        }
      />
    </div>
  );
}
