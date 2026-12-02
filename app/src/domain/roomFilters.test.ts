import { describe, it, expect } from "vitest";
import { filterRooms, parseAttendees } from "./roomFilters";
import type { Room } from "./room";

// Test-only rooms, so that each rule is checked independently of the demo catalog.
const room = (id: string, capacity: number, equipment: Room["equipment"]): Room => ({
  id,
  name: `Room ${id}`,
  capacity,
  equipment,
  blocked: false,
  bookings: [],
});
const rooms: readonly Room[] = [
  room("big", 30, ["projector", "whiteboard"]),
  room("twelve", 12, ["whiteboard", "video-conferencing"]),
  room("lab", 24, ["projector", "computers"]),
];
const ids = (list: Room[]) => list.map((r) => r.id);

describe("F1 capacity filter", () => {
  it("F1-exact: keeps a room whose capacity equals the attendees (12 >= 12)", () => {
    expect(ids(filterRooms(rooms, { attendees: 12, equipment: [] }))).toContain("twelve");
  });

  it("F1-short: removes a room that is one seat short (12 < 13)", () => {
    expect(ids(filterRooms(rooms, { attendees: 13, equipment: [] }))).toEqual(["big", "lab"]);
  });
});

describe("F2 equipment filter", () => {
  it("F2-all: keeps a room that has both selected items", () => {
    expect(ids(filterRooms(rooms, { attendees: 1, equipment: ["projector", "whiteboard"] }))).toEqual([
      "big",
    ]);
  });

  it("F2-missing-one: removes rooms that lack one of the two selected items", () => {
    const result = ids(filterRooms(rooms, { attendees: 1, equipment: ["projector", "whiteboard"] }));
    expect(result).not.toContain("lab"); // has projector, no whiteboard
    expect(result).not.toContain("twelve"); // has whiteboard, no projector
  });

  it("F2-none-selected: no equipment requirement keeps every room", () => {
    expect(filterRooms(rooms, { attendees: 1, equipment: [] })).toHaveLength(3);
  });
});

describe("F4 empty result", () => {
  it("F4-empty: returns an empty list when no room meets both filters", () => {
    expect(filterRooms(rooms, { attendees: 25, equipment: ["video-conferencing"] })).toEqual([]);
  });
});

describe("filter input and data safety", () => {
  it("does not change the room list passed in (AC5)", () => {
    const snapshot = structuredClone(rooms);
    filterRooms(rooms, { attendees: 20, equipment: ["projector"] });
    expect(rooms).toEqual(snapshot);
  });

  it.each([
    ["12", 12],
    ["1", 1],
    ["0", null],
    ["-3", null],
    ["2.5", null],
    ["", null],
    ["abc", null],
  ])("parseAttendees(%j) -> %j", (value, expected) => {
    expect(parseAttendees(value)).toBe(expected);
  });
});
