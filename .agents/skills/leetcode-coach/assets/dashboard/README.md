# Coach dashboard

A read-only HUD over a leetcode-coach practice repo. It reads `db/*.jsonl`,
`sessions/`, `NOTES.md` and `TAGS.md` and renders the training record —
activity, ability, sessions, tags, timing.

**It never writes to the repo.** No git, no `db/` mutation, no file creation.
Everything it shows already exists on disk; if a number looks wrong, the record
is what's wrong.

## Running it

```bash
cd <skill>/assets/dashboard
npm install                                   # first run only
COACH_REPO_ROOT=/path/to/practice-repo npm run dev
```

Then open the printed URL (default <http://localhost:5273>).

| Command | What it does |
|---|---|
| `npm run dev` | Dev server against a real repo. Live-refreshes on any change under `db/` or `sessions/`. |
| `npm run demo` | Serves the bundled synthetic fixture instead — useful before the first real session. Banner marks it clearly. |
| `npm run build` | Type-check + production bundle into `dist/`. |
| `npm run preview` | Serve the built bundle; the data API is mounted here too. |
| `npm run typecheck` | `tsc --noEmit`. |

### Finding the repo

`COACH_REPO_ROOT` wins if set. Otherwise the plugin walks up from the dashboard's
own directory looking for a directory containing both `TAGS.md` and
`tools/coachdb.py` — which works when the skill is vendored inside the practice
repo (`.claude/skills/leetcode-coach/assets/dashboard`), but *not* when the skill
is installed globally. **Pass `COACH_REPO_ROOT` explicitly** and it always works.

If no repo is found the app says so rather than rendering a convincing zero.

## Layout

```
plugins/coachData.ts     Vite plugin: repo → GET /api/snapshot, plus file watching
src/lib/types.ts         Wire format — mirrors the coachdb JSONL rows
src/lib/analytics.ts     Derived metrics (port of coachdb.py's cmd_stats)
src/lib/palette.ts       Validated data-viz palette, by role
src/components/hud.tsx   Panels, stat tiles, legends, table twins, tooltips
src/components/charts.tsx  Hand-rolled SVG marks
src/views/               Overview · Ability · Sessions · Tags · Timing
scripts/make-demo-fixture.mjs  Regenerates fixtures/demo-snapshot.json
```

### Why the analytics are a port, not a call

`src/lib/analytics.ts` recomputes wall/active time, time-in-state, hint latency
and pause pairing in TypeScript, duplicating `tools/coachdb.py`'s `cmd_stats`.
That duplication is deliberate — the dashboard stays a pure static reader with
no Python subprocess — but it means **the two must be changed together**. Same
`BREAK_S` (1800s), same "a gap accrues to the state we were in", same "a pause's
`gap_s` sits on the event that ends it". A dashboard that quietly disagrees with
the debrief numbers is worse than no dashboard.

## Design

GitHub Primer (dark) as the design system, flat 2D game-UI treatment: 1px line
art, strict grid, no radii, no shadows, no soft gradients.

Chart colour is computed, not chosen by eye. Each set below was run through the
dataviz skill's `validate_palette.js` against the Primer canvas `#0d1117`:

| Role | Values | Result |
|---|---|---|
| Categorical (tag namespaces) | `#2f81f7` `#1a7f37` `#c0871c` | all-pairs PASS — CVD ΔE 8.6, normal-vision ΔE 21.1 |
| Ordinal — hint ladder L0→L4 | `#693e00`…`#d29922` | PASS — monotone L, light end 2.06:1 |
| Ordinal — magnitude | `#0d419d`…`#58a6ff` | PASS — light end 2.04:1 |
| Ordinal — activity heat | `#11552b`…`#39d353` | PASS — light end 2.13:1 |
| Status (outcomes) | Primer semantic fg | reserved; always shipped with a glyph + label |

Two consequences worth knowing before editing `palette.ts`:

- **There are only three categorical slots.** Past three this palette no longer
  clears the all-pairs CVD floor, so a fourth tag namespace folds into a neutral
  `other` rather than getting a generated hue.
- **Primer's `.fg` steps are tuned for text, not marks** — most sit above the
  dark-mode lightness band (L 0.48–0.67). The values above are stepped down into
  it. Re-run the validator if you change any of them.

Every chart has a table twin behind the `Table` toggle, and tooltips only ever
enhance a value that is already reachable another way.
