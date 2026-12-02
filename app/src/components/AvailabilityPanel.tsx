import type { AvailabilityResult } from "@/domain/availability";

interface AvailabilityPanelProps {
  roomName: string;
  interval: string;
  result: AvailabilityResult;
}

export function AvailabilityPanel({ roomName, interval, result }: AvailabilityPanelProps) {
  const available = result.kind === "available";
  return (
    <section
      aria-live="polite"
      className={`mt-4 rounded-lg border p-4 text-sm shadow-sm ${
        available ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
      }`}
    >
      <p className="text-slate-600">
        Result for {roomName}, {interval}
      </p>
      <p className={`mt-1 text-base font-semibold ${available ? "text-green-800" : "text-red-800"}`}>
        {available ? "Available" : "Unavailable"}
      </p>
      <p className={`mt-1 ${available ? "text-green-700" : "text-red-700"}`}>
        {result.kind === "available" ? result.message : result.reason}
      </p>
    </section>
  );
}
