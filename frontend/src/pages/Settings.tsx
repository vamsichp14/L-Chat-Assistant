import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Key, Mail, Shield, User, Server } from "lucide-react";
import { useState, useEffect } from "react";
import { SettingsKeys } from "./settings/SettingsKeys";
import { SettingsEmail } from "./settings/SettingsEmail";
import { SettingsGDPR } from "./settings/SettingsGDPR";
import { SettingsAccount } from "./settings/SettingsAccount";
import { SettingsServerConfig } from "./settings/SettingsServerConfig";
import {
  configApi,
  AppConfig,
  UpdateConfig,
  DefaultLoginConfig,
  EmailConfig,
  GdprConfig,
  KeyPair,
} from "../services/api/appConfig";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { toast } from "sonner";

const settingsNavItems = [
  { key: "keys", icon: Key, path: "keys" },
  { key: "email", icon: Mail, path: "email" },
  { key: "gdpr", icon: Shield, path: "gdpr" },
  { key: "account", icon: User, path: "account" },
  { key: "updateServerConfig", icon: Server, path: "server-config" },
];

export default function Settings() {
  const { t } = useTranslation();
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const data = await configApi.getConfig();

      // If no updateConfig exists, create default
      if (!data.updateConfig) {
        const defaultConfig: AppConfig = {
          updateConfig: {
            id: 0,
            directory: "",
            dataSubDirectory: "",
            applicationSubDirectory: "",
            repositoryType: "artifactory",
            squirrelUpdateServer: true,
          },
        };
        const createdConfig = await configApi.createConfig(defaultConfig);
        setConfig(createdConfig);
      } else {
        setConfig(data);
      }
    } catch (error) {
      console.error("Failed to load config:", error);
      toast.error("Failed to load configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleConfigUpdate = async (updates: Partial<AppConfig>) => {
    try {
      const updatedConfig = await configApi.updateConfig(updates);
      setConfig(updatedConfig);
      toast.success("Configuration updated successfully");
    } catch (error) {
      console.error("Failed to update config:", error);
      toast.error("Failed to update configuration");
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const handleKeysUpdate = async (updates: KeyPair[]) => {
    const temp: AppConfig = structuredClone(config);
    temp.keyPairs = updates;
    handleConfigUpdate(temp);
  };

  const handleGdprUpdate = async (updates: GdprConfig) => {
    const temp: AppConfig = structuredClone(config);
    temp.gdprConfig = updates;
    handleConfigUpdate(temp);
  };

  const handleEmailServerUpdate = async (updates: EmailConfig) => {
    const temp: AppConfig = structuredClone(config);
    temp.emailConfig = updates;
    handleConfigUpdate(temp);
  };

  const handleUpdateServerUpdate = async (updates: UpdateConfig) => {
    const temp: AppConfig = structuredClone(config);
    temp.updateConfig = updates;
    handleConfigUpdate(temp);
  };

  const handleAccountUpdate = async (updates: DefaultLoginConfig) => {
    const temp: AppConfig = structuredClone(config);
    temp.defaultLoginConfig = updates;
    handleConfigUpdate(temp);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          {t("settings.title")}
        </h1>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Settings Navigation */}
        <div className="col-span-3">
          <nav className="space-y-1 bg-card border border-border rounded-lg p-2">
            {settingsNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-muted"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{t(`settings.${item.key}`)}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="col-span-9">
          <div className="bg-card border border-border rounded-lg p-6">
            <Routes>
              <Route path="/" element={<Navigate to="keys" replace />} />
              <Route
                path="keys"
                element={
                  <SettingsKeys config={config} onUpdate={handleKeysUpdate} />
                }
              />
              <Route
                path="email"
                element={
                  <SettingsEmail
                    config={config}
                    onUpdate={handleEmailServerUpdate}
                  />
                }
              />
              <Route
                path="gdpr"
                element={
                  <SettingsGDPR config={config} onUpdate={handleGdprUpdate} />
                }
              />
              <Route
                path="account"
                element={
                  <SettingsAccount
                    config={config}
                    onUpdate={handleAccountUpdate}
                  />
                }
              />
              <Route
                path="server-config"
                element={
                  <SettingsServerConfig
                    config={config}
                    onUpdate={handleUpdateServerUpdate}
                  />
                }
              />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}
