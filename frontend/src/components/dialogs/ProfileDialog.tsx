import { useEffect, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { ProductProfile, Profile } from "@/models/apimodel";
interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile?: Profile | null;
  onSave: (profile: Partial<Profile>) => Promise<Profile>;
}

export function ProfileDialog({
  open,
  onOpenChange,
  profile,
  onSave,
}: ProfileDialogProps) {
  const updatedProfile = profile ? profile : new Profile();
  updatedProfile.productProfile = updatedProfile.productProfile
    ? updatedProfile.productProfile
    : new ProductProfile();

  const { t } = useTranslation();
  const [name, setName] = useState(updatedProfile?.productProfile?.name ?? "");
  const [description, setDescription] = useState(
    updatedProfile?.productProfile?.description ?? ""
  );
  const [buttonLoading, setButtonLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setName(updatedProfile?.productProfile?.name ?? "");
      setDescription(updatedProfile?.productProfile?.description ?? "");
    }
  }, [open, profile]);

  const MAX_DESCRIPTION_LENGTH = 1000;

  const handleSave = () => {
    if (!name.trim()) {
      toast({
        title: t("common.error"),
        description: "Profile name is required",
        variant: "destructive",
      });
      return;
    }
    setButtonLoading(true);

    updatedProfile.productProfile.name = name;
    updatedProfile.productProfile.description = description;
    // Call onSave prop with the updated profile
    onSave(updatedProfile).then(
      (value) => {
        toast({
          title: t("common.save"),
          description: profile
            ? "Profile updated successfully"
            : "Profile created successfully",
        });
        // close the dialog once saved succesfully.
        onOpenChange(false);
      },
      (error) => {
        console.error("Failed to save profile", error);
        toast({
          title: t("common.error"),
          description: "Failed to save profile",
          variant: "destructive",
        });
      }
    );
    setButtonLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-card">
        <DialogHeader>
          <DialogTitle>
            {profile ? t("common.edit") : t("profiles.createProfile")}
          </DialogTitle>
          <DialogDescription>
            {profile ? "Edit profile details" : "Create a new profile"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Profile Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter profile name"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">Description</Label>
              <span
                className={`text-sm ${description.length >= MAX_DESCRIPTION_LENGTH
                  ? "text-red-500"
                  : "text-muted-foreground"
                  }`}
              >
                {description.length} / {MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter profile description"
              maxLength={MAX_DESCRIPTION_LENGTH}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} disabled={buttonLoading}>
            {" "}
            {buttonLoading ? t("common.saving") : t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
