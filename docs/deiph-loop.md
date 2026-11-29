# DEIPH Loop (Recommended Optional Tool)

**Status:** Recommended, optional. Validated on Ichnos (`seva/Ichnos:docs/walrus-2026-11-24.md`, commits `f31f9b8`..`913b99d`, operator-invoked) for: states and side-effect classes, label contract, `REQUEST` routing to declared instances, `GATE`, `SELECT`. Not yet validated: `Feeding`, `Retirement`, `budget`/`cost(p)`, label health, Decide-invocation, Autonomy scenarios, inversion-before-REQUEST, Owner routing as sanction-request record, `REQUEST` awaiting-response set (`W`). `METHODOLOGY.md`, `CYCLE.md`, `HORIZONS.md`, and `ROLES.md` win on any conflict.

This tool defines an agent execution loop with five states ordered by side-effect authority:

- **Ascent** (`Hope → Pray → Imagine → Envision → Do`): turns a latent goal into a world-changing action.
- **Descent** (`Do → Envision → Imagine → Pray → Hope`): handles failure by stepping down authority until the goal is parked with evidence residue.

---

## Nodes and Side-Effect Classes

| State | Representation | Operation | Side-effect class |
|---|---|---|---|
| **Hope** | Latent: signal, unlabelled residue | Store, rank by salience | None (internal) |
| **Pray** | Symbol: task label, logged and addressable | Articulate; request from an external agent | External message only |
| **Imagine** | Candidate set of plans | Generate, divergent | None (sandbox) |
| **Envision** | One plan plus its acceptance test | Select, commit | None (commitment only) |
| **Do** | Tool call plus observation | Execute | World-changing |

**Interface contract (label rule):** `Pray` is the only external messaging state. An agent's latent state cannot reach another agent without a logged task label. No label, no request.

---

## Main Loop

```
DEIPH-LOOP(H, budget)                 ▹ H: hope store; W ← ∅ at entry; W ⊆ H: awaiting response
1  while H − W ≠ ∅ and budget > 0
2      h ← SELECT(H − W)               ▹ choosable hopes only
3      ℓ ← ARTICULATE(h)               ▹ Pray: label, logged
4      if ℓ = NIL
5          DECAY(h); continue          ▹ no handle: h stays latent
6      O ← GENERATE(ℓ)                 ▹ Imagine
7      (p, test) ← COMMIT(O)           ▹ Envision: plan + acceptance test
8      if not GATE(p)                  ▹ epistemic / permission gate
9          REQUEST(ℓ, p); W ← W ∪ {h}  ▹ skip E → P; resume EXECUTE(p) on grant; h not choosable until response or timeout
10         budget ← budget − cost(REQUEST); continue
11     r ← EXECUTE(p)                  ▹ Do
12     if test(r)
13         H ← H − {h}; FEED(h, r)
14     else DESCEND(h, ℓ, O, p, r)
15     budget ← budget − cost(p)
```

**Response handlers:**

```
ON-RESPONSE(h, resume, grant)          ▹ resume: the GATE site's re-entry point; the DESCEND site releases for re-selection
1  W ← W − {h}
2  if grant and budget > 0 and the loop is still live  ▹ re-checks budget and loop lifetime before re-entry
3      re-enter at resume              ▹ GATE site: EXECUTE(p); DESCEND site: SELECT — evidence residue carried by the hope
4  else PARK(h, residue(denial or "budget exhausted" or "loop ended"))  ▹ outcome appended to the hope's evidence residue

ON-TIMEOUT(h)                          ▹ h ∈ W for longer than window w
1  W ← W − {h}
2  PARK(h, residue("no response"))
```

**PARK composes.** A park appends its outcome to the hope's existing evidence residue; it never overwrites. A hope parked at a REQUEST site keeps its evidence residue through the wait and any release.

When `H − W = ∅`, the loop ends, but the enclosing cycle does not wait. `CYCLE.md` continues with other choosable steps, so this end state is not "blocked on owner".

---

## Descent

