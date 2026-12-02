import type { Equipment, Room } from "@/domain/room";

/** Fixed demo "now": 09:00, in minutes after midnight. The app never reads the real clock. */
export const DEMO_NOW = 540;

export const EQUIPMENT: readonly { id: Equipment; label: string }[] = [
  { id: "projector", label: "Projector" },
  { id: "whiteboard", label: "Whiteboard" },
  { id: "video-conferencing", label: "Video conferencing" },
  { id: "computers", label: "Computers" },
];

export function equipmentLabel(id: Equipment): string {
  return EQUIPMENT.find((item) => item.id === id)?.label ?? id;
}

/** Fictional catalog. Times are minutes after midnight on the demo day. */
export const ROOMS: readonly Room[] = [
  {
    id: "A101",
    name: "Room A101",
    capacity: 30,
    equipment: ["projector", "whiteboard"],
    blocked: false,
    bookings: [{ start: 600, end: 660 }], // 10:00–11:00 (the original Practice fixture)
  },
  {
    id: "B202",
    name: "Room B202",
    capacity: 12,
    equipment: ["whiteboard", "video-conferencing"],
    blocked: false,
    bookings: [{ start: 780, end: 840 }], // 13:00–14:00
  },
  {
    id: "C303",
    name: "Lab C303",
    capacity: 24,
    equipment: ["projector", "computers"],
    blocked: true,
    bookings: [],
  },
  {
    id: "D404",
    name: "Room D404",
    capacity: 6,
    equipment: ["whiteboard"],
    blocked: false,
    bookings: [{ start: 690, end: 750 }], // 11:30–12:30
  },
];
