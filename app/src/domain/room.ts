import type { Booking } from "@/domain/booking";

export type Equipment = "projector" | "whiteboard" | "video-conferencing" | "computers";

export interface Room {
  id: string;
  name: string;
  capacity: number;
  equipment: readonly Equipment[];
  blocked: boolean;
  bookings: readonly Booking[];
}
