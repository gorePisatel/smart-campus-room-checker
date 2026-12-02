import { useState } from "react";
import { AvailabilityPanel } from "@/components/AvailabilityPanel";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { RoomList } from "@/components/RoomList";
import { RoomRequirements } from "@/components/RoomRequirements";
import { TimeCheckForm } from "@/components/TimeCheckForm";
import { DEMO_NOW, EQUIPMENT, ROOMS } from "@/data/rooms";
import { decideAvailability, minutesToTimeLabel, toAvailabilityResult } from "@/domain/availability";
import type { Equipment } from "@/domain/room";
import { parseAttendees, visibleRooms } from "@/domain/roomFilters";
import type { ExplanationRequest } from "@/explain/contract";
import { createMockAdapter, type MockMode } from "@/explain/mockAdapter";
import { useExplanation } from "@/explain/useExplanation";

interface CheckedInterval {
  startTime: string;
  endTime: string;
}

interface AppProps {
  /** Adapter timeout and mock delay; tests pass small values. */
  explainTimeoutMs?: number;
  mockDelayMs?: number;
}

export default function App({ explainTimeoutMs, mockDelayMs = 400 }: AppProps = {}) {
  const [attendeesText, setAttendeesText] = useState("1");
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>("A101");
  const [startTime, setStartTime] = useState("11:00");
  const [endTime, setEndTime] = useState("12:00");
  // The interval the user last checked. Cleared when the times change.
  const [checked, setChecked] = useState<CheckedInterval | null>(null);
  const [mockMode, setMockMode] = useState<MockMode>("normal");

  const rooms = visibleRooms(ROOMS, attendeesText, equipment);
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null;
  // F5: the result is always computed for the room selected now.
  const decision =
    checked && selectedRoom ? decideAvailability({ ...checked, now: DEMO_NOW, room: selectedRoom }) : null;
  const result = decision ? toAvailabilityResult(decision) : null;

  // Only the deterministic decision and minimal context go to the adapter.
  const explanationRequest: ExplanationRequest | null =
    decision && selectedRoom && checked
      ? {
          roomLabel: selectedRoom.name,
          startTime: checked.startTime,
          endTime: checked.endTime,
          isAvailable: decision.isAvailable,
          reasonCode: decision.reasonCode,
        }
      : null;
  const explanation = useExplanation(explanationRequest, explainTimeoutMs);

  const applyFilters = (nextAttendeesText: string, nextEquipment: Equipment[]) => {
    setAttendeesText(nextAttendeesText);
    setEquipment(nextEquipment);
    const stillVisible = visibleRooms(ROOMS, nextAttendeesText, nextEquipment).some(
      (room) => room.id === selectedRoomId
    );
    if (!stillVisible) {
      // Do not keep a result for a room that is no longer listed.
      setSelectedRoomId(null);
      setChecked(null);
    }
  };

  const toggleEquipment = (item: Equipment) => {
    const next = equipment.includes(item)
      ? equipment.filter((e) => e !== item)
      : EQUIPMENT.map((e) => e.id).filter((id) => id === item || equipment.includes(id));
    applyFilters(attendeesText, next);
  };

  const changeTime = (setTime: (value: string) => void) => (value: string) => {
    setTime(value);
    setChecked(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
      <div className="mx-auto w-full max-w-2xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Smart Campus Room Availability</h1>
          <p className="mt-1 text-sm text-slate-600">
            This demo only checks availability. It does not save or confirm bookings.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Demo current time: <strong className="text-slate-700">{minutesToTimeLabel(DEMO_NOW)}</strong>
          </p>
        </header>

        <RoomRequirements
          attendeesText={attendeesText}
          attendeesValid={parseAttendees(attendeesText) !== null}
          equipment={equipment}
          onAttendeesChange={(value) => applyFilters(value, equipment)}
          onToggleEquipment={toggleEquipment}
        />

        <RoomList
          rooms={rooms}
          totalCount={ROOMS.length}
          selectedRoomId={selectedRoomId}
          onSelect={setSelectedRoomId}
        />

        <TimeCheckForm
          startTime={startTime}
          endTime={endTime}
          canCheck={selectedRoom !== null}
          onStartChange={changeTime(setStartTime)}
          onEndChange={changeTime(setEndTime)}
          onCheck={() => setChecked({ startTime, endTime })}
        />

        {result && selectedRoom && checked && (
          <AvailabilityPanel
            roomName={selectedRoom.name}
            interval={`${checked.startTime}–${checked.endTime}`}
            result={result}
          />
        )}

        {result && (
          <ExplanationPanel
            state={explanation.state}
            mockMode={mockMode}
            onMockModeChange={setMockMode}
            onExplain={() => explanation.explain(createMockAdapter(mockMode, mockDelayMs))}
          />
        )}

        <footer className="mt-6 text-xs text-slate-500">
          All times are on the same demo day. Touching endpoints are allowed; bookings longer than 120 minutes
          are rejected.
        </footer>
      </div>
    </div>
  );
}
