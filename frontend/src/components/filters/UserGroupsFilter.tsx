import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Search,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface UserGroupTreeItem {
  id: string;
  name: string;
  children?: UserGroupTreeItem[];
}

interface UserGroupsFilterProps {
  groups?: UserGroupTreeItem[];
  selectedGroups: string[];
  onSelectedGroupsChange: (
    groups: string[]
  ) => void;
  loading?: boolean;
  disabled?: boolean;
  /** Optional extra classes forwarded to the trigger Button. */
  triggerClassName?: string;
}

const TEMPORARY_USER_GROUPS: UserGroupTreeItem[] = [
  {
    id: "group-a12345a",
    name: "a12345a",
    children: [],
  },
  {
    id: "group-autosar",
    name: "Autosar",
    children: [
      {
        id: "group-autosar-development",
        name: "Autosar Development",
        children: [],
      },
      {
        id: "group-autosar-testing",
        name: "Autosar Testing",
        children: [],
      },
    ],
  },
  {
    id: "group-dpduapi",
    name: "DPDUAPI",
    children: [
      {
        id: "group-dpduapi-development",
        name: "DPDUAPI Development",
        children: [],
      },
      {
        id: "group-dpduapi-testing",
        name: "DPDUAPI Testing",
        children: [],
      },
    ],
  },
  {
    id: "group-fgfchf",
    name: "fgfchf",
    children: [],
  },
  {
    id: "group-katapult-test",
    name: "katapult_test",
    children: [],
  },
  {
    id: "group-rutuja005",
    name: "rutuja005",
    children: [],
  },
];

const collectGroupNames = (
  groups: UserGroupTreeItem[]
): string[] => {
  return groups.flatMap((group) => [
    group.name,
    ...collectGroupNames(
      group.children ?? []
    ),
  ]);
};

const collectExpandableGroupIds = (
  groups: UserGroupTreeItem[]
): string[] => {
  return groups.flatMap((group) => {
    const children = group.children ?? [];

    if (children.length === 0) {
      return [];
    }

    return [
      group.id,
      ...collectExpandableGroupIds(children),
    ];
  });
};

const filterGroupTree = (
  groups: UserGroupTreeItem[],
  searchValue: string
): UserGroupTreeItem[] => {
  const normalizedSearch =
    searchValue.trim().toLowerCase();

  if (!normalizedSearch) {
    return groups;
  }

  return groups.reduce<UserGroupTreeItem[]>(
    (filteredGroups, group) => {
      const filteredChildren =
        filterGroupTree(
          group.children ?? [],
          normalizedSearch
        );

      const matchesSearch =
        group.name
          .toLowerCase()
          .includes(normalizedSearch);

      if (
        matchesSearch ||
        filteredChildren.length > 0
      ) {
        filteredGroups.push({
          ...group,
          children: filteredChildren,
        });
      }

      return filteredGroups;
    },
    []
  );
};

interface GroupTreeRowProps {
  group: UserGroupTreeItem;
  level: number;
  selectedGroups: string[];
  expandedGroupIds: Set<string>;
  searchActive: boolean;
  onToggleSelection: (
    groupName: string
  ) => void;
  onToggleExpansion: (
    groupId: string
  ) => void;
}

