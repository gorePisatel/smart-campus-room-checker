import {
  fallbackExplanation,
  validateExplanationRequest,
  validateExplanationResponse,
} from "@/explain/contract";
import type { ExplanationAdapter } from "@/explain/adapter";
import { buildPrompt } from "@/explain/prompt";

export const DEFAULT_TIMEOUT_MS = 2500;

export type FallbackProblem = "timeout" | "api-error" | "invalid-output";

export type ExplanationOutcome =
  | { source: "model"; explanation: string; adapterLabel: string }
  | { source: "fallback"; explanation: string; problem: FallbackProblem; detail: string }
  | { source: "rejected"; error: string };

export interface ExplainOptions {
  timeoutMs?: number;
  /** Lets the caller cancel the adapter call, e.g. when the decision on screen changes. */
  signal?: AbortSignal;
}

class TimeoutError extends Error {}

/**
 * Request -> validate -> prompt -> adapter (with timeout) -> validate output.
 * Never throws and never returns an availability status: the caller keeps
 * showing the deterministic decision whatever happens here.
 */
export async function explainAvailability(
  input: unknown,
  adapter: ExplanationAdapter,
  { timeoutMs = DEFAULT_TIMEOUT_MS, signal }: ExplainOptions = {}
): Promise<ExplanationOutcome> {
  const checked = validateExplanationRequest(input);
  if (!checked.ok) {
    return { source: "rejected", error: checked.error };
  }
  const request = checked.value;

  // Aborted on timeout, on cancellation by the caller, and once the call is over,
  // so an adapter never keeps working (and costing) after its answer is no longer used.
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener("abort", cancel, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new TimeoutError(`No answer within ${timeoutMs} ms`));
    }, timeoutMs);
  });

  let raw: string;
  try {
    raw = await Promise.race([adapter.complete(buildPrompt(request), controller.signal), timeout]);
  } catch (error) {
    const problem: FallbackProblem = error instanceof TimeoutError ? "timeout" : "api-error";
    const detail = error instanceof Error ? error.message : String(error);
    return { source: "fallback", explanation: fallbackExplanation(request.reasonCode), problem, detail };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
    controller.abort();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  const output = validateExplanationResponse(parsed, request);
  if (!output.ok) {
    return {
      source: "fallback",
      explanation: fallbackExplanation(request.reasonCode),
      problem: "invalid-output",
      detail: output.error,
    };
  }
  return { source: "model", explanation: output.value.explanation, adapterLabel: adapter.label };
}
