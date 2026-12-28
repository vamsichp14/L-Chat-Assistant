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
import { toast } from "@/hooks/use-toast";
import { ProfileRole } from "@/models/apimodel";
import { v4 as uuidv4 } from "uuid";

interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: ProfileRole | null;
  onSave: (role: ProfileRole) => Promise<void>;
}

export function RoleDialog({
  open,
  onOpenChange,
  role,
  onSave,
}: RoleDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(role?.name || "");
  const [value, setValue] = useState(role?.value?.toString() || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(role?.name || "");
      setValue(role?.value?.toString() || "");
    }
  }, [open, role]);

  const handleSave = () => {
    if (!name.trim() || !value.trim()) {
      toast({
        title: t("common.error"),
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const newRole = new ProfileRole();
    newRole["@id"] = role ? role["@id"] : uuidv4();
    newRole.id = role ? role.id : 0; // id will be set by backend for new roles
    newRole.name = name;
    newRole.value = parseInt(value) || 0;
    newRole.productProfileId = role?.productProfileId || 0;
    setSaving(true);
    onSave(newRole)
      .then(
        () => {
          toast({
            title: t("common.save"),
            description: role
              ? `Role ${newRole.name} updated successfully`
              : `Role ${newRole.name} created successfully`,
          });
        },
        () => {
          toast({
            title: t("common.error"),
            description: `Failed to save role ${newRole.name}`,
            variant: "destructive",
          });
        }
      )
      .finally(() => {
        setSaving(false);
        onOpenChange(false);
      });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] bg-card">
        <DialogHeader>
          <DialogTitle>
            {role ? t("common.edit") : t("common.add")} Role
          </DialogTitle>
          <DialogDescription>
            {role ? "Edit role details" : "Add a new role to this profile"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Role Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter role name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="value">Value (Priority) *</Label>
            <Input
              id="value"
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter role value"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {t(saving ? "common.saving" : "common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
