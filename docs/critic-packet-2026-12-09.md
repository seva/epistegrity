# Critic packet — 2026-12-09

Inputs for a Critic that sees the claim and the evidence only (`ROLES.md` rule 3). No Steward reasoning is included.

## Claim

1. `AGENTS.md` no longer declares role instances. It states the template-frame value and points at `ROLES.md` Instantiation for the obligation and the separation rules (shape set by `8175d64`). Commits `512d425`, `8175d64`.
2. `docs/walrus-TEMPLATE.md` carries a `## Roles` record field: one entry per closed step, placeholder-only, pointer to `ROLES.md` Instantiation, and a statement that the field does not enforce review. It carries no value for this tree; that clause was removed by `8175d64` (claim 6). Commits `f374df4`, `8175d64`.
3. `ROLES.md` Instantiation names that field an accepted audit/closure record under the clause "(issue comment or audit/closure record)", without excluding an issue comment or a separate closure record, and without making the WaLRuS the step record. Commit `f374df4`.
4. No second instance surface exists; `no instance fills two roles` and `the closing record names the concrete instance IDs` remain stated as obligations.
5. No gate is built; no enforcement claim is added.
6. Critic round 1 findings folded in `8175d64`: the template comment no longer carries this tree's `N/A` value (F1); the Owner act is quoted verbatim in the record's Alignment section (F2); `AGENTS.md:54` is value plus pointer and `AGENTS.md:13` is scoped to instantiation (F3).

## Commits

```
512d425 docs(agents): replace declared role instances with an obligation under the template frame
f374df4 docs(walrus): add per-step Roles record field; accept it as a closure record
8175d64 docs(agents): fold Critic round 1 - template value, Owner act, declaration site
```

Base: `8d71680`. Post-fold blobs: `AGENTS.md 492c253`, `ROLES.md 62b0553`, `docs/walrus-TEMPLATE.md 26cf99a`.

## Diff 1 — `512d425`

```diff
diff --git a/AGENTS.md b/AGENTS.md
index e40103b..53d926b 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -51,4 +51,4 @@ Procedure home: `docs/fractal-decomposition.md` (ADVISORY, UNENFORCED ΓÇö `METHO
 - Declared adaptation: docs-homing beyond pointer-only (procedure lives in `docs/`, this file carries pointer + instances).
 - Declared exception (2026-11-03, fractal treatment harness): `docs/walrus-TEMPLATE.md` gained four `## Decisions` fields (Decomposed / Cut Hurdle / Lifecycle Nodes Created / Realized Yield Calibration) and a `## Strategy` decomposition-dynamics slot. Template blob changes upstream only; downstream template pins lag until their next bump.
 - Declared exception (2026-11-24, DEIPH loop): `Feeding`, `Retirement`, `budget`/`cost(p)`, label health, Decide-invocation, Autonomy scenarios, inversion-before-REQUEST, Owner routing as sanction-request record, `REQUEST` awaiting-response set (`W`) entered `docs/deiph-loop.md` by Owner ruling before downstream validation.
-- Role instances: Steward = this session (MetaThrone/OpenCode); Critic = fresh Task sub-agent A (distinct model family from proposer when external proposal is reviewed); Auditor = fresh Task sub-agent B (distinct task_ids); Owner = Seva Lapsha. No instance fills two roles; each step's closing record names the concrete instance IDs per `ROLES.md` Instantiation.
+- Role instances: `N/A ΓÇö template frame; Owner in-channel review` (`docs/walrus-2026-11-17.md` Addendum 3). On instantiation, declare per `ROLES.md` Instantiation what fills Steward, Critic, Auditor, and Owner as distinct instances, any model-family separation constraint, and the hung-review round threshold `N` (default N = 1). No instance fills two roles; each step's closing record names the concrete instance IDs.
```

## Diff 2 — `f374df4`

```diff
diff --git a/ROLES.md b/ROLES.md
index feb9632..62b0553 100644
--- a/ROLES.md
+++ b/ROLES.md
@@ -27,4 +27,4 @@ The Critic and Auditor run at step-completion by default. Escalate to per-step r
 
 Roles are virtual; instances are concrete. An instance may be a subagent, a separate model, or a human. The stronger the separation ΓÇö distinct context, distinct model, distinct substrate ΓÇö the stronger the review. A role filled by the same instance that fills another is a role in name only, and its review is void (`CYCLE.md` Audit item 3).
 
