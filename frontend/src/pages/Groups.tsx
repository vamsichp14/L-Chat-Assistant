import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Plus, ChevronRight, ChevronDown, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GroupDialog } from "@/components/dialogs/GroupDialog";
import { DataTable, Column } from "@/components/common/DataTable";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import {
  useGroups,
  useCreateGroup,
  useUpdateGroup,
  useDeleteGroup,
} from "@/hooks/useGroups";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Group } from "@/models/usermodel";
import { useAssistantFocus } from "@/hooks/useAssistantFocus";
import { AssistantFocusNotice } from "@/components/assistant/AssistantFocusNotice";

interface GroupRow extends Group {
  level: number;
}

export default function Groups() {
  const { t } = useTranslation();
  const { data: userGroups = [], isLoading: loading } = useGroups();
  const createGroup = useCreateGroup();
  const updateGroup = useUpdateGroup();
  const deleteGroupMutation = useDeleteGroup();

  const [searchValue, setSearchValue] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set([1]));
  const [deleteGroup, setDeleteGroup] = useState<Group | null>(null);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [parent, setParent] = useState<Group | null>(null);

  const {
    highlightedId: assistantHighlightedGroupId,
    notFoundMessage: assistantNotFoundMessage,
    dismissNotFound: dismissAssistantNotFound,
  } = useAssistantFocus({
    paramName: "groupId",
    items: userGroups,
    isLoading: loading,
    recordLabel: "group",
    onFocusRecord: (group) => {
      if (group.parent?.id) {
        setExpandedIds((prev) => new Set([...prev, group.parent!.id]));
      }
      setSearchValue(group.name);
    },
  });

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    const allIds = new Set<number>();
    userGroups.forEach((group) => allIds.add(group.id));
    setExpandedIds(allIds);
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  const handleDeleteClick = (group: Group, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteGroup(group);
  };

  const handleAddGroup = () => {
    setEditingGroup(null);
    setParent(null);
    setGroupDialogOpen(true);
  };

  const handleAddSubgroup = (parentGroup: Group) => {
    setEditingGroup(null);
    setParent(parentGroup);
    setGroupDialogOpen(true);
  };

  const handleEdit = (group: Group) => {
    setEditingGroup(group);
    setParent(null);
    setGroupDialogOpen(true);
  };

  const handleSave = async (group: Group, parentId?: Group | null) => {
    try {
      if (editingGroup) {
        await updateGroup.mutateAsync({
          id: editingGroup.id,
          group,
        });
      } else {
        await createGroup.mutateAsync(group);
        // Auto-expand the parent so the new subgroup is immediately visible
        if (parent && parent.id) {
          setExpandedIds(prev => new Set([...prev, parent.id]));
        }
      }
      setGroupDialogOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleDelete = async () => {
    if (!deleteGroup) return;

    try {
      await deleteGroupMutation.mutateAsync(deleteGroup?.uuid || deleteGroup?.id);
      setDeleteGroup(null);
    } catch (error) {
      // Error handled by mutation
    }
  };
  const buildTree = useMemo(() => {
    const groupMap = new Map<number, Group & { children: Group[] }>();
    const rootGroups: Array<Group & { children: Group[] }> = [];

    // First pass: create map of all groups
    userGroups.forEach((group) => {
      groupMap.set(group.id, { ...group, children: [] });
    });

    // Second pass: build tree by linking children to parents
    userGroups.forEach((group) => {
      const groupWithChildren = groupMap.get(group.id)!;

      if (group.parent) {
        // Jackson @JsonIdentityInfo may serialize parent as either:
        //   1. Full Group object:  { id, name, "@id", ... }
        //   2. String back-reference:  the "@id" value of the parent
        let parentId: number | undefined;
        let parentRef: Group | undefined;

        if (typeof group.parent === "object" && group.parent.id) {
          parentId = group.parent.id;
        } else if (typeof group.parent === "string") {
          // Jackson @id back-reference – resolve via the "@id" field
          parentRef = userGroups.find(g => g["@id"] === group.parent);
          parentId = parentRef?.id;
        }

        if (parentId) {
          const parentGroup = groupMap.get(parentId);
          if (parentGroup) {
            parentGroup.children.push(groupWithChildren);
            return; // skip root push below – placed as child
          }
        }
        // Parent not resolved – treat as root
        rootGroups.push(groupWithChildren);
      } else {
        rootGroups.push(groupWithChildren);
      }
    });

    // Ascending, case-insensitive, numeric-aware alphabetical sort applied
    // recursively at every level. Blank/missing names sort after named groups.
    // The tree is built from copied objects, so the query array is never
    // mutated; the same comparator also keeps the Display names untouched.
    const compareGroupNames = (a: Group, b: Group): number => {
      const nameA = a?.name?.trim() ?? "";
      const nameB = b?.name?.trim() ?? "";
      if (nameA === "" && nameB === "") return 0;
      if (nameA === "") return 1;
      if (nameB === "") return -1;
      return nameA.localeCompare(nameB, undefined, {
        sensitivity: "base",
        numeric: true,
      });
    };

    const sortTree = (groups: Array<Group & { children: Group[] }>) => {
      const sorted = [...groups].sort(compareGroupNames);
      sorted.forEach((group) => {
        if (group.children && group.children.length > 0) {
          group.children = sortTree(group.children);
        }
      });
      return sorted;
    };

    return sortTree(rootGroups);
  }, [userGroups]);
  // Flatten the hierarchical groups into rows for DataTable
  const flattenedGroups = useMemo(() => {
    const rows: Array<Group & { level: number }> = [];

    const flatten = (groups: Group[], level: number) => {
      groups.forEach((group) => {
        rows.push({ ...group, level });

        const hasChildren = group.children && group.children.length > 0;
        if (hasChildren && expandedIds.has(group.id)) {
          flatten(group.children, level + 1);
        }
      });
    };

    flatten(buildTree, 0);
    return rows;
  }, [buildTree, expandedIds]);

  const columns: Column<Group & { level: number }>[] = [
    {
      key: "name",
      header: t("groups.title"),
      minWidth: "300px",
      sortable: false,
      render: (row) => {
        const hasChildren = row.children.length > 0;
        const isExpanded = expandedIds.has(row.id);

        return (
          <div
            data-assistant-id={row.id}
            tabIndex={assistantHighlightedGroupId === row.id ? -1 : undefined}
            className={`flex items-center gap-3 rounded-md transition-all duration-300 ${
              assistantHighlightedGroupId === row.id
                ? "ring-2 ring-primary bg-primary/10 px-2 py-1"
                : ""
            }`}
            style={{ paddingLeft: `${row.level * 2}rem` }}
          >
            {hasChildren ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand(row.id);
                }}
                className="p-1 hover:bg-muted rounded flex-shrink-0"
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            ) : (
              <div className="w-6 flex-shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground break-words">
                {row.name}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: t("common.actions"),
      minWidth: "400px",
      sortable: false,
      render: (row) => (
        <div className="flex gap-2 justify-center flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleAddSubgroup(row)}
            className="whitespace-nowrap"
            disabled={
              createGroup.isPending ||
              updateGroup.isPending ||
              deleteGroupMutation.isPending ||
              loading
            }
          >
            {createGroup.isPending ? (
              <LoadingSpinner size="sm" className="mr-1" />
            ) : (
              <Plus className="h-4 w-4 mr-1" />
            )}
            {t("groups.addSubgroup")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(row)}
            className="whitespace-nowrap"
            disabled={
              createGroup.isPending ||
              updateGroup.isPending ||
              deleteGroupMutation.isPending ||
              loading
            }
          >
            <Edit className="h-4 w-4 mr-1" />
            {t("common.edit")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive whitespace-nowrap"
            onClick={(e) => handleDeleteClick(row, e)}
            disabled={
              createGroup.isPending ||
              updateGroup.isPending ||
              deleteGroupMutation.isPending ||
              loading
            }
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  if (loading && userGroups.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 [&_th]:text-black dark:[&_th]:text-white [&_input::placeholder]:text-black dark:[&_input::placeholder]:text-white [&_textarea::placeholder]:text-black dark:[&_textarea::placeholder]:text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("groups.title")}
          </h1>
        </div>
        <Button
          onClick={handleAddGroup}
          disabled={
            createGroup.isPending ||
            updateGroup.isPending ||
            deleteGroupMutation.isPending ||
            loading
          }
        >
          {createGroup.isPending || loading ? (
            <LoadingSpinner size="sm" className="mr-2" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          {t("groups.addGroup")}
        </Button>
      </div>

      <AssistantFocusNotice
        message={assistantNotFoundMessage}
        onDismiss={dismissAssistantNotFound}
      />

      <DataTable
        data={flattenedGroups}
        columns={columns}
        searchPlaceholder={t("common.search")}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        disablePagination
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
      />

      <GroupDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
        group={editingGroup}
        parent={parent}
        onSave={handleSave}
        loading={createGroup.isPending || updateGroup.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteGroup}
        onOpenChange={() => setDeleteGroup(null)}
      >
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("groups.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription className="text-black dark:text-white">
              {deleteGroup?.children && deleteGroup.children.length > 0
                ? t("groups.childrenPromoted")
                : "This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteGroupMutation.isPending}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteGroupMutation.isPending}
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteGroupMutation.isPending ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Deleting...
                </>
              ) : (
                t("common.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
