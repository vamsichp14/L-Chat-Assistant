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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";

interface KeyDialogData {
  id?: string | number;
  name?: string;
  description?: string;
  publicKey?: string;
  privateKey?: string;
  active?: boolean;
  status?: string;
  keyUID?: string;
}

interface KeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: KeyDialogData | null;
  onSave: (key: any) => void;
}

const generateKeyPair = () => {
  const randomString = (length: number) => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    let result = "";
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  return {
    publicKey: `-----BEGIN PUBLIC KEY-----\n${randomString(
      392
    )}\n-----END PUBLIC KEY-----`,
    privateKey: `-----BEGIN PRIVATE KEY-----\n${randomString(
      1704
    )}\n-----END PRIVATE KEY-----`,
  };
};

export function KeyDialog({
  open,
  onOpenChange,
  initialData,
  onSave,
}: KeyDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || initialData.description || "");
      setDescription(initialData.description || initialData.name || "");
      setPublicKey(initialData.publicKey || "");
      setPrivateKey(initialData.privateKey || "");
    } else {
      setName("");
      setDescription("");
      setPublicKey("");
      setPrivateKey("");
    }
  }, [initialData, open]);

  const handleGenerate = () => {
    const keys = generateKeyPair();
    setPublicKey(keys.publicKey);
    setPrivateKey(keys.privateKey);
  };

  const handleSave = () => {
    const nameOrDesc = name || description;
    if (!nameOrDesc.trim() || !publicKey.trim() || !privateKey.trim()) {
      toast({
        title: t("common.error"),
        description: "Name/Description and key pair are required",
        variant: "destructive",
      });
      return;
    }

    const keyDataObj = {
      name: nameOrDesc,
      description: nameOrDesc,
      publicKey,
      privateKey,
      active: initialData?.active ?? true,
      keyUID: initialData?.keyUID,
    };

    onSave(keyDataObj);
    onOpenChange(false);
    toast({
      title: t("common.save"),
      description: initialData
        ? "Key updated successfully"
        : "Key created successfully",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialData ? t("common.edit") : "Create Key"}
          </DialogTitle>
          <DialogDescription>
            {initialData ? "Edit key details" : "Create a new keypair"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter key name"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Key Pair *</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerate}
              >
                Generate Key Pair
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="publicKey">Public Key</Label>
            <Textarea
              id="publicKey"
              value={publicKey}
              onChange={(e) => setPublicKey(e.target.value)}
              placeholder="Public key will be generated"
              rows={4}
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="privateKey">Private Key</Label>
            <Textarea
              id="privateKey"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder="Private key will be generated"
              rows={8}
              className="font-mono text-xs"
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
