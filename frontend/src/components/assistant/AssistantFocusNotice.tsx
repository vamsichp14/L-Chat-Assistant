import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AssistantFocusNoticeProps {
  message: string | null;
  onDismiss: () => void;
}

/**
 * Accessible dismissible notice shown only when an assistantFocus deep link
 * references a missing, stale, invalid, or unauthorized record.
 */
export function AssistantFocusNotice({
  message,
  onDismiss,
}: AssistantFocusNoticeProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground"
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertCircle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onDismiss}
        aria-label="Dismiss notice"
        className="h-7 w-7 shrink-0"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
