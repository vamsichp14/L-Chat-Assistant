import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppConfig, DefaultLoginConfig } from "../../services/api/appConfig";

interface SettingsAccountProps {
  config: AppConfig | null;
  onUpdate: (updates: DefaultLoginConfig) => Promise<void>;
}

export const SettingsAccount = ({ config, onUpdate }: SettingsAccountProps) => {
  const { t } = useTranslation();
  const [userName, setUserName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");

  useEffect(() => {
    if (config?.defaultLoginConfig) {
      setUserName(config.defaultLoginConfig.userName || "");
      setFirstName(config.defaultLoginConfig.firstName || "");
      setLastName(config.defaultLoginConfig.lastName || "");
      setEmail(config.defaultLoginConfig.email || "");
      setCompany(config.defaultLoginConfig.company || "");
      setContact(config.defaultLoginConfig.contact || "");
    }
  }, [config]);

  const handleProfileSave = async () => {
    await onUpdate({
      ...(config?.defaultLoginConfig || {}),
      userName,
      firstName,
      lastName,
      email,
      company,
      contact,
      id: config?.defaultLoginConfig?.id || 0,
      local: config?.defaultLoginConfig?.local || "",
      enabled: config?.defaultLoginConfig?.enabled ?? true,
      groups: config?.defaultLoginConfig?.groups || [],
      profiles: config?.defaultLoginConfig?.profiles || [],
      systemUserRole: config?.defaultLoginConfig?.systemUserRole || null,
      isPrivate: config?.defaultLoginConfig?.isPrivate ?? false,
      isDefault: config?.defaultLoginConfig?.isDefault ?? false,
      isCustomerConfig: config?.defaultLoginConfig?.isCustomerConfig ?? false,
      "@id": config?.defaultLoginConfig?.["@id"] || "",
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t("settings.account")}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account information
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-foreground">
          Profile Information
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="userName">Username</Label>
            <Input
              id="userName"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="mt-1"
              autoComplete="username"
            />
          </div>
          <div>
            <Label htmlFor="email">{t("users.email") || "Email"}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1"
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="firstName">
              {t("settings.firstName") || "First Name"}
            </Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1"
              autoComplete="given-name"
            />
          </div>
          <div>
            <Label htmlFor="lastName">
              {t("settings.lastName") || "Last Name"}
            </Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-1"
              autoComplete="family-name"
            />
          </div>
          <div>
            <Label htmlFor="company">
              {t("settings.company") || "Company"}
            </Label>
            <Input
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="mt-1"
              autoComplete="organization"
            />
          </div>
          <div>
            <Label htmlFor="contact">Contact</Label>
            <Input
              id="contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="mt-1"
              autoComplete="tel"
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <Button onClick={handleProfileSave}>
            {t("common.save") || "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
};
