import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send, Trash2, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuthStore } from "@/stores/authStore";
import { assistantApi, type AssistantSummaryResponse } from "@/services/api/assistant";
import { useAssistantSummary } from "@/hooks/useAssistantSummary";
import {
  canRoleAccessIntent,
  getSupportedIntentsForRoles,
  matchIntentWithParams,
  type AssistantIntentParams,
} from "./intentMatcher";
import {
  formatAssistantError,
  formatAssistantResponse,
  formatGroupUsersResponse,
  formatLicenseListResponse,
  formatNamedListResponse,
  formatUserStatusResponse,
  type AssistantMetricRow,
  type FormattedAssistantResult,
} from "./responseFormatter";
import { buildAssistantDeepLink } from "./deepLinks";
import type { AssistantIntent } from "./intentCatalog";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  title?: string;
  metrics?: AssistantMetricRow[];
  generatedAt?: string | null;
  route?: string;
  routeLabel?: string;
  isError?: boolean;
  suggestions?: string[];
}

function createWelcomeMessage(sampleQuestions: string[]): ChatMessage {
  return {
    id: "welcome",
    sender: "assistant",
    title: "LIMAS Assistant",
    text: "Ask a read-only question about current LIMAS counts, or choose a suggested question below.",
    suggestions: sampleQuestions,
  };
}

/**
 * Floating bottom-right LIMAS 3.0 Assistant widget.
 *
 * - Read-only: dispatches only approved GET /limas/api/assistant/summary intents.
 * - Zero AI API key: uses deterministic intent/alias matching.
 * - Privacy-safe: keeps conversation history strictly in React memory only.
 * - Accessible: uses Radix Sheet with aria-labels, keyboard support, Escape
 *   handling, and focus management.
 */
