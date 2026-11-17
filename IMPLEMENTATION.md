# Implementation Plan

---

## Canon maintenance — task state

### 2026-11-06 — Import amended RAROC definition into base `CYCLE.md`

- [x] Port the PFK-Ops RAROC-definition amendment (2026-11-06) into base canon: replace the grade-form definition line with the amended block (formula + V, P, C, Basis, Eligibility and scoring; heading reframed to "**RAROC definition**") and amend the Decide activation sentence to require the basis on the independent channel. Rung tag: n/a — no `docs/scope.md` ladder in this repo (pre-existing gap, recorded in `docs/walrus-2026-11-06.md`).
  - **Verification statement (pre-declared form):** base `CYCLE.md` lines 36–42 match the source amendment block verbatim (line-level diff, only the heading framing differs); the Decide activation sentence matches source line 44; zero occurrences of the old grade form ("1–5" scales attached to the RAROC definition) remain anywhere in the repository; the commit's diff (`git show 755aaf6 -- CYCLE.md`) shows exactly these two change sites.
  - **Status: recorded post-execution, at loop-closing (2026-11-06).** No pre-execution forecast existed on any channel; the Default Activation's independent-channel condition was unmet at execution. Declared deviation — this record is the repair and cannot retroactively satisfy the condition.
  - **Forecast (reconstructed post-hoc — the forecast execution was required to demonstrate):** unit of account = Steward hours (no declared project unit — `docs/scope.md` absent, pre-existing gap; limitation: V-as-avoided-rework is an estimate, not a measured price).
    - **V ≈ 4 h** — basis (decomposition; operator base-rate estimates, no measured reference class in-project, n=0): (a) restores cross-step forecast comparability — the grade form mixed independently normalized 1–5 scales, making argmax ill-defined; avoided mis-selection cost ≈ 2–3 h per occurrence; (b) basis-attachment blocks unlabeled-number forecasts ≈ 1 h; (c) upstream parity with PFK-Ops avoids re-derivation at next instantiation sync ≈ 0.5–1 h.
    - **P ≈ 0.85** — basis (source-labeled): observed verification evidence at record time (line-level block match vs source; dual-pattern repo grep, zero remnants; exact two-hunk diff vs HEAD) + operator base rate for single-block text edits; residual: verification error, unnoticed occurrences; not set to 1 by construction.
    - **C ≈ 1.5 h** — basis: one edit pass + one verification pass; wall-clock estimate, no timesheet measurement.
    - **Forecast RAROC = (4 × 0.85) / 1.5 ≈ 2.3** (dimensionless, hours/hours). Stated post-hoc; see Status.
  - **Realized:** V ≈ 4 h-equivalent — components (a)–(c) landed in the base and evidenced; the downstream-pin component is excluded (conservative; boundary forbids pin changes this pass). C ≈ 3.5 h = import + verification ≈ 1.5 h + loop-closing pass (record, audit, commits, WaLRuS) ≈ 2 h, attributable to this step as material cause (executed outside the cycle; the breach caused the closing work). **Realized RAROC ≈ 4 / 3.5 ≈ 1.1** — above breakeven; the forecast→realized gap (2.3 → 1.1) is the measured price of skipping the Decide record — Orient calibration point (CYCLE.md Feedback).
  - **Audit:** post-commit Post-Phase Audit per `ROLES.md` — Auditor and Critic as distinct instances; closure record and instance IDs in `docs/walrus-2026-11-06.md`.
  - **Commit:** `755aaf6` — one logical unit: `CYCLE.md` (import) + `IMPLEMENTATION.md` (this record, checkbox flipped); not pushed. DoS-5 issue leg: no issue exists for this task (recorded per the cycle's task-form alternative); `gh` CLI is non-functional (HTTP 403, account suspended — same environment fact recorded in `docs/walrus-2026-11-03.md`), so the issue leg is declared an environment deviation, to be closed when GitHub access returns.

### 2026-11-07 — CYCLE.md coherence round: basis requirement in the two remaining restatements

- [x] Close the two out-of-scope gaps recorded at the 2026-11-06 import closure: extend both remaining V/P/C restatements in `CYCLE.md` to carry the basis requirement alongside V, P, C, echoing the amended activation sentence's wording — (1) the Decide section's Output line (forecast shorthand "(V, P, C)"), (2) the Autonomy section's sanction-request Forecast field. Exactly two lines change in `CYCLE.md`; no other canon file is touched. Rung tag: n/a — no `docs/scope.md` ladder in this repo.
  - **Basis of decision: Owner ruling, 2026-11-07 ("Proceed" on the remaining-changes list).** The decision is the Owner's legislative act. Sanction recorded here and in the walrus addendum — no issue exists (`gh` non-functional, HTTP 403; file-record convention per the 2026-11-03 precedent).
  - **Forecast: not scored.** Owner-ruled step; no admissible basis for V or P exists in the record, and none is to be constructed from the import round's aggregates. The Default Activation does not apply to an Owner-sanctioned step; the ruling itself is the authority for execution.
  - **Verification statement (pre-declared):** (1) both restatements name the basis alongside V, P, C with wording echoing the activation sentence ("and the basis required by the definition"); (2) `git diff` against HEAD shows exactly two modified lines in `CYCLE.md` — the Decide Output line and the Autonomy Forecast field — and no other change in any canon file; (3) no V/P/C-only forecast-component enumeration remains in `CYCLE.md`.
  - **Status: pre-declared before execution (2026-11-07)** — unlike the 2026-11-06 import round, this record precedes the edit.
  - **Outcome (feedback, 2026-11-07):** executed exactly as pre-declared — verification statement confirmed by both reviewers. Audit CLEAN-WITH-DECLARED-ITEMS (Auditor `ses_e48cba5a1ffeAyo1THBzlbEDCm`); Critic PUSH, all six claims CONFIRMED (`ses_e48cb93c8ffeZYHhimgVHBOVi3`); zero in-scope gaps. **Commit:** this commit — one logical unit: the two `CYCLE.md` restatements + this record (checkbox flipped in the same commit) + the walrus addendum; not pushed. **Realized cost: not measured** — this round has no session-start timestamp in the record, so no wall-clock figure is recorded (wall-clock only if measured); **no realized RAROC ratio** (forecast not scored — Owner-ruled).

### 2026-11-17 — RAROC canon migration import (formal finance definition), per Owner order of 2026-11-17

- [x] Replace the house scoring forms in `CYCLE.md` with the formal-finance forms; sync `HORIZONS.md` and `docs/praroc-paradigm.md` to the migrated text. Source: Google Drive copies at `G:\My Drive\Personal\02_Life_Admin\Family\MyHeritage\` — `CYCLE.md` SHA256 `CD991376E91C50015EE305525C1C3B228C899846E2676BCD672F9CECB158BBE7`, `HORIZONS.md` `4A9DD807181E5E1E2FD6BAF3A05D7CABD1CDECA96E69B7BEA61F3E10C8BB9704`, `docs\praroc-paradigm.md` `736188FBD020870BC0297043A9CF4528CC4BC37560041C343603AF549D2ED85F`. Change sites: `CYCLE.md` — definition block, Activation paragraph, Decide-output forecast vehicle, sanction-request Forecast field, `eligible` activation clause, `sub-unit`/`sub-floor` → `sub-hurdle` throughout; `HORIZONS.md` — 4 restated passages, byte-synced; `docs/praroc-paradigm.md` — 3 restated passages, byte-synced. Drive `CYCLE.md` not adopted verbatim: its base lacks this repo's October doctrine (`cross` predicate, Slingshot DoS-4 clause, sanction-request record, Audit item 3/6 clauses, D6 proof clause); its migration passages are adopted verbatim, the term-sheet form substituted in the passages this repo's text extends. Rung tag: n/a — no `docs/scope.md` ladder in this repo (pre-existing gap).
  - **Basis:** Owner order of 2026-11-17. Forecast: not scored — Owner-ruled execution tail; no admissible V or P basis exists in this record, and none is constructed (2026-11-07 precedent).
  - **Verification statement (pre-declared):** (1) repo `HORIZONS.md` and `docs/praroc-paradigm.md` SHA256-match the Drive copies above; (2) repo `CYCLE.md` carries the migrated scoring forms (finance definition, hurdle rate 10%, per-step term sheet in dollars, sub-hurdle activation) and has zero hits for `V × P`, `V/P/C`, `V, P, C`, `sub-unit`, `sub-floor`, `RAROC ≥ 1`; (3) repo `CYCLE.md` retains the October doctrine markers at pre-migration counts; (4) the closing commit's diff contains exactly `CYCLE.md`, `HORIZONS.md`, `docs/praroc-paradigm.md`, `IMPLEMENTATION.md`, `docs/walrus-2026-11-17.md`; the pre-existing uncommitted 2026-11-03 work stays uncommitted and untouched.
  - **Status: pre-declared before execution (2026-11-17).** Audit closure: distinct-instance Auditor and Critic (read-only) review the working tree before the closing commit; instance IDs and verdicts recorded at closing.
  - **Outcome (2026-11-17):** executed as pre-declared; verification items (1)–(3) confirmed by both reviewers. Auditor `ses_e14f6902bffeHHnorrHWnU7x5d` — CLEAN, 8/8 claims PASS. Critic `ses_e14f6902bffdploueOO0E7MIU0` — PUSH-CONDITIONAL (F2, F3, F5 confirmed; N1–N3 material; M1–M6 minor). Conditions discharged in-commit: N1 (`legislative` restored in the Activation paragraph), M1 (source plural `values`), M3 (`the term sheet's terms named`), M4 (commit path-scoped to the five declared files). Post-review canon edits under the Owner's in-session narration ruling: `substituted 2026-11-17 on the Owner's order`, `set by the Owner on 2026-11-17`, and the `this document carries no rate value` justification tail cut from the definition paragraph; provenance lives in this record (Basis above). Conditions needing Owner ruling — surfaced (sanction-request record, `docs/walrus-2026-11-17.md` Risks): P's entry point into the formal score (Critic N2); ranking over mixed percentage/dollar eligible sets (Critic N3); the missing-figure rule and owner-time pricing source the migrated text does not state (Critic M2). These gate the first scoring event under the new canon. **Commit:** this commit (local only; origin returns 403). No issue leg (gh 403; file-record convention, 2026-11-03 precedent).

### 2026-11-17 — Constitutional narration audit (Owner-ordered)

- [x] Audit all constitutional files for narration per the Owner's standing rule — law text states rules only; edit events, actor-date attributions, and self-justification live in records (`METHODOLOGY.md` Record Economics: "Dated chronicles belong in dated records … never in living rows"). Fix the committed files: `README.md` Origin compressed to sources + the extraction rule + a git-history pointer (round numbers, issue numbers, ruling dates, blob hashes removed); `README.md` files-table pointer to the resonance-matrix amendment rewritten as rule + git-history pointer; `docs/raroc-pipeline.md` provenance line reduced to ID + nonce (full-hash duplicate dropped), stale retired terms ("scales", "floor", "C1", "sub-unit") updated to the migrated canon at four sites. Rung tag: n/a (no `docs/scope.md`).
  - **Basis:** Owner order, 2026-11-17 (in-session narration rulings on the `CYCLE.md` definition paragraph). Forecast: not scored — Owner-ruled (2026-11-07 precedent).
  - **Verification statement (pre-declared):** (1) `README.md` Origin contains no round number, issue number, ruling date, or blob hash, and states the sources, the extraction-follows-live-validation rule, and the chronicle pointer; (2) `docs/raroc-pipeline.md` contains no retired-form usage (`scales`, `floor`, the C-cost scale, `sub-unit`) and no full-hash duplicate, carrying ID + nonce as its provenance pointer — the `(C1, C2, C3)` canon-boundary label is a clause reference, classified non-remnant (2026-11-06 precedent); (3) the commit touches exactly `README.md`, `docs/raroc-pipeline.md`, `IMPLEMENTATION.md`, `docs/walrus-2026-11-17.md`.
  - **Status:** executed same session as pre-declaration; verification self-run (mechanical greps), the Owner reviewing in-channel — flagged for the next Post-Phase Audit. Pending-work and gray-zone findings recorded in `docs/walrus-2026-11-17.md` addendum; they gate nothing in this commit.

### 2026-11-17 — Owner ruling: no P term in the sheet (Critic N2 closed)

- [x] Record the Owner ruling of 2026-11-17 (in-session): the formal definition contains no P term. Probability enters a sheet only as PD, LGD, and EAD inside Expected Loss, and inside a figure's own derivation from the step's record. Execute the canon purge of the P residue: `CYCLE.md:36` — "P on the sheet is the epistemic discount" cut, replaced by the derivation-and-Expected-Loss rule; `CYCLE.md:32` — "epistemic discount (a lower P)" replaced; selection-function `score` line — "epistemic discount P" replaced. The "P" in "PRAROC-7" (`HORIZONS.md:3`) is the process name; it stands. Queued for sender-side coordination (byte-synced fleet text): `HORIZONS.md:59–60` and `docs/praroc-paradigm.md:161, 174` carry the same residue. The first-scoring-event sheets of this session are corrected accordingly: the probability values stand, their label and placement were wrong, totals unchanged (LGD 1.0 on every removed exposure). Basis: Owner ruling. Forecast: not scored — Owner-ruled (2026-11-07 precedent). Rung tag: n/a.
  - **Verification statement (pre-declared):** (1) `CYCLE.md` returns zero hits for "epistemic discount" and for "P on the sheet"; (2) the selection-function `score` line contains no P term; (3) the commit touches exactly `CYCLE.md`, `IMPLEMENTATION.md`, `docs/walrus-2026-11-17.md`.
  - **Status:** pre-declared and executed in the same session; the Owner reviewed in-channel.

---

## Phase 0 — Discovery

Must complete before writing implementation code that depends on external interfaces, APIs, or undocumented contracts.

<!-- List the research tasks required to establish ground truth before building. Each task should produce a concrete, committed output in docs/. -->

- [ ] [research task — e.g. read source, trace requests, cross-reference references]
- [ ] [record findings in `docs/[artifact].md` — this file is the hard gate for Phase N]

**Outputs:** structured discovery artifact committed to `docs/`.

---

## Phase N — [Name]

<!-- Replace N with phase number and give it a short goal-oriented name. -->

**Goal:** [one sentence — what capability exists when this phase is complete]

### Tasks

<!-- TDD order: test task FIRST, then implementation task. -->
<!-- File paths must use the language/runtime declared in AGENTS.md Conventions. Decide that before filling in paths. -->
<!-- Test file naming follows the test runner convention declared in AGENTS.md (e.g. *.test.ts for Vitest, test_*.py for pytest). -->
<!-- Rung tag: each task line carries its scope-ladder rung (r<n>) per CYCLE.md Definition of Success 4; issues carry the same tag. -->

- [ ] `tests/[module]/[test file]`
  - [test case description]
  - [test case description]
- [ ] `[source file]`
  - [implementation note]
  - [implementation note]

**Verification:** [concrete, observable statement that proves this phase is done — e.g. "X tests pass; live call returns Y"]

---

## Open Questions

<!-- Unresolved unknowns that may affect implementation. Move to ARCHITECTURE.md Design Decisions when resolved. -->

1. [question] — [status: open / resolved in Phase N]

---

## Dependencies

<!-- Libraries, runtimes, or services this project requires. -->

```
[paste your dependency manifest here — e.g. package.json, pyproject.toml, go.mod]
```
