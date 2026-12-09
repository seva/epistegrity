# Triage — roles record gap — 2026-12-09

Input to an Owner decision. Not a Steward closure. Not a role-instance verdict.

## Finding restated

`ROLES.md:30` obliges the closing record on each step — "issue comment or audit/closure record" — to name the concrete instance IDs that filled Steward, Critic, and Auditor. `CYCLE.md:42` lets the step itself be recorded as "a GitHub issue or an `IMPLEMENTATION.md` task". A downstream instance (`C:\Users\seval\Ichnos`, pin `0922e1c`) closed a build step with a Steward alone and left its only closure artifact a WaLRuS session record. `docs/walrus-TEMPLATE.md` defines eight sections (Wins, Learnings, Risks, Strategy, Decisions, Alignment, Tradeoffs, Alternatives) and no role-instance field. In that instance 9 of 18 WaLRuS records name both roles, 7 name neither, 2 partial. This tree states the result as a property of shared record format, not as a fact about this tree: "Canon states obligations on instances, not facts about this tree" (`docs/walrus-2026-12-04.md:59`). The obligation is instance-side. The missing named slot is template-side.

## Verdicts

### P1 — accept, reshaped

Deciding sentence (`ROLES.md:30`):

> The closing record on each step (issue comment or audit/closure record) names the concrete instance ID (and model family when constrained) that filled Steward, Critic, and Auditor

The proposed distinction holds. The reverted tags asserted enforcement status inside law text — "Enforcement status is a fact about an instance" (`docs/walrus-2026-12-04.md:15`) — and the critic-template ruling set a status line on a prompt template (`2bf14f3`). A named record slot asserts neither. Record format is shared content, and the template is its home (`docs/walrus-2026-11-17.md:78`: "this repository is the template ... whose protocol files are shared content").

The proposal's strongest rationale is false and must be dropped. It says the rule mandates "a field that the only artifact on the no-issue path cannot carry." The artifact can carry the IDs: 9 of 18 records did, without a field. The gap is a named slot, not carriage capacity. A named slot still has value: an empty `Roles` line is conspicuous where prose absence is not.

Reshape conditions:

1. **Per step, not per session.** A WaLRuS record can cover zero or many closed steps. One session-level `Roles` field conflates them. Define one entry per closed step (step name plus the three IDs), or state the session-to-step mapping.
2. **Placeholder only.** The field must not declare instance identities in this tree. `docs/walrus-2026-11-17.md:82` rules "no declared role instances in this tree". Prescribe the template-frame value — "N/A — template frame; Owner in-channel review" — following the "Rung tag: n/a" precedent in that record.
3. **Point, do not restate.** The field comment must point at `ROLES.md:30` and `CYCLE.md:55`, not restate the obligation. "One home per fact" (`METHODOLOGY.md:81`).
4. **Record, not enforce.** The field records IDs. It does not enforce review. Audit item 3 (`CYCLE.md:55`) remains the check, and that check is manual (`docs/walrus-2026-12-04.md:40`).

### P2 — accept, reshaped

Deciding sentence (`CYCLE.md:42`):

> Output: the step, recorded as a GitHub issue or an `IMPLEMENTATION.md` task

That sentence names the step record. It does not name the closing record. `ROLES.md:30`'s "audit/closure record" is the closing record. P2 must therefore define the WaLRuS `## Roles` field as *an accepted* audit/closure record on the no-issue path — not *the only* one. The proposal's wording ("name the closure artifact") narrows the clause and can be read as making the WaLRuS the step record, which contradicts `CYCLE.md:42`. An issue comment and a separate closure record must stay valid.

P2 depends on P1, as stated. P1 is also inert without P2: a field with no canon reference does not tell an instance that the field satisfies the clause. Land them in one commit.

### P3 — reject

Deciding sentence (`docs/walrus-2026-12-04.md:70`):

> Tag the ~25 properties UNENFORCED in CYCLE.md and HORIZONS.md: rejected (pin bump would declare every instance unenforced).

P3 moves an instance-side judgment — *was the checklist executed?* — into `METHODOLOGY.md`, which is shared protocol. At the next pin bump, the tightened definition classifies properties for every instance, which is the rejected effect. The governing rule is `docs/walrus-2026-12-04.md:15`: "Enforcement status is a fact about an instance."

P3's insight is already recorded where it belongs. `docs/walrus-2026-12-04.md:40` lists exactly the target: `ROLES.md:20` "enforced via Audit item 3" (Audit item 3 is manual; same class). No new canon is needed. Reject P3 as a canon change; leave the insight in the instance audit backlog.

## Scope boundary

The proposal omits five things the finding requires:

1. **Session is not step** (`CYCLE.md:42` vs `ROLES.md:30`). Owned by P1 reshape condition 1.
2. **The template-frame value.** Without an N/A value, the template's own future records cannot conform under `docs/walrus-2026-11-17.md:82`.
3. **A live template-frame violation.** `AGENTS.md:54` still reads "Role instances: Steward = this session (MetaThrone/OpenCode); ... Owner = Seva Lapsha." Addendum 3 named this declaration for removal, and commit `5ed43aa` did not remove it (`git show 5ed43aa -- AGENTS.md` is empty). P1 must not add a second instance surface while this one stands. Either the removal lands, or the Owner declares it a deviation.
4. **No enforcement.** Neither P1 nor P2 builds a gate. `docs/walrus-2026-12-04.md:51`: "no gate is built here (Owner ruling). Obligation is carried downstream by each instance's pointer gate." The proposal must not present P1/P2 as curing the Steward-only closure; they make the omission visible, nothing more.
5. **The downstream count.** "Cannot carry" is false (9 of 18 carried the IDs). The finding needs the corrected statement.

## Precondition

The downstream staleness is **26 commits**, not 20 (`git rev-list --count 0922e1c..8d71680` = 26). It changes no verdict. `ROLES.md`, `CYCLE.md`, and `METHODOLOGY.md` are byte-identical between `0922e1c` and `8d71680` (`git diff 0922e1c 8d71680 -- ROLES.md CYCLE.md METHODOLOGY.md` is empty). The closing-record requirement predates the pin, so the downstream instance had it.

The WaLRuS template did change after `0922e1c`: commit `5ed43aa` added the decomposition-dynamics slot and four `## Decisions` fields. The no-Roles-field fact holds at both commits. A pin bump is a precondition for instance uptake, not for the change's correctness in this tree. The bump is an instance-side act at its next Orient, outside this triage. The template blob is in the downstream pin test (`EXPECTED_PROTOCOL_BLOBS`, `.git/ref-law-and-order-test_constitution_hygiene.py:39`), so its blob change forces that bump.

Template-frame precondition: resolve `AGENTS.md:54` (scope boundary item 3) before or with P1.

## Cost and risk

**P1** — file `docs/walrus-TEMPLATE.md`, about 6–8 added lines (section header, comment with pointer, three or four slots, N/A value). Blob change. Failure modes: (a) a filled field is read as proof that review ran; (b) one session-level field conflates multiple steps; (c) the template's own records do not conform without the N/A value; (d) a second instance surface appears while `AGENTS.md:54` still declares instances.

**P2** — file `ROLES.md`, line 30, one added sentence (the line is already long; length is a readability cost, not a correctness one). Blob change. Failure modes: (a) "audit/closure record" narrows to WaLRuS and excludes issue comments and separate closure records; (b) the sentence is read as making WaLRuS the step record, contradicting `CYCLE.md:42`.

**P3** — rejected; no cost.

## What this record is not

A triage input: provisional, written by one instance, with no role-instance closure — nothing here is graded by this instance, and the Owner decides.
