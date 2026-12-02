# Smart Campus Room Availability Checker

A small single-page web app that **checks** whether a fictional campus room is free at a given time.
It never creates, saves or confirms a booking. There is no login, payment, live API, database or
environment variable. All data is fictional.

This repository is the team repository for **Practice #13 (Team Workflow and Collaboration)** of the course
"AI-driven Software Engineering". It starts from the final version of the project built in earlier practices.

Stack: React 18, TypeScript, Vite, Tailwind CSS, Vitest. Tested with **Node.js 22** and **npm 10**.

## Install

You need Node.js 22 (it includes npm 10) and Git.

Windows (PowerShell):

```powershell
git clone https://github.com/ualik12/smart-campus-room-checker.git
cd smart-campus-room-checker\app
npm ci
```

macOS / Linux:

```bash
git clone https://github.com/ualik12/smart-campus-room-checker.git
cd smart-campus-room-checker/app
npm ci
```

`npm ci` installs the exact versions from `package-lock.json`. Do not use `npm install` for setup.

## Run

From the `app` folder (same command on Windows and macOS):

```bash
npm run dev
```

Then open <http://localhost:5173>.

## Test

From the `app` folder (same commands on Windows and macOS):

```bash
npm test             # all automated tests, once
npm run typecheck    # TypeScript check
npm run lint         # ESLint
npm run format:check # Prettier check
npm run build        # production build into app/dist
```

CI (`.github/workflows/ci.yml`) runs the same checks on every pull request.
To run the fast checks before each commit, enable the hook once per clone (from the repository root):

```bash
git config core.hooksPath .githooks
```

## Folder layout

| Path | What it is |
|---|---|
| `app/src/data/rooms.ts` | Fictional room catalog (4 rooms) and the fixed demo time |
| `app/src/domain/booking.ts` | Booking rules AC1–AC4 (pure functions) |
| `app/src/domain/availability.ts` | Form validation and the messages shown on the page |
| `app/src/domain/roomFilters.ts` | Capacity and equipment filters |
| `app/src/explain/` | "Explain availability" box with a **mock** LLM adapter (no network, no key) |
| `app/src/components/` | UI components |
| `app/src/**/*.test.ts(x)` | Automated tests (Vitest) |
| `docs/ARCHITECTURE.md` | Data flow and module rules |
| `AGENTS.md` | Rules for AI coding agents (Claude Code loads it through `CLAUDE.md`) |

## Fixed demo data

The demo current time is fixed at **09:00**. The app never reads the real clock.

| ID | Name | Capacity | Equipment | Blocked | Bookings |
|---|---|---|---|---|---|
| A101 | Room A101 | 30 | Projector, Whiteboard | No | 10:00–11:00 |
| B202 | Room B202 | 12 | Whiteboard, Video conferencing | No | 13:00–14:00 |
| C303 | Lab C303 | 24 | Projector, Computers | **Yes** | none |
| D404 | Room D404 | 6 | Whiteboard | No | 11:30–12:30 |

## Rules

- **AC1:** start must be before end, inside the day, and strictly after 09:00.
- **AC2:** at most 120 minutes. Exactly 120 is allowed.
- **AC3:** a blocked room is never available.
- **AC4:** no overlap with a booking. Touching endpoints are allowed.
- **AC5:** checking never changes booking data.
- **AC6:** invalid input shows understandable feedback at desktop and mobile widths.
- **F1–F5:** capacity and equipment filters, empty state, and the result refreshes when the room changes.

## Team workflow

- `main` is protected: changes arrive only through a pull request.
- Every change starts with an issue. The branch, commits and pull request reference it.
- Another team member reviews and approves the pull request before it is merged. Nobody approves their own work.
- AI assistants may help, but a human reviews every change before merge (see `AGENTS.md`).
