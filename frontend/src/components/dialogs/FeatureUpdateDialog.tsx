import { useState, useRef, useEffect } from "react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Upload, File as FileIcon, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { featuresApi } from "@/services/api/features";
import { useAuthStore } from "@/stores/authStore";
import { Feature, RootFeatureData } from "@/models/apimodel";

interface FeatureUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stringId: string;
  featureVersion: string;
  feature: RootFeatureData;
  existingFileName?: string;
}

export function FeatureUpdateDialog({
  open,
  onOpenChange,
  stringId,
  featureVersion,
  feature,
  existingFileName: initialExistingFileName,
}: FeatureUpdateDialogProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [updateFile, setUpdateFile] = useState<File | null>(null);
  const [comments, setComments] = useState("");
  const [existingFileName, setExistingFileName] = useState<string | null>(
    initialExistingFileName || null
  );
  const [isLoadingExistingFile, setIsLoadingExistingFile] = useState(false);
  const [isDeletingExistingFile, setIsDeletingExistingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const user = useAuthStore((state) => state.user);

  const queryClient = useQueryClient();

  const updateFeature = useMutation({
    mutationFn: (feature: Feature) => {
      return featuresApi.update(feature);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  const uploadFile = useMutation({
    mutationFn: (feature: FormData) => {
      return featuresApi.uploadUpdateManagement(feature);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  const deleteUpdate = useMutation({
    mutationFn: (params: {
      type: string;
      productId: string | null;
      featureId: string;
      version: string;
      loggedInUser: string;
    }) => {
      return featuresApi.deleteUpdates(
        params.type,
        params.productId,
        params.featureId,
        params.version,
        params.loggedInUser
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  useEffect(() => {
    if (open && stringId && featureVersion) {
      fetchExistingFile();
    }
  }, [open, stringId, featureVersion, feature]);

  const fetchExistingFile = async () => {
    setIsLoadingExistingFile(true);
    try {
      if (typeof feature?.feature !== "string") {
        const matchingVersion = feature.feature.featureVersion?.find(
          (fv) => fv.featureVersion === featureVersion
        );
        setExistingFileName(matchingVersion?.updateFileReference || null);
      } else {
        setExistingFileName(null);
      }
    } catch (error) {
      console.error("Failed to fetch existing file:", error);
      setExistingFileName(null);
    }
    setIsLoadingExistingFile(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUpdateFile(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    if (!updateFile) {
      toast({
        title: "Error",
        description: "Please select an update file",
        variant: "destructive",
      });
      return;
    }

    // API call logic here
    const formData = new FormData();
    formData.append("file", updateFile);
    const jsonData = JSON.stringify({
      email: user.email,
      featureId: stringId,
      featureVersion: featureVersion,
      hardwareId: "",
    });

    formData.append("updateJsonString", jsonData);
    formData.append("type", "application")

    try {
      await uploadFile.mutateAsync(formData);

      if (typeof feature.feature !== "string") {
        const updatedFeatureVers = feature.feature.featureVersion.map(
          (featureVers) => {
            if (featureVers.featureVersion === featureVersion) {
              return {
                ...featureVers,
                size: formData.get("file")["size"],
                updateComment: comments,
                updateFileReference: formData.get("file")["name"],
                uploadUpdates: true,
                dataUpdate: false,
                systemUser: {
                  userName: user.email,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  email: user.email
                }
              };
            } else {
              return featureVers;
            }
          }
        );

        const featureUpdatePayload = {
          assignedProfiles: feature.assignedProfiles,
          ...feature.feature,
          featureVersion: updatedFeatureVers,
        };


        await updateFeature.mutateAsync(featureUpdatePayload);

        toast({
          title: "Update Uploaded",
          description: `Update file ${updateFile.name} has been uploaded successfully`,
        });

        onOpenChange(false);
        setUpdateFile(null);
        setComments('');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload update file",
        variant: "destructive",
      });
    }
  };

  const handleDeleteExisting = async () => {
    if (
      typeof feature?.feature === "string" ||
      !feature?.feature?.stringId ||
      !user
    ) {
      toast({
        title: "Error",
        description: "Cannot delete update. Missing feature or user information.",
        variant: "destructive",
      });
      return;
    }

    const isChildFeature = Boolean(feature.feature.parent);
    const type = isChildFeature ? "data" : "application";
    const productId = isChildFeature
      ?  feature.feature.parent?.stringId
      : feature.feature.stringId;
    const featureId = feature.feature.stringId;

    setIsDeletingExistingFile(true);
    try {
      await deleteUpdate.mutateAsync({
        type,
        productId,
        featureId,
        version: featureVersion,
        loggedInUser: user.email,
      });

      const updatedFeatureVers =
        feature.feature.featureVersion?.map((featureVers) => {
          if (featureVers.featureVersion === featureVersion) {
            return {
              ...featureVers,
              size: undefined,
              updateComment: undefined,
              updateFileReference: undefined,
              uploadUpdates: false,
              dataUpdate: false,
              systemUser: undefined,
            };
          }
          return featureVers;
        }) || [];

      const featureUpdatePayload = {
        assignedProfiles: feature.assignedProfiles,
        ...feature.feature,
        featureVersion: updatedFeatureVers,
      };

      try {
        await updateFeature.mutateAsync(featureUpdatePayload);
      } catch (error) {
        toast({
          title: "Warning",
          description:
            "Update deleted on server, but local feature data could not refresh.",
          variant: "default",
        });
      }

      setExistingFileName(null);
      setUpdateFile(null);
      setComments("");

      toast({
        title: "Update Deleted",
        description: "The uploaded update file has been deleted successfully.",
      });

      queryClient.setQueryData<RootFeatureData[] | undefined>(
        ["features"],
        (old) => {
          if (!old) return old;
          return old.map((f) => {
            if (typeof f.feature === "string") return f;
            if (f.feature.stringId !== featureId) return f;

            const cleanedVersions =
              f.feature.featureVersion?.map((fv) =>
                fv.featureVersion === featureVersion
                  ? {
                      ...fv,
                      size: undefined,
                      updateComment: undefined,
                      updateFileReference: undefined,
                      uploadUpdates: false,
                      dataUpdate: false,
                      systemUser: undefined,
                    }
                  : fv
              ) || [];

            return {
              ...f,
              feature: {
                ...f.feature,
                featureVersion: cleanedVersions,
              },
            };
          });
        }
      );

      setExistingFileName(null);
      setUpdateFile(null);
      setComments("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete update file",
        variant: "destructive",
      });
    } finally {
      setIsDeletingExistingFile(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Feature Update Management</DialogTitle>
          <DialogDescription>
            Upload update file for {stringId} - {featureVersion}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {isLoadingExistingFile && (
            <div className="flex items-center justify-center gap-2 py-4">
              <Loader2 className="h-4 w-4 animate-spin" />
              <p className="text-sm text-muted-foreground">
                Checking for existing file...
              </p>
            </div>
          )}

          {!isLoadingExistingFile && existingFileName && (
            <div className="rounded-lg border border-border bg-muted p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileIcon className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Current File</p>
                    <p className="text-sm text-muted-foreground">
                      {existingFileName}
                    </p>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteExisting}
                  disabled={isDeletingExistingFile}
                >
                  {isDeletingExistingFile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-1" />
                  )}
                  Delete
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="update-file">
              {existingFileName
                ? "Replace with New Update File *"
                : "Upload Update File *"}
            </Label>
            <div className="flex gap-2">
              <Input
                id="update-file"
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
              </Button>
            </div>
            {updateFile && (
              <p className="text-sm text-muted-foreground">
                Selected: {updateFile.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="comments">Update Comments</Label>
            <Textarea
              id="comments"
              placeholder="Enter update comments or release notes..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave}>{t("common.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
