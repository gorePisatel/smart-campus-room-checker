import { useEffect, useRef, useState } from "react";
import type { ExplanationAdapter } from "@/explain/adapter";
import type { ExplanationRequest } from "@/explain/contract";
import { explainAvailability, type ExplanationOutcome } from "@/explain/explainService";

export type ExplanationState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; outcome: ExplanationOutcome };

/**
 * Explanation state for the decision on screen.
 * - An outcome is shown only while its request is still the current one (review F1).
 * - A new decision, a new click or unmounting cancels the call in flight, and its
 *   late answer is ignored (review F2, F4).
 */
export function useExplanation(request: ExplanationRequest | null, timeoutMs?: number) {
  const key = request ? JSON.stringify(request) : null;
  const [entry, setEntry] = useState<{ key: string; state: ExplanationState } | null>(null);
  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => {
    const calls = inFlight;
    return () => calls.current?.abort();
  }, [key]);

  const explain = async (adapter: ExplanationAdapter) => {
    if (!request || !key) return;
    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    setEntry({ key, state: { status: "loading" } });
    const outcome = await explainAvailability(request, adapter, { timeoutMs, signal: controller.signal });
    if (controller.signal.aborted) {
      // Cancelled by a new decision or unmount: drop the "loading" entry, unless a newer call
      // has already replaced it, so the same request can be explained again (risk A2).
      if (inFlight.current === controller) setEntry(null);
      return;
    }
    setEntry({ key, state: { status: "done", outcome } });
  };

  const state: ExplanationState = entry?.key === key ? entry.state : { status: "idle" };
  return { state, explain };
}