const GroupTreeRow = ({
  group,
  level,
  selectedGroups,
  expandedGroupIds,
  searchActive,
  onToggleSelection,
  onToggleExpansion,
}: GroupTreeRowProps) => {
  const children = group.children ?? [];
  const hasChildren = children.length > 0;

  const isExpanded =
    searchActive ||
    expandedGroupIds.has(group.id);

  const isSelected =
    selectedGroups.includes(group.name);

  return (
    <div>
      <div
        className={cn(
          "flex min-h-10 items-center rounded-md px-2 py-1.5",
          "hover:bg-accent hover:text-accent-foreground"
        )}
        style={{
          paddingLeft: `${8 + level * 20}px`,
        }}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "mr-1 h-7 w-7 shrink-0",
            !hasChildren &&
              "pointer-events-none opacity-0"
          )}
          onClick={() =>
            onToggleExpansion(group.id)
          }
          aria-label={
            isExpanded
              ? `Collapse ${group.name}`
              : `Expand ${group.name}`
          }
          tabIndex={
            hasChildren ? 0 : -1
          }
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>

        <Checkbox
          id={`user-group-${group.id}`}
          checked={isSelected}
          onCheckedChange={() =>
            onToggleSelection(group.name)
          }
          aria-label={`Select ${group.name}`}
        />

        <button
          type="button"
          className="ml-3 flex min-w-0 flex-1 items-center gap-2 text-left text-sm"
          onClick={() =>
            onToggleSelection(group.name)
          }
        >
          <Users className="h-4 w-4 shrink-0 text-primary" />

          <span
            className="truncate"
            title={group.name}
          >
            {group.name}
          </span>
        </button>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {children.map((child) => (
            <GroupTreeRow
              key={child.id}
              group={child}
              level={level + 1}
              selectedGroups={
                selectedGroups
              }
              expandedGroupIds={
                expandedGroupIds
              }
              searchActive={searchActive}
              onToggleSelection={
                onToggleSelection
              }
              onToggleExpansion={
                onToggleExpansion
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export function UserGroupsFilter({
  groups = TEMPORARY_USER_GROUPS,
  selectedGroups,
  onSelectedGroupsChange,
  loading = false,
  disabled = false,
  triggerClassName,
}: UserGroupsFilterProps) {
  const [open, setOpen] =
    useState(false);

  const [searchValue, setSearchValue] =
    useState("");

  const [
    expandedGroupIds,
    setExpandedGroupIds,
  ] = useState<Set<string>>(
    () => new Set()
  );

  const cleanGroups = useMemo(() => {
    const cleanTree = (
      items: UserGroupTreeItem[]
    ): UserGroupTreeItem[] => {
      return items
        .filter((item) => {
          const normalizedName =
            item.name.trim().toLowerCase();

          return (
            normalizedName.length > 0 &&
            normalizedName !== "null" &&
            normalizedName !== "undefined"
          );
        })
        .map((item) => ({
          ...item,
          name: item.name.trim(),
          children: cleanTree(
            item.children ?? []
          ),
        }));
    };

    return cleanTree(groups);
  }, [groups]);

  const allGroupNames = useMemo(() => {
    return Array.from(
      new Set(
        collectGroupNames(cleanGroups)
      )
    );
  }, [cleanGroups]);

  const expandableGroupIds =
    useMemo(() => {
      return collectExpandableGroupIds(
        cleanGroups
      );
    }, [cleanGroups]);

  const filteredGroups = useMemo(() => {
    return filterGroupTree(
      cleanGroups,
      searchValue
    );
  }, [cleanGroups, searchValue]);

  const allGroupsSelected =
    allGroupNames.length > 0 &&
    allGroupNames.every((groupName) =>
      selectedGroups.includes(groupName)
    );

  const searchActive =
    searchValue.trim().length > 0;

  const allGroupsExpanded =
    expandableGroupIds.length > 0 &&
    expandableGroupIds.every((groupId) =>
      expandedGroupIds.has(groupId)
    );

  const toggleGroupSelection = (
    groupName: string
  ) => {
    if (
      selectedGroups.includes(groupName)
    ) {
      onSelectedGroupsChange(
        selectedGroups.filter(
          (selectedGroup) =>
            selectedGroup !== groupName
        )
      );

      return;
    }

    onSelectedGroupsChange([
      ...selectedGroups,
      groupName,
    ]);
  };

  const toggleGroupExpansion = (
    groupId: string
  ) => {
    setExpandedGroupIds(
      (currentIds) => {
        const nextIds =
          new Set(currentIds);

        if (nextIds.has(groupId)) {
          nextIds.delete(groupId);
        } else {
          nextIds.add(groupId);
        }

        return nextIds;
      }
    );
  };

  const handleExpandAll = () => {
    setExpandedGroupIds(
      new Set(expandableGroupIds)
    );
  };

  const handleCollapseAll = () => {
    setExpandedGroupIds(new Set());
  };

  const handleSelectAll = () => {
    onSelectedGroupsChange([
      ...allGroupNames,
    ]);
  };

  const handleClearSelection = () => {
    onSelectedGroupsChange([]);
  };

  const triggerLabel = useMemo(() => {
    if (loading) {
      return "Loading user groups...";
    }

    if (selectedGroups.length === 0) {
      return "User Groups";
    }

    if (selectedGroups.length === 1) {
      return selectedGroups[0];
    }

    return `${selectedGroups.length} groups selected`;
  }, [loading, selectedGroups]);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);

        if (!nextOpen) {
          setSearchValue("");
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Filter by user groups"
          className={cn("h-10 w-full min-w-0 justify-between px-3", triggerClassName)}
          disabled={
            disabled ||
            loading ||
            cleanGroups.length === 0
          }
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-left",
              selectedGroups.length === 0 &&
                "text-muted-foreground"
            )}
            title={triggerLabel}
          >
            {triggerLabel}
          </span>

          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="z-[100] w-[340px] overflow-hidden p-0"
      >
        <div className="border-b p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={searchValue}
              onChange={(event) =>
                setSearchValue(
                  event.target.value
                )
              }
              placeholder="Search user groups..."
              className="h-10 pl-9 pr-9 placeholder:text-black dark:placeholder:text-white"
            />

            {searchValue.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground"
                onClick={() =>
                  setSearchValue("")
                }
                aria-label="Clear group search"
              >
                <span aria-hidden="true">
                  ×
                </span>
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border-b bg-muted/30 p-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8"
            onClick={handleExpandAll}
            disabled={
              expandableGroupIds.length ===
                0 ||
              allGroupsExpanded
            }
          >
            Expand All
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8"
            onClick={handleCollapseAll}
            disabled={
              expandedGroupIds.size === 0
            }
          >
            Collapse All
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            onClick={handleSelectAll}
            disabled={allGroupsSelected}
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
              handleClearSelection
            }
            disabled={
              selectedGroups.length === 0
            }
          >
            Clear Selection
          </Button>
        </div>

        <div className="max-h-72 overflow-y-auto p-1">
          {filteredGroups.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-black dark:text-white">
              No user groups found.
            </div>
          ) : (
            filteredGroups.map((group) => (
              <GroupTreeRow
                key={group.id}
                group={group}
                level={0}
                selectedGroups={
                  selectedGroups
                }
                expandedGroupIds={
                  expandedGroupIds
                }
                searchActive={searchActive}
                onToggleSelection={
                  toggleGroupSelection
                }
                onToggleExpansion={
                  toggleGroupExpansion
                }
              />
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t bg-muted/30 px-3 py-2">
          <span className="text-xs text-black dark:text-white">
            {selectedGroups.length} selected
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

        {selectedGroups.length > 0 && (
          <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto border-t p-2">
            {selectedGroups
              .slice(0, 4)
              .map((groupName) => (
                <Badge
                  key={groupName}
                  variant="secondary"
                  className="max-w-[140px] truncate"
                  title={groupName}
                >
                  {groupName}
                </Badge>
              ))}

            {selectedGroups.length > 4 && (
              <Badge variant="outline">
                +
                {selectedGroups.length - 4}
              </Badge>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}