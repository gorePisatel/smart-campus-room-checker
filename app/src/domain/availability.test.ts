import { describe, it, expect } from "vitest";
import { checkAvailability, minutesToTimeLabel, timeInputToMinutes } from "./availability";
import type { Room } from "./room";

// Same values as the original page fixture: now = 09:00, one booking 10:00–11:00.
const roomA: Room = {
  id: "A",
  name: "Room A",
  capacity: 10,
  equipment: [],
  blocked: false,
  bookings: [{ start: 600, end: 660 }],
};

function request(overrides: { startTime?: string; endTime?: string; blocked?: boolean } = {}) {
  const { blocked = false, ...times } = overrides;
  return {
    startTime: "11:00",
    endTime: "12:00",
    now: 540,
    room: { ...roomA, blocked },
    ...times,
  };
}

describe("timeInputToMinutes", () => {
  it("converts the first and last minutes a time input can produce", () => {
    expect(timeInputToMinutes("00:00")).toBe(0);
    expect(timeInputToMinutes("23:59")).toBe(1439);
  });

  it.each(["", "9:00", "24:00", "12:60", "ab:cd"])("returns null for %j", (value) => {
    expect(timeInputToMinutes(value)).toBeNull();
  });
});

describe("minutesToTimeLabel", () => {
  it("formats the fixture times shown on the page", () => {
    expect(minutesToTimeLabel(540)).toBe("09:00");
    expect(minutesToTimeLabel(660)).toBe("11:00");
  });
});

describe("checkAvailability — decision shown on the page (AC5, AC6)", () => {
  it("returns available for the initial 11:00–12:00 request", () => {
    expect(checkAvailability(request())).toEqual({
      kind: "available",
      message: "Room A is available 11:00–12:00.",
    });
  });

  it.each([
    [{ startTime: "" }, "Please enter a start time."],
    [{ endTime: "" }, "Please enter an end time."],
    [{ startTime: "9:00" }, "Start time is not a valid HH:MM value."],
    [{ endTime: "12:60" }, "End time is not a valid HH:MM value."],
  ])("explains invalid input %j", (overrides, reason) => {
    expect(checkAvailability(request(overrides))).toEqual({ kind: "unavailable", reason });
  });

  it.each([
    [
      "starts at the current time (AC1)",
      { startTime: "09:00", endTime: "09:30" },
      "The start time must be later than the demo current time (09:00).",
    ],
    [
      "ends before it starts (AC1)",
      { startTime: "12:30", endTime: "12:00" },
      "The end time must be later than the start time.",
    ],
    [
      "lasts 121 minutes (AC2)",
      { startTime: "12:00", endTime: "14:01" },
      "Duration must be between 1 and 120 minutes. You entered 121 minutes.",
    ],
    ["room is blocked (AC3)", { blocked: true }, "Room A is blocked and cannot be booked."],
    [
      "overlaps the booking (AC4)",
      { startTime: "10:30", endTime: "11:30" },
      "Room A is already booked 10:00–11:00.",
    ],
  ])("returns Unavailable with a reason when the request %s", (_name, overrides, reason) => {
    expect(checkAvailability(request(overrides))).toEqual({ kind: "unavailable", reason });
  });

  it("allows exactly 120 minutes (AC2) and touching endpoints (AC4)", () => {
    expect(checkAvailability(request({ startTime: "11:00", endTime: "13:00" })).kind).toBe("available");
    expect(checkAvailability(request({ startTime: "09:30", endTime: "10:00" })).kind).toBe("available");
  });

  it("explains unreadable booking data instead of reporting Available (R1, AC6)", () => {
    const room = { ...roomA, bookings: [{ start: NaN, end: 660 }] };
    expect(checkAvailability({ ...request(), room })).toEqual({
      kind: "unavailable",
      reason: "Room A has unreadable booking data, so availability cannot be confirmed.",
    });
  });

  it("does not change booking data (AC5)", () => {
    const bookings = Object.freeze([Object.freeze({ start: 600, end: 660 })]);
    const room = Object.freeze({ ...roomA, bookings });
    expect(checkAvailability({ ...request(), room }).kind).toBe("available");
    expect(bookings).toEqual([{ start: 600, end: 660 }]);
  });
});
