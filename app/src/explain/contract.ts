import type { ReasonCode } from "@/domain/availability";

/**
 * Practice #11 "Explain availability" contract.
 *
 * Input: the deterministic decision (isAvailable, reasonCode) plus minimal context.
 * Output: { explanation: string }. The explanation never decides availability:
 * the page always shows the status from decideAvailability, and this text sits
 * beside it, labelled as generated.
 */
export interface ExplanationRequest {
  roomLabel: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export interface ExplanationResponse {
  explanation: string;
}

// A Record must name every ReasonCode, so the compiler reports a code that is
// added to the rules but not to this list.
const REASON_CODES: Record<ReasonCode, true> = {
  none: true,
  "missing-time": true,
  "malformed-time": true,
  "invalid-time": true,
  "end-not-after-start": true,
  "outside-day": true,
  "not-after-now": true,
  "too-long": true,
  blocked: true,
  "invalid-booking": true,
  overlap: true,
};

const isReasonCode = (value: unknown): value is ReasonCode =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(REASON_CODES, value);

export const MAX_ROOM_LABEL_LENGTH = 40;
export const MAX_EXPLANATION_LENGTH = 280;
export const MAX_SENTENCES = 2;

const ROOM_LABEL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 .-]*$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** AC3: rejects empty, malformed or overly long input before any adapter call. */
export function validateExplanationRequest(input: unknown): Validated<ExplanationRequest> {
  if (!isRecord(input)) {
    return { ok: false, error: "The request must be an object." };
  }
  const { roomLabel, startTime, endTime, isAvailable, reasonCode } = input;

  if (typeof roomLabel !== "string" || roomLabel.trim() === "") {
    return { ok: false, error: "The room label is empty." };
  }
  if (roomLabel.length > MAX_ROOM_LABEL_LENGTH) {
    return { ok: false, error: `The room label is longer than ${MAX_ROOM_LABEL_LENGTH} characters.` };
  }
  if (!ROOM_LABEL_PATTERN.test(roomLabel)) {
    return { ok: false, error: "The room label contains characters that are not allowed." };
  }
  if (typeof startTime !== "string" || typeof endTime !== "string" || startTime === "" || endTime === "") {
    return { ok: false, error: "The start or end time is empty." };
  }
  if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
    return { ok: false, error: "The start or end time is not a valid HH:MM value." };
  }
  if (typeof isAvailable !== "boolean") {
    return { ok: false, error: "isAvailable must be true or false." };
  }
  if (!isReasonCode(reasonCode)) {
    return { ok: false, error: "The reason code is not recognised." };
  }
  if (isAvailable !== (reasonCode === "none")) {
    return { ok: false, error: "isAvailable and reasonCode disagree." };
  }
  return {
    ok: true,
    value: { roomLabel, startTime, endTime, isAvailable, reasonCode },
  };
}

function countSentences(text: string): number {
  return text.split(/[.!?]+(?:\s+|$)/).filter((part) => part.trim() !== "").length;
}

/**
 * AC2: model output is untrusted. Accept it only when it is a short plain-text
 * explanation that agrees with the deterministic status and mentions no time or
 * room that was not supplied.
 */
export function validateExplanationResponse(
  raw: unknown,
  request: ExplanationRequest
): Validated<ExplanationResponse> {
  if (!isRecord(raw) || typeof raw.explanation !== "string") {
    return { ok: false, error: "The response is not { explanation: string }." };
  }
  const explanation = raw.explanation.trim();
  if (explanation === "") {
    return { ok: false, error: "The explanation is empty." };
  }
  if (explanation.length > MAX_EXPLANATION_LENGTH) {
    return { ok: false, error: `The explanation is longer than ${MAX_EXPLANATION_LENGTH} characters.` };
  }
  if (countSentences(explanation) > MAX_SENTENCES) {
    return { ok: false, error: `The explanation has more than ${MAX_SENTENCES} sentences.` };
  }
  if (/[<>{}]/.test(explanation)) {
    return { ok: false, error: "The explanation contains markup." };
  }

  const claimsAvailable =
    /\b(is|are) (free|available)\b/i.test(explanation) && !/\bnot (free|available)\b/i.test(explanation);
  const claimsUnavailable = /\b(unavailable|not (free|available)|cannot be booked)\b/i.test(explanation);
  if (request.isAvailable && claimsUnavailable) {
    return { ok: false, error: "The explanation says Unavailable, but the room is available." };
  }
  if (!request.isAvailable && claimsAvailable) {
    return { ok: false, error: "The explanation says Available, but the room is unavailable." };
  }

  const times = explanation.match(/\b\d{1,2}:\d{2}\b/g) ?? [];
  if (times.some((time) => time !== request.startTime && time !== request.endTime)) {
    return { ok: false, error: "The explanation mentions a time that was not supplied." };
  }
  const rooms = explanation.match(/\b(Room|Lab) [A-Z]\d+\b/g) ?? [];
  if (rooms.some((room) => room !== request.roomLabel)) {
    return { ok: false, error: "The explanation mentions a room that was not supplied." };
  }

  return { ok: true, value: { explanation } };
}

const FALLBACK_TEXT: Record<ReasonCode, string> = {
  none: "No rule blocks this request.",
  "missing-time": "A start or end time is missing.",
  "malformed-time": "A time is not in HH:MM format.",
  "invalid-time": "The times could not be read.",
  "end-not-after-start": "The end time must be later than the start time.",
  "outside-day": "The interval must stay within the demo day.",
  "not-after-now": "The start time must be later than the demo current time.",
  "too-long": "The request is longer than the maximum booking length.",
  blocked: "This room is blocked.",
  "invalid-booking": "The room's booking data could not be read.",
  overlap: "The requested time overlaps an existing booking.",
};

/** AC4: deterministic text built only from the reason code, used when the adapter fails. */
export function fallbackExplanation(reasonCode: ReasonCode): string {
  return FALLBACK_TEXT[reasonCode];
}