```
DESCEND(h, ℓ, O, p, r)
1  if p is still the right target given r          ▹ D → E
2      retry with the next plan in O; return
3  O′ ← GENERATE(ℓ, r)                              ▹ E → I: replan with evidence; include inversion of external dependencies (CYCLE.md Autonomy)
4  if O′ ≠ ∅
5      re-enter at COMMIT(O′); return
6  REQUEST(ℓ, r); W ← W ∪ {h}                      ▹ I → P: escalate by label; same W mechanism as the GATE site
7  budget ← budget − cost(REQUEST)                 ▹ h not choosable until response or timeout
8  PARK(h, residue(r))                             ▹ P → H: back to latent, enriched; W holds re-selection until response or timeout
```

---

## Skip Edges

| Edge | Meaning |
|---|---|
| `Do → Imagine` | Action fails so badly that the target is invalid; replan at once |
| `Imagine → Hope` | No options exist; park without escalation |
| `Hope → Envision` | Hope matches a known target from the past; skip articulation and generation |
| `Envision → Pray` | Target is set, but the agent lacks capability or permission, and inversion has failed; request |
| `Pray → Do` | External agent grants the request or does the work; act. A DESCEND-site grant instead releases the parked hope for re-selection with its evidence |

---

## Governance

```gherkin
Feature: DEIPH agent governance

  Scenario: Invocation inside an instance
    Given the loop runs in an instance governed by CYCLE.md
    When Decide selects a step
    Then that selection invokes the loop for the step's hope
    And no Owner invocation is required

  Scenario: Hopes not selected
    Given a hope is not the step that Decide selected
    When it rises above the salience threshold
    Then the agent may articulate it as a label and score it
    But the agent does not execute any action for it

  Scenario: Sanction request does not block
    Given a committed plan needs an unsanctioned external dependency
    And inversion of the dependency has failed
    When REQUEST goes to the Owner
    Then it carries the six-field sanction-request record (CYCLE.md Autonomy)
    And the loop continues with the next choosable step
    And the loop does not wait for the Owner

  Scenario: A hope awaiting response is not re-selected
    Given REQUEST has been sent for a hope
    When SELECT runs before a response or timeout
    Then that hope is not selected
    And the REQUEST cost is charged to the budget once

  Scenario: Invocation outside an instance
    Given the loop runs without CYCLE.md
    When the operator has not invoked the loop
    Then the agent may articulate hopes as labels
    But the agent does not execute any action

  Scenario: Feeding
    Given an action has passed its acceptance test
    Then the agent's priority budget for that class of hope increases
    And recitation or articulation alone gives no budget

  Scenario: Retirement
    Given k activations are logged
    When none of them passed the acceptance test
    Then the agent is retired for that class of hope

  Scenario: Acceptance is not self-graded
    Given the Steward has committed a plan and its acceptance test
    When the Steward executes the plan
    Then test(r) is an executable check or is evaluated by the Auditor
    And the Critic may falsify the acceptance test before EXECUTE
```

**Request routing (`REQUEST`):** a label goes to the **Owner** as a sanction-request record (`CYCLE.md` Autonomy, six fields) if it requests permission and to a **declared instance** (`ROLES.md`) if it requests a capability (Ichnos reference: MCP memory bus with `to:`, `attention`, `reason:` tags).

---

## Open Integration Points

Downstream instances declare these in `AGENTS.md` Conventions; this file stays verbatim.

- **Salience model (`SELECT`):** how hopes are ranked and how parked hopes decay or merge (Ichnos reference: `IMPLEMENTATION.md` + `CYCLE.md` RAROC).
- **Label quality (`ARTICULATE`):** how label quality is checked before `GENERATE`.
- **Label health:** log the label edit rate. A rate near zero means labels are accepted without review; it does not show that the labels are good.
- **Gate (`GATE`):** epistemic/permission rule before `Do` (default to non-action under uncertainty; Ichnos reference: `docs/scope.md` compiled terminal-bound constraints).
- **Parameters:** retirement threshold `k`, action window `w`, instance TTL `T` (enforced by the hosting instance, not by the loop pseudocode), `budget` unit, `cost(p)`, `cost(REQUEST)` (costs in the `HORIZONS.md` unit of account), and `W` (initialized `∅` at loop entry; `W ⊆ H`).
- **Canon alignment:** reconcile `FEED` with `HORIZONS.md` marginal allocation.
