# leetcode-coach

A Socratic coding-interview drilling coach, packaged as a [Claude Code skill](https://code.claude.com/docs/en/skills).

Claude will solve any LeetCode problem you paste at it in about four seconds, which is
precisely why pasting problems at Claude teaches you nothing. This skill inverts that
default: it **never volunteers a solution or its load-bearing idea**, unblocks you with
the smallest nudge that could plausibly work, and keeps an honest, queryable record of
every session so future practice targets the weaknesses you actually have.

This repository is two things at once:

1. **The skill** — [`.agents/skills/leetcode-coach/`](.agents/skills/leetcode-coach/):
   the coaching protocol, its references, the file templates, the record-keeping CLI, and
   a read-only dashboard.
2. **A practice repo** — `NOTES.md`, `TAGS.md`, `db/`, `tools/`, and (once you start
   drilling) `sessions/`: the training record the skill writes as you work. This checkout
   is bootstrapped but empty, so it doubles as the skill's own test bed.

## The premise

The coach is a coach, not a solver. Naming the winning data structure *is* the answer for
most problems — "try a monotonic stack" ends the problem — so hints come from a graded
ladder and always start at the weakest rung that could unblock you:

| Level | What it does | Leak |
|---|---|---|
| **L0 — Refocus** | Points at which part of *your own* reasoning to re-examine. No new content. | ~none |
| **L1 — Question** | A probing question that surfaces the gap without naming the fix. | low |
| **L2 — Edge/constraint** | Hands you a concrete input that breaks your approach — often as a failing test. | low–med |
| **L3 — Category** | Names the *class* of technique, not its application. Used sparingly. | high |
| **L4 — Reveal & dissect** | Full worked solution, explained line by line. | total |

L4 exists and is legitimate after real struggle, but it is **gated**: delivered only when
you explicitly ask for it, never volunteered as a shortcut, and always logged as a reveal
so the trend stays visible. "Ugh, just tell me" gets you an offer to climb one rung, not a
solution dump.

Two consequences worth knowing up front:

- **You write `solution.py`. The coach does not** — not a scaffold, not a "starting
  point". It writes the tests, the logs, and the commits.
- **Tests leak I/O truth only, never method.** When the coach can see a case that will
  break your code, it adds a neutrally named failing test (`test_all_duplicates`) and lets
  you run it — exactly what the judge would have told you, and nothing about *how*.

The full behavioral spec, including the implicit-leak traps (the rhetorical-question leak,
the complexity leak, the "helpful example" leak), is in
[hint-discipline.md](.agents/skills/leetcode-coach/references/hint-discipline.md).

## How a session runs

The coach moves through a state machine and does not skip ahead — notably, it stays quiet
about your code until *you* say you're ready:

```
BOOTSTRAP → INTAKE → UNDERSTANDING-CHECK → APPROACH ⇄ HINT-LOOP → IMPLEMENTATION
          → REVIEW → POST-SUBMIT → OPTIMIZATION-LOOP → DEBRIEF
```

- **INTAKE** — you bring a problem (statement, number, or URL); it creates
  `sessions/<NNNN>-<slug>/`, writes `problem.md`, starts a session branch, and asks you to
  restate the problem in your own words.
- **UNDERSTANDING-CHECK** — comprehension is corrected concretely. Misreading the
  constraints is not a skill worth preserving; the method is.
- **APPROACH** — deliberately vague feedback: it reflects your idea back, flags *that* a
  concern exists without naming it, and asks one probing question. It will not tell you
  your plan is O(n²), because that alone points at the fix.
- **IMPLEMENTATION → REVIEW** — you code; on your readiness signal it diffs, commits your
  attempt, and runs `pytest`. Failing tests get shown as actual-vs-expected, and you
  diagnose them.
- **DEBRIEF** — the honest part: timing stats, a dated section in the problem's `log.md`,
  per-dimension ability rows written to the database, a rewritten `NOTES.md`, and a
  `--no-ff` merge so each session is a visible bubble in `git log --graph`.

Start one by saying something like *"let's drill 3286"*, *"quiz me on this"*, or by
pasting a problem statement. Resume with *"continue 3286"* — the coach reconstructs
session state from the record on disk, not from a conversation it no longer has.

## The record

Practice history is durable, structured, and lives in the repo — not in a chat log.

```
db/                          append-only JSONL, one row per fact, never edited
├── events.jsonl             timeline: turns, state changes, hints, test runs (with gap_s)
├── sessions.jsonl           one summary row per completed session
└── assessments.jsonl        one row per (session × ability dimension), with evidence
sessions/<NNNN>-<slug>/
├── problem.md               statement + your restatement
├── solution.py              yours
├── log.md                   one dated section per attempt, appended forever
└── tests/                   provided examples + edge cases (I/O only)
NOTES.md                     bounded snapshot: current ability levels + focus next
TAGS.md                      canonical tag registry (#structure:* #technique:* #weakness:*)
```

`db/` is driven by [`tools/coachdb.py`](tools/coachdb.py) — stdlib only, no dependencies:

```bash
python3 tools/coachdb.py stats  --session 3286-safe-walk@2026-07-01   # wall/active time, hint latency
python3 tools/coachdb.py query  sessions --tag "#weakness:off-by-one" --limit 5
python3 tools/coachdb.py trend  --dimension implementation-correctness
```

Ability is scored on six dimensions — decomposition, pattern recognition, complexity
analysis, implementation correctness, edge-case handling, optimization — each on a
1–5 scale with a cited moment as evidence. It is a skills readout for aiming practice, not
a character judgment, and levels move slowly.

Git carries the narrative half: a `drill/<date>-<NNNN>-<slug>` branch per session, commit
types that map to flow states (`wip:` `attempt:` `solve:` `opt:` `note:`), and
`Tags:` / `Outcome:` / `Hints:` trailers, so `git log --all --grep="#weakness:off-by-one"`
finds every session where a weakness bit you.

## The dashboard

A read-only React + TypeScript HUD over the same files — activity heatmap, ability trends,
session timelines with per-hint latency, tag and weakness recurrence, time-in-state:

```bash
./tools/dashboard.sh          # serves this repo's record at http://localhost:5273
./tools/dashboard.sh --demo   # bundled synthetic fixture, for before your first session
```

First run installs `node_modules/` (~1 min). It hot-reloads on every write to `db/` and
`sessions/`, so a dashboard left open updates itself as a session is logged. It never
writes to the repo: if a number looks wrong, the record is what's wrong.

The app lives in the skill rather than in your practice repo — it is a viewer, not part of
the record, so one checkout serves every repo. Only the launcher is copied in, because it
has to know which repo it is serving. Design notes and the validated colour palette are in
[the dashboard README](.agents/skills/leetcode-coach/assets/dashboard/README.md).

## Using the skill

**In this repo**, it is already wired: `.claude` symlinks to `.agents`, so Claude Code
discovers `.claude/skills/leetcode-coach/SKILL.md` automatically. Open the repo and start
drilling.

**Anywhere else**, install it globally and point it at whatever practice repo you like:

```bash
ln -s "$PWD/.agents/skills/leetcode-coach" ~/.claude/skills/leetcode-coach
```

Then, in an empty repo, ask Claude to start a session — BOOTSTRAP is idempotent and sets
up `pyproject.toml`, `NOTES.md`, `TAGS.md`, `sessions/`, `tools/coachdb.py`, and
`tools/dashboard.sh` on first use.

**Requirements**: git and Python 3.11+ are the hard ones. [`uv`](https://docs.astral.sh/uv/)
runs the pytest environment; Node 20+ is optional and only for the dashboard — every number
it shows is reachable from `coachdb.py`.

## Repository layout

```
.agents/skills/leetcode-coach/
├── SKILL.md                       the coaching protocol and state machine
├── references/
│   ├── hint-discipline.md         the L0–L4 ladder, leak traps, "just tell me"
│   ├── repo-git-and-logging.md    repo layout, git conventions, coachdb schemas
│   └── fetching-problems.md       LeetCode GraphQL; the fields that leak the answer
└── assets/
    ├── templates/                 seed NOTES.md, TAGS.md, problem.md, log.md, tests/
    ├── tools/                     coachdb.py + dashboard.sh (copied into repos at bootstrap)
    └── dashboard/                 the React/TS/Tailwind viewer
tools/                             this repo's installed copies
db/, NOTES.md, TAGS.md             this repo's (currently empty) training record
```

## Working on the skill itself

- **`assets/tools/` is the source of truth.** `tools/coachdb.py` and `tools/dashboard.sh`
  are copies installed at BOOTSTRAP; change the asset, not the copy.
- **Analytics live in two languages on purpose.** `src/lib/analytics.ts` re-derives what
  `coachdb.py`'s `cmd_stats` computes so the dashboard stays a pure static reader with no
  Python subprocess. The two must change together — same `BREAK_S`, same gap-accrual and
  pause-pairing rules. `npm run check-parity` runs both over a real repo and fails on any
  disagreement.
- **Fetching statements** goes through LeetCode's GraphQL endpoint; the problem page 403s
  plain HTTP clients. The documented query deliberately omits `topicTags` and `hints`,
  which would hand over the answer.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## License

[MIT](LICENSE).
