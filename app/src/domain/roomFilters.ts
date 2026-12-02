import type { Equipment, Room } from "@/domain/room";

export interface RoomFilter {
  attendees: number;
  equipment: readonly Equipment[];
}

/** "12" -> 12. Returns null unless the value is a whole number of at least 1. */
export function parseAttendees(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

/**
 * F1: capacity >= attendees. F2: the room has ALL selected equipment.
 * Returns a new array and never changes the rooms passed in.
 */
export function filterRooms(rooms: readonly Room[], { attendees, equipment }: RoomFilter): Room[] {
  return rooms.filter(
    (room) => room.capacity >= attendees && equipment.every((item) => room.equipment.includes(item))
  );
}

/** The rooms to list for the raw form values. Invalid attendees list no rooms. */
export function visibleRooms(
  rooms: readonly Room[],
  attendeesText: string,
  equipment: readonly Equipment[]
): Room[] {
  const attendees = parseAttendees(attendeesText);
  return attendees === null ? [] : filterRooms(rooms, { attendees, equipment });
}
