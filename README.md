# epistegrity

**episteme + integrity** — a context-agnostic methodology scaffold for AI-assisted software development.

This repo is not a framework or a library. It is a set of files that, when copied into a new project, give an AI agent (or a human) a consistent operating protocol: how to start a session, how to track work, how to document decisions, how to handle failure, how to select the next step, and how to leave a legible record for the next session.

This tree is the upstream template, not an instance. It stays un-instantiated: no `docs/scope.md`, no unit of account, no scored steps. Canon maintenance runs by Owner ruling, outside the cycle. Maintenance records live in dated WaLRuS files and git history.

---

## The files

| File | Purpose |
|---|---|
| `METHODOLOGY.md` | The rules. Session protocol, commit discipline, failure handling, WaLRuS-DATA format, TDD with test authenticity, six-item post-phase audit, artifact taxonomy, Record Economics. Copy verbatim — no project-specific content. |
| `CYCLE.md` | The operating loop. Orient → Decide → Execute → Audit → Repair → Repeat. RAROC step selection over feasible/choosable splits with decomposability, sanction surfacing, filter-before-rank at the terminal bound, marginal-not-level scoring, the conditional commitment record on Decide output with the Orient commitment sweep, and Revision escalation from Repair. Definition of Success (proof = working solution in production demonstrating expected RAROC), autonomy as the default regime with owner-sanctioned exceptions, disposition as a legislative act. Copy verbatim — no project-specific content. |
| `HORIZONS.md` | Horizon doctrine — PRAROC-7 (Progressive RAROC; the P is the process, 7 is the ladder's bound: commitment classes run at PRAROC-n, n set by commitment cost). Refinement ladder, checkable claims and expiring readings, the terminal bound derived once and compiled, filter-before-rank on non-convertible denominators, profile-not-total, marginal allocation, conditional commitments ("Yes, when" activation, threshold ≠ allocation, margin-based sunset, hysteresis, the six-field commitment record), set 5/7 mechanics, error signatures as an audit checklist. Copy verbatim; canonical prose in `docs/praroc-paradigm.md` and `docs/resonance-matrix.md`; compiled constraints in `docs/scope.md`. |
| `ROLES.md` | Role separation. Steward executes, Critic falsifies, Auditor verifies, Owner legislates — no role grades its own work. Copy verbatim; instances declared in `AGENTS.md` Conventions. |
| `ARCHITECTURE.md` | Engineering invariants (boundary defense, re-entrant mutations, expand/contract, vertical slice locality, indirection cap) + banned patterns + placeholder sections for system diagram, components, design decisions, and constraints. Fill in as the system takes shape. |
| `IMPLEMENTATION.md` | Phase gate structure. Phase 0 = discovery. Phase N = implementation with test-first tasks and a verification statement. |
| `AGENTS.md` | Session bootstrap. One sentence describing the system, the start protocol (including role identification), and a slot for project conventions and accepted deviations. AGENTS.md is the vendor-neutral standard runners load natively; if your runner only reads its own brand file (`CLAUDE.md`, `GEMINI.md`, …), create that file as a one-line pointer — `Read and follow AGENTS.md — it is this project's session bootstrap.` Never duplicate the content: two bootstrap files is a drift vector. |
| `docs/scope-TEMPLATE.md` | Blank maximal-scope template. Copy to `docs/scope.md` and fill in: maximal mission, scope ladder, terminal form, terminal bound (compiled constraints, irrecoverable margins, refinement level per commitment class). Orient measures the status quo against it. |
| `docs/praroc-paradigm.md` | The Progressive RAROC paradigm (PRAROC-7) in full — reference doctrine behind `HORIZONS.md`: position sets and split signals, cases (codebase, role, enterprise), mnemonic, distilled rules. Copied for reference; never instantiated. |
| `docs/resonance-matrix.md` | The Conditional Resonance Matrix — Owner-supplied canonical prose behind `HORIZONS.md` Conditional commitments: system-state transitions (False-Latent → State Change → True-Resonance → False-Decay), the "Yes, when" activation protocol, the funnel of reality, engineering for graceful entropy. Verbatim save for one Owner-ruled amendment (the admissibility-bounded "never No" form; original text in git history). Copied for reference; never instantiated. |
| `docs/walrus-TEMPLATE.md` | Blank WaLRuS-DATA template. Copy to `docs/walrus-YYYY-MM-DD.md` at the end of any significant session. |
| `docs/critic-prompt-TEMPLATE.md` | Critic prompt template (ADVISORY, unenforced). Falsification mandate; input is claim and evidence only; output is defects, prior art, practicality, verdict. A floor, not a ceiling. |
| `docs/raroc-pipeline.md` | Optional procedure: RAROC pipeline. `METHODOLOGY.md`, `CYCLE.md`, and `HORIZONS.md` win on conflict. |
| `docs/deiph-loop.md` | Recommended optional tool: five-state agent execution loop (ascent/descent, per-state side-effect classes, label contract, parking with residue, retirement test). |
| `docs/tripwires.feature` | Agent tripwires: eight Gherkin scenarios for agent calls (expected effect first, backed claims, read-back after a silent result, negative claims, errors, mismatch, irreversible steps, mastery). ADVISORY, unenforced; the draft enforcer and the replay harness are in `plugins/tripwires/`. Record: `docs/tripwires.md`. |
| `plugins/tripwires/` | Optional tool, ADVISORY: draft OpenCode V2 plugin that enforces `docs/tripwires.feature`, and a replay harness that runs the tripwire checks on stored transcripts. Not installed. Copy it only to enforce the tripwires in that project. Tests: `node --test test/core.test.ts test/binding.test.ts test/replay.test.ts` from that directory. |
| `README.md` | This file. Replace with your project's README once instantiated. |

---

## How to instantiate

1. Copy all files into the root of your project (create `docs/` if it doesn't exist).
2. Edit `AGENTS.md`: replace `[Project Name]` and the one-line description. Fill in the Conventions section, including the role instances (`ROLES.md`) and any accepted constitution deviations. If your runner reads a brand-specific bootstrap file, create it as a one-line pointer to `AGENTS.md`.
3. Copy `docs/scope-TEMPLATE.md` to `docs/scope.md` and fill it in: maximal mission, the scope ladder to the universal level, terminal form, and the terminal bound — derived once, compiled into standing constraints, never consulted at the decision point.
4. Edit `IMPLEMENTATION.md`: replace Phase 0 and Phase N placeholders with your actual phases and tasks.
5. Edit `ARCHITECTURE.md`: fill in the System Diagram, Components, and Constraints sections as you discover them.
6. Leave `METHODOLOGY.md`, `CYCLE.md`, `HORIZONS.md`, `ROLES.md`, `docs/praroc-paradigm.md`, `docs/resonance-matrix.md`, `docs/deiph-loop.md`, and the templates verbatim — they are shared protocol, not project-specific content.

From that point: every session starts with `AGENTS.md`, work proceeds by `CYCLE.md`, and every session ends with a WaLRuS-DATA file.

---

## Versioning the scaffold

The protocol files evolve by extraction: downstream instances develop patterns under live operation, and the generalizable ones are distilled back here. Instances track the scaffold version they operate under with a `.epistegrity-version` file at their root containing the upstream commit SHA.

Pin discipline: a `.epistegrity-version` bump is one commit unit that syncs every verbatim protocol file (`METHODOLOGY.md`, `CYCLE.md`, `HORIZONS.md`, `ROLES.md`, `docs/praroc-paradigm.md`, `docs/resonance-matrix.md`, `docs/deiph-loop.md`, templates) to the pinned tree, or declares the deviation explicitly. Verify by blob SHA — `git hash-object` on the local file must equal the upstream blob SHA at the pinned ref. A pin that asserts a state the files do not have is drift, not versioning.

Breaking change: the bootstrap file was renamed `CLAUDE.md` → `AGENTS.md`. Instances pinned before the rename keep `CLAUDE.md` — it stays valid at their pinned tree; the bump that crosses the rename renames the file and updates its references.

---

## Origin

Distilled from live operation. The methodology was developed organically in [`grok-research-mcp`](https://github.com/seva/grok-research-mcp); the operating loop, RAROC step selection, and the production-RAROC definition of proof were extracted back from [`law-and-order`](https://github.com/seva/law-and-order), the first downstream instantiation; `ARCHITECTURE.md`'s Engineering Invariants and Banned Patterns were distilled from a RAROC review of the max-raroc-engineering spec; `HORIZONS.md` condenses the Progressive RAROC paradigm (`docs/praroc-paradigm.md`) — exclusion before ranking at the terminal bound, profile-not-total scoring, and the Adaptation-versus-Revision distinction; the Conditional Resonance Matrix (`docs/resonance-matrix.md`) entered by the PRAROC precedent — owner canon in `docs/`, condensed deltas in the constitution.

Extraction follows live validation: doctrine enters this scaffold only after downstream operation validates it, never on the ruling that produced it. The round chronicle lives in git history and the dated records.
