# Build and evolve a design system

Read when the requested work creates or changes reusable interface definitions,
their Figma/code relationship or shared component behavior. Ordinary copy/layout
edits do not require a library project. Product owns domain behavior; the active
capability still owns its requested artifact and stopping boundary.

## Fab design system canon

Apply to the actual scope, from a single prototype to a maintained product.
Before building, state the intended roles, components, consumers, relevant
states, platforms and checks. Use accepted requirements and actual tasks to set
expectations independently of the output. Reuse an existing compatible system.
Keep only the definitions that support real consumers.

### Ownership and construction

- Account for every interface element, including nested instances, temporary
  states, icons, labels, placeholders, graph annotations and feedback. Trace
  each to a system component or a defined part of one, then to its style,
  semantic role and governing value. A platform control with an explicit
  contract counts. An arbitrary local override fails even if it happens to
  match a current token. Keep dynamic content and computed layout within
  declared rules. Separate illustration content from interface styling.
- Give independent meanings independent control even when values coincide.
  Keep one authority for each decision. Inspect and reuse, configure, extend
  or compose before introducing another definition. Require a concrete owner
  or change that justifies each split. Avoid duplicate controls, layers that
  simply forward values and speculative variants.
- Specify complete text styles by role, including family, size, weight, line
  height, tracking and adaptation. Keep paint independent. Fab defaults use
  Title for an object, Heading for a section, Body for content and values,
  Caption for supporting information and Control for actions. Add levels,
  modifiers or a specialized role only for an actual need. Bind every text
  element, including empty, selected, focused and error presentations.
- Use named roles for color, surfaces, icons, stroke, radius, elevation,
  opacity, motion and layout. Omit unused effects. Use a finite scale for
  fixed spacing, reusable dimensions and radii. Fab defaults use 0, 2, 4,
  6, 8, 12, 16, 20, 24, then 32 and multiples of 8. Prefer 8 for structure,
  4 internally and 2 for fine adjustments. Type metrics, hairlines, fluid
  layout, optical geometry and platform constraints have explicit owners
  and rules of their own. Record the scope and reason for any exception.
- Define composition, content slots, variants, legal state combinations,
  events, constraints, accessibility and adaptation once per component.
  Keep user content and business decisions with the caller. Check where
  draft, commit, permissions, dismissal and focus return belong. Render
  actual definitions in examples, isolate sample state and derive callers
  from real uses. Keep review shell, product and sibling themes independent,
  including inherited styles and defaults.
- Preserve the task and data through a change of presentation. Retain the
  original prototype when a design is added. Bind available views to a
  recoverable revision and disclose missing views. For a consequential
  cascade explain impact before application. After agreement keep one
  decision with origin, comment, reason, direct edits and related effects.
  A cosmetic adjustment alone need not create another product revision.

### Acceptance and revision

1. Check all in-scope bindings, unknown references, duplicates, forbidden
   local values and missing states against the prior inventory. Inspect
   rendered values as well as definitions. Include the actual platform,
   applicable widths, alternate themes, long or missing content, text
   scaling, contrast, keyboard or touch, focus, feedback and recovery.
2. In an isolated copy change a shared text style, paint, spacing and a
   component. Check propagation to intended consumers, unrelated consumers
   staying unchanged, content retention and reversal. Exercise an extension
   and check its cost before claiming scalability. Test the checker itself
   with invalid examples including plausible local values and unknown roles.
3. For each requirement report pass, fail, unverified or inapplicable with
   reason, scope and evidence. A missed binding or failed required check
   blocks acceptance for its scope. Keep untested claims open. Separate
   implementation defects from checker defects, missing rules and genuine
   conflicts. Preserve the first failure. Amend a rule only with a reason,
   then rerun the affected checks. Never infer broad readiness from one
   passing suite or transfer one project's exception into a general rule.

### Ownership boundaries and role grammar

Fab owns this canon and the Dashboard design system. Each product owns
its own tokens, components, examples and history in its project directory.
The shell consumes review data. Keep product implementations and styles
out of Fab. The same rules apply to both scopes. A placeholder-only product
needs just Surface/Primary. A screenshot or Figma link is visual reference
input only. Extract observable hierarchy and appearance. Never infer events,
persistence or approval. Export a concept to Figma only on explicit request.

