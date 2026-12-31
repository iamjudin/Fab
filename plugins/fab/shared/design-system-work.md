# Blueprint — Fab design system

Read when the requested work creates or changes reusable interface definitions,
their Figma/code relationship or shared component behavior. Ordinary copy/layout
edits do not require a library project. Product owns domain behavior; the active
capability still owns its requested artifact and stopping boundary.

Blueprint is the shared design system of Fabricator (Fab). Keep reusable
decisions about style naming, composition, component ownership, variants,
states, examples and verification here. Use the existing Design System skill
to create, extend or audit it. Board and each product apply Blueprint with
independent libraries. Keep their actual values, components and exceptions
in the owning implementation. Platform guides cover the platform details.

## Blueprint rules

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

Fab owns this canon and the Board design system. Each product owns
its own tokens, components, examples and history in its project directory.
The shell consumes review data. Keep product implementations and styles
out of Fab. The same rules apply to both scopes. A placeholder-only product
needs just Surface/Primary. A screenshot or Figma link is visual reference
input only. Extract observable hierarchy and appearance. Never infer events,
persistence or approval. Export a concept to Figma only on explicit request.

Keep three distinct things visible in a review. A rule is binding. A default
applies to a new system unless an established contract governs. An example
demonstrates a real need and does not require unused entries.

#### Style tables

For a style inventory, present Typography and Colors separately. Use the
five columns below, one row per actual role and value. Identify the owner,
platform and theme. Mark proposed additions separately from observed values.
When a value is unknown, say so. A reference table describes possible axes.
Create only the combinations a consumer needs.

For new systems use one slash. Write `Category/SubcategoryStyleMod` with
the following conventions. Category is the family. Subcategory qualifies
its purpose. Style is the level or named technical role. Mod is an optional
modifier. Omit Common and Default in the resulting name. Value lives in
the definition. Preserve stable identities when modifying an existing system.
Confirm intended consumers before migrating an ambiguous name.

**Typography** — illustrative Inter settings in px, zero tracking.

| Category | Subcategory | Style | Mod | Value |
| --- | --- | --- | --- | --- |
| Title | Common | Primary | Default | Inter 20/24 Medium |
| Heading | Common | Primary | Default | Inter 16/24 Medium |
| Body | Common | Primary | Default | Inter 13/18 Regular |
| Body | Common | Primary | Semibold | Inter 13/18 Semibold |
| Caption | Common | Primary | Default | Inter 11/16 Regular |
| Control | Common | Primary | Default | Inter 13/18 Regular |

The two Body rows produce `Body/Primary` and `Body/PrimarySemibold`.
Medium as a weight produces `Body/PrimaryMedium` or `Control/PrimaryMedium`.
A weight modifier changes only weight. Keep the base size, line height,
tracking and adaptation. A different size uses another level. Start with
Small, Primary and Large as needed. Extend to XSmall or XLarge when useful.
Preserve family across breakpoints and states. Match metrics when useful
while keeping Body and Control independently addressable. Verify expected
roles by consumer and context, including labels, before testing propagation.

**Colors** — illustrative light theme, hex values with explicit opacity
where relevant. Preserve precise alpha in the implementation.

| Category | Subcategory | Style | Mod | Value |
| --- | --- | --- | --- | --- |
| Label | Common | Primary | Default | #101010 |
| Label | Common | Secondary | Default | #707070 |
| Label | Common | Primary | Inverse | #FFFFFF |
| Label | Positive | Primary | Default | #176952 |
| Label | Negative | Primary | Default | #902317 |
| Label | Warning | Primary | Default | #674C00 |
| Label | Neutral | Primary | Default | #555555 |
| Stroke | Negative | Primary | Default | #F1A39B |
| Fill | Accent | Primary | Default | #000000 |
| Fill | Accent | Secondary | Default | #333333 |
| Surface | Common | Primary | Default | #FFFFFF |
| Sys | Common | Scrim | Default | #000000 at 40% |

Use Common for the ordinary hierarchy, Accent for emphasis, Positive for
success, Negative for errors, Warning for caution and Neutral for an
independently styled informational status. Use Primary and Secondary first,
then Tertiary or Quaternary for a real further distinction. A specialized
qualifier such as Bar needs an independent reason to change.

For example, pair `Caption/Primary` with `Label/NegativePrimary` for an
error and `Stroke/NegativePrimary` for its outline. Use `Label/PositivePrimary`
for success. Keep Error, Success, Pressed and Disabled on component variants.
A pressed button may switch from `Fill/AccentPrimary` to
`Fill/AccentSecondary` while keeping `Control/Primary` and
`Label/PrimaryInverse`. Shared technical paints such as `Sys/Scrim` can
use a named purpose directly. Check contrast on the actual surface.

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

Inventory every role in the library, including technical and derived paints.

### Atomic composition

Classify by responsibility. Use the same boundaries in code, prototypes
and design files. The Board's Blueprint tab shows the owning product's foundations and
reusable definitions. Concrete pages remain in the product flow.

| Level | Owns | Example |
| --- | --- | --- |
| Foundations | Semantic values and scales used across components | Typography, colors, spacing |
| Atom | A primitive element with a defined styling and content contract | Text, icon, input |
| Molecule | One function composed from primitives, including its states and events | Button, Text Field |
| Organism | A coherent section with composition, slots and internal layout | A search form with filters |
| Template | Reusable screen structure and regions for content | A page with navigation and a content slot |
| Page | A concrete use of that structure with actual content, permissions and decisions | A specific search screen |

Group finished controls by conventional English family. For Board review,
keep neutral Component and States specimens in English (Title, Body, Caption).
Group Examples by actual screen using the product language and safe sample data.
Keep each binding addressable separately in Usage, including repeated controls.
Keep the Board theme independent of both product defaults and overrides.
Keep the product language for actual content. One Button family can expose
several definitions, variants and live examples. A changed label or caller
is an instance. A new task or lifecycle can justify a distinct definition.
Keep stable IDs, states, samples and real usage links for each definition.
Preserve independent behavior under a shared family name. In a review trace
one example from page to part to role to value, then back to all uses.
Do not require every level in a small project or promote layout wrappers
into reusable components. Keep platform-specific composition rules in
the relevant supplement.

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
