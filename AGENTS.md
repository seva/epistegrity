# [Project Name]

[One sentence: what this system does and how.]

## Session Start

1. Read `METHODOLOGY.md`
2. Read `ARCHITECTURE.md` — verify component descriptions match current code before acting
3. Scan `IMPLEMENTATION.md` checkboxes — first unchecked task is current state
4. Check open GitHub issues for failures and decisions
5. Search memory for relevant prior knowledge
6. Locate the project in the operating cycle (`CYCLE.md`) — which step is current?
7. Identify your role (`ROLES.md`; default Steward) and the declared role instances — no role grades its own work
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

## Procedure adoption

- RAROC pipeline: see `docs/raroc-pipeline.md` (optional procedure; `METHODOLOGY.md` / `CYCLE.md` / `HORIZONS.md` win on conflict).
- Declared adaptation: docs-homing beyond pointer-only (procedure lives in `docs/`, this file carries pointer + instances).
- Role instances: Steward = this session (MetaThrone/OpenCode); Critic = fresh Task sub-agent A (distinct model family from proposer when external proposal is reviewed); Auditor = fresh Task sub-agent B (distinct task_ids); Owner = Seva Lapsha. No instance fills two roles; each step's closing record names the concrete instance IDs per `ROLES.md` Instantiation.
