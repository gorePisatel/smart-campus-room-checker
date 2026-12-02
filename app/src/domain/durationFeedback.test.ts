import { describe, expect, it } from "vitest";
import { DEMO_NOW, ROOMS } from "../data/rooms";
import { decideAvailability } from "./availability";
import type { Room } from "./room";

// Practice #13, Issue #2: regression tests for the duration message (Issue #1)
// and the neighbouring booking rules. Uses the real fictional catalog and the
// fixed demo time 09:00. Expected values come from AC1-AC6, not from current output.

function room(id: string): Room {
  const found = ROOMS.find((r) => r.id === id);
  if (!found) throw new Error(`Room ${id} is missing from the catalog`);
  return found;
}

function check(roomId: string, startTime: string, endTime: string) {
  return decideAvailability({ startTime, endTime, now: DEMO_NOW, room: room(roomId) });
}

describe("Issue #2: duration feedback regression (AC2, AC6)", () => {
  it("duration 0 (B202 14:00-14:00) is rejected with an understandable message", () => {
    expect(check("B202", "14:00", "14:00")).toEqual({
      isAvailable: false,
      reasonCode: "end-not-after-start",
      text: "The end time must be later than the start time.",
    });
  });

  it("duration 120 (B202 14:00-16:00) is available", () => {
    expect(check("B202", "14:00", "16:00")).toEqual({
      isAvailable: true,
      reasonCode: "none",
      text: "Room B202 is available 14:00–16:00.",
    });
  });

  it("duration 121 (B202 14:00-16:01) is rejected with the new message", () => {
    expect(check("B202", "14:00", "16:01")).toEqual({
      isAvailable: false,
      reasonCode: "too-long",
      text: "Duration must be between 1 and 120 minutes. You entered 121 minutes.",
    });
  });

  it("the message reports the real entered duration (B202 14:00-17:00 is 180 minutes)", () => {
    expect(check("B202", "14:00", "17:00").text).toBe(
      "Duration must be between 1 and 120 minutes. You entered 180 minutes."
    );
  });
});

describe("Issue #2: booking rules are unchanged (AC3, AC4, AC5)", () => {
  it("overlap (A101 10:30-11:30 against 10:00-11:00) is unavailable", () => {
    expect(check("A101", "10:30", "11:30")).toEqual({
      isAvailable: false,
      reasonCode: "overlap",
      text: "Room A101 is already booked 10:00–11:00.",
    });
  });

  it("blocked room (C303 15:00-16:00) is unavailable", () => {
    expect(check("C303", "15:00", "16:00")).toEqual({
      isAvailable: false,
      reasonCode: "blocked",
      text: "Lab C303 is blocked and cannot be booked.",
    });
  });

  it("adjacent interval (A101 11:00-12:00, booking ends at 11:00) is available", () => {
    expect(check("A101", "11:00", "12:00")).toEqual({
      isAvailable: true,
      reasonCode: "none",
      text: "Room A101 is available 11:00–12:00.",
    });
  });

  it("existing bookings are unchanged after every check above", () => {
    const before = structuredClone(ROOMS);
    const requests: [string, string, string][] = [
      ["B202", "14:00", "14:00"],
      ["B202", "14:00", "16:00"],
      ["B202", "14:00", "16:01"],
      ["B202", "14:00", "17:00"],
      ["A101", "10:30", "11:30"],
      ["C303", "15:00", "16:00"],
      ["A101", "11:00", "12:00"],
    ];
    for (const [roomId, start, end] of requests) {
      check(roomId, start, end);
      expect(ROOMS).toEqual(before);
    }
  });
});
