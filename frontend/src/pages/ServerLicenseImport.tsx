import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileUp, Info, Loader2, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { serverLicenseApi } from "@/services/api/serverLicense";

// ─── Upload constants ──────────────────────────────────────────────────────

const ACCEPTED_FILE_TYPES = ".lic,.txt,.dat,.xml,.json";
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"] as const;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// Reads the selected file's raw text content. The license file is an
// encrypted/plain text payload supplied by KPIT — it is never JSON, so the
// content is returned exactly as read, with no parsing or transformation.
function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const rawText = event.target?.result;

      if (typeof rawText !== "string") {
        reject(new Error("Unable to read the selected file."));
        return;
      }

      // Diagnostic logging — confirms the complete, unmodified uploaded
      // file content was read before it is sent as customerLicense.
      // No trim(), replace(), case conversion, or encoding is applied here.
      console.log("File Content Length:", rawText.length);
      console.log("File Content First100:", rawText.substring(0, 100));
      console.log(
        "File Content Last100:",
        rawText.substring(rawText.length - 100)
      );

      resolve(rawText);
    };

    reader.onerror = () => {
      reject(new Error("Unable to read the selected file."));
    };

    reader.readAsText(file);
  });
}

// ─── Component ─────────────────────────────────────────────────────────────

const ServerLicenseImport = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadLicense = useMutation({
    mutationFn: async (file: File) => {
      const rawLicenseText = await readFileAsText(file);
      return serverLicenseApi.importCustomerConfig(rawLicenseText);
    },
    onSuccess: () => {
      toast({
        title: "Server license applied",
        description:
          "The server license file was uploaded and applied successfully.",
      });
      handleClearFile();
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to upload the server license file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const acceptFile = (file: File) => {
    if (file.size === 0) {
      toast({
        title: "Invalid file",
        description: "The selected file is empty.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "Invalid file",
        description: "The selected file exceeds the 10 MB size limit.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) acceptFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) acceptFile(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleApply = () => {
    if (!selectedFile) return;
    uploadLicense.mutate(selectedFile);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Upload Server License
        </h1>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileUp className="h-5 w-5 text-primary" />
            License File
          </CardTitle>
          <CardDescription className="text-black dark:text-white">
            Select a server license file to create or update your license
            configuration.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Hidden native file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileInputChange}
          />

          {!selectedFile && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Drag and drop server license file here, or click to browse"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleBrowseClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleBrowseClick();
              }}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isDragOver
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/30 hover:border-primary/60 hover:bg-muted/50"
              }`}
            >
              <Upload
                className={`h-10 w-10 ${
                  isDragOver ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  Drag &amp; drop your license file here
                </p>
                <p className="mt-0.5 text-xs text-black dark:text-white">
                  or{" "}
                  <span className="font-semibold text-primary underline-offset-2 hover:underline">
                    browse to select
                  </span>
                </p>
              </div>
            </div>
          )}

          {selectedFile && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                  <FileUp className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-medium text-foreground"
                    title={selectedFile.name}
                  >
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-black dark:text-white">
                    {formatBytes(selectedFile.size)}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-destructive"
                onClick={handleClearFile}
                disabled={uploadLicense.isPending}
                aria-label="Remove selected file"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="button"
              onClick={handleApply}
              disabled={!selectedFile || uploadLicense.isPending}
              className="gap-2"
            >
              {uploadLicense.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Applying…
                </>
              ) : (
                "Apply"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm text-black dark:text-white">
          Upload a server license file provided by KPIT to create a new
          license or update an existing license configuration.
        </p>
      </div>
    </div>
  );
};

export default ServerLicenseImport;
