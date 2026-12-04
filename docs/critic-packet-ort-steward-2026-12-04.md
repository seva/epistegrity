# Critic Packet — ort-steward, 2026-12-04

Status: **OPEN**, awaiting Critic and Auditor (distinct instances, neither is the Steward).
Steward instance: `ort-steward` (brief: `.git/ort-steward-brief.md`, prepared by MetaThrone at the Owner's request).
Owner instance: Seva Lapsha (order: execute the brief; do not push).
Push: none. Local commits only.

---

## 1. Standing conflicts, recorded

- **Template frame.** `walrus-2026-11-17.md` Addendum 3 records an Owner ruling: this repository is a pure template, with no scored steps, no unit of account, and no declared role instances. The 2026-12-04 Owner order requires scored Decide records and a Critic packet. The later explicit order governs. Scoring is therefore performed here, under the brief, and is marked as an Owner-ordered exception to the 2026-11-17 ruling.
- **Owner hour rate `h`.** Not on record in this repository. The only rate on record is the retracted $122/h (Glassdoor), which the 2026-11-17 ruling withdrew. Not used. `h` is OPEN everywhere below.
- **Drive sync.** The standing rule (MetaThrone memory, 2026-11-24) asks for a Drive mirror after local commits. The brief says local commits only. Not done. Owner to confirm.

## 2. Executed steps

### Step 1 — Property enumeration debt (executed)

- **Claim.** Two declared properties have no executing check and are tagged UNENFORCED in `CYCLE.md`: (a) line 3 "Deterministic: identical state yields identical next action"; (b) line 87 Feedback "estimates that do not materialize correct themselves".
- **Commit.** `e266025` (full `e2660257bf38b0176cd1def6f324a80d8aba2d15`), message `docs(cycle): mark two declared properties UNENFORCED`.
- **Evidence pointer.** `git show e266025 -- CYCLE.md`: 2 insertions, 2 deletions, both lines carry the tag; no other line changed.
- **Verification statement.** `grep -n "UNENFORCED" CYCLE.md` returns lines 3 and 87 and nothing else from this commit. **Observed:** yes, on the diff.
- **Decide record (term sheet).**
  - Target value: canon states no property as enforced without an executing check (METHODOLOGY Record Economics, Lesson-Mechanism rule).
  - Revenue R: OPEN (no unit of account; 2026-11-17 ruling).
  - Expenses: owner time = `h` × `t`: `h` OPEN, `t` OPEN. Agentic: provider and model of this Steward session = openrouter / anthropic/claude-haiku-5.5; usage and price at scoring date: OPEN.
  - Expected Loss EL = P(an inference is wrong) × rework cost: OPEN.
  - Income from Capital: OPEN (risk-free rate source: Bank of Canada policy record; no rate recorded here).
  - Economic Capital: none exposed beyond expenses → the sheet prints expected net value.
  - **ENV = R − (h·t + A) − EL = OPEN.** Open terms named: R, h, t, A, EL. Activation (ENV > 0): cannot be evaluated.
- **Property enumeration (scan of `CYCLE.md` and `HORIZONS.md`, listed, not tagged).** Each has no executing check unless noted:
  - CYCLE.md:3 "WIP limit = 1".
  - CYCLE.md:21 and :43 "Select exactly one step"; "Never queue a second step".
  - CYCLE.md:30 "Filter before rank … no near return outweighs it".
  - CYCLE.md:32 "Marginal, not level".
  - CYCLE.md:36 hurdle 10%, pass/fail decision rule.
  - CYCLE.md:38 Activation default and "that branch never ends silently".
  - CYCLE.md:40 "every feasible step is scored and made visible".
  - CYCLE.md:60 "Zero gaps is the only passing state".
  - CYCLE.md:70 loop invariant at cycle exit.
  - CYCLE.md:77 "Success is a decidable conjunction, not a judgment".
  - CYCLE.md:80 "Self-report is not evidence".
  - CYCLE.md:85 atomicity corollary.
  - CYCLE.md:93 "no step may require owner action".
  - CYCLE.md:101 sanction record "missing any field is a gap (Audit item 3)": manual audit only.
  - CYCLE.md:173 "There is no completion, only convergence".
  - HORIZONS.md:35 "The bound is never consulted at the decision point".
  - HORIZONS.md:45 filter "fires on compiled structure, never on disposition".
  - HORIZONS.md:69 "An admissible proposal is never rejected outright".
  - HORIZONS.md:71 "Threshold ≠ allocation".
  - HORIZONS.md:77 hysteresis "persistence counts observations, never calendar time".
  - HORIZONS.md:110 cadence "one comparison, no recomputation".
  - HORIZONS.md:112 scope condition "continuity".
  - HORIZONS.md:130–143 error-signature table: every row "enforce via Audit item 6"; manual audit only.
- **Found outside the two files (incidental).** `METHODOLOGY.md:81`: "Pointers at docs/ homes are existence-verified by the gate". No gate exists in this repo: no `.github/`, no script, no test; file listing observed. Declared property with no executing check. Listed, not tagged. Auditor to rule: tag UNENFORCED, or name a gate.
- **Also observed.** `README.md:49` "Verify by blob SHA": no check exists in this repo (already declared UNENFORCED in `AGENTS.md:45`).

### Step 3 — Critic prompt template (executed)

- **Claim.** `docs/critic-prompt-TEMPLATE.md` exists, is ADVISORY and UNENFORCED, gives a falsification mandate, takes claim and evidence only (ROLES rule 3), and emits defects, prior art (verified URL or unverified), practicality, and a verdict with one highest-value change. It states that it is a floor.
- **Commit.** `0603777` (full `060377797ed67f81e572824947ca0b87ca6cfc54`), message `docs(critic): add advisory Critic prompt template`. Contains `README.md` (one row) and the new file.
- **Evidence pointer.** `git show --stat 0603777`: `README.md | 1 +`, `docs/critic-prompt-TEMPLATE.md | 82 +`. File read back on write.
- **Verification statement.** The file exists at HEAD, and `README.md` table has a row for it. **Observed:** yes, via `git show --stat`.
- **Overlap check.** No Critic prompt template existed. The mandate already exists at `ROLES.md` rules 2–3 and `METHODOLOGY.md:95`, and `CYCLE.md:55`. The template instantiates that mandate and adds no new rule. Partial overlap, recorded; proceeded.
- **Decide record (term sheet).**
  - Target value: a reusable Critic prompt that holds ROLES rule 3 (no Steward reasoning).
  - R, h, t, A, EL, and Income from Capital: all OPEN, as in Step 1.
  - **ENV = OPEN.** Open terms: R, h, t, A, EL.

## 3. Stopped candidates (not executed)

### Candidate 2 — Calibration ledger, pinball loss (stopped on overlap)

- **Rule applied.** Brief constraint 6: if calibration machinery already exists, do not duplicate it; stop and record the overlap.
- **Existing machinery.** `docs/fractal-decomposition.md:27` and `:32` ("Scoring & Dual Ledger"): calibration drift |RAROC_forecast − Y_realized| recorded to WaLRuS. `docs/walrus-TEMPLATE.md:42` ("Realized Yield Calibration", required every session). `CYCLE.md:87` Feedback: realized RAROC consumed by Orient.
- **Missing.** Distributional forecasts (P10/P50/P90), pinball loss, interval coverage.
- **Disposition.** Partial overlap. The point-calibration field already exists. The candidate would write a second scale on the same field, which breaks one-home-per-fact (METHODOLOGY Record Economics). Stopped. Owner or Auditor may overrule and open a distributional-only candidate.
- **Walrus template change.** Not made.

### Candidate 4 — Early Revision candidate (not executed)

- **Reason.** Its home, `docs/calibration-ledger.md`, is not created (candidate 2 stopped). No home, no execution.

### Candidate 5 — Stage-attributed miss (not executed)

- **Reason.** Same as candidate 4.

## 4. Scored and surfaced, not executed (candidates 6–9)

Brief: score and surface only. Terms are OPEN for all four (R, h, t, A, EL unrecorded), so **ENV = OPEN** for each. No ranking.

- **6. Phase 0 VoI stopping rule.** Surfaced. Scope: a stopping rule for discovery phases. Overlap check not run (brief asked for scoring only).
- **7. Compiled operator card with divergence gate.** Surfaced. Depends on a `docs/scope.md`, which this template does not carry (README; 2026-11-17 ruling). Blocked by the template frame.
- **8. Determinism test (k = 3 Decide re-runs from the same state).** Surfaced. This is the only executing check that could test the UNENFORCED property tagged in Step 1. Owner ruling needed on whether a re-run counts as a Steward run.
- **9. Lesson-enforcer retention audit at T+30.** Surfaced. Date fixed at T+30 from the closing of this packet: 2027-01-03.

## 5. Verification of the state

- Branch `main`, HEAD after the two commits: `0603777`. Working tree clean after the packet commit (below).
- Line-ending warnings on `README.md` and `docs/critic-prompt-TEMPLATE.md` (LF → CRLF). Known: `walrus-2026-11-17.md` risk M5. Not repaired here.
- No push. Origin not contacted.

## 6. Open items for Critic and Auditor

1. Does Step 3 raise the template frame (2026-11-17) to a conflict the Owner must rule on? Steward has not resolved it; recorded in section 1.
2. Auditor: is the overlap ruling on candidate 2 correct? If not, candidates 2, 4, 5 are unblocked.
3. Auditor: `METHODOLOGY.md:81` gate claim (section 2, Step 1, incidental finding).
4. Owner: `h` on record for future scoring events.
5. Owner: Drive sync after local commits.
6. Claim-to-evidence re-check: `git show e266025` and `git show 0603777`.
