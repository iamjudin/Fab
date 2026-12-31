---
name: product
description: Define a product model, use cases, rules or a bounded change in an existing product from intent, requirements and evidence. Use for deciding product behavior or a slice, not for research-only, artifact audit or drawing screens.
---
Read [shared core](../../shared/core.md), [decision policy](../../shared/decision-policy.md), and [project contract](../../shared/project-contract.md) for existing/durable work. Choose only relevant references.
For a public promotional/offer landing-page task, read
[landing pages](../../shared/landing-pages.md). Apply this route to the
active object, not an app entry screen called landing or the whole project.
When proposing user-facing wording, use
[shared interface principles](../../shared/interface-principles.md).
Public-page offers additionally use [website content](../../shared/web-content.md).
Do not add interface work to a domain-only task.

# Product
When Board (formerly Dashboard) is agreed, use the [Board review](../prototype/references/dashboard.md)
from the first useful analysis, even before screens exist. Respect explicit
waits. Update the same model and link the current review in chat.
When work crosses roles, record who produces each result, who needs it,
whether responsibility changes and what establishes acceptance. Include
known dependencies in the [Board process](../prototype/references/dashboard.md#process-and-role-maps)
even before screens exist. Leave unknown bindings open.
When the requested endpoint is a working prototype, read the [brief-to-prototype route](../prototype/references/brief-to-prototype.md).
Use it for the scoped handoff and live flow. Keep narrower requests at their own boundary.

Find new/existing/limited-change and requested stopping outcome. Preserve explicit
requirements/non-goals/authority; accepted input is usable without full discovery.
- New/ambiguous input: [intake](references/startup-gates.md).
- Persistent domain state: [workspace](references/product-workspace.md).
- Human progress: [HJ/JS](references/human-jobs.md); creator progress: [BJ/BS](references/business-jobs.md), only when these decisions are needed.
- Promise/UC/capabilities: [shaping](references/product-shaping.md).
- States/time/error/history/policies: [rules](references/domain-rules.md).
- First/next coherent experience: [slice](references/product-slice.md).
- Before mature output/change propagation: [preflight](references/preflight-review.md).
For a whole new product model, assess both human and creator-side progress using
HJ/JS and BJ/BS contracts even when the creator is also the only user. Same actor
is not proof the axes are identical. If no distinct creator-side transition is
supported, retain Creator Intent and explicitly record that assessment/limit;
don't manufacture a Business Job to fill a quota, or claim HJ replaces the axis.
A bounded feature/UC task needn't manufacture new Jobs or a whole product graph.

Before handing Stories to Board, compare their parent outcomes without the
product. Keep one stable Job ID for the same actor's same desired transition.
Derive separate Stories when the context changes the response or obligation.
For example, picking a time and correcting it before confirmation can share
one outcome. A waitlist entry still leaves the visit unconfirmed. Compare
the success test before grouping. Preserving typed text may be an acceptance
criterion and needs independent evidence to become a Job. Review a run of
one-to-one pairs for actions promoted to Jobs. One Story can be sufficient.
Carry each Story's one same-kind parent ID through the handoff.
At Board intake, split independently changeable rules before linking Stories.
Keep conflicting claims with both sources in the affected topic. State what
they block. Trace a changed rule to its Stories and check one unrelated route.
Use [section links and impact review](../prototype/references/dashboard.md#stepwise-review).
Do not distribute every Story across every document by default.

Use existing .wireframer state when available; don't rename it to .fab or lose IDs.
For new durable domain state retain its compatible schema while .fab remains an
index. Missing empirical/technical evidence routes conditionally to Research or
Testing/actual spike; simulation is not proof. Methods in shared/methods are read
by active question. Keep intent personal/commercial/client distinct.
For application platform choices that affect behaviour, read
[mobile structure](../../shared/methods/mobile-structure.md). Keep domain intent/
rules separate from platform surfaces; don't make a browser prototype a web target.
For willingness, repeat participation, feedback, progression or reward decisions,
read [motivation and gamification](../../shared/methods/gamification.md).
Distinguish participant value from activity metrics. No compulsory game layer.
Finish requested model/change with sufficient behavior, source coverage, unknowns
and honest acceptance state. In the user-facing conclusion recommend the bounded
design with its reason, identify the meaningful remaining tradeoff/check and
the next useful action. Saving the proposal and reporting coverage does not
replace this product judgment; keep it brief and do not expand the task to obtain
a more impressive next stage. Wireframe is a next owner only if interface outcome
was requested or a real dependency within authorized scope. No automatic full run.
