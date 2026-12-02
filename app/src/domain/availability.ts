import { findUnavailableReason, MAX_DURATION, type UnavailableReason } from "@/domain/booking";
import type { Room } from "@/domain/room";

export type AvailabilityResult =
  | { kind: "available"; message: string }
  | { kind: "unavailable"; reason: string };

/**
 * Machine-readable reason for the decision. "none" means available.
 * "missing-time" and "malformed-time" come from the form check; the rest are the
 * rule codes from booking.ts.
 */
export type ReasonCode = "none" | "missing-time" | "malformed-time" | UnavailableReason["code"];

/** The deterministic decision: the only source of truth for availability. */
export interface AvailabilityDecision {
  isAvailable: boolean;
  reasonCode: ReasonCode;
  text: string;
}

export interface AvailabilityRequest {
  startTime: string;
  endTime: string;
  now: number;
  room: Room;
}

export function minutesToTimeLabel(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function timeInputToMinutes(value: string): number | null {
  // "HH:MM" -> minutes. Returns null for empty/invalid.
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return null;
  const [h, m] = value.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function intervalLabel(start: number, end: number): string {
  return `${minutesToTimeLabel(start)}–${minutesToTimeLabel(end)}`;
}

function reasonMessage(reason: UnavailableReason, room: Room, now: number, durationMinutes: number): string {
  switch (reason.code) {
    case "invalid-time":
      return "Enter valid start and end times.";
    case "end-not-after-start":
      return "The end time must be later than the start time.";
    case "outside-day":
      return "The interval must stay within the demo day.";
    case "not-after-now":
      return `The start time must be later than the demo current time (${minutesToTimeLabel(now)}).`;
    case "too-long":
      return `Duration must be between 1 and ${MAX_DURATION} minutes. You entered ${durationMinutes} minutes.`;
    case "blocked":
      return `${room.name} is blocked and cannot be booked.`;
    case "invalid-booking":
      return `${room.name} has unreadable booking data, so availability cannot be confirmed.`;
    case "overlap":
      return `${room.name} is already booked ${intervalLabel(reason.booking.start, reason.booking.end)}.`;
  }
}

/**
 * Turns raw form values into the decision shown on the page: validates the
 * time fields, then applies the booking rules to the selected room's own data.
 */
export function decideAvailability({
  startTime,
  endTime,
  now,
  room,
}: AvailabilityRequest): AvailabilityDecision {
  const refuse = (reasonCode: ReasonCode, text: string): AvailabilityDecision => ({
    isAvailable: false,
    reasonCode,
    text,
  });

  if (!startTime) {
    return refuse("missing-time", "Please enter a start time.");
  }
  if (!endTime) {
    return refuse("missing-time", "Please enter an end time.");
  }

  const start = timeInputToMinutes(startTime);
  const end = timeInputToMinutes(endTime);

  if (start === null) {
    return refuse("malformed-time", "Start time is not a valid HH:MM value.");
  }
  if (end === null) {
    return refuse("malformed-time", "End time is not a valid HH:MM value.");
  }

  // AC1 contract: end = 1440 is allowed. HTML time inputs top out at 23:59,
  // so if the user enters 23:59 we do NOT treat it as 1440 — the helper keeps
  // the numeric contract correct regardless of the input's limits.

  const reason = findUnavailableReason({
    start,
    end,
    now,
    blocked: room.blocked,
    bookings: room.bookings,
  });

  return reason === null
    ? {
        isAvailable: true,
        reasonCode: "none",
        text: `${room.name} is available ${intervalLabel(start, end)}.`,
      }
    : refuse(reason.code, reasonMessage(reason, room, now, end - start));
}

export function toAvailabilityResult(decision: AvailabilityDecision): AvailabilityResult {
  return decision.isAvailable
    ? { kind: "available", message: decision.text }
    : { kind: "unavailable", reason: decision.text };
}

/** Practice #09 contract: the decision as the page shows it. */
export function checkAvailability(request: AvailabilityRequest): AvailabilityResult {
  return toAvailabilityResult(decideAvailability(request));
}
