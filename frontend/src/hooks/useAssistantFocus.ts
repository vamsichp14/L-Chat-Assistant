import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { parseAssistantFocusParams } from "@/components/assistant/deepLinks";

const HIGHLIGHT_DURATION_MS = 3_500;

interface UseAssistantFocusOptions<T extends { id?: number | string }> {
  paramName: "userId" | "groupId";
  items: readonly T[];
  isLoading: boolean;
  onFocusRecord?: (record: T) => void;
  recordLabel?: string;
}

export interface AssistantFocusResult {
  highlightedId: number | null;
  notFoundMessage: string | null;
  dismissNotFound: () => void;
}

/**
 * Opt-in deep-link focus hook activated ONLY when ?assistantFocus=true is present.
 * Leaves normal page navigation completely unchanged.
 *
 * Locates the record by numeric ID, invokes onFocusRecord, scrolls the element
 * with data-assistant-id="<id>" into view, applies a temporary highlight, and
 * removes it after HIGHLIGHT_DURATION_MS.
 */
export function useAssistantFocus<T extends { id?: number | string }>({
  paramName,
  items,
  isLoading,
  onFocusRecord,
  recordLabel = "record",
}: UseAssistantFocusOptions<T>): AssistantFocusResult {
  const [searchParams, setSearchParams] = useSearchParams();
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [notFoundMessage, setNotFoundMessage] = useState<string | null>(null);
  const handledKeyRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const parsed = parseAssistantFocusParams(searchParams, paramName);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!parsed.active) {
      handledKeyRef.current = null;
      return;
    }

    const requestKey = `${paramName}:${String(parsed.targetId)}`;
    if (handledKeyRef.current === requestKey) {
      return;
    }

    if (parsed.targetId === null) {
      handledKeyRef.current = requestKey;
      setNotFoundMessage(
        `The requested ${recordLabel} link is invalid or stale.`
      );
      return;
    }

    if (isLoading) {
      return;
    }

    handledKeyRef.current = requestKey;
    const match = items.find((item) => Number(item.id) === parsed.targetId);

    if (!match) {
      setHighlightedId(null);
      setNotFoundMessage(
        `The requested ${recordLabel} (ID ${parsed.targetId}) could not be found or you do not have access to it.`
      );
      return;
    }

    setNotFoundMessage(null);
    onFocusRecord?.(match);
    setHighlightedId(parsed.targetId);

    // Defer scroll slightly so React commits selection/expansion before scrolling
    requestAnimationFrame(() => {
      const target = document.querySelector(
        `[data-assistant-id="${parsed.targetId}"]`
      );
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.focus?.({ preventScroll: true });
      }
    });

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setHighlightedId(null);
    }, HIGHLIGHT_DURATION_MS);
  }, [isLoading, items, onFocusRecord, paramName, parsed.active, parsed.targetId, recordLabel]);

  const dismissNotFound = () => {
    setNotFoundMessage(null);
    const next = new URLSearchParams(searchParams);
    next.delete("assistantFocus");
    next.delete(paramName);
    setSearchParams(next, { replace: true });
  };

  return { highlightedId, notFoundMessage, dismissNotFound };
}
