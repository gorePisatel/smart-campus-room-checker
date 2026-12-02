# Architecture

A single-page React app. It checks whether a fictional room is free. It never saves anything and has no backend.

## Data flow

```
data/rooms.ts ──► domain/roomFilters.ts ──► App.tsx (state) ──► components/*
 (ROOMS, DEMO_NOW)   F1/F2 filtering           │
                                               ▼
                                 domain/availability.ts   form values → decision + message
                                               │
                                               ▼
                                 domain/booking.ts        pure rules AC1–AC4

App.tsx ── decision (isAvailable, reasonCode) ──► explain/useExplanation.ts
                                                       │
                                                       ▼
                     explain/explainService.ts  validate → prompt → adapter (timeout) → validate → fallback
                                                       │
                                                       ▼
                     explain/adapter.ts (interface) ◄── explain/mockAdapter.ts (mock, no network)
```

The explanation path only reads the decision. It never changes the status or the booking data.

## Modules

| Module | Responsibility | May import |
|---|---|---|
| `src/data/rooms.ts` | Fictional catalog, fixed `DEMO_NOW = 540` (09:00), equipment labels | `domain/room` types |
| `src/domain/booking.ts` | `findUnavailableReason` returns the first failed rule, `canBook` returns a boolean | nothing |
| `src/domain/availability.ts` | Parses `HH:MM` and maps a reason code to a user message | `domain/booking` |
| `src/domain/roomFilters.ts` | `filterRooms`, `parseAttendees`, `visibleRooms` | `domain/room` |
| `src/explain/*` | Explanation contract and validation, prompt, adapter interface, mock adapter, service, `useExplanation` hook | `domain/availability` types; never `domain/booking` decisions |
| `src/components/*` | Presentation only | domain and explain types, `data/rooms` labels |
| `src/App.tsx` | UI state: filters, selected room, last checked interval | everything above |

## Rule order in `findUnavailableReason`

The first failing rule wins: invalid number → end not after start → outside the day → not after now → longer than 120 min → blocked → unreadable stored booking → overlap.

## Invariants

- The domain functions are pure: no input mutation, no real clock, no I/O.
- A stored booking that is not a finite interval with `start < end` makes the check fail closed.
- The app reads no environment variables (see `.env.example`).

## Quality gates

| Gate | Where |
|---|---|
| Format, lint, typecheck, tests | `.githooks/pre-commit` (enable with `git config core.hooksPath .githooks`) |
| The same checks plus build and a runtime dependency audit | `.github/workflows/ci.yml` |
| Human review of the diff and the evidence | `AGENTS.md`, "Review gate" |
