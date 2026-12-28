import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { Eye, EyeOff, Trash2, RotateCw, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KeyDialog } from "@/components/dialogs/KeyDialog";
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
import { AppConfig, KeyPair } from "../../services/api/appConfig";
import { v4 } from "uuid";

interface SettingsKeysProps {
  config: AppConfig | null;
  onUpdate: (updates: KeyPair[]) => Promise<void>;
}

export const SettingsKeys = ({ config, onUpdate }: SettingsKeysProps) => {
  const { t } = useTranslation();
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<KeyPair | null>(null);
  const [deleteKeyId, setDeleteKeyId] = useState<number | null>(null);
  const [rotateKeyId, setRotateKeyId] = useState<number | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState<Record<number, boolean>>(
    {}
  );
  const [keys, setKeys] = useState<KeyPair[]>([]);

  useEffect(() => {
    if (config?.keyPairs) {
      setKeys(config.keyPairs);
    }
  }, [config]);

  const handleCreate = () => {
    setEditingKey(null);
    setKeyDialogOpen(true);
  };

  const handleEdit = (key: KeyPair) => {
    setEditingKey(key);
    setKeyDialogOpen(true);
  };

  const handleSave = async (keyData: Partial<KeyPair>) => {
    let updatedKeys: KeyPair[];

    if (editingKey) {
      updatedKeys = keys.map((k) =>
        k.id === editingKey.id ? { ...k, ...keyData } : k
      );
    } else {
      const newKey: KeyPair = {
        id: null,
        name: keyData.name || "",
        publicKey: keyData.publicKey || "",
        privateKey: keyData.privateKey || "",
        active: keyData.active ?? true,
        keyUID: keyData.keyUID || `key-${Date.now()}`,
        "@id": v4(),
      };
      updatedKeys = [...keys, newKey];
    }

    await onUpdate(updatedKeys);
    setKeys(updatedKeys);
    setKeyDialogOpen(false);
  };

  const handleDelete = async () => {
    if (deleteKeyId === null) return;
    const updatedKeys = keys.filter((k) => k.id !== deleteKeyId);
    await onUpdate(updatedKeys);
    setKeys(updatedKeys);
    setDeleteKeyId(null);
  };

  const handleRotate = async () => {
    if (rotateKeyId === null) return;
    const updatedKeys = keys.map((k) =>
      k.id === rotateKeyId
        ? {
            ...k,
            publicKey: `rotated-public-${Date.now()}`,
            privateKey: `rotated-private-${Date.now()}`,
            keyUID: `rotated-${Date.now()}`,
          }
        : k
    );
    await onUpdate(updatedKeys);
    setKeys(updatedKeys);
    setRotateKeyId(null);
  };

  const togglePrivateKeyVisibility = (keyId: number) => {
    setShowPrivateKey((prev) => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">
            {t("settings.keys")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your API keys and credentials
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          {t("settings.addKey") || "Add Key"}
        </Button>
      </div>

      <div className="space-y-4">
        {keys.map((key) => (
          <Card key={key.id} className="p-4">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg text-foreground">
                  {key.name}
                </h3>
                <Badge
                  variant={key.active ? "default" : "secondary"}
                  className="mt-2"
                >
                  {key.active
                    ? t("common.active") || "Active"
                    : t("common.inactive") || "Inactive"}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRotateKeyId(key.id)}
                >
                  <RotateCw className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(key)}
                >
                  {t("common.edit") || "Edit"}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteKeyId(key.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">Key ID: </span>
                <code className="bg-muted px-2 py-1 rounded">{key.keyUID}</code>
              </div>
              <div>
                <span className="text-muted-foreground">Public Key: </span>
                <code className="bg-muted px-2 py-1 rounded text-xs">
                  {key.publicKey.substring(0, 50)}...
                </code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Private Key: </span>
                <code className="bg-muted px-2 py-1 rounded text-xs flex-1">
                  {showPrivateKey[key.id]
                    ? key.privateKey
                    : "••••••••••••••••••••"}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => togglePrivateKeyVisibility(key.id)}
                >
                  {showPrivateKey[key.id] ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <KeyDialog
        open={keyDialogOpen}
        onOpenChange={setKeyDialogOpen}
        onSave={handleSave}
        initialData={editingKey || undefined}
      />

      <AlertDialog
        open={deleteKeyId !== null}
        onOpenChange={() => setDeleteKeyId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Key?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              key.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("common.cancel") || "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              {t("common.delete") || "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={rotateKeyId !== null}
        onOpenChange={() => setRotateKeyId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rotate Key?</AlertDialogTitle>
            <AlertDialogDescription>
              This will generate a new key value. The old value will no longer
              work.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("common.cancel") || "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleRotate}>Rotate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
