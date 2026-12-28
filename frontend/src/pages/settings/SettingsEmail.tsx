import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AppConfig, EmailConfig } from "../../services/api/appConfig";

interface SettingsEmailProps {
  config: AppConfig | null;
  onUpdate: (updates: EmailConfig) => Promise<void>;
}

export const SettingsEmail = ({ config, onUpdate }: SettingsEmailProps) => {
  const { t } = useTranslation();
  const [smtpPort, setSmtpPort] = useState("");
  const [tlsEnabled, setTlsEnabled] = useState(true);
  const [authEnabled, setAuthEnabled] = useState(true);

  useEffect(() => {
    if (config?.emailConfig) {
      setSmtpPort(config.emailConfig.smtpServerPort?.toString() || "");
      setTlsEnabled(config.emailConfig.smtpServerSslTls ?? true);
      setAuthEnabled(config.emailConfig.smtpServerAuthentication ?? true);
    }
  }, [config]);
  const handleSave = async () => {
    await onUpdate({
      id: config?.emailConfig?.id || 0,
      smtpServerPort: parseInt(smtpPort) || 587,
      smtpServerAuthentication: authEnabled,
      smtpServerSslTls: tlsEnabled,
    });
  };
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          {t("settings.email")}
        </h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="smtp-port">{t("settings.smtpPort")}</Label>
            <Input
              id="smtp-port"
              type="number"
              value={smtpPort}
              onChange={(e) => setSmtpPort(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 border border-border rounded-lg">
          <div>
            <Label htmlFor="auth-toggle" className="cursor-pointer">
              {t("settings.authEnabled") || "SMTP Authentication"}
            </Label>
            <p className="text-sm text-muted-foreground mt-1">
              Enable SMTP authentication
            </p>
          </div>
          <Switch
            id="auth-toggle"
            checked={authEnabled}
            onCheckedChange={setAuthEnabled}
          />
        </div>

        <div className="flex items-center justify-between p-4 border border-border rounded-lg">
          <div>
            <Label htmlFor="tls-toggle" className="cursor-pointer">
              {t("settings.tlsEnabled")}
            </Label>
            <p className="text-sm text-muted-foreground mt-1">
              Enable TLS/SSL encryption for secure email transmission
            </p>
          </div>
          <Switch
            id="tls-toggle"
            checked={tlsEnabled}
            onCheckedChange={setTlsEnabled}
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-border">
        <Button onClick={handleSave}>{t("common.save")}</Button>
      </div>
    </div>
  );
};
