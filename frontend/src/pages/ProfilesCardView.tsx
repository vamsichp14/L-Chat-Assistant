import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit, Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AssociateFeatureDto, profilesApi } from "@/services/api/profiles";
import { ProfileDialog } from "@/components/dialogs/ProfileDialog";
import { RoleDialog } from "@/components/dialogs/RoleDialog";
import { FeatureAccessMatrix } from "@/components/common/FeatureAccessMatrix";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Profile, ProfileRole } from "@/models/apimodel";
import { MockedRole } from "@/stores/dataStore";
import { useProfiles } from "@/hooks/useProfiles";
import { useSearchParams } from "react-router-dom";

export default function ProfilesCardView() {
  const { t } = useTranslation();
  const [searchValue, setSearchValue] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [sortBy, setSortBy] = useState<
    | "name"
    | "assignedLicenseCount"
    | "assignedFloatingLicenseCount"
    | "assignedUserCount"
  >("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [selectedProfileForRole, setSelectedProfileForRole] =
    useState<Profile | null>(null);
  const [deleteProfileId, setDeleteProfileId] = useState<
    number | string | null
  >(null);
  const [deleteRoleId, setDeleteRoleId] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize search value from URL parameter
  useEffect(() => {
    const nameParam = searchParams.get("name");
    if (nameParam) {
      setSearchValue(nameParam);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const queryClient = useQueryClient();
  const createProfileMutation = useMutation({
    mutationFn: (newProfile: Omit<Profile, "id">) =>
      profilesApi.create(newProfile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
  const editProfileMutation = useMutation({
    mutationFn: (newProfile: Omit<Profile, "id">) =>
      profilesApi.update(newProfile.productProfile.id.toString(), newProfile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
  const deleteProfileMutation = useMutation({
    mutationFn: (idToDelete: number | string) =>
      profilesApi.delete(idToDelete.toString()),
    onSuccess: (_data, idToDelete) => {
      // Remove the deleted profile from cache without refetching,
      // so the UI stays stable and only the deleted card disappears.
      const cache = queryClient.getQueryCache();
      cache.findAll({ queryKey: ["profiles"] }).forEach((query) => {
        queryClient.setQueryData(
          query.queryKey,
          (oldData: Profile[] | undefined) => {
            if (!oldData) return oldData;
            return oldData.filter(
              (p) =>
                String(p.productProfile.uuid) !== String(idToDelete) &&
                String(p.productProfile.id) !== String(idToDelete)
            );
          }
        );
      });
    },
  });
  const createProfileRoleMutation = useMutation({
    mutationFn: (newProfile: Omit<ProfileRole, "id">) =>
      profilesApi.createRole(newProfile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
  const updateProfileRoleMutation = useMutation({
    mutationFn: (updatedRole: Omit<ProfileRole, "id">) =>
      profilesApi.updateRole(updatedRole["@id"], updatedRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
  const deleteProfileRoleMutation = useMutation({
    mutationFn: (idToDelete: number) =>
      profilesApi.deleteRole(idToDelete.toString()),
    onSuccess: () => {
      //TODO: Invalidate and load only the relevant profile instead of the full list.
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });
  const createProfileFeatureAssociationMutation = useMutation({
    mutationFn: (associateFeature: Omit<AssociateFeatureDto, "id">) =>
      profilesApi.associateFeature(associateFeature),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
    },
  });

  // Fetch profiles with TanStack Query
  const {
    data: profilesData,
    isLoading,
    isFetching,
  } = useProfiles({
    pageNumber,
    pageSize,
  });

  // Client-side filtering and sorting for instant feedback
  const filteredAndSortedProfiles = useMemo(() => {
    let profiles = profilesData || [];

    // Always filter client-side for instant feedback while typing
    if (searchValue && searchValue.trim()) {
      profiles = profiles.filter((profile) =>
        profile.productProfile.name
          .toLowerCase()
          .includes(searchValue.trim().toLowerCase())
      );
    }
    // Sort the profiles
    profiles = [...profiles].sort((a, b) => {
      let aValue = sortBy === "name" ? a.productProfile.name : a[sortBy];
      let bValue = sortBy === "name" ? b.productProfile.name : b[sortBy];

      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = (bValue as string).toLowerCase();
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return profiles;
  }, [profilesData, searchValue, sortBy, sortOrder]);

  const handleCreateProfile = () => {
    setEditingProfile(null);
    setProfileDialogOpen(true);
  };

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setProfileDialogOpen(true);
  };

  const handleSaveProfile = (profile: Profile): Promise<Profile> => {
    if (editingProfile) {
      return editProfileMutation.mutateAsync(profile).finally(() => {
        //setProfileDialogOpen(false);
      });
    } else {
      return createProfileMutation.mutateAsync(profile).finally(() => {
        //setProfileDialogOpen(false);
      });
    }
  };

  const handleDeleteProfile = () => {
    if (deleteProfileId) {
      deleteProfileMutation
        .mutateAsync(deleteProfileId)
        .then(
          (success) => {},
          (error) => {}
        )
        .finally(() => {
          setDeleteProfileId(null);
        });
    }
  };

  const handleOpenSheet = (profile: Profile, tab: string = "overview") => {
    profile.productProfile.profileRoles = profile.productProfile
      ? profile.productProfile.profileRoles
      : [];
    setSelectedProfile(profile);
    setActiveTab(tab);
    setSheetOpen(true);
  };

  const handleAddRole = (profileId: number) => {
    const profile = filteredAndSortedProfiles.find(
      (p) => p.productProfile.id === profileId
    );
    if (profile) {
      profile.productProfile.profileRoles = profile.productProfile
        ? profile.productProfile.profileRoles
        : [];
      setSelectedProfileForRole(profile);
      setEditingRole(null);
      setRoleDialogOpen(true);
    }
  };

  const handleEditRole = (profileId: number, role: any) => {
    const profile = filteredAndSortedProfiles.find(
      (p) => p.productProfile.id === profileId
    );
    if (profile) {
      profile.productProfile.profileRoles = profile.productProfile
        ? profile.productProfile.profileRoles
        : [];
      setSelectedProfileForRole(profile);
      setEditingRole(role);
      setRoleDialogOpen(true);
    }
  };

  const handleSaveRole = (role: ProfileRole): Promise<void> => {
    if (!selectedProfileForRole) return;

    role.productProfileId = selectedProfileForRole.productProfile.id;
    let createOrUpdateRole: Promise<ProfileRole>;
    let updatedRoles;
    if (editingRole) {
      updatedRoles = selectedProfileForRole?.productProfile.profileRoles.map(
        (r) => (r.id === role.id ? role : r)
      );
      createOrUpdateRole = updateProfileRoleMutation.mutateAsync(role);
    } else {
      createOrUpdateRole = createProfileRoleMutation.mutateAsync(role);
    }
    return createOrUpdateRole.then((data) => {
      // if a new role is added, it should be added in the list with the returned data from backend
      if (!editingRole) {
        updatedRoles =
          selectedProfileForRole?.productProfile.profileRoles.concat(data);
      }
      // Update selected profile if it's open in the sheet
      if (
        selectedProfile?.productProfile?.id ===
        selectedProfileForRole.productProfile.id
      ) {
        setSelectedProfile({
          ...selectedProfileForRole,
          productProfile: {
            ...selectedProfileForRole.productProfile,
            profileRoles: updatedRoles,
          },
        });
      }
    });
  };

  const handleDeleteRole = () => {
    if (!selectedProfileForRole || !deleteRoleId) return;

    deleteProfileRoleMutation.mutateAsync(deleteRoleId).finally(() => {
      const updatedRoles =
        selectedProfileForRole?.productProfile.profileRoles.filter(
          (r) => r.id !== deleteRoleId
        );

      if (
        selectedProfile?.productProfile?.id ===
        selectedProfileForRole.productProfile.id
      ) {
        setSelectedProfile({
          ...selectedProfileForRole,
          productProfile: {
            ...selectedProfileForRole.productProfile,
            profileRoles: updatedRoles,
          },
        });
      }
    });
    setDeleteRoleId(null);
  };

  const handleFeatureAccessUpdate = (
    profileId: number,
    featureAccess: any[]
  ): Promise<void> => {
    // Update selected profile if it's open in the sheet
    //TODO: Check the flow for updating feature access on backend
    if (selectedProfile?.productProfile?.id === profileId) {
      const newFeatures = featureAccess.filter((newFeature) => {
        return !selectedProfile?.productProfile?.features.find(
          (existingFeature) => existingFeature?.id === newFeature.id
        );
      });
      const createProfileAssociationPromises = newFeatures.map((feature) => {
        return createProfileFeatureAssociationMutation.mutateAsync({
          profileId: profileId,
          featureId: feature.id,
          "@id": "",
        });
      });
      return Promise.all(createProfileAssociationPromises).then(() => {});
    }
  };

  function convertToMockedRoles(roles: ProfileRole[]): MockedRole[] {
    return roles.map((role) => {
      return { id: role.id.toString(), name: role.name, value: role.value };
    });
  }

  const isTableLoading = isLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("profiles.title")}
          </h1>
        </div>
        <Button onClick={handleCreateProfile}>
          <Plus className="h-4 w-4 mr-2" />
          {t("profiles.createProfile")}
        </Button>
      </div>

      {/* Filters and Sorting */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder={t("common.search")}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            disabled={isTableLoading}
            className="max-w-md"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={sortBy}
            onValueChange={(value: any) => setSortBy(value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">{t("common.name")}</SelectItem>
              <SelectItem value="assignedLicenseCount">
                {t("profiles.userLicenses")}
              </SelectItem>
              <SelectItem value="assignedFloatingLicenseCount">
                {t("profiles.floatingLicenses")}
              </SelectItem>
              <SelectItem value="assignedUserCount">
                {t("profiles.assignedUsers")}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={sortOrder}
            onValueChange={(value: any) => setSortOrder(value)}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">{t("common.ascending")}</SelectItem>
              <SelectItem value="desc">{t("common.descending")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Cards Grid */}
      {isTableLoading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedProfiles
            .filter((profile) => profile?.productProfile.id)
            .map((profile) => (
              <Card
                key={profile?.productProfile?.id}
                className="overflow-hidden hover:shadow-lg transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-1">
                        {profile?.productProfile.name}
                      </CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditProfile(profile)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setDeleteProfileId(
                            profile?.productProfile?.uuid ||
                              profile?.productProfile?.id
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {profile?.assignedLicenseCount || 0}
                      </div>
                      <div className="text-xs text-black dark:text-white">
                        {t("profiles.userLicenses")}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-black dark:text-white">
                        {profile?.assignedFloatingLicenseCount || 0}
                      </div>
                      <div className="text-xs text-black dark:text-white">
                        {t("profiles.floating")}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {profile?.assignedUserCount || 0}
                      </div>
                      <div className="text-xs text-black dark:text-white">
                        {t("profiles.assigned")}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-sm text-black dark:text-white">
                      <Shield className="h-4 w-4" />
                      <span>
                        {profile?.productProfile?.profileRoles?.length}{" "}
                        {t("profiles.roles")}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {profile?.productProfile?.profileRoles
                        ?.slice(0, 2)
                        .map((role) => (
                          <Badge
                            key={role.id}
                            variant="secondary"
                            className="text-xs"
                          >
                            {role.name}
                          </Badge>
                        ))}
                      {profile?.productProfile?.profileRoles?.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{profile?.productProfile?.profileRoles?.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleOpenSheet(profile)}
                    variant="default"
                    size="sm"
                    className="w-full"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    {t("common.manage")}
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Sheet for Profile Management */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-[70%] p-0">
          {selectedProfile && (
            <div className="h-full flex flex-col">
              <div className="px-6 pt-6 shrink-0">
                <SheetHeader>
                  <SheetTitle>{selectedProfile.productProfile.name}</SheetTitle>
                  <SheetDescription>
                    {selectedProfile.productProfile.description ||
                      t("profiles.noDescription")}
                  </SheetDescription>
                </SheetHeader>
              </div>

              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="flex flex-col flex-1 min-h-0"
              >
                <div className="sticky top-0 z-50 bg-background px-6 py-4 border-b shrink-0">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="overview">
                      {t("profiles.overview")}
                    </TabsTrigger>
                    <TabsTrigger value="roles">{t("profiles.roles")}</TabsTrigger>
                    <TabsTrigger value="features">
                      {t("profiles.features")}
                    </TabsTrigger>
                  </TabsList>
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-6">
                  <TabsContent value="overview" className="space-y-4 mt-4">
                    <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary">
                          {selectedProfile.assignedSystemUsers || 0}
                        </div>
                        <div className="text-sm text-black dark:text-white">
                          {t("profiles.userLicenses")}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-black dark:text-white">
                          {selectedProfile.assignedFloatingLicenseCount || 0}
                        </div>
                        <div className="text-sm text-black dark:text-white">
                          {t("profiles.floating")}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold">
                          {selectedProfile.assignedUserCount || 0}
                        </div>
                        <div className="text-sm text-black dark:text-white">
                          {t("profiles.assigned")}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">
                        {t("profiles.profileDetails")}
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-black dark:text-white">
                            {t("common.name")}
                          </span>
                          <span className="font-medium">
                            {selectedProfile.productProfile.name}
                          </span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-black dark:text-white">
                            {t("common.description")}
                          </span>
                          <span className="font-medium">
                            {selectedProfile.productProfile.description || "-"}
                          </span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span className="text-black dark:text-white">
                            {t("profiles.totalRoles")}
                          </span>
                          <span className="font-medium">
                            {selectedProfile.productProfile.profileRoles?.length}
                          </span>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="roles" className="space-y-4 mt-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">{t("profiles.manageRoles")}</h4>
                      <Button
                        onClick={() =>
                          handleAddRole(selectedProfile.productProfile.id)
                        }
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        {t("profiles.addRole")}
                      </Button>
                    </div>

<div className="space-y-2">
                      {selectedProfile.productProfile.profileRoles?.length ===
                        0 ? (
                        <div className="text-center py-8 text-black dark:text-white">
                          {t("profiles.noRoles")}
                        </div>
                      ) : (
                        selectedProfile.productProfile.profileRoles?.map(
                          (role) => (
                            <div
                              key={role.id}
                              className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                            >
                              <div className="flex-1">
                                <div className="font-medium">{role.name}</div>
                                <div className="text-sm text-black dark:text-white">
                                  {t("profiles.roleValue")}: {role.value}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    handleEditRole(
                                      selectedProfile.productProfile.id,
                                      role
                                    )
                                  }
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedProfileForRole(selectedProfile);
                                    setDeleteRoleId(role.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          )
                        )
                      )}
                    </div>
                  </TabsContent>
                  <TabsContent value="features" className="mt-4">
                    <FeatureAccessMatrix
                      profileId={String(selectedProfile.productProfile.id)}
                      roles={convertToMockedRoles(
                        selectedProfile.productProfile.profileRoles
                      )}
                      featureAccess={selectedProfile.productProfile.features}
                      profileAuthorizations={
                        selectedProfile.productProfile.profileAuthorizations
                      }
                      onUpdate={(updatedAccess) => {
                        handleFeatureAccessUpdate(
                          selectedProfile.productProfile.id,
                          updatedAccess
                        );
                      }}
                      onSaveSuccess={() => setSheetOpen(false)}
                    />
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Dialogs */}
      <ProfileDialog
        open={profileDialogOpen}
        onOpenChange={setProfileDialogOpen}
        profile={editingProfile || undefined}
        onSave={handleSaveProfile}
      />

      <RoleDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        role={editingRole}
        onSave={handleSaveRole}
      />

      <AlertDialog
        open={!!deleteProfileId}
        onOpenChange={() => setDeleteProfileId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("common.areYouSure")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("profiles.deleteConfirmation")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProfile}>
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deleteRoleId}
        onOpenChange={() => setDeleteRoleId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("common.areYouSure")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("profiles.deleteRoleConfirmation")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRole}>
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
