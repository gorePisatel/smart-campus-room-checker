import { TimeField } from "@/components/TimeField";
import { CARD_CLASS } from "@/components/styles";

interface TimeCheckFormProps {
  startTime: string;
  endTime: string;
  canCheck: boolean;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  onCheck: () => void;
}

export function TimeCheckForm({
  startTime,
  endTime,
  canCheck,
  onStartChange,
  onEndChange,
  onCheck,
}: TimeCheckFormProps) {
  return (
    <section className={`mt-4 ${CARD_CLASS}`}>
      <h2 className="text-lg font-semibold text-slate-900">3. Check a time</h2>
      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TimeField id="start-time" label="Start time" value={startTime} onChange={onStartChange} />
        <TimeField id="end-time" label="End time" value={endTime} onChange={onEndChange} />
      </div>
      <button
        type="button"
        disabled={!canCheck}
        onClick={onCheck}
        className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        Check availability
      </button>
      {!canCheck && <p className="mt-2 text-sm text-slate-600">Choose a room above to check a time.</p>}
    </section>
  );
}
