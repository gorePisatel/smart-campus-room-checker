import type { ReasonCode } from "@/domain/availability";
import type { ExplanationAdapter } from "@/explain/adapter";

export type MockMode = "normal" | "timeout" | "api-error";

interface Facts {
  roomLabel: string;
  startTime: string;
  endTime: string;
  reasonCode: ReasonCode;
}

const TEMPLATES: Record<ReasonCode, (f: Facts) => string> = {
  none: (f) =>
    `Good news: ${f.roomLabel} is free from ${f.startTime} to ${f.endTime}. No existing booking or block stops this request.`,
  overlap: (f) =>
    `${f.roomLabel} is not free from ${f.startTime} to ${f.endTime} because another booking overlaps this time. Try a different time or another room.`,
  blocked: (f) =>
    `${f.roomLabel} is blocked, so it cannot be booked at any time on the demo day. Please choose another room.`,
  "not-after-now": (f) =>
    `The requested start ${f.startTime} is not later than the demo current time. Please pick a later start time.`,
  "end-not-after-start": (f) =>
    `The end time ${f.endTime} is not later than the start time ${f.startTime}. Please correct the times and check again.`,
  "too-long": (f) =>
    `The request from ${f.startTime} to ${f.endTime} is longer than the maximum booking length. Please split it into shorter slots.`,
  "outside-day": () =>
    "The requested interval goes outside the demo day. Please choose times within the day.",
  "invalid-time": () => "The times could not be read. Please enter them again.",
  "malformed-time": () => "A time is not in HH:MM format. Please enter it again.",
  "missing-time": () => "A start or end time is missing. Please fill in both times.",
  "invalid-booking": (f) =>
    `The booking data for ${f.roomLabel} could not be read, so the request cannot be confirmed. Please try another room.`,
};

/** Waits `ms`, or rejects as soon as the signal aborts. Leaves no listener behind. */
function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abortError = () => new DOMException("Aborted", "AbortError");
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * MOCK LLM adapter. It reads the structured facts from the user message, like a
 * model would, and answers with a fixed template in the contract's JSON format.
 * "timeout" never answers; "api-error" fails like an HTTP 503.
 */
export function createMockAdapter(mode: MockMode = "normal", delayMs = 400): ExplanationAdapter {
  return {
    label: "Mock adapter",
    async complete(messages, signal) {
      if (mode === "timeout") {
        await sleep(2 ** 31 - 1, signal); // longest setTimeout delay; ends only by abort
      }
      await sleep(delayMs, signal);
      if (mode === "api-error") {
        throw new Error("Simulated API failure (HTTP 503)");
      }
      const facts = JSON.parse(messages.user) as Facts;
      return JSON.stringify({ explanation: TEMPLATES[facts.reasonCode](facts) });
    },
  };
}