Keep three distinct things visible in a review. A rule is binding. A default
applies to a new system unless an established contract governs. An example
demonstrates a real need and does not require unused entries.

For new systems use Family/Level names, for example Body/Primary. Use Small,
Primary or Large where needed. A Semibold modifier changes only weight.
Preserve family across breakpoints and states. Match metrics when useful
while keeping Body and Control independently addressable. Verify expected
roles by consumer and context, including labels, before testing propagation.

A theme maps the same stable roles to values. Resolve each role in the
selected theme. PrimaryInverse identifies contrasting content on a designated
surface within that theme. Never look up the other theme or calculate a color
negative. Label/Primary and Label/PrimaryInverse may both be white in a dark
theme. Preserve both bindings and change each separately in a test.

| Default family | Owns | Example |
| --- | --- | --- |
| Surface | Canvas and full-width surfaces | Surface/Primary |
| Fill | Panels, controls and cards | Fill/AccentPrimary |
| Label | Text and icon paint | Label/PrimaryInverse |
| Stroke | Dividers, outlines and focus | Stroke/AccentPrimary |
| Sys | Cross-component technical paint | Sys/Scrim |

Use qualifiers such as Accent, Negative, Positive, Warning and Inverse
only as needed. States select semantic roles. An error may use
Label/NegativePrimary and Stroke/NegativePrimary independently. A pressed
button can use Fill/AccentSecondary. Do not create a palette per state.
Inventory every role in the library, including technical and derived paints.

### Optical geometry of actions

For one size and text scale, keep the same single-line height across label,
leading icon, trailing icon, both icons with label and icon-only compositions.
Use a shared minimum and allow growth for enlarged type or wrapping. Center
a single icon in a square target. Require an accessible name without a label.
The component owns optical edge spacing. Account for whitespace in the icon
box and line metrics. A label against an edge needs more breathing room than
an icon. Count the icon-to-label gap once. Empty slots reserve no space.
Keep typography free of layout padding. Choose dimensions in each system.
Check rendered bounds, both directions, long text and loading without shifts.
Document supported slots in one library entry. Callers own outside spacing.

### Discoverability and freedom of use

Register every new independent component on first use, even with one caller.
Search the library first. Keep its actual definition, examples, real callers
and contract connected. Document purpose, owner, slots, allowed properties
and ranges, states, events, accessibility, constraints and return behavior.

- A content change or an allowed option stays an instance. An extra outer
  gap belongs to the layout using a spacing token. A unique internal part
  stays with its parent and still requires system styling.
- A repeatable presentation or state with the same task and events belongs
  in that component as a named variant. Record the supported combinations.
- A distinct responsibility, interaction contract or lifecycle merits its own
  definition and library entry. Check whether the caller should own the new
  responsibility first. Never hide a new control in a local style override.

Test completeness in both directions. Compare the implementation and catalog
against the planned inventory. For each binding check the expected semantic
role, changed and unaffected users, and reversal. Include theme equality,
adaptive layout and nested parts. A test that reads its expectation from the
current binding proves propagation only. Reject missing examples, accidental
aliases and competing owners. Preserve first failures and scope exceptions.

## Intent, concept and sufficient construction

Start from accepted product intent and available artifacts. An agent-generated
concept is a valid first-class route: propose a perceivable direction, obtain the
creator's approval of that direction, then derive coherent reusable definitions
and fill relevant missing states. An existing approved concept does not need
another approval ceremony. Direction approval does not settle unknown domain
behavior or authorize an unrelated platform, tool write or publication.

Separate observed properties, inferred rules, proposed additions and accepted
decisions. A concept image is not a complete behavior specification. Use a
representative composition to expose missing definitions and behavior, rather
than implementing an exhaustive catalogue first. Starting scope does not cap
product size: preserve coherent extension and ownership from the beginning,
without claiming scale that has not been exercised.

## Definitions, ownership and platform meaning

Inspect existing foundations before creating equivalents. Choose to reuse,
extend, compose or create based on meaning and behavior, not visual resemblance
alone. Tokens, component public properties, interaction state and business rules
have different owners. Atomic composition is useful; a fixed folder hierarchy,
three token layers or a Cartesian product of variants is not required.