export const AssistantWidget = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const roles = useAuthStore((state) => state.roles);
  const currentUserId = useAuthStore((state) => state.user?.id ?? "");
  const { refetch } = useAssistantSummary();

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const supportedIntents = useMemo(
    () => getSupportedIntentsForRoles(roles),
    [roles]
  );

  const sampleQuestions = useMemo(
    () => supportedIntents.map((intent) => intent.sampleQuestion),
    [supportedIntents]
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(sampleQuestions),
  ]);

  const sessionKey = `${currentUserId}|${roles.slice().sort().join(",")}`;
  const prevSessionKeyRef = useRef<string>(sessionKey);

  // Clear in-memory transcript and assistant query cache on logout or user/role change
  useEffect(() => {
    if (prevSessionKeyRef.current !== sessionKey) {
      prevSessionKeyRef.current = sessionKey;
      queryClient.removeQueries({ queryKey: ["assistant"] });
      setMessages([createWelcomeMessage(sampleQuestions)]);
    }
  }, [queryClient, sampleQuestions, sessionKey]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSubmitting]);

  const appendMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const fetchSummaryWithCache = useCallback(async (): Promise<AssistantSummaryResponse> => {
    const rolesKey = roles.slice().sort().join(",");
    const queryKey = ["assistant", "summary", rolesKey] as const;

    const cachedState = queryClient.getQueryState<AssistantSummaryResponse>(queryKey);
    const isFresh =
      cachedState?.data !== undefined &&
      Date.now() - cachedState.dataUpdatedAt < 30_000;

    if (isFresh && cachedState.data) {
      return cachedState.data;
    }

    const result = await refetch();
    if (result.error) {
      throw result.error;
    }

    if (result.data) {
      return result.data;
    }

    return assistantApi.getSummary();
  }, [queryClient, refetch, roles]);

  const executeIntent = useCallback(
    async (
      intent: AssistantIntent,
      params: AssistantIntentParams
    ): Promise<FormattedAssistantResult & { route?: string; routeLabel?: string }> => {
      switch (intent.id) {
        case "USER_GROUP_COUNT":
        case "USER_GROUP_LIST": {
          const data = await assistantApi.getUserGroups(params.username ?? "");
          const link = buildAssistantDeepLink(intent.id, data.resourceId, roles);
          return {
            ...formatNamedListResponse(intent, data),
            route: link?.url,
            routeLabel: link?.label,
          };
        }
        case "USER_PROFILE_LIST": {
          const data = await assistantApi.getUserProfiles(params.username ?? "");
          const link = buildAssistantDeepLink(intent.id, data.resourceId, roles);
          return {
            ...formatNamedListResponse(intent, data),
            route: link?.url,
            routeLabel: link?.label,
          };
        }
        case "USER_STATUS": {
          const data = await assistantApi.getUserStatus(params.username ?? "");
          const link = buildAssistantDeepLink(intent.id, data.resourceId, roles);
          return {
            ...formatUserStatusResponse(data),
            route: link?.url,
            routeLabel: link?.label,
          };
        }
        case "USER_LICENSE_LIST": {
          const data = await assistantApi.getUserLicenses(params.username ?? "");
          const link = buildAssistantDeepLink(intent.id, data.resourceId, roles);
          return {
            ...formatLicenseListResponse(intent, data),
            route: link?.url,
            routeLabel: link?.label,
          };
        }
        case "USER_LICENSE_EXPIRY": {
          const data = await assistantApi.getUserLicenseExpiry(
            params.username ?? ""
          );
          const link = buildAssistantDeepLink(intent.id, data.resourceId, roles);
          return {
            ...formatLicenseListResponse(intent, data),
            route: link?.url,
            routeLabel: link?.label,
          };
        }
        case "EXPIRING_LICENSE_LIST": {
          const data = await assistantApi.getExpiringLicenses(
            params.from ?? "",
            params.to ?? ""
          );
          return {
            ...formatLicenseListResponse(intent, data),
            route: intent.route,
            routeLabel: intent.routeLabel,
          };
        }
        case "GROUP_USER_COUNT":
        case "GROUP_USER_LIST": {
          const data = await assistantApi.getGroupUsers(params.groupName ?? "");
          const link = buildAssistantDeepLink(intent.id, data.resourceId, roles);
          return {
            ...formatGroupUsersResponse(intent, data),
            route: link?.url,
            routeLabel: link?.label,
          };
        }
        default: {
          const summary = await fetchSummaryWithCache();
          return {
            ...formatAssistantResponse(intent, summary),
            route: intent.route,
            routeLabel: intent.routeLabel,
          };
        }
      }
    },
    [fetchSummaryWithCache, roles]
  );

  const handleQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || isSubmitting) {
        return;
      }

      const nowId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      appendMessage({
        id: `u-${nowId}`,
        sender: "user",
        text: trimmed,
      });
      setInputValue("");

      const matched = matchIntentWithParams(trimmed);

      if (!matched) {
        appendMessage({
          id: `a-${nowId}`,
          sender: "assistant",
          title: "Unsupported Question",
          text: "I can only answer approved read-only LIMAS questions right now. Try one of these:",
          suggestions: sampleQuestions,
        });
        return;
      }

      const { intent: matchedIntent, params } = matched;

      if (!canRoleAccessIntent(matchedIntent, roles)) {
        appendMessage({
          id: `a-${nowId}`,
          sender: "assistant",
          title: matchedIntent.label,
          text: "You do not have permission to view this metric with your current role.",
          isError: true,
        });
        return;
      }

      setIsSubmitting(true);
      try {
        const formatted = await executeIntent(matchedIntent, params);

        appendMessage({
          id: `a-${nowId}`,
          sender: "assistant",
          title: formatted.title,
          text: formatted.text,
          metrics: formatted.metrics,
          generatedAt: formatted.generatedAt,
          route: !formatted.isEmpty ? formatted.route : undefined,
          routeLabel: !formatted.isEmpty ? formatted.routeLabel : undefined,
          isError: false,
        });
      } catch (error) {
        appendMessage({
          id: `a-${nowId}`,
          sender: "assistant",
          title: "Request Failed",
          text: formatAssistantError(error),
          isError: true,
        });
      } finally {
        setIsSubmitting(false);
        inputRef.current?.focus();
      }
    },
    [appendMessage, executeIntent, isSubmitting, roles, sampleQuestions]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleQuestion(inputValue);
  };

  const handleClear = () => {
    setMessages([createWelcomeMessage(sampleQuestions)]);
    inputRef.current?.focus();
  };

  const handleOpenRoute = (route: string) => {
    setOpen(false);
    navigate(route);
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            ref={launcherRef}
            type="button"
            size="icon"
            aria-label="Open LIMAS Assistant"
            aria-expanded={open}
            aria-controls="limas-assistant-panel"
            onClick={() => setOpen(true)}
            className="fixed bottom-14 right-5 z-40 h-12 w-12 rounded-full shadow-lg"
          >
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">LIMAS Assistant</TooltipContent>
      </Tooltip>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          id="limas-assistant-panel"
          side="right"
          aria-label="LIMAS Assistant"
          className="flex h-full w-full flex-col gap-3 p-0 sm:max-w-md"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            launcherRef.current?.focus();
          }}
        >
          <SheetHeader className="border-b border-border px-5 py-4 pr-12 text-left">
            <div className="flex items-center justify-between gap-2">
              <SheetTitle className="text-base font-semibold">
                LIMAS Assistant
              </SheetTitle>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                aria-label="Clear assistant conversation"
                className="h-8 px-2 text-xs text-muted-foreground"
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </Button>
            </div>
            <SheetDescription className="text-xs">
              Read-only aggregate metrics from your authenticated LIMAS session.
            </SheetDescription>
          </SheetHeader>

          <ScrollArea className="flex-1 px-5" aria-live="polite">
            <div className="flex flex-col gap-3 py-2">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={
                    message.sender === "user"
                      ? "ml-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                      : `mr-auto max-w-[92%] rounded-lg border px-3 py-2.5 text-sm ${
                          message.isError
                            ? "border-destructive/40 bg-destructive/10 text-foreground"
                            : "border-border bg-muted/40 text-foreground"
                        }`
                  }
                >
                  {message.title && (
                    <div className="mb-1 text-xs font-semibold text-foreground">
                      {message.title}
                    </div>
                  )}

                  <p className="whitespace-pre-wrap break-words">{message.text}</p>

                  {message.metrics && message.metrics.length > 0 && (
                    <dl className="mt-2 grid grid-cols-1 gap-1.5 rounded-md border border-border bg-background p-2.5 text-xs">
                      {message.metrics.map((metric) => (
                        <div
                          key={metric.label}
                          className="flex items-center justify-between gap-4"
                        >
                          <dt className="text-muted-foreground">{metric.label}</dt>
                          <dd className="font-semibold tabular-nums text-foreground">
                            {metric.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {message.generatedAt && (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Updated: {new Date(message.generatedAt).toLocaleString()}
                    </p>
                  )}

                  {message.route && message.routeLabel && (
                    <a
                      href={message.route}
                      onClick={(event) => {
                        event.preventDefault();
                        handleOpenRoute(message.route!);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === " ") {
                          event.preventDefault();
                          handleOpenRoute(message.route!);
                        }
                      }}
                      aria-label={`${message.routeLabel} for this record`}
                      className="mt-1.5 inline-flex items-center text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                    >
                      {message.routeLabel}
                      <ExternalLink className="ml-1 h-3 w-3" aria-hidden="true" />
                    </a>
                  )}

                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {message.suggestions.map((suggestion) => (
                        <Button
                          key={suggestion}
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() => {
                            if (suggestion.includes("<")) {
                              setInputValue(suggestion);
                              inputRef.current?.focus();
                            } else {
                              void handleQuestion(suggestion);
                            }
                          }}
                          className="h-auto whitespace-normal px-2.5 py-1 text-left text-xs"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isSubmitting && (
                <div
                  role="status"
                  className="mr-auto rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
                >
                  Fetching current metrics...
                </div>
              )}

              <div ref={endRef} />
            </div>
          </ScrollArea>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border px-5 py-3"
          >
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Ask a count question..."
              aria-label="Ask the LIMAS Assistant a question"
              disabled={isSubmitting}
              autoComplete="off"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isSubmitting || !inputValue.trim()}
              aria-label="Send question"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default AssistantWidget;
