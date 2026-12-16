# ScreenDiff Review

[![CI](https://github.com/Humerez-Sebas/screendiff-review/actions/workflows/ci.yml/badge.svg)](https://github.com/Humerez-Sebas/screendiff-review/actions/workflows/ci.yml)

A simplified, independent prototype inspired by my internship work. No proprietary code or data.

I built it as part of my capstone for my internship as a frontend intern on the UX/UI team at
Loftware. Everything here was written from scratch, and the data is invented: two versions of a
fictional checkout page.

**Live demo:** https://screendiff-review.vercel.app

![Review screen with a ghost selected](docs/screenshot.png)

## What it shows

The screen reviews one group of screenshots: a baseline (v1) and two compared versions (v2, v3).

1. **Ghosts for removed elements.** An element that exists in the baseline but not in the compared
   version is drawn on the compared side as a dashed red "ghost" at its old position. Selecting it
   highlights the baseline element and its row in the table, and the other way round.
2. **A human decision on an AI recommendation.** The reviewer approves or rejects. Going against
   the AI asks for a reason (at least 10 characters), and Review & Confirm stays disabled until the
   decision is valid. If the AI call fails, the decision is blocked and a Retry button appears.
3. **Zen mode.** Hides unchanged elements, turns the baseline into a mini-map with a blue focus
   zone, and zooms the compared side into the area where the differences are. Zen mode is my own
   exploration after feedback from a senior engineer. **It was not deployed at the company.**

## Run it

Requires Node 22.22+ (or 24.15+).

```bash
npm ci
npm start            # http://localhost:4200
npm run lint         # ESLint (angular-eslint), strict rules
npm run format:check # Prettier
npm run test:ci      # Vitest with coverage, random test order
npm run build        # production build in dist/screendiff-review/browser
```

## Force the AI failure

- Open the page with `?failAi=1`, for example https://screendiff-review.vercel.app/?failAi=1, or
- open **Dev tools** at the bottom of the decision panel and tick **Simulate AI failure**.

The next recommendation call fails, the decision is locked, and **Retry** loads it again.

## Architecture

```mermaid
flowchart LR
  subgraph UI[Components]
    Header[ReviewHeader]
    Canvas[LayoutCanvas x2]
    Table[DiffTable]
    Card[RecommendationCard]
    Form[DecisionForm / DecisionReceipt]
  end
  Page[ReviewPage] --> UI
  Page --> CS[ComparisonStore]
  Page --> DS[DecisionStore]
  CS --> Logic[Pure logic: canvas boxes, ghosts, selection, zen, diff rows]
  DS --> Rules[Pure logic: decision rules]
  CS --> API[(ReviewApi)]
  DS --> API
  API -.implemented by.-> Mem[InMemoryReviewApi + invented fixtures]
  Mem --> Switch[AiFailureSwitch]
```

- **Pure logic** (`src/app/logic`) holds every rule as small functions with no Angular code. It is
  covered at 100%.
- **Stores** (`src/app/state`) hold signals and computed values, call the API and ignore stale
  responses when the reviewer switches versions quickly.
- **Components** are standalone, `OnPush`, and only use `input()` and `output()`.
- **`ReviewApi`** is an abstract class. The app uses an in-memory version with simulated latency
  (comparison 250 ms, recommendation 800 ms, submit 300 ms). Tests swap it for a mock.

## Design decisions

- **Ghosts are a separate, derived list.** The comparison returns pairs `{ left, right, status }`,
  and a removed pair has `right === null`. Instead of changing the backend or adding new statuses,
  the frontend builds ghosts from `left` of removed pairs. Keeping them out of the compared list
  means a click index on the compared canvas still maps to the right pair.
- **Ghost selection is its own state.** The selection is `{ pairId, ghostId }`, so a removed element
  can be selected from four places (baseline, ghost, compared side or table row) and stay in sync.
  Changing the version or clicking empty canvas clears it.
- **Status never relies on color alone.** Every status has a symbol and a word: `~ Changed`,
  `+ Added`, `− Removed`. The baseline stays neutral so color only means "difference".
- **The reviewer owns the decision.** Overrides need a reason, which is stored next to the AI's
  recommendation. That record is what a team would use to measure disagreements and improve the
  model.
- **Zen keeps the indexes stable.** Unchanged elements are marked hidden instead of removed, so
  selection keeps working while zoomed. The zoom area is the bounding box of the differences plus
  a margin.
- **Accessibility.** Real buttons, radios and a select, visible focus, `aria-pressed` on toggles,
  labels on icon buttons, 44 px touch targets and AA contrast.

## Testing

- Vitest through the Angular unit-test builder, run in random order (`--sequence.shuffle`).
- Each spec has flat `it()` blocks and a local `setup()`, one test per case, static imports only.
- Test doubles live in `src/app/mocks` and only mock what is used.
- Coverage thresholds are enforced in CI.

## Limitations

- One group with invented data. Nothing is saved after a reload.
- Ghosts are plain rectangles: no rotation, and a ghost can overlap a new element at the same spot.
- Zen mode uses one zoom level for both axes, so a tall and narrow set of differences leaves empty
  space on the sides.
- The diff is computed from element ids. Elements that changed id would show as removed + added.
