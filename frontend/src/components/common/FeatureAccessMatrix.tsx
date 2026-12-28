import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, Column } from "@/components/common/DataTable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MockedRole } from "@/stores/dataStore";
import { Feature, ProfileAuthorization } from "@/models/apimodel";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { featuresApi } from "@/services/api/features";
import { LoadingSpinner } from "./LoadingSpinner";
import {
  AssociateAccessOrFeatureVersionDto,
  AssociateFeatureDto,
  profilesApi,
} from "@/services/api/profiles";
interface FeatureRow extends Feature {
  level?: number;
  hasChildren?: boolean;
  isExpanded?: boolean;
  isRemoved?: boolean;
  isAdded?: boolean;
}

interface FeatureAccessMatrixProps {
  profileId: string;
  roles: MockedRole[];
  featureAccess: Feature[];
  profileAuthorizations: ProfileAuthorization[];
  onUpdate: (featureAccess: Feature[]) => void;
  onSaveSuccess?: () => void;
}

export function FeatureAccessMatrix({
  profileId,
  roles,
  featureAccess,
  profileAuthorizations,
  onUpdate,
  onSaveSuccess
}: FeatureAccessMatrixProps) {
  const queryClient = useQueryClient();

  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const {
    data: features,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["feature"],
    structuralSharing: false,
    queryFn: async () => {
      const rootFeatures = await featuresApi.getAll();

      return rootFeatures
        .filter((rootFeature) => typeof rootFeature.feature !== "string")
        .map((rootFeature) => rootFeature.feature)
        .sort((a, b) => a.id - b.id);
    },
  });

  const createProfileFeatureAssociationMutation = useMutation({
    mutationFn: (associateFeature: Omit<AssociateFeatureDto, "id">) =>
      profilesApi.associateFeature(associateFeature),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });

  const associateFeatureVersionOrAccessToRole = useMutation({
    mutationFn: (
      associateFeature: Omit<AssociateAccessOrFeatureVersionDto[], "id">
    ) => profilesApi.associateFeatureVersionOrAccessToRole(associateFeature),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });

  const removeProfileFeatureAssociationMutation = useMutation({
    mutationFn: (associateFeature: Omit<AssociateFeatureDto, "id">) =>
      profilesApi.removeFeature(associateFeature),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [featureDropdownOpen, setFeatureDropdownOpen] = useState(false);
  const [localChanges, setLocalChanges] = useState<Feature[]>([]);
  const [localProfileAuth, setLocalProfileAuth] = useState<
    ProfileAuthorization[]
  >([]);
  const [isEdited, setIsEdited] = useState<boolean>(true);

  // Initialize local changes from props
  useEffect(() => {
    setLocalChanges(featureAccess);
    setLocalProfileAuth(profileAuthorizations);
  }, [featureAccess, profileAuthorizations]);

  // Get all parent features (features with no parentId)
  const parentFeatures = features?.filter((f) => f.parent === null);

  // Get associated parent feature IDs from local changes
  const associatedParentIds = new Set(
    localChanges
      .map((fa: FeatureRow) => {
        const feature = features?.find(
          (f) => f.id === fa.id && fa?.isRemoved !== true
        );
        if (!feature) return null;
        // Find the root parent
        let current = feature;
        while (current?.parent && current?.parent?.id) {
          const parent = features?.find((f) => f.id === current?.parent.id);
          if (!parent) break;
          current = parent;
        }
        return current.id;
      })
      .filter(Boolean)
  );

  const associatedParentFeatures = parentFeatures?.filter((f) =>
    associatedParentIds.has(f.id)
  );

  const availableParentFeatures = parentFeatures?.filter(
    (f) => !associatedParentIds.has(f.id)
  );

  const toggleExpand = (id: string) => {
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

  // Flatten features into rows for DataTable
  const flattenFeatures = (feature: Feature, level = 0): FeatureRow[] => {
    const isExpanded = expandedIds.has(feature.id);
    const hasChildren = feature.children && feature.children.length > 0;

    const rows: FeatureRow[] = [
      {
        ...feature,
        level,
        hasChildren,
        isExpanded,
      },
    ];

    if (hasChildren && isExpanded) {
      [...feature.children]
        .sort((a, b) => a.id - b.id)
        .forEach((child) => {
          rows.push(...flattenFeatures(child, level + 1));
        });
    }

    return rows;
  };

  const tableData = associatedParentFeatures?.flatMap((feature) =>
    flattenFeatures(feature, 0)
  );
  // Get all descendant feature IDs
  const getAllDescendantIds = (feature: Feature): string[] => {
    const ids = [feature.id];
    if (feature.children) {
      feature.children.forEach((child) => {
        ids.push(...getAllDescendantIds(child));
      });
    }
    return ids;
  };

  const handleAddParentFeature = (parentFeatureId: string) => {
    setIsEdited(true);

    const parentFeature = features.find((f) => f.id === parentFeatureId);
    if (!parentFeature) return;

    // Get all descendant IDs including the parent
    const allFeatureIds = getAllDescendantIds(parentFeature);

    // Create default feature access entries for all descendants and all roles
    const newEntries: FeatureRow[] = [];
    allFeatureIds.forEach((fId) => {
      const feature = features.find((f) => f.id === fId);
      if (!feature) return;

      roles.forEach((role) => {
        newEntries.push({ ...feature, isAdded: true, isRemoved: false });
      });
    });

    setLocalChanges([...localChanges, ...newEntries]);
    setFeatureDropdownOpen(false);
    // Auto-expand the newly added feature
    setExpandedIds((prev) => new Set([...prev, parentFeatureId]));
  };

  const handleRemoveParentFeature = (parentFeatureId: string) => {
    setIsEdited(true);

    const parentFeature = features.find((f) => f.id === parentFeatureId);
    if (!parentFeature) return;

    // Get all descendant IDs including the parent
    const allFeatureIds = new Set(getAllDescendantIds(parentFeature));

    // Remove all entries for these features
    const updated = localChanges.map((fa) => {
      if (allFeatureIds.has(fa.id)) {
        return {
          ...fa,
          isRemoved: true,
          isAdded: false,
        };
      } else {
        return fa;
      }
    });
    setLocalChanges(updated);
  };

  const handleUpdateVersion = (
    currentFeature: Feature,
    featureId: string,
    roleId: string,
    featureVersion: string
  ) => {
    setIsEdited(true);

    if (featureVersion === "") {
      setLocalProfileAuth(prev =>
        prev.map(profAuth => {
          if (
            String(profAuth.featureId) === String(featureId) &&
            String(profAuth.profileRoleId) === String(roleId)
          ) {
            return {
              ...profAuth,
              featureVersionId: null,
            };
          }
          return profAuth;
        })
      );
      return;
    }

    // "Disable" sets featureVersionId to -1 to indicate no version assigned
    if (featureVersion === "__DISABLE__") {
      const localProfAuth = localProfileAuth.find(
        (profAuth) =>
          String(profAuth.featureId) === String(featureId) &&
          String(profAuth.profileRoleId) === String(roleId)
      );

      if (!localProfAuth) {
        setLocalProfileAuth(prev => [
          ...prev,
          {
            productProfileId: Number(profileId),
            profileRoleId: Number(roleId),
            featureId: Number(featureId),
            accessLevelId: -1,
            featureVersionId: -1,
          },
        ]);
        return;
      }

      setLocalProfileAuth(prev =>
        prev.map(profAuth => {
          if (
            String(profAuth.featureId) === String(featureId) &&
            String(profAuth.profileRoleId) === String(roleId)
          ) {
            return {
              ...profAuth,
              featureVersionId: -1,
            };
          }
          return profAuth;
        })
      );
      return;
    }

    const newFeatureVersion = currentFeature.featureVersion.find(
      (featureVers) => featureVers.featureVersion === featureVersion
    );

    const localProfAuth = localProfileAuth.find(
      (profAuth) =>
        String(profAuth.featureId) === String(featureId) &&
        String(profAuth.profileRoleId) === String(roleId)
    );

    if (!localProfAuth) {
      setLocalProfileAuth(prev => [
        ...prev,
        {
          productProfileId: Number(profileId),
          profileRoleId: Number(roleId),
          featureId: Number(featureId),
          accessLevelId: -1,
          featureVersionId: Number(newFeatureVersion?.id) || "",
        },
      ]);
      return;
    }

    setLocalProfileAuth(prev =>
      prev.map(profAuth => {
        if (
          String(profAuth.featureId) === String(featureId) &&
          String(profAuth.profileRoleId) === String(roleId)
        ) {
          return {
            ...profAuth,
            featureVersionId: Number(newFeatureVersion?.id) || "",
          };
        }
        return profAuth;
      })
    );
  };

  const handleUpdateAccess = (
    currentFeature: Feature,
    featureId: string,
    roleId: string,
    accelLevelName: string
  ) => {
    setIsEdited(true);

    if (accelLevelName === "") {
      setLocalProfileAuth(prev =>
        prev.map(profAuth => {
          if (
            String(profAuth.featureId) === String(featureId) &&
            String(profAuth.profileRoleId) === String(roleId)
          ) {
            return {
              ...profAuth,
              accessLevelId: null,
            };
          }
          return profAuth;
        })
      );
    }

    const newAccessLevel = currentFeature.accessLevel.find(
      (accessLev) => accessLev.accessLevelName === accelLevelName
    );

    const localProfAuth = localProfileAuth.find(
      (profAuth) =>
        String(profAuth.featureId) === String(featureId) &&
        String(profAuth.profileRoleId) === String(roleId)
    );

    if (!localProfAuth) {
      setLocalProfileAuth(prev => [
        ...prev,
        {
          productProfileId: Number(profileId),
          profileRoleId: Number(roleId),
          featureId: Number(featureId),
          featureVersionId: -1,
          accessLevelId: Number(newAccessLevel?.id) || "",
        },
      ]);
      return;
    }

    setLocalProfileAuth(prev =>
      prev.map(profAuth => {
        if (
          String(profAuth.featureId) === String(featureId) &&
          String(profAuth.profileRoleId) === String(roleId)
        ) {
          return {
            ...profAuth,
            accessLevelId: Number(newAccessLevel?.id) || "",
          };
        }
        return profAuth;
      })
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setIsEdited(false);

    const featuresToRemove = localChanges.filter((row) => row.isRemoved);
    const featureAdded = localChanges.filter((row) => row.isAdded);

    try {
      featureAdded.forEach(async (feature) => {
        await createProfileFeatureAssociationMutation.mutateAsync({
          featureId: Number(feature.id),
          profileId: Number(profileId),
        });
      });

      featuresToRemove.forEach(async (feature) => {
        await removeProfileFeatureAssociationMutation.mutateAsync({
          featureId: Number(feature.id),
          profileId: Number(profileId),
        });
      });

      const associateFeatureVersionPayload = localProfileAuth.map(
        (localProfAuth) => {
          return {
            ...localProfAuth,
            accessLevelEdit: localProfAuth.accessLevelId,
            versionEdit: localProfAuth.featureVersionId,
          };
        }
      );

      await associateFeatureVersionOrAccessToRole.mutateAsync(
        associateFeatureVersionPayload
      );
    } catch (err) {
      setIsEdited(false);
      console.log(err);
    } finally {
      setIsSaving(false);
      onSaveSuccess?.();
    }
  };

  // Build columns dynamically based on roles
  const columns: Column<FeatureRow>[] = [
    {
      key: "name",
      header: "Feature",
      render: (row: FeatureRow) => (
        <div
          className="flex items-center gap-2"
          style={{ paddingLeft: `${row.level * 1.5}rem` }}
        >
          {row.hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(row.id);
              }}
              className="p-0.5 hover:bg-accent rounded flex-shrink-0"
            >
              {row.isExpanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </button>
          )}
          <span className="text-sm text-foreground truncate" title={row.name}>
            {row.name}
          </span>
          {row.level === 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto flex-shrink-0 h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveParentFeature(row.id);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
      sortable: false,
    },
    ...roles.sort((a, b) => a.id.localeCompare(b.id)).map((role) => ({
      key: `role-${role.id}`,
      header: role.name,
      render: (row: FeatureRow) => {
        const currentFeature = row;
        let parentFeature = currentFeature;
        if (
          currentFeature.level > 0 &&
          currentFeature.accessLevel.length === 0
        ) {          
          associatedParentFeatures.forEach((localFeature) => {
            const ids = getAllDescendantIds(localFeature);

            if (ids.find((id) => currentFeature.id === id)) {
              parentFeature = localFeature;
            }
          });
        }

        const profileAuthorization = localProfileAuth.find(
          (profileAuthorization) =>
            String(profileAuthorization.featureId) === String(row.id) &&
            String(profileAuthorization.profileRoleId) === String(role.id)
        );

        const defaultVersion =
          currentFeature?.featureVersion
            ?.slice()
            .sort((a, b) =>
              b.featureVersion.localeCompare(a.featureVersion, undefined, {
                numeric: true,
              })
            )[0]?.featureVersion;

        const defaultAccess =
          parentFeature?.accessLevel?.find(
            (level) => level.accessLevelName.toLowerCase() === "write"
          )?.accessLevelName ||
          parentFeature?.accessLevel?.find(
            (level) => level.accessLevelName.toLowerCase() === "standard"
          )?.accessLevelName

        const selectedVersion = currentFeature?.featureVersion?.find(
          (featureVers) =>
            String(featureVers.id) ===
            String(profileAuthorization?.featureVersionId)
        )?.featureVersion;

        const versionValue =
          !profileAuthorization
            ? defaultVersion
            : profileAuthorization.featureVersionId === -1
              ? "__DISABLE__"
              : profileAuthorization.featureVersionId === null
                ? ""
                : selectedVersion || "";

        const selectedAccess = parentFeature?.accessLevel?.find(
          (accessLev) =>
            String(accessLev.id) ===
            String(profileAuthorization?.accessLevelId)
        )?.accessLevelName

        const accessValue =
          !profileAuthorization
            ? defaultAccess
            : profileAuthorization.accessLevelId === null
              ? ""
              : selectedAccess || "";

        return (
          <div
            className="flex flex-col gap-2 py-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Select
              value={
                versionValue
              }
              onValueChange={(value) =>
                handleUpdateVersion(currentFeature, row.id, role.id, value === "__CLEAR__" ? "" : value)
              }
            >
              <SelectTrigger className="h-8 text-xs w-full">
                <SelectValue placeholder="Version" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__CLEAR__">-- Select --</SelectItem>
                <SelectItem value="__DISABLE__">Disable</SelectItem>
                {currentFeature?.featureVersion?.map((version) => (
                  <SelectItem key={version.id} value={version.featureVersion}>
                    {version.featureVersion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={
                accessValue
              }
              onValueChange={(value) =>
                handleUpdateAccess(parentFeature, row.id, role.id, value === "__CLEAR__" ? "" : value)
              }
            >
              <SelectTrigger className="h-8 text-xs w-full">
                <SelectValue placeholder="Access Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__CLEAR__">-- Select --</SelectItem>
                {parentFeature?.accessLevel.map((level) => (
                  <SelectItem key={level["@id"]} value={level.accessLevelName}>
                    {level.accessLevelName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      },
      sortable: false,
    })),
  ];

  return (
    <div className="space-y-4 h-full">
      {isSaving && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
          <div className="bg-background rounded-lg p-6 flex flex-col items-center">
            <LoadingSpinner size="lg" className="mr-2" />
            <span>Saving Changes...</span>
          </div>
        </div>
      )}
      {/* No Roles Warning */}
      {roles.length === 0 && (
        <div className="p-4 border border-yellow-500/50 bg-yellow-500/10 rounded-lg">
          <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
            Please add at least one role before configuring feature access.
          </p>
        </div>
      )}

      {isFetching ? (
        <div className="mt-56">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          <DataTable
            data={tableData}
            columns={columns}
            hideSearch
            disablePagination
            addRow={{
              render: () => (
                <div className="p-4">
                  <Popover
                    open={featureDropdownOpen}
                    onOpenChange={setFeatureDropdownOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={featureDropdownOpen}
                        className="w-full justify-between h-8 text-sm"
                        disabled={roles.length === 0}
                      >
                        <span className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          {roles.length === 0
                            ? "Add roles first..."
                            : "Add feature..."}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[min(420px,calc(100vw-48px))] min-w-[320px] p-0"
                      align="start"
                    >
                      <Command>
                        <CommandInput placeholder="Search features..." />
                        <CommandList className="max-h-[240px]">
                          <CommandEmpty>No features found.</CommandEmpty>
                          <CommandGroup>
                            {availableParentFeatures?.map((feature) => (
                              <CommandItem
                                key={feature.id}
                                value={feature.name}
                                onSelect={() =>
                                  handleAddParentFeature(feature.id)
                                }
                                className="truncate py-2"
                                title={feature.name}
                              >
                                {feature.name}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              ),
            }}
          />
          {/* Action Buttons */}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/features")}
              className="w-fit ml-auto"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Feature
            </Button>
            <Button
              size="sm"
              onClick={() => handleSave()}
              className="w-fit"
              disabled={!isEdited}
            >
              <Plus className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
        </>
      )}
    </div>
  );
}