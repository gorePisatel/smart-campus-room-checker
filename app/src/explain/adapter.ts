import type { PromptMessages } from "@/explain/prompt";

/**
 * Port for an LLM: takes prompt messages and returns the model's raw text.
 * The service depends only on this interface. A real adapter would run on a
 * server that keeps the API key; this project has no backend (AGENTS.md), so
 * the app uses the labelled mock in mockAdapter.ts.
 */
export interface ExplanationAdapter {
  readonly label: string;
  complete(messages: PromptMessages, signal: AbortSignal): Promise<string>;
}
