import { EQUIPMENT } from "@/data/rooms";
import type { Equipment } from "@/domain/room";
import { CARD_CLASS, INPUT_CLASS, LABEL_CLASS } from "@/components/styles";

interface RoomRequirementsProps {
  attendeesText: string;
  attendeesValid: boolean;
  equipment: readonly Equipment[];
  onAttendeesChange: (value: string) => void;
  onToggleEquipment: (item: Equipment) => void;
}

export function RoomRequirements({
  attendeesText,
  attendeesValid,
  equipment,
  onAttendeesChange,
  onToggleEquipment,
}: RoomRequirementsProps) {
  return (
    <section className={CARD_CLASS}>
      <h2 className="text-lg font-semibold text-slate-900">1. Room requirements</h2>
      <div className="mt-3">
        <label htmlFor="attendees" className={LABEL_CLASS}>
          Attendees
        </label>
        <input
          id="attendees"
          type="number"
          min={1}
          inputMode="numeric"
          value={attendeesText}
          onChange={(e) => onAttendeesChange(e.target.value)}
          className={`${INPUT_CLASS} sm:w-40`}
        />
        {!attendeesValid && (
          <p role="alert" className="mt-1 text-sm text-red-700">
            Enter the number of attendees as a whole number, 1 or more.
          </p>
        )}
      </div>
      <fieldset className="mt-4">
        <legend className={LABEL_CLASS}>Required equipment</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {EQUIPMENT.map((item) => (
            <label key={item.id} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                id={`equipment-${item.id}`}
                checked={equipment.includes(item.id)}
                onChange={() => onToggleEquipment(item.id)}
                className="h-4 w-4 rounded border-slate-300"
              />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
