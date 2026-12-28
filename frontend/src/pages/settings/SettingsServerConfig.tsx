import { useTranslation } from "react-i18next";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { AppConfig, UpdateConfig } from "@/services/api/appConfig";

interface SettingsServerConfigProps {
  config: AppConfig | null;
  onUpdate: (updates: UpdateConfig) => Promise<void>;
}

const serverTypes = [
  { value: "artifactory", label: "Artifactory" },
  { value: "aws", label: "AWS CDN" },
  { value: "filesystem", label: "File System" },
  { value: "azure", label: "Azure CDN" },
];

export function SettingsServerConfig({
  config,
  onUpdate,
}: SettingsServerConfigProps) {
  const { t } = useTranslation();
  const [squirrelEnabled, setSquirrelEnabled] = useState(true);
  const [selectedServer, setSelectedServer] = useState("artifactory");
  const [directory, setDirectory] = useState("");
  const [dataSubDirectory, setDataSubDirectory] = useState("");
  const [applicationSubDirectory, setApplicationSubDirectory] = useState("");

  const [initialSquirrelEnabled, setInitialSquirrelEnabled] = useState(true);
  const [initialServer, setInitialServer] = useState("artifactory");
  const [initialDirectory, setInitialDirectory] = useState("");
  const [initialDataSubDirectory, setInitialDataSubDirectory] = useState("");
  const [initialApplicationSubDirectory, setInitialApplicationSubDirectory] =
    useState("");

  useEffect(() => {
    if (config?.updateConfig) {
      const enabled = config.updateConfig.squirrelUpdateServer ?? true;
      const serverType = config.updateConfig.repositoryType || "artifactory";
      const dir = config.updateConfig.directory || "";
      const dataSub = config.updateConfig.dataSubDirectory || "";
      const appSub = config.updateConfig.applicationSubDirectory || "";

      setSquirrelEnabled(enabled);
      setSelectedServer(serverType);
      setDirectory(dir);
      setDataSubDirectory(dataSub);
      setApplicationSubDirectory(appSub);

      setInitialSquirrelEnabled(enabled);
      setInitialServer(serverType);
      setInitialDirectory(dir);
      setInitialDataSubDirectory(dataSub);
      setInitialApplicationSubDirectory(appSub);
    }
  }, [config]);

  const hasChanges =
    squirrelEnabled !== initialSquirrelEnabled ||
    selectedServer !== initialServer ||
    directory !== initialDirectory ||
    dataSubDirectory !== initialDataSubDirectory ||
    applicationSubDirectory !== initialApplicationSubDirectory;

  const handleSave = async () => {
    await onUpdate({
      id: config?.updateConfig?.id || 0,
      directory: directory,
      dataSubDirectory: dataSubDirectory,
      applicationSubDirectory: applicationSubDirectory,
      repositoryType: selectedServer,
      squirrelUpdateServer: squirrelEnabled,
    });
    setInitialSquirrelEnabled(squirrelEnabled);
    setInitialServer(selectedServer);
    setInitialDirectory(directory);
    setInitialDataSubDirectory(dataSubDirectory);
    setInitialApplicationSubDirectory(applicationSubDirectory);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          Update Server Configuration
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Configure your update server settings
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label className="text-base font-medium">
            Enable Squirrel Update Server
          </Label>
          <p className="text-sm text-muted-foreground">
            Use Squirrel update server for application updates
          </p>
        </div>
        <Switch
          checked={squirrelEnabled}
          onCheckedChange={setSquirrelEnabled}
        />
      </div>

      {squirrelEnabled ? (
        <div className="space-y-2">
          <Label className="text-base font-medium">Repository Type</Label>
          <Select value={selectedServer} onValueChange={setSelectedServer}>
            <SelectTrigger>
              <SelectValue placeholder="Select repository type" />
            </SelectTrigger>
            <SelectContent>
              {serverTypes.map((server) => (
                <SelectItem key={server.value} value={server.value}>
                  {server.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="directory">Directory</Label>
            <Input
              id="directory"
              value={directory}
              onChange={(e) => setDirectory(e.target.value)}
              placeholder="Enter directory path"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dataSubDirectory">Data Sub Directory</Label>
            <Input
              id="dataSubDirectory"
              value={dataSubDirectory}
              onChange={(e) => setDataSubDirectory(e.target.value)}
              placeholder="Enter data sub directory"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="applicationSubDirectory">
              Application Sub Directory
            </Label>
            <Input
              id="applicationSubDirectory"
              value={applicationSubDirectory}
              onChange={(e) => setApplicationSubDirectory(e.target.value)}
              placeholder="Enter application sub directory"
            />
          </div>
        </div>
      )}

      <div className="pt-4">
        <Button onClick={handleSave} disabled={!hasChanges}>
          {t("common.save")}
        </Button>
      </div>
    </div>
  );
}
