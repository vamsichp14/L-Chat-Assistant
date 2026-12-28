import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Plus, ChevronRight, ChevronDown, Edit, Trash2, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FeatureDialog } from "@/components/dialogs/FeatureDialog";
import { FeatureUpdateDialog } from "@/components/dialogs/FeatureUpdateDialog";
import { DataTable, Column } from "@/components/common/DataTable";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { featuresApi } from "@/services/api/features";
import {
  RootFeatureData,
  Feature,
  FeatureVersion,
  AccessLevel,
} from "@/models/apimodel";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

interface FeatureRow extends RootFeatureData {
  id: string;
  level: number;
}

export default function Features() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  // Fetch profiles with TanStack Query
  const {
    data: features,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["features"],
    queryFn: async () => {
      return featuresApi.getAll();
    },
    staleTime: 30000,
    structuralSharing: false,
  });

  const addFeature = useMutation({
    mutationFn: (feature: Feature) => {
      return featuresApi.create(feature);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  const updateFeature = useMutation({
    mutationFn: (feature: Feature) => {
      return featuresApi.update(feature);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  const deleteFeature = useMutation({
    mutationFn: (id: string) => {
      return featuresApi.delete(id);
    },
    onSuccess: () => {
      // Invalidate the features query so the next render fetches fresh
      // server data. The caller must await queryClient.invalidateQueries
      // to confirm the feature is truly gone before showing success.
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  const createFeatureChain = async (
    feature: Feature,
    featureVersion?: FeatureVersion[],
    accessLevel?: AccessLevel[]
  ) => {
    try {
      const newFeature = await addFeature.mutateAsync(feature);

      if (newFeature) {
        if (featureVersion.length > 0 || accessLevel.length > 0) {
          const featureVersionToAdd = featureVersion.map((featureVers) => {
            return {
              ...featureVers,
              featureId:
                typeof newFeature.feature !== "string" &&
                newFeature.feature?.id,
            };
          });

          let accessLevelToAdd = accessLevel.map((accessLev) => {
            if (parent) {
              return {
                accessLevelName: accessLev.accessLevelName,
                featureId:
                  typeof newFeature.feature !== "string" &&
                  newFeature.feature?.id,
                accessLevelId: Math.random() * 1000 * new Date().getSeconds(),
              };
            } else {
              return {
                ...accessLev,
                featureId:
                  typeof newFeature.feature !== "string" &&
                  newFeature.feature?.id,
                accessLevelId: Math.random() * 1000 * new Date().getSeconds(),
              };
            }
          });

          if (feature.parent) {
            accessLevelToAdd = [];
          }

          if (typeof newFeature.feature !== "string") {
            const updated = {
              ...newFeature,
              feature: {
                ...newFeature.feature,
                featureVersion: featureVersionToAdd,
                accessLevel: accessLevelToAdd,
              },
            };

            await updateFeature.mutateAsync(updated.feature);
          }
        }
      }
    } catch (err) {
      toast({
        title: "Feature could not be created",
        description: `Could not create feature`,
        variant: "destructive",
      });
    }
  };

  const [searchValue, setSearchValue] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set([]));
  const [featureDialogOpen, setFeatureDialogOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<RootFeatureData | null>(
    null
  );
  const [parentFeature, setParentFeature] = useState<RootFeatureData | null>(
    null
  );
  const [profilesDialogOpen, setProfilesDialogOpen] = useState(false);
  const [selectedFeatureId, setSelectedFeatureId] = useState<string | null>(
    null
  );
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [featureToDelete, setFeatureToDelete] =
    useState<RootFeatureData | null>(null);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [selectedUpdate, setSelectedUpdate] = useState<{
    stringId: string;
    featureVersion: string;
    existingFile?: string;
  } | null>(null);
  const [selectedRootFeature, setSelectedRootFeature] = useState<RootFeatureData | null>()
  const [deletingFeatureId, setDeletingFeatureId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(String(id))) {
        next.delete(String(id));
      } else {
        next.add(String(id));
      }
      return next;
    });
  };

  const handleAddRoot = () => {
    setEditingFeature(null);
    setParentFeature(null);
    setFeatureDialogOpen(true);
  };

  const handleAddChild = (parentFeature: RootFeatureData) => {
    setEditingFeature(null);
    setParentFeature(parentFeature);
    setFeatureDialogOpen(true);
  };

  const handleEdit = (feature: RootFeatureData) => {
    const parentFeature =
      typeof feature.feature !== "string" ? feature.feature.parent : null;

    setEditingFeature(feature);
    setParentFeature(parentFeature as unknown as RootFeatureData);
    setFeatureDialogOpen(true);
  };

  const handleSave = (feature: Partial<Feature>, parent?: Feature | null) => {
    if (editingFeature && typeof editingFeature.feature !== "string") {
      const updatedFeatureVers = feature.featureVersion.map((featureVers) => {
        if (!featureVers.featureId) {
          return { ...featureVers, featureId: feature.id };
        } else {
          return featureVers;
        }
      });

      const accessLevelToAdd = feature.accessLevel.map((accessLev) => {
        if (!accessLev.featureId) {
          return {
            ...accessLev,
            featureId: feature.id,
            accessLevelId: Math.random() * 1000 * new Date().getSeconds(),
          };
        } else {
          return accessLev;
        }
      });

      const updatedFeature: Feature = {
        ...editingFeature.feature,
        name: feature.name || "",
        parent: parent || null,
        featureVersion: updatedFeatureVers || [],
        accessLevel: accessLevelToAdd || [],
        stringId: feature.stringId || "",
        children: [],
        description: feature.description || ""
      };

      updateFeature.mutate(updatedFeature);
    } else {
      const newFeature: Feature = {
        name: feature.name || "",
        parent: parent?.feature || null,
        stringId: feature.stringId || "",
        children: [],
        description: feature.description || ""
      };
      createFeatureChain(
        newFeature,
        feature.featureVersion || [],
        feature.accessLevel || []
      );
    }
    setFeatureDialogOpen(false);
  };

  const handleShowProfiles = (featureId: string) => {
    setSelectedFeatureId(featureId);
    setProfilesDialogOpen(true);
  };

  const getProfilesUsingFeature = (featureId: string) => {
    const currentFeature = flattenedFeatures.find(
      (flattenedFeature) =>
        typeof flattenedFeature.feature !== "string" &&
        flattenedFeature.feature.id === featureId
    );

    const rootFeature = currentFeature;
    if (!rootFeature) return [];
    if (typeof rootFeature.feature !== "string") {
      return rootFeature.assignedProfiles;
    }
  };

  const handleDeleteClick = (feature: RootFeatureData) => {
    if (!feature || typeof feature.feature === "string") return;

    const featureObj = feature.feature;
    const isChild = featureObj.parent != null;

    if (isChild) {
      // Child Feature: delete immediately (no confirmation dialog).
      handleDeleteImmediate(feature);
    } else {
      // Root Feature: show confirmation dialog.
      setFeatureToDelete(feature);
      setDeleteConfirmOpen(true);
    }
  };

  const handleDeleteImmediate = async (feature: RootFeatureData) => {
    if (!feature || typeof feature.feature === "string") return;

    const featureObj = feature.feature;
    const id = featureObj.uuid || featureObj.id;
    if (!id) return;

    if (deletingFeatureId !== null) return; // Block concurrent deletes.

    setDeletingFeatureId(id);
    try {
      await deleteFeature.mutateAsync(id);
      // Refetch from server to confirm the feature was truly deleted.
      await queryClient.invalidateQueries({ queryKey: ["features"] });
      toast({
        title: "Feature Deleted",
        description: `"${featureObj.name}" has been deleted successfully.`,
      });
    } catch {
      toast({
        title: "Delete Failed",
        description: `Failed to delete feature "${featureObj.name}".`,
        variant: "destructive",
      });
    } finally {
      setDeletingFeatureId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (featureToDelete) {
      const toDelete =
        typeof featureToDelete.feature !== "string"
          ? featureToDelete.feature.uuid || featureToDelete.feature.id
          : "";
      try {
        await deleteFeature.mutateAsync(toDelete);
        // Refetch from server to confirm the feature was truly deleted.
        await queryClient.invalidateQueries({ queryKey: ["features"] });
        toast({
          title: "Feature Deleted",
          description: `"${
            typeof featureToDelete.feature !== "string"
              ? featureToDelete.feature.name
              : ""
          }" has been deleted successfully.`,
        });
      } catch {
        toast({
          title: "Delete Failed",
          description: `Failed to delete feature "${
            typeof featureToDelete.feature !== "string"
              ? featureToDelete.feature.name
              : ""
          }"`,
          variant: "destructive",
        });
      }

      setFeatureToDelete(null);
    }
    setDeleteConfirmOpen(false);
  };

  const handleVersionClick = (stringId: string, featureVersion: string, rootFeature: RootFeatureData, existingFile?: string | null) => {
    //TODO: Updates is not implemented yet, hence disable for now
    setSelectedUpdate({
      stringId,
      featureVersion,
      existingFile: existingFile || undefined,
    });
    setSelectedRootFeature(rootFeature)
    setUpdateDialogOpen(true);
  };

  const handleExpandAll = () => {
    const allIds = new Set<string>();
    features.forEach((group) => {
      if (
        typeof group.feature !== "string" &&
        group.feature.children.length > 0
      ) {
        allIds.add(String(group.feature.id));
      }
    });
    setExpandedIds(allIds);
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  // Flatten the hierarchical features into rows for DataTable
  const flattenedFeatures = useMemo(() => {
    const rows: FeatureRow[] = [];

    const flatten = (
      rootFeatures: RootFeatureData[],
      features: Feature[],
      level: number,
      assignedProfiles?: string[]
    ) => {
      if (rootFeatures && rootFeatures.length > 0) {
        const sortedRootFeatures = [...rootFeatures].sort((a, b) => {
          const idA = typeof a.feature !== "string" ? Number(a.feature.id) : 0;
          const idB = typeof b.feature !== "string" ? Number(b.feature.id) : 0;
          return idA - idB;
        });
        sortedRootFeatures?.forEach((feature, index) => {
          if (
            typeof feature.feature !== "string" &&
            feature.feature?.parent == null
          )
            rows.push({
              ...feature,
              level,
              id: String(feature?.feature?.stringId + index),
            });

          if (typeof feature.feature !== "string") {
            const hasChildren =
              feature.feature?.children && feature.feature.children.length > 0;
            if (
              hasChildren &&
              expandedIds.has(
                feature.feature?.id ? String(feature.feature?.id) : ""
              )
            ) {
              flatten(
                [],
                feature.feature.children,
                level + 1
              );
            }
          }
        });
      } else if (features.length > 0) {
        const sortedFeatures = [...features].sort((a, b) => Number(b.id) - Number(a.id));
        sortedFeatures?.forEach((feature, index) => {
          rows.push({
            assignedProfiles: assignedProfiles,
            feature: feature,
            level,
            id: String(feature.stringId + index),
          });

          if (typeof feature !== "string") {
            const hasChildren =
              feature?.children && feature.children.length > 0;
            if (
              hasChildren &&
              expandedIds.has(feature?.id ? String(feature?.id) : "")
            ) {
              flatten([], feature.children, level + 1);
            }
          }
        });
      }
    };

    const allParentFeatures = features?.filter(
      (feature) =>
        typeof feature.feature !== "string" && !feature.feature?.parent
    );

    flatten(allParentFeatures, [], 0);
    return rows;
  }, [features, expandedIds]);

  const columns: Column<FeatureRow>[] = [
    {
      key: "feature.name",
      header: t("features.featureName"),
      minWidth: "300px",
      sortable: false,
      render: (row) => {
        if (typeof row.feature !== "string") {
          const hasChildren =
            (row.feature?.children && row?.feature?.children?.length > 0) ||
            false;
          const isExpanded = expandedIds.has(String(row.feature?.id));

          return (
            <div
              className="flex items-center gap-3"
              style={{ paddingLeft: `${row.level * 2}rem` }}
            >
              {hasChildren ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(
                      typeof row?.feature !== "string" ? row?.feature?.id : ""
                    );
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
                  {row?.feature ? row?.feature?.name : ""}
                </p>
                <p className="text-sm text-black dark:text-white break-words">
                  {row?.feature?.stringId}
                </p>
              </div>
            </div>
          );
        }
      },
    },
    {
      key: "versions",
      header: t("features.versions"),
      minWidth: "150px",
      sortable: false,
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {typeof row.feature !== "string" &&
            row.feature?.featureVersion?.map((version) => (
              <Badge
                key={version.id}
                variant="secondary"
                className="text-xs cursor-pointer hover:bg-primary hover:text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-sm hover:shadow-md"
                onClick={() =>
                  handleVersionClick(
                    typeof row.feature !== "string" ? row.feature.stringId : "",
                    version.featureVersion,
                    row,
                    version.updateFileReference
                  )
                }
              >
                <span className="flex items-center gap-1">
                  {version.featureVersion}
                  {version.updateFileReference && (
                    <Paperclip className="h-3 w-3 text-black dark:text-white" />
                  )}
                </span>
              </Badge>
            ))}
        </div>
      ),
    },
    {
      key: "accessLevels",
      header: t("features.accessLevels"),
      minWidth: "220px",
      sortable: false,
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {typeof row.feature !== "string" &&
            row.feature?.accessLevel.map((level) => (
              <Badge key={level.id} variant="outline" className="text-xs">
                {level.accessLevelName}
              </Badge>
            ))}
        </div>
      ),
    },
    {
      key: "usedInProfiles",
      header: t("features.usedInProfiles"),
      minWidth: "160px",
      sortable: false,
      render: (row) => {
        const rootFeature = row;
        const profileCount = row.assignedProfiles
          ? rootFeature.assignedProfiles.length
          : 0;

        return (
          <div className="text-center">
            <Badge
              variant="outline"
              className="bg-primary-light whitespace-nowrap cursor-pointer hover:bg-primary/20 transition-colors"
              onClick={() =>
                rootFeature &&
                handleShowProfiles(
                  typeof rootFeature.feature !== "string"
                    ? rootFeature.feature.id
                    : ""
                )
              }
            >
              {profileCount} {t("profiles.title").toLowerCase()}
            </Badge>
          </div>
        );
      },
    },
    {
      key: "description",
      header: t("features.description"),
      minWidth: "160px",
      sortable: false,
      render: (row) => {
        return (
          <div className="text-center">
            {row?.feature?.description || ""}
          </div>
        );
      },
    },
    {
      key: "actions",
      header: t("common.actions"),
      minWidth: "300px",
      sortable: false,
      render: (row) => {
        const hasAssociatedProfiles =
          row.assignedProfiles && row.assignedProfiles.length > 0;

        const featureObj =
          typeof row.feature !== "string" ? row.feature : null;
        const featureId = featureObj ? (featureObj.uuid || featureObj.id) : null;
        const isDeletingRow =
          featureId !== null && deletingFeatureId === featureId;

        return (
          <div className="flex gap-2 justify-center flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleAddChild(row)}
              className="whitespace-nowrap"
            >
              <Plus className="h-4 w-4 mr-1" />
              {t("features.addChild")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleEdit(typeof row.feature !== "string" && row)}
              className="whitespace-nowrap"
            >
              <Edit className="h-4 w-4 mr-1" />
              {t("common.edit")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                handleDeleteClick(typeof row.feature !== "string" && row)
              }
              disabled={hasAssociatedProfiles || isDeletingRow}
              className="whitespace-nowrap text-destructive hover:text-destructive disabled:opacity-50"
              title={
                hasAssociatedProfiles
                  ? "Cannot delete: Feature is associated with profiles"
                  : isDeletingRow
                  ? "Deleting…"
                  : ""
              }
            >
              {isDeletingRow ? (
                <span className="h-4 w-4 mr-1 inline-block animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Trash2 className="h-4 w-4 mr-1" />
              )}
              {isDeletingRow ? "Deleting…" : t("common.delete")}
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      {isFetching ? (
        <div className="w-full h-full flex flex-col items-center justify-between">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {t("features.title")}
              </h1>
            </div>
            <Button onClick={handleAddRoot}>
              <Plus className="h-4 w-4 mr-2" />
              {t("features.addRoot")}
            </Button>
          </div>

          <DataTable
            data={flattenedFeatures}
            columns={columns}
            searchPlaceholder={`${t("common.search")} by name or ID`}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            disablePagination
            onExpandAll={handleExpandAll}
            onCollapseAll={handleCollapseAll}
          />

          <FeatureDialog
            open={featureDialogOpen}
            onOpenChange={setFeatureDialogOpen}
            feature={editingFeature}
            parentFeature={parentFeature}
            onSave={handleSave}
          />

          <Dialog
            open={profilesDialogOpen}
            onOpenChange={setProfilesDialogOpen}
          >
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Profiles Using This Feature</DialogTitle>
                <DialogDescription>
                  Click on a profile to view its details
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {selectedFeatureId &&
                getProfilesUsingFeature(selectedFeatureId).length > 0 ? (
                  getProfilesUsingFeature(selectedFeatureId).map(
                    (profile, index) => (
                      <div
                        key={profile + index}
                        className="p-3 border rounded-lg hover:bg-muted cursor-pointer transition-colors"
                        onClick={() => {
                          setProfilesDialogOpen(false);
                          navigate(
                            `/profiles?name=${encodeURIComponent(profile)}`
                          );
                        }}
                      >
                        <div className="font-medium">{profile}</div>
                        <div className="text-sm text-black dark:text-white">
                          {profile}
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <div className="text-center py-8 text-black dark:text-white">
                    No profiles are using this feature
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <AlertDialog
            open={deleteConfirmOpen}
            onOpenChange={setDeleteConfirmOpen}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the feature "
                  {typeof featureToDelete?.feature !== "string"
                    ? featureToDelete?.feature?.name
                    : ""}
                  " and all its child features. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteConfirm}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <FeatureUpdateDialog
            open={updateDialogOpen}
            onOpenChange={setUpdateDialogOpen}
            stringId={selectedUpdate?.stringId || ""}
            featureVersion={selectedUpdate?.featureVersion || ""}
            feature={selectedRootFeature}
            existingFileName={selectedUpdate?.existingFile}
          />
        </div>
      )}
    </>
  );
}
