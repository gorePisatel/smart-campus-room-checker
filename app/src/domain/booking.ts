export interface Booking {
  start: number;
  end: number;
}

export interface CanBookInput {
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  bookings: readonly Booking[];
}

export const DAY_END = 1440;
export const MAX_DURATION = 120;

/** Why a request cannot be booked. The first failing rule wins, in the order below. */
export type UnavailableReason =
  | { code: "invalid-time" }
  | { code: "end-not-after-start" }
  | { code: "outside-day" }
  | { code: "not-after-now" }
  | { code: "too-long" }
  | { code: "blocked" }
  | { code: "invalid-booking"; booking: Booking }
  | { code: "overlap"; booking: Booking };

/**
 * Pure rule check. Returns null when the interval is valid (AC1), not longer
 * than 120 minutes (AC2), the room is not blocked (AC3) and the interval does
 * not overlap any existing booking (AC4). Otherwise returns the first failed rule.
 *
 * Does not mutate bookings or use the real clock.
 */
export function findUnavailableReason({
  start,
  end,
  now,
  blocked,
  bookings,
}: CanBookInput): UnavailableReason | null {
  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(now)) {
    return { code: "invalid-time" };
  }

  // AC1: 0 <= start < end <= 1440, start strictly after now
  if (start >= end) {
    return { code: "end-not-after-start" };
  }
  if (start < 0 || end > DAY_END) {
    return { code: "outside-day" };
  }
  if (start <= now) {
    return { code: "not-after-now" };
  }

  // AC2: reject longer than 120 minutes, exactly 120 is allowed
  if (end - start > MAX_DURATION) {
    return { code: "too-long" };
  }

  // AC3: reject when blocked
  if (blocked) {
    return { code: "blocked" };
  }

  // AC4: reject overlapping intervals, touching endpoints are allowed
  for (const booking of bookings) {
    // An unreadable booking could hide a conflict, so the check fails closed.
    if (!Number.isFinite(booking.start) || !Number.isFinite(booking.end) || booking.start >= booking.end) {
      return { code: "invalid-booking", booking };
    }
    if (start < booking.end && end > booking.start) {
      return { code: "overlap", booking };
    }
  }

  return null;
}

/** Practice #08 contract: true only when no rule rejects the request. */
export function canBook(input: CanBookInput): boolean {
  return findUnavailableReason(input) === null;
}