-Project role instances (including any model-family separation constraints) are declared in `AGENTS.md` Conventions. The closing record on each step (issue comment or audit/closure record) names the concrete instance ID (and model family when constrained) that filled Steward, Critic, and Auditor; Audit item 3 rejects any closure where Steward, Critic, and Auditor share an instance or violate a family constraint declared in `AGENTS.md`.
+Project role instances (including any model-family separation constraints) are declared in `AGENTS.md` Conventions. The closing record on each step (issue comment or audit/closure record) names the concrete instance ID (and model family when constrained) that filled Steward, Critic, and Auditor; Audit item 3 rejects any closure where Steward, Critic, and Auditor share an instance or violate a family constraint declared in `AGENTS.md`. A `## Roles` entry in a WaLRuS record (`docs/walrus-TEMPLATE.md`, one entry per step) is an accepted audit/closure record under this clause ΓÇö one accepted form, not the only one: an issue comment and a separate closure record remain valid, and the step record itself remains the issue or `IMPLEMENTATION.md` task (`CYCLE.md` Decide output).
diff --git a/docs/walrus-TEMPLATE.md b/docs/walrus-TEMPLATE.md
index 19a81f5..b4cb2e3 100644
--- a/docs/walrus-TEMPLATE.md
+++ b/docs/walrus-TEMPLATE.md
@@ -58,3 +58,9 @@ Session scope: [one sentence describing what this session covered]
 <!-- Options considered and rejected this session. Brief: option + why rejected. -->
 
 -
+
+## Roles
+
+<!-- One entry per closed step, not one per session: a WaLRuS may cover several steps. Record only ΓÇö this field does not enforce review; the check is the manual Audit item 3 (`CYCLE.md`). Obligation, separation rules, and accepted-record status: `ROLES.md` Instantiation. Template-frame value: `N/A ΓÇö template frame; Owner in-channel review`. -->
+
+- [step name] ΓÇö Steward: [instance ID, model family]; Critic: [instance ID, model family]; Auditor: [instance ID, model family]. <!-- one line per closed step -->
```

## Diff 3 — `8175d64` (round 1 fold)

```diff
diff --git a/AGENTS.md b/AGENTS.md
index 53d926b..492c253 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -10,7 +10,7 @@
 4. Check open GitHub issues for failures and decisions
 5. Search memory for relevant prior knowledge
 6. Locate the project in the operating cycle (`CYCLE.md`) ΓÇö which step is current?
-7. Identify your role (`ROLES.md`; default Steward) and the declared role instances ΓÇö no role grades its own work
+7. Identify your role (`ROLES.md`; default Steward) and, on instantiation, the declared role instances ΓÇö no role grades its own work
 8. Follow ASD-STE100 for prose, CLRS for steps, Gherkin for cases, reasonably.
 
 ## Conventions
