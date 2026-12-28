import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Upload, Download, Trash2, FileText, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AppConfig, GdprConfig } from "../../services/api/appConfig";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SettingsGDPRProps {
  config: AppConfig | null;
  onUpdate: (updates: GdprConfig) => Promise<void>;
}

export const SettingsGDPR = ({ config, onUpdate }: SettingsGDPRProps) => {
  const { t } = useTranslation();
  const [gdprEnabled, setGdprEnabled] = useState(false);
  const [gdprContent, setGdprContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (config?.gdprConfig) {
      setGdprEnabled(config.gdprConfig.gdprComplianceRequired || false);
      setGdprContent(config.gdprConfig.gdprLicense || "");
      if (config.gdprConfig.gdprLicense) {
        setFileName("GDPR_Compliance_Document.txt");
      }
    }
  }, [config]);

  const handleEnableChange = async (enabled: boolean) => {
    setGdprEnabled(enabled);
    await onUpdate({
      id: config?.gdprConfig?.id || 0,
      gdprLicense: gdprContent,
      gdprComplianceRequired: enabled,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      try {
        const content = await selectedFile.text();
        setGdprContent(content);
        setFileName(selectedFile.name);

        await onUpdate({
          id: config?.gdprConfig?.id || 0,
          gdprLicense: content,
          gdprComplianceRequired: gdprEnabled,
        });

        toast.success("File uploaded successfully");
      } catch (error) {
        toast.error("Failed to read file");
      }
    }
  };

  const handleDownload = () => {
    if (!gdprContent) {
      toast.error("No document to download");
      return;
    }

    const blob = new Blob([gdprContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "GDPR_Document.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Document downloaded");
  };

  const handleRemove = async () => {
    setGdprContent("");
    setFileName("");
    await onUpdate({
      id: config?.gdprConfig?.id || 0,
      gdprLicense: "",
      gdprComplianceRequired: gdprEnabled,
    });
    toast.success("Document removed");
  };

  const handleView = () => {
    if (!gdprContent) {
      toast.error("No document to view");
      return;
    }
    setViewDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">
          {t("settings.gdpr")}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Upload and manage your organization's GDPR compliance document
        </p>
      </div>

      <div className="flex items-center justify-between p-4 border border-border rounded-lg">
        <div>
          <Label
            htmlFor="gdpr-toggle"
            className="cursor-pointer text-base font-medium"
          >
            Enable GDPR Compliance
          </Label>
          <p className="text-sm text-muted-foreground mt-1">
            Require GDPR compliance document for your application
          </p>
        </div>
        <Switch
          id="gdpr-toggle"
          checked={gdprEnabled}
          onCheckedChange={handleEnableChange}
        />
      </div>

      {gdprEnabled && (
        <>
          {gdprContent ? (
            <div className="border border-border rounded-lg p-6">
              <div className="flex items-start gap-4 flex-col sm:flex-row">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground break-words">
                    {fileName}
                  </h3>
                  <div className="mt-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">Size:</span>{" "}
                      {(gdprContent.length / 1024).toFixed(2)} KB
                    </div>
                    <div>
                      <span className="font-medium">Status:</span> Active
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <Button variant="outline" size="sm" onClick={handleView}>
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload}>
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    Replace
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={handleRemove}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-border rounded-lg p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    No GDPR document uploaded
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Upload a text document containing your GDPR policy
                  </p>
                </div>
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  {t("settings.uploadFile") || "Upload File"}
                </Button>
              </div>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.pdf,.doc,.docx"
            className="hidden"
            onChange={handleFileUpload}
          />
        </>
      )}

      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>GDPR Compliance Document</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[60vh] p-4 bg-muted rounded-lg">
            <pre className="whitespace-pre-wrap text-sm">{gdprContent}</pre>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
