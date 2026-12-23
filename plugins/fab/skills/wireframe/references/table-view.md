# Structure and scenario tables

Use readable Markdown tables for structure, access and critical scenarios.
Text can be the complete architecture deliverable. Reuse existing product
records and link decisions where they apply. Keep a single owner for each rule.

Structure rows carry stable ID, surface/parent, repeated collection/item owner,
content/control, interaction type, applicable UC/context and open decisions.
Transition rows carry stable ID, initiating control, trigger/condition, destination,
state/result and return context. Distinguish save-success, cancel/back and failure;
preserve shared-form branch-specific destinations and compatible feedback/Undo.
If multiple tables help, link by IDs; never infer ownership from a label alone.
Missing information stays unknown, not a fabricated destination. Check every
in-scope UC through entry/action/result/return and all references to known IDs.

## Check the text without a diagram or implementation

For the selected slice, follow each included outcome from the stated need or
requirement through relevant use cases, capabilities and rules to a reachable
action and observable result. Work backwards from consequential actions to
their justification. Use existing identifiers or precise references. Keep
assumptions distinct from accepted constraints. Flag missing links locally
without requiring new discovery documents or inventing business goals.

Distinguish navigation within one role from an event changing another role's
view. For a handoff, state where the sender stays or returns, what commits,
when the recipient sees it and who can act next. If delivery can fail, describe
pending visibility, retry and the effect on prior versions where relevant.
For example, submitting a draft can leave its author on the detail page while
adding an item to a reviewer's queue only after successful delivery.

When a decision changes, follow its references and check implicit dependencies
such as availability, permissions, old results and recovery. Identify affected
steps and acceptance checks, plus any downstream artifacts now stale. Recheck
one unaffected path when useful. Report unresolved behavior with the specific
outcome it blocks. A text walkthrough establishes consistency only.

Review the hierarchy, labels and paths in any requested visual output.
A table alone does not demonstrate screen layout or executable interaction.
