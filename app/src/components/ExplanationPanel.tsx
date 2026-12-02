import { INPUT_CLASS, LABEL_CLASS } from "@/components/styles";
import type { ExplanationOutcome, FallbackProblem } from "@/explain/explainService";
import type { MockMode } from "@/explain/mockAdapter";
import type { ExplanationState } from "@/explain/useExplanation";

interface ExplanationPanelProps {
  state: ExplanationState;
  mockMode: MockMode;
  onMockModeChange: (mode: MockMode) => void;
  onExplain: () => void;
}

const PROBLEM_LABEL: Record<FallbackProblem, string> = {
  timeout: "the AI service did not answer in time",
  "api-error": "the AI service returned an error",
  "invalid-output": "the AI answer did not pass validation",
};

function Outcome({ outcome }: { outcome: ExplanationOutcome }) {
  if (outcome.source === "rejected") {
    return (
      <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">No explanation</p>
        <p className="mt-1 text-slate-700">This request cannot be explained: {outcome.error}</p>
      </div>
    );
  }
  if (outcome.source === "fallback") {
    return (
      <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
          Standard explanation (AI explanation unavailable)
        </p>
        <p className="mt-1 text-slate-800">{outcome.explanation}</p>
        <p className="mt-1 text-xs text-slate-600">Reason: {PROBLEM_LABEL[outcome.problem]}.</p>
      </div>
    );
  }
  return (
    <div className="mt-3 rounded-md border border-dashed border-indigo-300 bg-indigo-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-800">
        AI-generated explanation ({outcome.adapterLabel})
      </p>
      <p className="mt-1 text-slate-800">{outcome.explanation}</p>
    </div>
  );
}

export function ExplanationPanel({ state, mockMode, onMockModeChange, onExplain }: ExplanationPanelProps) {
  return (
    <section
      aria-label="Explanation"
      className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm"
    >
      <p className="text-xs text-slate-500">
        Optional. The status above is the confirmed result from the booking rules; the explanation only
        describes it.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="mock-mode" className={LABEL_CLASS}>
            Mock adapter mode (demo only)
          </label>
          <select
            id="mock-mode"
            value={mockMode}
            onChange={(event) => onMockModeChange(event.target.value as MockMode)}
            className={INPUT_CLASS}
          >
            <option value="normal">Normal mock answer</option>
            <option value="timeout">Simulate timeout</option>
            <option value="api-error">Simulate API failure</option>
          </select>
        </div>
        <button
          type="button"
          onClick={onExplain}
          disabled={state.status === "loading"}
          className="rounded-md border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
        >
          {state.status === "loading" ? "Explaining…" : "Explain availability"}
        </button>
      </div>
      <div aria-live="polite">{state.status === "done" && <Outcome outcome={state.outcome} />}</div>
    </section>
  );
}
