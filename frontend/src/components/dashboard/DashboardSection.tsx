import type { ReactNode } from "react";
import {
  AlertCircle,
  Inbox,
  RefreshCw,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

interface DashboardSectionProps {
  title: string;
  icon?: ReactNode;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
}

export function DashboardSection({
  title,
  icon,
  description,
  children,
  action,
  loading = false,
  error = false,
  empty = false,
  emptyTitle = "No information available",
  emptyDescription = "There are no records to display.",
  onRetry,
}: DashboardSectionProps) {
  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-lg">
            {icon}
            <span>{title}</span>
          </CardTitle>

          {description && (
            <p className="text-sm text-black dark:text-white">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="shrink-0">
            {action}
          </div>
        )}
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex min-h-36 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
            <AlertCircle className="mb-3 h-8 w-8 text-destructive" />

            <p className="font-medium text-destructive">
              Unable to load this section
            </p>

            <p className="mt-1 max-w-md text-sm text-black dark:text-white">
              Other dashboard sections remain available.
            </p>

            {onRetry && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={onRetry}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry
              </Button>
            )}
          </div>
        ) : empty ? (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-6 text-center">
            <Inbox className="mb-3 h-8 w-8 text-black dark:text-white" />

            <p className="font-medium text-foreground">
              {emptyTitle}
            </p>

            <p className="mt-1 max-w-md text-sm text-black dark:text-white">
              {emptyDescription}
            </p>
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