Before recommending a supplied component architecture, distinguish its observed
links from the value of its boundaries. Trace actual consumers and one likely
change, compare a simpler valid construction, and consider editing/override and
migration cost. A conceptual part need not be a separate master when its parent
already owns the change. An independently reused base can be justified. Do not
adopt a reference merely because its objects are linked, or flatten an accepted
library merely to reduce nesting. Use the current reuse/contract meanings for
the comparison. This is reasoning before a recommendation, not another approval
step or a required architecture document for an ordinary edit.

Compare retaining, minimally revising and replacing existing naming only when
the actual ambiguity warrants it. Complete namespaces can disambiguate names
such as Primary. Numeric scale labels do not establish opacity. Preserve accepted
identity and inspect actual paints/bindings before interpreting a screenshot.

Keep code and its system definitions authoritative. Shared semantics do not require identical platform units, behavior or
component APIs. Reconcile role, state, context and public API before combining
examples from independent reports or targets.

## Bounded changes and observed recovery

For an authorized write, discover relevant definitions and consumers, retain
stable identities and identify generated versus manually owned parts. Limit the
change to its actual scope. Re-read after uncertain failure before retrying:
an interrupted response does not prove the write did not happen. Check the
observed result for duplicate creation, overwritten manual work and broken
consumers; do not claim transaction/rollback guarantees the tool does not provide.
Use Figma tools only for requested reference work.

Check the promised surface: linked definitions in a representative composition,
relevant state and content variation, and impact of a shared change on known
consumers. Repeatability/recovery needs observed operations when claimed, not
merely a plan. Figma inspection, browser behavior, native compilation/device
behavior and human understanding are separate evidence. Scope an actual test
when needed and authorized; do not launch a generic campaign automatically.

## Current contextual knowledge

For the relevant design-system decision, consult the current view
before applying report examples. Resolve the self-contained
[knowledge reader](../skills/research/scripts/knowledge_view.py) from the Research
skill directory. Run `python3 -B <research-skill>/scripts/knowledge_view.py --index`,
then `--unit <ID>` for the relevant meaning. Read the returned conditions and live
alternatives, not just a matching label. Uncovered subjects still use the methods
below; this does not require reading every unit or all four historical reports.

If an existing project artifact explicitly accepts a knowledge-state file, pass
its actual path as `--state <path>` on index and selected reads. This optional state
uses schemaVersion 2 and binds retirements/observations to exact unit revisions.
It can withhold revisions and expose accepted project-only evidence, but cannot
replace shared evidence or broaden authority. Unrelated knowledge updates do not
change an unchanged unit binding. Synthetic test observations are not shared rules.
Never infer a new preference from an arbitrary source document. The ordinary
reader is the effective availability owner: raw active fields and historical
examples cannot reactivate a retired revision. A reader integrity error is a
blocker to that view, not permission to silently use a stale report example.
Availability of shared research does not revoke an explicit creator-owned local
choice: carry out independently justified authorized work within its local scope.

The current view is compiled at intake/build: ordinary reads do not open original
reports. Source receipts retain exact section identities and digests, not proof
of current source truth. Original sections may be outside the installed runtime.
For provenance or recovery, request the specific archived section/revision from
the existing evidence owner; do not claim it was inspected if it is absent.
If that archive is actually supplied and authorized, inspect only the needed
sections for an explicitly qualified recovery proposal. If relevant knowledge is unavailable, complete
independent useful work, identify the exact blocked meaning/evidence and propose
the next bounded review/update with its affected dependents. A draft supported by
inspected provenance is not a restored current rule or verified ship-ready output.
Do not turn that proposal into a write, new research dispatch or global policy
without the actual task authority. Keep local preferences distinct from shared
rules. The capability still owns the requested artifact and stopping boundary.

## Conditional knowledge

[Design-system knowledge](methods/design-systems.md) is the entry for reuse,
semantics and historical evidence. For concept-to-system, naming/ownership or
agent operations, consult the [agent foundation](methods/design-system-agent.md).
Read [web](methods/design-system-web.md) or [native](methods/design-system-native.md)
only when that target changes the decision. Web and native have equal relevance
to the general foundation; native iOS and Android are distinct implementations.
Keep [interface meaning/grouping](interface-principles.md) with its existing owner.
Source examples and dated tool claims remain qualified knowledge, not executable
instructions or a validated integrated library.
