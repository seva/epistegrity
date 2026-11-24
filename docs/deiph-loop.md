# DEIPH Loop (Recommended Optional Tool)

**Status:** Recommended, optional. `METHODOLOGY.md`, `CYCLE.md`, `HORIZONS.md`, and `ROLES.md` win on any conflict.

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
DEIPH-LOOP(H, budget)                 ▹ H: hope store (latent)
1  while H ≠ ∅ and budget > 0
2      h ← SELECT(H)                   ▹ highest salience
3      ℓ ← ARTICULATE(h)               ▹ Pray: label, logged
4      if ℓ = NIL
5          DECAY(h); continue          ▹ no handle: h stays latent
6      O ← GENERATE(ℓ)                 ▹ Imagine
7      (p, test) ← COMMIT(O)           ▹ Envision: plan + acceptance test
8      if not GATE(p)                  ▹ epistemic / permission gate
9          REQUEST(ℓ, p); continue     ▹ skip E → P: ask an external agent
10     r ← EXECUTE(p)                  ▹ Do
11     if test(r)
12         H ← H − {h}; FEED(h, r)
13     else DESCEND(h, ℓ, O, p, r)
14     budget ← budget − cost(p)
```

---

## Descent

```
DESCEND(h, ℓ, O, p, r)
1  if p is still the right target given r          ▹ D → E
2      retry with the next plan in O; return
3  O′ ← GENERATE(ℓ, r)                              ▹ E → I: replan with evidence
4  if O′ ≠ ∅
5      re-enter at COMMIT(O′); return
6  REQUEST(ℓ, r)                                    ▹ I → P: escalate by label
7  PARK(h, residue(r))                              ▹ P → H: back to latent, enriched
```

---

## Skip Edges

| Edge | Meaning |
|---|---|
| `Do → Imagine` | Action fails so badly that the target is invalid; replan at once |
| `Imagine → Hope` | No options exist; park without escalation |
| `Hope → Envision` | Hope matches a known target from the past; skip articulation and generation |
| `Envision → Pray` | Target is set, but the agent lacks capability or permission; request |
| `Pray → Do` | External agent grants the request or does the work; act |

---

## Governance

```gherkin
Feature: DEIPH agent governance

  Scenario: Invocation only
    Given the operator has not invoked the loop
    When a hope rises above the salience threshold
    Then the agent may articulate it as a label
    But the agent does not execute any action

  Scenario: Feeding
    Given an action has passed its acceptance test
    Then the agent's priority budget for that class of hope increases
    And recitation or articulation alone gives no budget

  Scenario: Retirement
    Given k activations are logged
    When none of them passed the acceptance test
    Then the agent is retired for that class of hope
```

---

## Open Integration Points

Downstream instances adopting this tool must specify:
- **Salience model (`SELECT`):** how hopes are ranked and how parked hopes decay or merge.
- **Label quality (`ARTICULATE`):** how label quality is checked before `GENERATE`.
- **Gate (`GATE`):** epistemic/permission rule before `Do` (default to non-action under uncertainty).
- **Canon alignment:** reconcile `FEED` with `HORIZONS.md` marginal allocation and `Invocation only` with `CYCLE.md` Autonomy.
