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
