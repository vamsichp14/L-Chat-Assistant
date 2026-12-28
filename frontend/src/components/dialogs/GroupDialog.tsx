import { useState, useEffect } from "react";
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
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { toast } from "@/hooks/use-toast";
import { Group } from "@/models/usermodel";

interface GroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group?: Group | null;
  parent?: Group | null;
  onSave: (group: Partial<Group>, parent?: Group | null) => Promise<void>;
  loading?: boolean;
}

export function GroupDialog({
  open,
  onOpenChange,
  group,
  parent,
  onSave,
  loading = false,
}: GroupDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(group?.name || "");
  const [comment, setComment] = useState(group?.comment || "");

  // Reset form when dialog opens/closes or group changes
  useEffect(() => {
    setName(group?.name || "");
    setComment(group?.comment || "");
  }, [group, open]);

  const handleSave = () => {
    if (!name.trim()) {
      toast({
        title: t("common.error"),
        description: "Group name is required",
        variant: "destructive",
      });
      return;
    }

    const updateGroup = {
      "@id": group?.["@id"] || "",
      id: group?.id || undefined,
      name: name,
      comment: comment,
      parent: parent,
      children: group?.children || [],
      floatingLicenseConfigs: group?.floatingLicenseConfigs || [],
      enabled: group?.enabled || true,
      isCustomerConfig: group?.isCustomerConfig || false,
    };
    onSave(updateGroup, parent);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] bg-card">
        <DialogHeader>
          <DialogTitle>
            {group
              ? t("common.edit")
              : parent
              ? t("groups.addSubgroup")
              : t("groups.addGroup")}
          </DialogTitle>
          <DialogDescription className="text-black dark:text-white">
            {group
              ? "Edit group name"
              : parent
              ? "Add a subgroup"
              : "Add a new group"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Group Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter group name"
              disabled={loading}
              className="placeholder:text-black dark:placeholder:text-white"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="comment">Comment</Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Enter group comment (optional)"
              disabled={loading}
              rows={3}
              className="placeholder:text-black dark:placeholder:text-white"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              t("common.save")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
