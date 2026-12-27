# From a brief to a working prototype

Use when the requested outcome is a clickable product prototype, including
changes to one. Start from the available decisions. Keep existing artifacts,
platform, scope and explicit review stops. A small interaction check can go
straight to the relevant behavior. A brief-only or diagram-only request ends
at its own boundary.

When the creator wants a Dashboard, use the [review route](dashboard.md)
to project the current model, including incomplete work. Avoid duplicating the
same transitions in separate review and app implementations.

## Establish the behavior

- Preserve the original input. For an unclear idea use [Product](../../product/SKILL.md)
  to identify human progress, the situation and creator intent. Assess the
  distinct business outcome when there is one. Separate what the creator
  supplied, what was observed and what is assumed. Use Research for a missing
  fact that changes the decision, Analysis for existing work and Brainstorm
  for a real choice. Prefer a recommendation with a reason.
- For a new product connect jobs and stories to the core promise, use cases,
  domain rules, capabilities and the selected coherent slice. Use the existing
  Product workspace when applicable. Retain stable IDs and meaningful links.
  Explain exclusions. Avoid a duplicate registry or compulsory stage sequence.
- Use [Wireframe](../../wireframe/SKILL.md) for entry points, structure,
  scenarios, controls and low-detail blocks. For each consequential action
  identify the actor, preconditions, state owner, draft, effect on confirmation,
  failure and exit, and which caller resumes. Preserve a shared screen's caller
  and selection. Only unresolved decisions that change the outcome need input.
- Continue into [Prototype](../SKILL.md) when authorized. Preserve agreed
  behavior while moving between skills. No separate diagram, Figma
  file, library or production implementation is a prerequisite.

## Review beside the working screen

For multi-state browser prototypes built for joint review, offer the product
and a read-only live flow in one runnable artifact by default. Honor a request
for a clean prototype, an existing harness or a different format. Keep review
controls outside product UI. On wide screens show the product beside the flow.
On narrow screens switch views without remounting the product, losing input,
resetting a timer or changing state. Keep a clean product-only view available.

Use **one state and one set of permitted actions** for the controls and the
flow. Include current scenario, previous caller when useful, current screen,
enabled actions with their actual destinations, pending results, return path
and the committed value when needed to understand the effect. Label a disabled
command and explain its condition without presenting an executable path.
Show separate outcomes for success, failure and retry. Preserve real names
and avoid technical IDs as the only human labels. Keep simulation controls,
including an explicit reset, distinct from real actions. A local view shows
the immediate choices. Generate an overview from the same model if requested.

For plain HTML you can copy the [small renderer](../scripts/live_flow.js)
into the deliverable or inline it. No installed path or network dependency
may remain. Call it after state changes with the same actions used for UI.

```js
renderFabFlow(panel, {
  scenario: scenario.title, current: screen.title, previous: caller?.title,
  actions: commands.map(a => ({
    label: a.label, target: screens[a.target]?.title,
    enabled: a.enabled, reason: a.reason
  })),
  outcomes: pendingResponses, summary: committedSummary
})
```

Each outcome has a label and target. Use the project's own rendering approach
when better suited. The helper does not implement business logic or verification.

## Change and finish

1. Trace a changed decision to its consumers. Use Product impact when applicable.
   Inspect actual state reads and writes too. Follow successful changes through
   the next visit, including unchanged screen descriptions, availability and
   the effect of a second action. Preserve unrelated work and accepted IDs.
2. Set expectations from the decision independently of the rendered actions.
   Use [interaction checks](interaction-prototype.md) in a real browser when
   available. Compare the indicated destination with what actually opens.
   Exercise cancellation from each caller, failure, retry, repeated activation,
   input retention, return and reentry as applicable. Reset independent fixtures.
   Keep the first failure. Recheck a changed path and an unaffected one.
3. Hand over a runnable entry, a short walk-through, what was tested, data
   lifetime, simulations and remaining limitations. For continued work record
   the current decision, revision, inputs, affected paths, checks and next
   open question. Include referenced helpers, metadata and previous inputs
   used in comparisons. Verify from a clean copy if portability is claimed.
4. Stop at the agreed working prototype. Do not start production, publishing,
   external design work or another model session by default.