@@ -51,4 +51,4 @@ Procedure home: `docs/fractal-decomposition.md` (ADVISORY, UNENFORCED ΓÇö `METHO
 - Declared adaptation: docs-homing beyond pointer-only (procedure lives in `docs/`, this file carries pointer + instances).
 - Declared exception (2026-11-03, fractal treatment harness): `docs/walrus-TEMPLATE.md` gained four `## Decisions` fields (Decomposed / Cut Hurdle / Lifecycle Nodes Created / Realized Yield Calibration) and a `## Strategy` decomposition-dynamics slot. Template blob changes upstream only; downstream template pins lag until their next bump.
 - Declared exception (2026-11-24, DEIPH loop): `Feeding`, `Retirement`, `budget`/`cost(p)`, label health, Decide-invocation, Autonomy scenarios, inversion-before-REQUEST, Owner routing as sanction-request record, `REQUEST` awaiting-response set (`W`) entered `docs/deiph-loop.md` by Owner ruling before downstream validation.
-- Role instances: `N/A ΓÇö template frame; Owner in-channel review` (`docs/walrus-2026-11-17.md` Addendum 3). On instantiation, declare per `ROLES.md` Instantiation what fills Steward, Critic, Auditor, and Owner as distinct instances, any model-family separation constraint, and the hung-review round threshold `N` (default N = 1). No instance fills two roles; each step's closing record names the concrete instance IDs.
+- Role instances: `N/A ΓÇö template frame; Owner in-channel review` (`docs/walrus-2026-11-17.md` Addendum 3); declaration site and separation rules: `ROLES.md` Instantiation.
diff --git a/docs/walrus-TEMPLATE.md b/docs/walrus-TEMPLATE.md
index b4cb2e3..26cf99a 100644
--- a/docs/walrus-TEMPLATE.md
+++ b/docs/walrus-TEMPLATE.md
@@ -61,6 +61,6 @@ Session scope: [one sentence describing what this session covered]
 
 ## Roles
 
-<!-- One entry per closed step, not one per session: a WaLRuS may cover several steps. Record only ΓÇö this field does not enforce review; the check is the manual Audit item 3 (`CYCLE.md`). Obligation, separation rules, and accepted-record status: `ROLES.md` Instantiation. Template-frame value: `N/A ΓÇö template frame; Owner in-channel review`. -->
+<!-- One entry per closed step, not one per session: a WaLRuS may cover several steps. Record only ΓÇö this field does not enforce review; the check is the manual Audit item 3 (`CYCLE.md`). Obligation, separation rules, and accepted-record status: `ROLES.md` Instantiation. -->
 
 - [step name] ΓÇö Steward: [instance ID, model family]; Critic: [instance ID, model family]; Auditor: [instance ID, model family]. <!-- one line per closed step -->
```

## Open observations for round 2

- `AGENTS.md:51` still reads "this file carries pointer + instances" (Auditor round 1 raised this as observation A, cited there as `:53`; the line is `:51`, verified by index read). After the fold this file carries a pointer and a template-frame value. Not repaired: a declared adaptation line, and editing it is a scope expansion no Critic has authorized.
- `METHODOLOGY.md:108` and `:114-123` do not name `## Roles`. Unedited, recorded as a Risk.
- The fold commit was executed by `ses_da4103f6fffeYA5fcBBcNWajFR` after the Steward session hit a provider limit; the diff is the Steward's, the commit act is not.

## Dependencies asserted by the change (each with its home)

- The removal is an existing ruling: `docs/walrus-2026-11-17.md:82` ("no declared role instances in this tree"; "the removal of the `AGENTS.md` \"Role instances:\" declaration").
- The template-frame precedent for an N/A value: `docs/walrus-2026-11-17.md:78` ("Rung tag: n/a" as the template's correct state).
- No gate; manual audit: `docs/walrus-2026-12-04.md:51`, `docs/walrus-2026-12-04.md:40`.
- Step record stays the issue or task: `CYCLE.md:42`.
- Closing record requirement: `ROLES.md:30`.
- Record format is shared content, template is its home: `docs/walrus-2026-11-17.md:78`.
- Two existing records use `## Role Instances`: `docs/walrus-2026-11-24.md:29`, `docs/walrus-2026-11-28.md:60`.

## Checks run (evidence)

1. `git log --oneline -3` at start: `8d71680`, `2bf14f3`, `8e3b3f1`.
2. `git status --porcelain` at start: one entry, `?? docs/triage-2026-12-09-roles-record-gap.md`.
3. `git show --stat 5ed43aa` → three files: `docs/fractal-decomposition.md`, `docs/walrus-2026-11-03.md`, `docs/walrus-TEMPLATE.md`. `git show 5ed43aa -- AGENTS.md` → empty. Confirms the triage's claim at `docs/triage-2026-12-09-roles-record-gap.md:54`.
4. `git diff HEAD~2 --check` → no output (no whitespace errors).
5. `git diff HEAD~2 --stat` → `AGENTS.md` 2 (1 insertion, 1 deletion); `ROLES.md` 2 (1 insertion, 1 deletion); `docs/walrus-TEMPLATE.md` 6 insertions.
6. Post-commit re-read of each changed line: `git diff` output above; re-read from the working tree after each commit.
7. Grep over `*.md` and `docs/*.md` for `Steward = this session|Owner = Seva Lapsha|Task sub-agent A|MetaThrone/OpenCode` → matches in `docs/triage-2026-12-09-roles-record-gap.md:54` (quoting the removed line) and in this packet (quoting the diff). No constitution file (`AGENTS.md`, `ROLES.md`, `CYCLE.md`, `METHODOLOGY.md`, `README.md`, either template) matches. Dated records carry older forms: `docs/walrus-2026-10-09.md:10,36` ("Steward=this session"), `docs/walrus-2026-11-24.md:31` and `docs/walrus-2026-11-28.md:63` ("MetaThrone / OpenCode" instance IDs).
8. Grep `role instance` over the same set → `AGENTS.md:13`, `AGENTS.md:26`, `AGENTS.md:54` (new), `README.md:18`, `README.md:36`, `ROLES.md:30`, plus dated records and the triage. No contradiction found between `AGENTS.md:26` (fill-in guidance, obligations only) and the new `AGENTS.md:54`.
9. Trailing newline present at EOF in all three edited files.
10. `git ls-tree HEAD` blobs: `AGENTS.md 53d926b`, `ROLES.md 62b0553`, `docs/walrus-TEMPLATE.md b4cb2e3`.

## Not verified

- The downstream `EXPECTED_PROTOCOL_BLOBS` file was not read and its hygiene test was not run (`docs/triage-2026-12-09-roles-record-gap.md:62` is the only source for that claim).
- The triage's downstream counts (9 of 18 records; 26 commits) were not re-derived.
- `METHODOLOGY.md:108` and `:114-123` were not edited; they do not name a `Roles` section.
- No production surface: no instance is pinned at `f374df4`.

## Artifacts

- `docs/walrus-2026-12-09.md` — session record, `## Roles` populated (Steward ID and model family; Critic and Auditor PENDING).
- Both commit SHAs and diffs above.
