import { equipmentLabel } from "@/data/rooms";
import { intervalLabel } from "@/domain/availability";
import type { Room } from "@/domain/room";
import { CARD_CLASS } from "@/components/styles";

interface RoomListProps {
  rooms: readonly Room[];
  totalCount: number;
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
}

export function RoomList({ rooms, totalCount, selectedRoomId, onSelect }: RoomListProps) {
  return (
    <section className={`mt-4 ${CARD_CLASS}`}>
      <h2 className="text-lg font-semibold text-slate-900">
        2. Choose a room{" "}
        <span className="text-sm font-normal text-slate-500">
          ({rooms.length} of {totalCount} match)
        </span>
      </h2>
      {rooms.length === 0 ? (
        <p role="status" className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          No rooms match these requirements. Try fewer attendees or less equipment.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              selected={room.id === selectedRoomId}
              onSelect={() => onSelect(room.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function RoomCard({ room, selected, onSelect }: { room: Room; selected: boolean; onSelect: () => void }) {
  return (
    <label
      htmlFor={`room-${room.id}`}
      className={`block cursor-pointer rounded-md border p-3 text-sm ${
        selected ? "border-blue-500 ring-1 ring-blue-500" : "border-slate-200"
      }`}
    >
      <span className="flex items-center gap-2">
        <input
          type="radio"
          name="room"
          id={`room-${room.id}`}
          checked={selected}
          onChange={onSelect}
          className="h-4 w-4"
        />
        <span className="font-semibold text-slate-900">{room.name}</span>
        {room.blocked && (
          <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-800">Blocked</span>
        )}
      </span>
      <span className="mt-1 block text-slate-600">Capacity: {room.capacity}</span>
      <span className="block text-slate-600">Equipment: {room.equipment.map(equipmentLabel).join(", ")}</span>
      <span className="block text-slate-600">
        Bookings today:{" "}
        {room.bookings.length === 0
          ? "none"
          : room.bookings.map((b) => intervalLabel(b.start, b.end)).join(", ")}
      </span>
    </label>
  );
}
