# Hand Betting Game

A web-based **Mahjong Hi-Lo betting game**. You're dealt a hand of Mahjong tiles
and bet whether the **next** hand's total will run **higher** or **lower**.
Dragon and Wind tiles aren't worth a fixed amount — their value drifts up and
down as you win and lose, so the odds shift under your feet until a tile breaks
its limit or the wall runs dry.

Built as an **Nx monorepo** with an **Angular** front end, a **NestJS** REST API,
**MongoDB** persistence, and a **pure, framework-agnostic game engine** shared
between them.

---

## Gameplay & rules

- A **hand** is 3 tiles drawn from the draw pile; its **total** is the sum of
  the tile values.
- Each round you **Bet Higher** or **Bet Lower** on the next hand's total:
  - **Correct → win:** +1 to your score, and every non-number tile in the new
    hand gains **+1** value.
  - **Wrong (or a tie) → loss:** every non-number tile in the new hand loses **−1**.
- **Tile values**
  - **Number tiles** (Dots/Bamboo/Characters 1–9): value = face value, fixed.
  - **Dragons & Winds**: start at **5** and scale dynamically (±1) per the rule
    above. The value is tracked per tile *kind* and shared across its copies.
- **Deck**: the draw and discard pile counts are always shown. When the draw
  pile can't fill a hand, a fresh deck is combined with the discard pile and
  reshuffled.
- **Game over** when either:
  1. any Dragon/Wind tile value reaches **0 or 10**, or
  2. the draw pile is exhausted for the **3rd time**.
- Your final score can be saved to the **top-5 leaderboard**.

> The exact rules (hand size, base value, bounds, scoring, deck size) live in
> [`libs/game-engine/src/lib/config.ts`](libs/game-engine/src/lib/config.ts) and
> are fully tunable — new variants are a config change, not a rewrite.

---

## Tech stack

| Layer        | Choice                                                            |
| ------------ | ----------------------------------------------------------------- |
| Monorepo     | **Nx** (apps + libs, tagged module boundaries)                    |
| Front end    | **Angular 21** — standalone components, signals, zoneless         |
| Back end     | **NestJS** (Node + Express) — REST API, DI, global validation     |
| Persistence  | **MongoDB** via Mongoose, with an in-memory fallback              |
| Shared logic | Pure TypeScript **game engine** + shared API types               |
| Tests        | **Vitest** (engine, Angular) and **Jest** (Nest)                  |

---

## Project structure

```
apps/
  web/                     Angular client
    src/app/
      core/                game-state service (signals over the engine), API client
      components/          tile, hand, history, deck-counters, bet-controls
      pages/               landing, game, summary
  api/                     NestJS REST API
    src/app/leaderboard/   controller, service, repository (Mongo + in-memory), schema, DTOs
libs/
  game-engine/             PURE game logic — tiles, deck, rules, engine, config (+ unit tests)
  shared-types/            API contract shared by web + api (LeaderboardEntry, CreateScore)
```

The game engine has **no framework imports** and is deterministic given a seed,
so it is unit-tested in isolation and could run on the server unchanged.

---

## Getting started

### Prerequisites

- **Node 20+** and npm
- *(Optional)* **Docker** or a local MongoDB, only if you want persistent scores

### Install

```bash
npm install
```

### Run on a single port (quickest — recommended)

Build both apps, then start the API: when a web build is present, the API
serves the Angular app from the **same origin**, so the whole game — UI *and*
leaderboard — runs on **one port** with no cross-origin setup.

```bash
npx nx run-many -t build        # builds web + api
node dist/apps/api/main.js      # serves everything at http://localhost:3000
```

Open **http://localhost:3000**. (Set `PORT` to use a different port, and
`MONGODB_URI` to persist scores — see below.)

### Run (development, with live reload)

For active development, run the two apps separately so the client hot-reloads:

```bash
npx nx serve api     # http://localhost:3000/api
npx nx serve web     # http://localhost:4200
```

Open **http://localhost:4200**. In dev the client calls the API directly on
port 3000 (the API enables CORS); the single-port build above uses the same
origin. The API base is resolved at runtime — see
[`apps/web/src/app/core/api.config.ts`](apps/web/src/app/core/api.config.ts).

By default the API uses an **in-memory** leaderboard, so it runs with **zero
external dependencies** — great for a quick try or the demo. Scores reset when
the API restarts.

### Run with MongoDB (persistent leaderboard)

Start MongoDB (e.g. via Docker) and set `MONGODB_URI` when launching the API
(works with either run mode above):

```bash
docker run -d --name hb-mongo -p 27017:27017 mongo:7

# single-port:
MONGODB_URI=mongodb://localhost:27017/hand_betting node dist/apps/api/main.js
# or in dev:
MONGODB_URI=mongodb://localhost:27017/hand_betting npx nx serve api
```

The API logs which store it's using on startup. When `MONGODB_URI` is set it
persists to MongoDB; otherwise it falls back to in-memory automatically.

### Test & lint

```bash
npx nx run-many -t test         # game-engine, web (Vitest) + api (Jest)
npx nx run-many -t lint
```

---

## Design notes

- **Separation of concerns.** All game rules are pure functions in
  `libs/game-engine`. Angular only adapts them to signals; Nest only exposes the
  leaderboard. This is the "feature-ready" core the brief asks for — new rules
  or a server-authoritative mode slot in without touching the UI.
- **Typed contract.** `libs/shared-types` holds the leaderboard DTOs used by
  both sides, so the API contract can't silently drift.
- **Swappable persistence.** The API depends on a `LeaderboardRepository`
  interface; Mongo and in-memory implementations are chosen at startup. Adding a
  new store is a new class, not a controller change.
- **Module boundaries** are enforced by Nx tags (`scope:*`, `type:*`) so apps
  can use shared libs but libs can't reach into apps.
- **Polish.** A single design-token sheet drives the theme; tiles deal in with a
  staggered animation, bets give immediate win/loss feedback, the layout is
  responsive, and `prefers-reduced-motion` is respected.

---

## Handwritten vs. AI

This project was built collaboratively with an AI coding assistant.

- **AI-assisted:** scaffolding the Nx workspace and generators, boilerplate
  (component/module shells, configs), the bulk of the CSS, the README, and test
  scaffolding.
- **Human-directed / hand-authored:** the overall architecture and stack
  decisions (Nx + Angular + NestJS + Mongo), the **game-engine
  design and rules interpretation**, the repository abstraction and persistence
  strategy, the runtime API-base resolution, and review/validation of all logic
  (the engine's behaviour is pinned by hand-written unit tests).

Every line was read, run, and verified — the full game loop, validation, and
leaderboard round-trip were exercised end-to-end in a real browser.
