---
name: testing
description: Design and run a bounded experiment or regression for a stated hypothesis, record evidence, cost and stopping conditions. Use for explicit tests, smoke or workflow validation; routine self-checks remain each capability’s responsibility.
---

Read [shared core](../../shared/core.md). For existing/durable project work read [project contract](../../shared/project-contract.md). Other skills are conditional dependencies, not obligatory gates.

# Testing
Read [experiment policy](references/experiment-policy.md) before a model or external
run. Define claim/target, runtime/environment, distinguishing signal, budget/stop.
Choose deterministic check, focused behavioral smoke, end-to-end or real use
according to the question. They are alternatives, not mandatory sequential stages.
When a product decision depends on choosing between evidence about the need,
interaction, feasibility or effect, use the
[current knowledge reader](../research/scripts/knowledge_view.py) with
`--unit verification-fit`.
For a plugin/system claim, separate the mechanism under test from fixture business
completeness. Use a materially different input to test portability after a repair,
not another decorative pass on the same product. Keep generated test products
and raw runs in the creator-designated test workspace when supplied; retain only
compact sanitized findings in the plugin repository. Do not move/delete unrelated
work or active runtime dependencies as housekeeping.
Preserve immutable baseline while observing. Fixes belong to authorized domain
work; correction and regression have separate evidence. A simulated test operator
can't confer real human taste/usability/market acceptance.
Observer is a role, not an automatic second agent; delegation needs actual
permission. No launches to fill statistics or repeat known failure without new
signal. Persist meaningful findings in the owning backlog with evidence/next.
Use [learning triage](../../shared/learning.md) to separate rule gaps from
discovery/application failures and test/environment causes. Passing structure
does not close behavior; a corrected case does not erase the original miss.
Report verdict by claim, limits, found gaps, actual cost and next action. Stop on
sufficient evidence, meaningful blocker, budget limit or repetition. Unknown usage
stays unknown. No reset/credit purchase without actual user permission.
