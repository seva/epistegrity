# Fractal Decomposition — Advisory Pattern (Option A)

Status: ADVISORY, UNENFORCED. Verbatim protocol (`METHODOLOGY.md`, `CYCLE.md`, `HORIZONS.md`, `ROLES.md`, canonical prose) is untouched. Declared exception of this round: `docs/walrus-TEMPLATE.md` gained the decomposition-reporting fields (recorded in `AGENTS.md` Procedure adoption; downstream template pins lag until the next bump). This file is the single home for the fractal-split procedure; `AGENTS.md` carries the execution hooks.

Purpose: split any direction into nested Cycles (project → phase → direction → atomic step → repair sub-cycle) so Decide ranks atomic steps by marginal return without fragmenting systemic solvency.

## Rules (all UNENFORCED — no executing check in this file)

1. **Same Cycle at every node & explicit lifecycle.** Each node carries: scope position, one task checkbox, one pre-declared verification statement, forecast V/P/C, and an explicit state tag (`ACTIVE`, `SUSPENDED`, `PRUNED`). Parent Finish waits on children Finish; child completion count never substitutes for parent verification.
2. **100% scope rule with boundary tax.** Scope volume is strictly partition-conserved: children sum to the parent with zero gaps and zero overlap ($\bigcup \text{Scope}_i = \text{Scope}_{\text{parent}}$). Resource costs aggregate across children with an interface tax: $\sum C_{\text{children}} = C_{\text{parent}} + C_{\text{interface}}$. A partition that introduces excessive coordination friction is penalized at the cut.
3. **Single axis per sibling set.** Discovery children and build children are never siblings. One axis per parent.
4. **Decomposability & endogenous stopping.** Atomicity constrains granularity, never eligibility. A direction that outranks is decomposed and scored, never dismissed whole. Division is itself an action: a node splits iff $\text{RAROC}_{\mathcal{D}} > 1$. When no admissible cut clears the hurdle ($\max_{\mathcal{D}} \text{RAROC}_{\mathcal{D}} \le 1$), the node has reached its natural base case: solve monolithically or suspend.
5. **Score marginal, not level (anti-additive guard).** Rank by what the next budget increment buys at current phase. Banked value never enters. Never sum child RAROCs ($\sum \text{RAROC}_t$ is an invalid metric); progress across children evaluates via the cost-weighted pooled ratio $\frac{\sum (V \cdot P)}{\sum C}$, and parent completion evaluates strictly against the scope ladder rung.
6. **Suspended state protocol ("Yes, when").** A required sub-step scoring local $\text{RAROC} \le 1$ is neither executed (capital bleed) nor pruned (violating 100% scope). It transitions to `SUSPENDED` with zero operational budget. A suspended node wakes to `ACTIVE` iff an adjacent completed sibling deposits a boundary artifact ($\partial \Omega_i \cap \partial \Omega_j$) that reduces degrees of freedom ($\downarrow C$) or collapses tail risk ($\downarrow \text{EC}$), lifting conditional $\text{RAROC}(y_{\text{neighbor}}^*) > 1$.

## Atomic Test (UNENFORCED)

A leaf ships iff all hold:
* One session
* One commit unit
* Binary done-check
* Single owner
* Failure stays local (blast radius bounded to $C_{\text{leaf}}$)
* Phase Gate passes
* No unsanctioned external dependency (else surfaced, not executed)

## Scoring & Dual Ledger (restates the selection function; the calibration ledger below is ADVISORY and adds no enforced norm)

* **Ex-ante potential (The Admission Gate):** Forecast $(V, P, C)$ measures thermodynamic free energy—the right to commit capital. Recoverable steps require forecast scalar $\text{RAROC} \ge 1$. Irrecoverable-margin steps require a profile per horizon position at licensed refinement, never aggregated into a single scalar. $P$ is epistemic discount only; temporal distance does not discount.
* **Ex-post realization (The Accounting Ledger):** Once executed, $P$ collapses to $\{0, 1\}$ and unspent risk buffer dissolves. The ledger logs realized $(V_{\text{realized}}, C_{\text{spent}})$ to compute realized accounting yield:
  $$Y_{\text{realized}} = \frac{V_{\text{realized}}}{C_{\text{spent}}}$$
  Calibration drift $| \text{RAROC}_{\text{forecast}} - Y_{\text{realized}} |$ records to WaLRuS to audit estimation variance and prevent survivor-bias masquerading as sound decomposition.
* **Routing:** Met threshold = eligible, never entitled. Empty feasible/eligible/choosable sets route per the selection function (sanction signal, sub-unit signal, Orient resolution).

## Test Hook

Treatment / replication / control assignments, pass criteria, and forecast-vs-realized calibration records live on the tracking issue and WaLRuS, not here. Promotion to enforced gate requires live validation recorded there first.
