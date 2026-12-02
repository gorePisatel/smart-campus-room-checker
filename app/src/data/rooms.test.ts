import { describe, it, expect } from "vitest";
import { DEMO_NOW, ROOMS } from "./rooms";
import { checkAvailability } from "../domain/availability";
import { canBook } from "../domain/booking";
import { filterRooms } from "../domain/roomFilters";

const byId = (id: string) => {
  const room = ROOMS.find((r) => r.id === id);
  if (!room) throw new Error(`missing room ${id}`);
  return room;
};

describe("Demo room catalog", () => {
  it("has at least four rooms with unique IDs and all required fields", () => {
    expect(ROOMS.length).toBeGreaterThanOrEqual(4);
    expect(new Set(ROOMS.map((r) => r.id)).size).toBe(ROOMS.length);
    for (const room of ROOMS) {
      expect(room).toEqual({
        id: expect.any(String),
        name: expect.any(String),
        capacity: expect.any(Number),
        equipment: expect.any(Array),
        blocked: expect.any(Boolean),
        bookings: expect.any(Array),
      });
    }
  });

  it("R1-catalog: every booking is a finite interval inside the day, with no overlaps in a room", () => {
    for (const room of ROOMS) {
      for (const b of room.bookings) {
        expect(Number.isFinite(b.start) && Number.isFinite(b.end), `${room.id} ${JSON.stringify(b)}`).toBe(
          true
        );
        expect(0 <= b.start && b.start < b.end && b.end <= 1440, `${room.id} ${JSON.stringify(b)}`).toBe(
          true
        );
      }
      const sorted = [...room.bookings].sort((a, b) => a.start - b.start);
      for (let i = 1; i < sorted.length; i++) {
        expect(sorted[i].start >= sorted[i - 1].end, `${room.id} bookings overlap`).toBe(true);
      }
    }
  });

  it("keeps the fixed demo time 09:00 and the original A101 fixture", () => {
    expect(DEMO_NOW).toBe(540);
    expect(byId("A101").bookings).toEqual([{ start: 600, end: 660 }]);
    expect(byId("A101").blocked).toBe(false);
  });

  it("F3-blocked-free: Lab C303 is blocked and never Available, even in a free interval", () => {
    const lab = byId("C303");
    expect(lab.bookings).toEqual([]); // nothing conflicts at 15:00–16:00
    expect(
      canBook({ start: 900, end: 960, now: DEMO_NOW, blocked: lab.blocked, bookings: lab.bookings })
    ).toBe(false);
    expect(checkAvailability({ startTime: "15:00", endTime: "16:00", now: DEMO_NOW, room: lab })).toEqual({
      kind: "unavailable",
      reason: "Lab C303 is blocked and cannot be booked.",
    });
  });

  it("F5-pair: the same 10:30–11:30 request conflicts in Room A101 but is free in Room B202", () => {
    const request = { startTime: "10:30", endTime: "11:30", now: DEMO_NOW };
    expect(checkAvailability({ ...request, room: byId("A101") }).kind).toBe("unavailable");
    expect(checkAvailability({ ...request, room: byId("B202") }).kind).toBe("available");
  });

  it("F4-demo: 25 attendees with video conferencing matches no demo room", () => {
    expect(filterRooms(ROOMS, { attendees: 25, equipment: ["video-conferencing"] })).toEqual([]);
  });

  it("keeps every room's bookings unchanged after many checks (AC5)", () => {
    const snapshot = structuredClone(ROOMS);
    for (const room of ROOMS) {
      checkAvailability({ startTime: "10:30", endTime: "11:30", now: DEMO_NOW, room });
      checkAvailability({ startTime: "15:00", endTime: "16:00", now: DEMO_NOW, room });
    }
    expect(ROOMS).toEqual(snapshot);
  });
});
