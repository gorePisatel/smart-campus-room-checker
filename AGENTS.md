# AGENTS.md

Instructions for AI coding agents (and people) working in this repository. Claude Code loads this file through `CLAUDE.md`, which imports it. Other agents should be given this file explicitly.

## Purpose

Smart Campus room availability checker: a single responsive page with a catalog of fictional rooms. It only checks availability. It does not create, save or confirm bookings. An optional "Explain availability" box describes the decision with a **mock** LLM adapter; it never decides availability.

The catalog holds four fictional rooms. SIS #4 extended the one-room Practice #09 checker. Do not add rooms, real names or real personal data without approval.

## Architecture

Stack: React 18, TypeScript (strict), Vite, Tailwind CSS, Vitest with jsdom and Testing Library for UI tests. No backend, no database, no environment variables. Data flow and module rules are in `docs/ARCHITECTURE.md`.

| Path (inside `app/`) | Purpose |
|------|---------|
| `src/main.tsx` | Entry point: mounts `App` |
| `src/data/rooms.ts` | Room catalog, `DEMO_NOW` (540 = 09:00) and the equipment list. This is the only place with demo data |
| `src/domain/booking.ts` | Pure rules AC1–AC4: `findUnavailableReason`, `canBook` |
| `src/domain/availability.ts` | Form-value validation and the page decision (`decideAvailability`), with reason messages |
| `src/domain/roomFilters.ts` | Pure F1/F2 filtering: `filterRooms`, `parseAttendees`, `visibleRooms` |
| `src/domain/room.ts` | `Room` and `Equipment` types |
| `src/explain/` | Explanation feature: contract and validation, prompt, adapter interface, **mock** adapter, service with timeout and fallback, `useExplanation` hook |
| `src/components/` | UI components only. No rules or data in them |
| `src/App.tsx` | UI state and composition |
| `src/**/*.test.ts(x)` | Vitest suites. `App.test.tsx` and `App.explain.test.tsx` are the UI tests |

Outside `app/`: `docs/ARCHITECTURE.md` describes the data flow. This is the Practice #13 team repository: coursework reports and earlier history stay in the course repository and are not part of it.

## Setup

Node.js 22 and npm 10. From `app/`: `npm ci` installs the exact versions from `package-lock.json`. Do not use `npm install` for setup, because it can rewrite the lockfile.

The repository sits in an iCloud-synced folder. If tests hang or `typecheck` reports files such as `react 2`, iCloud has evicted or duplicated files in `node_modules`; reinstall with `npm ci` or run the checks from a copy outside iCloud, and say so in the report.

## Commands you may run without asking

From `app/`: `npm ci`, `npm test`, `npm run test:watch`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run format` (only on files you changed), `npm run build`, `npm run dev`, `npm run preview`, `npm audit` (read-only), `npm ls`, `npx vitest run <file>`.

Read-only Git: `git status`, `git diff`, `git log`, `git show`, `git branch`.

## Code style

- TypeScript strict mode. No `any` and no non-null assertions in app code. Prefer a type guard to an `as` cast for untrusted input.
- Prettier settings in `app/.prettierrc.json` (110 columns); ESLint config in `app/eslint.config.js`. Do not disable rules inline.
- Keep rules, filtering, data and UI in their own modules, as listed above.
- Keep `findUnavailableReason`, `canBook` and `filterRooms` pure: no input mutation, no real clock, no I/O.
- Import project modules through the `@/` alias, which maps to `app/src/`. Tests may import siblings with relative paths.
- Keep changes small. Use a design pattern only for a problem that exists now.

## Tests and acceptance criteria

- AC1: accept only `0 <= start < end <= 1440` with `start` strictly after the supplied current time.
- AC2: reject durations longer than 120 minutes. Exactly 120 is allowed.
- AC3: reject a blocked room.
- AC4: reject overlaps. Touching endpoints are allowed.
- AC5: never change booking data while checking.
- AC6: give understandable feedback at desktop and mobile widths.
- F1: capacity must be at least the number of attendees.
- F2: the room must have all selected equipment.
- F3: a blocked room is never available.
- F4: show an empty state when nothing matches.
- F5: changing the room refreshes the result, and a room removed by a filter keeps no result.
- E1: the explanation never changes or contradicts the confirmed status; adapter timeouts and errors show the standard explanation.

Derive expected test results from the criteria, not from current output. In a rejection test, keep all other inputs valid. Add a test that fails before a bug fix and passes after it.

## Required checks

Run all of these from `app/` before reporting a change as finished, and report the real output:

```bash
npm test
npm run typecheck
npm run lint
npm run format:check
npm run build
```

CI (`.github/workflows/ci.yml`) runs the same checks. The pre-commit hook (`.githooks/pre-commit`) runs all of them except the build. If the page changed, check it at desktop width and at about 390 px.

## Needs human approval first

- Adding, removing or upgrading dependencies, including `npm audit fix` and any change to `package.json` or `package-lock.json`.
- Changing CI, the pre-commit hook, `tsconfig*.json`, ESLint or Prettier settings.
- Changing `DEMO_NOW`, the room fixtures or an acceptance criterion (then update the tests and the README too).
- Committing, pushing, opening a pull request, merging or submitting anything.
- Skipping the pre-commit hook (`--no-verify`). Only with approval, and only after running the same checks another way.

## Never

- Add secrets, tokens, `.env` files, API keys, real personal data or external production services. The app needs no environment variables.
- Deploy or publish anything, or add a deploy step to CI.
- Add a backend, database, authentication, payments, live APIs or booking creation. A real LLM adapter would need a server for the key and human approval first.
- Run destructive commands: `rm -rf` outside `app/dist` and `app/node_modules`, `git reset --hard`, `git clean -fd`, `git push --force`, `git branch -D`, rewriting history, or deleting another person's work.
- Delete or weaken existing tests, or change a test's expected value to match wrong output.
- Use the real clock in app code.

## Review gate

1. Work on a branch, worktree or copy, never on `main` directly. Save a checkpoint first.
2. Show the planned diff and wait for human approval before editing. Reject unrelated refactoring.
3. Report the changed files and the real output of every check. Mark checks you did not run as "Not run" and browser checks you could not do as "Pending manual verification".
4. A human reviews the diff, test output and build result. An agent never accepts, merges or releases its own change.
