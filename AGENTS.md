# [Project Name]

[One sentence: what this system does and how.]

## Session Start

1. Read `METHODOLOGY.md`
2. Read `ARCHITECTURE.md` — verify component descriptions match current code before acting
3. Scan `IMPLEMENTATION.md` checkboxes — first unchecked task is current state
4. Check open GitHub issues for failures and decisions
5. Search memory for relevant prior knowledge
6. Locate the project in the operating cycle (`CYCLE.md`) — which step is current?
7. Identify your role (`ROLES.md`; default Steward) and, on instantiation, the declared role instances — no role grades its own work
8. Follow ASD-STE100 for prose, CLRS for steps, Gherkin for cases, reasonably.

## Conventions

<!--
REQUIRED before writing any file paths in IMPLEMENTATION.md:
- Language(s) and runtime version(s) — e.g. "TypeScript / Node 22", "Python 3.12"
- If polyglot: where the language boundary is and why
- Test runner and invocation command — e.g. "Vitest: npx vitest", "pytest: python -m pytest"
- Formatting / linting rules
- Scope position per docs/scope.md — updated by cycle step 1 (Orient)
- Compiled terminal-bound constraints per docs/scope.md and refinement level per commitment class (HORIZONS.md) — the filter Decide applies before ranking
- Role instances per ROLES.md — what fills Steward, Critic, Auditor, Owner (distinct instances; a role filled by the same instance as another is void), plus any model-family separation constraints (e.g., Critic model family != proposer/Steward model family) and hung-review round threshold N (default N = 1)
- Any deviations from the constitution (METHODOLOGY.md, CYCLE.md, ARCHITECTURE.md Engineering Invariants) that this project has accepted and why
-->

## Fractal Decomposition Conventions (Active Treatment)

Procedure home: `docs/fractal-decomposition.md` (ADVISORY, UNENFORCED — `METHODOLOGY.md` / `CYCLE.md` / `HORIZONS.md` win on conflict; where `CYCLE.md` mandates decomposition of an outranking direction, the procedure home's endogenous-stopping rule resolves sub-hurdle cuts as monolithic-or-suspend). The items below are execution hooks (instances), not procedure text — full rule text lives at the procedure home. **The entire block is ADVISORY, UNENFORCED: role-prompt only, no executing check exists in this repo** (Lesson-Mechanism: unenforced, gate backlog).

1. **Decide Phase Dispatch:** Before splitting any high-level direction into child tasks, the Steward MUST read `docs/fractal-decomposition.md`.
2. **Decomposition Hurdle:** Division is prohibited unless `RAROC_D > 1`. If splitting introduces interface costs ($C_{\text{interface}}$) that swamp gains, the task must remain monolithic.
3. **Node Lifecycle Tagging:** Any decomposed child node written to `IMPLEMENTATION.md` or issues must carry an explicit state tag:
   - `[ACTIVE]` — Clears $\text{RAROC} > 1$ standalone; admitted for immediate execution.
   - `[SUSPENDED]` — Part of mandatory scope, but local $\text{RAROC} \le 1$; holds zero compute budget until neighbor boundary conditions arrive ("Yes, when").
   - `[PRUNED]` — Provably out of scope or dominated.
4. **Anti-Additive Guard:** Agents must not select low-friction cleanup tasks to accumulate synthetic progress. Progress is gated on scope ladder advancement in `docs/scope.md` (post-instantiation artifact; absent ⇒ ladder check vacuous, `CYCLE.md` Definition of Success 4).

**Auditor soft gate (role-prompt checklist at step completion; advisory — not folded into the `METHODOLOGY.md` Post-Phase Audit item list, which remains unchanged):**
- Check 1: Reject any session/commit where child steps are pruned if those steps are required to satisfy the parent scope (must be marked SUSPENDED if sub-hurdle).
- Check 2: Reject sessions where the agent accumulated completion counts on non-critical micro-tasks while critical path dependencies remained unaddressed.
- Check 3: Ensure pin verification passes — `git hash-object` on each pinned protocol file equals the upstream blob SHA at the pinned ref (`README.md` pin discipline; manual command, no CI or test exists in this repo — UNENFORCED).

## Procedure adoption

- RAROC pipeline: see `docs/raroc-pipeline.md` (optional procedure; `METHODOLOGY.md` / `CYCLE.md` / `HORIZONS.md` win on conflict).
- DEIPH loop: see `docs/deiph-loop.md` (recommended optional tool; `METHODOLOGY.md` / `CYCLE.md` / `HORIZONS.md` / `ROLES.md` win on conflict).
- Agent tripwires: see `docs/tripwires.feature` (ADVISORY, unenforced) and `docs/tripwires.md` (placement, findings, the draft enforcer `plugins/tripwires/`, the replay evaluation). `METHODOLOGY.md` / `CYCLE.md` / `HORIZONS.md` / `ROLES.md` win on conflict.
- Declared adaptation: docs-homing beyond pointer-only (procedure lives in `docs/`, this file carries pointer + instances).
- Declared exception (2026-11-03, fractal treatment harness): `docs/walrus-TEMPLATE.md` gained four `## Decisions` fields (Decomposed / Cut Hurdle / Lifecycle Nodes Created / Realized Yield Calibration) and a `## Strategy` decomposition-dynamics slot. Template blob changes upstream only; downstream template pins lag until their next bump.
- Declared exception (2026-11-24, DEIPH loop): `Feeding`, `Retirement`, `budget`/`cost(p)`, label health, Decide-invocation, Autonomy scenarios, inversion-before-REQUEST, Owner routing as sanction-request record, `REQUEST` awaiting-response set (`W`) entered `docs/deiph-loop.md` by Owner ruling before downstream validation.
- Role instances: `N/A — template frame; Owner in-channel review` (`docs/walrus-2026-11-17.md` Addendum 3); declaration site and separation rules: `ROLES.md` Instantiation.
