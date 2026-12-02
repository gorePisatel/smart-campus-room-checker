import { describe, it, expect, vi } from "vitest";
import { canBook, findUnavailableReason, type Booking } from "./booking";

function makeFixture(): { now: number; blocked: boolean; bookings: Booking[] } {
  return {
    now: 540,
    blocked: false,
    bookings: [{ start: 600, end: 660 }],
  };
}

describe("canBook — Practice #07 suite", () => {
  it("T01: start=660, end=720 => true. Touching after is allowed (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 660, end: 720, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      true
    );
  });

  it("T02: start=540, end=570 => false. Start equals now (AC1)", () => {
    const f = makeFixture();
    expect(canBook({ start: 540, end: 570, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T03: start=720, end=720 => false. Zero duration (AC1)", () => {
    const f = makeFixture();
    expect(canBook({ start: 720, end: 720, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T04: start=750, end=720 => false. Reversed interval (AC1)", () => {
    const f = makeFixture();
    expect(canBook({ start: 750, end: 720, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T05: start=1380, end=1441 => false. Past day end (AC1)", () => {
    const f = makeFixture();
    expect(canBook({ start: 1380, end: 1441, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T06: start=720, end=840 => true. Exactly 120 minutes (AC2)", () => {
    const f = makeFixture();
    expect(canBook({ start: 720, end: 840, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      true
    );
  });

  it("T07: start=720, end=841 => false. 121 minutes (AC2)", () => {
    const f = makeFixture();
    expect(canBook({ start: 720, end: 841, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T08: start=570, end=600 => true. Touching before is allowed (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 570, end: 600, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      true
    );
  });

  it("T09: start=630, end=690 => false. Partial overlap (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 630, end: 690, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T10: start=570, end=690 => false. Contains existing booking (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 570, end: 690, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T11: start=615, end=645 => false. Inside existing booking (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 615, end: 645, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T12: start=600, end=660 => false. Identical interval (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 600, end: 660, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T13: start=660, end=720, blocked=true => false (AC3)", () => {
    const f = makeFixture();
    expect(canBook({ start: 660, end: 720, now: f.now, blocked: true, bookings: f.bookings })).toBe(false);
  });

  it("T14: start=630, end=690, bookings=[] => true (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 630, end: 690, now: f.now, blocked: f.blocked, bookings: [] })).toBe(true);
  });

  it("T15: Preserve booking data across repeated calls (AC5)", () => {
    const f = makeFixture();
    const snapshot: Booking[] = JSON.parse(JSON.stringify(f.bookings));

    // Available request
    const r1 = canBook({
      start: 660,
      end: 720,
      now: f.now,
      blocked: f.blocked,
      bookings: f.bookings,
    });
    expect(r1).toBe(true);
    expect(f.bookings).toEqual(snapshot);

    // Overlapping request
    const r2 = canBook({
      start: 630,
      end: 690,
      now: f.now,
      blocked: f.blocked,
      bookings: f.bookings,
    });
    expect(r2).toBe(false);
    expect(f.bookings).toEqual(snapshot);

    // Blocked request
    const r3 = canBook({
      start: 660,
      end: 720,
      now: f.now,
      blocked: true,
      bookings: f.bookings,
    });
    expect(r3).toBe(false);
    expect(f.bookings).toEqual(snapshot);
  });

  it("T16: start=539, end=570 => false. One minute before now (AC1)", () => {
    const f = makeFixture();
    expect(canBook({ start: 539, end: 570, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      false
    );
  });

  it("T17: start=541, end=570 => true. One minute after now, no overlap (AC1)", () => {
    const f = makeFixture();
    expect(canBook({ start: 541, end: 570, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      true
    );
  });

  it("T18: start=1380, end=1440 => true. Ending exactly at 1440 is allowed (AC1)", () => {
    const f = makeFixture();
    const snapshot: Booking[] = JSON.parse(JSON.stringify(f.bookings));
    expect(canBook({ start: 1380, end: 1440, now: f.now, blocked: f.blocked, bookings: f.bookings })).toBe(
      true
    );
    expect(f.bookings).toEqual(snapshot);
  });

  it("T19: start=750, end=810 => false. Overlap with second booking (AC4)", () => {
    const bookings: Booking[] = [
      { start: 600, end: 660 },
      { start: 780, end: 840 },
    ];
    const snapshot: Booking[] = JSON.parse(JSON.stringify(bookings));
    expect(canBook({ start: 750, end: 810, now: 540, blocked: false, bookings })).toBe(false);
    expect(bookings).toEqual(snapshot);
  });
});

describe("canBook — Practice #09 regression", () => {
  // Isolates the lower bound: now is earlier than start, so only start < 0 can reject.
  it("T20: start=-1, end=30, now=-60 => false. Before midnight (AC1)", () => {
    expect(canBook({ start: -1, end: 30, now: -60, blocked: false, bookings: [] })).toBe(false);
  });

  it("T21: start=0, end=60, now=-1 => true. Starting exactly at 0 is allowed (AC1)", () => {
    expect(canBook({ start: 0, end: 60, now: -1, blocked: false, bookings: [] })).toBe(true);
  });

  it("T22: start=NaN => false. Non-finite start (AC1)", () => {
    expect(canBook({ start: NaN, end: 720, now: 540, blocked: false, bookings: [] })).toBe(false);
  });

  it("T23: end=NaN => false. Non-finite end (AC1)", () => {
    expect(canBook({ start: 720, end: NaN, now: 540, blocked: false, bookings: [] })).toBe(false);
  });

  it("T24: now=NaN => false. Non-finite current time (AC1)", () => {
    expect(canBook({ start: 720, end: 780, now: NaN, blocked: false, bookings: [] })).toBe(false);
  });

  it("T25: start=570, end=601 => false. One minute into the booking (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 570, end: 601, ...f })).toBe(false);
  });

  it("T26: start=659, end=700 => false. Last minute of the booking (AC4)", () => {
    const f = makeFixture();
    expect(canBook({ start: 659, end: 700, ...f })).toBe(false);
  });

  it("T27: start=630, end=690 => false. Overlap with first of two bookings (AC4)", () => {
    const bookings: Booking[] = [
      { start: 600, end: 660 },
      { start: 780, end: 840 },
    ];
    expect(canBook({ start: 630, end: 690, now: 540, blocked: false, bookings })).toBe(false);
  });

  it("T28: blocked=true, bookings=[] => false. Blocked rule alone rejects (AC3)", () => {
    expect(canBook({ start: 720, end: 780, now: 540, blocked: true, bookings: [] })).toBe(false);
  });

  it("T29: frozen bookings are read without being written (AC5)", () => {
    const bookings = Object.freeze([Object.freeze({ start: 600, end: 660 })]) as Booking[];
    expect(canBook({ start: 660, end: 720, now: 540, blocked: false, bookings })).toBe(true);
    expect(bookings).toEqual([{ start: 600, end: 660 }]);
  });

  it("T30: decision depends on supplied now, not on the real clock", () => {
    vi.useFakeTimers();
    try {
      for (const clock of [new Date(2026, 0, 1, 0, 0), new Date(2026, 0, 1, 23, 59)]) {
        vi.setSystemTime(clock);
        expect(canBook({ start: 570, end: 600, now: 540, blocked: false, bookings: [] })).toBe(true);
        expect(canBook({ start: 570, end: 600, now: 570, blocked: false, bookings: [] })).toBe(false);
      }
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("canBook — Practice #10 regression (R1: malformed booking data fails closed)", () => {
  // The request 10:00–11:00 is otherwise valid; only the stored booking is unreadable.
  const request = { start: 600, end: 660, now: 540, blocked: false };

  it("T31: booking start=NaN => false. An unreadable booking must not hide a conflict (AC4)", () => {
    expect(canBook({ ...request, bookings: [{ start: NaN, end: 660 }] })).toBe(false);
  });

  it("T32: booking end=Infinity => false (AC4)", () => {
    expect(canBook({ ...request, bookings: [{ start: 600, end: Infinity }] })).toBe(false);
  });

  it("T33: reversed booking start=660, end=600 => false (AC4)", () => {
    expect(canBook({ ...request, bookings: [{ start: 660, end: 600 }] })).toBe(false);
  });

  it("T34: the reason names the invalid booking and the data stays unchanged (AC5)", () => {
    const bookings = Object.freeze([Object.freeze({ start: NaN, end: 660 })]) as Booking[];
    expect(findUnavailableReason({ ...request, bookings })).toEqual({
      code: "invalid-booking",
      booking: bookings[0],
    });
    expect(bookings).toHaveLength(1);
  });
});
