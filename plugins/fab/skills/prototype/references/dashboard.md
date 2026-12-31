# Board · project review in a browser

Use when the creator requests a Fab Board (legacy Dashboard) or wants to inspect the reasoning
behind a live interface across views. Keep one product model in the project.
Read existing decisions and implementation first. Use the creator's language for
data. The review shell uses English tab labels and Russian controls.

1. Write or update a project JSON file from the actual brief or established
   artifacts. Preserve IDs and history. Label assumptions in the content. Leave
   missing collections empty. Never invent accepted decisions or review events.
   Start at any depth, without requiring the creator to provide JSON.
   At each update, check Docs coverage against the inputs and decisions.
   Keep source references in the brief. Surface known rules, capabilities
   and version boundaries in their own documents as soon as evidence exists.
   A feature list can support a capability without committing it to a release.
   Distinguish source requirements, working assumptions, confirmed choices
   and open questions. Link related Stories and Use Cases when present.
   Skip unsupported topics and empty placeholders. From the first real control
   use [project definitions](#project-definitions) for every control and action.
   Apply the [design-system contract](../../../shared/design-system-work.md).
2. Resolve [build.cjs](../scripts/dashboard/build.cjs) from this installed skill.
   With Node 22 run `node <absolute-builder-path> model.json review`.
   For delivery of a complete linked Board run
   `node <absolute-builder-path> model.json review --verify`. A failure exits
   before replacing the previous HTML. Inspect the reported IDs. Fix the
   underlying evidence or interaction, then rebuild. Use ordinary builds for
   partial review. Never invent content just to silence an incomplete check.
   Open review/index.html locally. It embeds the model, styles and behavior.
   No install, network, private templates, Figma or vault required.
3. Review in a browser. Verify the Docs index and affected links against
   the updated model. Check actual controls, conditions, two callers where
   applicable, cancel, save, reload, preview isolation and a library example.
   Check the critical path against the original request independently of JSON.
   Rebuild after edits and keep the previous revision when it matters. Deliver
   the working file and model, explain the first unresolved decision in chat.

## Connected delivery

For a complete walkthrough, trace current document evidence to each Story
and its Job, from the Story to a Use Case, then through an executable run
to its checked final screen or data. Check real product controls in Blueprint.
Use the same model for all views. The delivery check flags missing links,
blocked questions or research, unresolved process issues, missing component
definitions, cases without runs and runs without a feasible role or final
assertion. A planned path blocks complete delivery even if another run in
the same case works. Only set `deferred: true` for an explicitly later path
with a scope reason. Keep future-only work in Docs until a current case
needs it. Every submitted case still needs a working run. Use ordinary
builds for drafts and report outstanding review warnings separately.

When a rule has a concrete observable value, give its current named document
section a nonempty `expect` object and affected Story IDs. Reference it in
the relevant step. For example, a section in document `terms` with
`"id":"ink","stories":["proof"],"expect":{"ink":"Blue"}` pairs with
`"rule":{"doc":"terms","section":"ink"}` on the approval step. Both the
checker and Screen use the current value. The case must share a Story with
the rule. A step may add other expected values. Conflicts and dangling
references fail assembly. Keep narrative criteria in prose and review them
manually. Do not synthesize checks from button labels.

Read the first failed step in Use Cases or Architecture. Verify the starting
role, module caller, action label, conditions, required inputs, destination
and result. Keep a single visible action per step label. A scenario can
require deliberate input. Verify the actual values in the browser, including
cancel and a changed rule. A feasible trace does not establish that the
brief was interpreted correctly or that every product path was modeled.

When a brief uses examples, try a different valid input before claiming
coverage. If the flow depends on a stored value, enter a new value, reload
and use it in the next action. Check that a second record is unaffected.
Exact matches against fixed examples cannot demonstrate arbitrary lookup.
For a bounded simulation, state the limit in the current scope document,
in the affected scenario and at handoff. Keep the unsupported behavior
explicitly planned with a reason. Preserve a working implementation if one
exists. Treat a prepared reply in a separate role session the same way.

## Search within a bounded collection

Bind the list and its editors to one session. For title fragment search,
give the list a Text Field bound to `q`. Give each record its own title
key in `data` initialized to a string. Use the same key in the editor.
Add a filter to the list screen, for example

```json
{
  "filter": {
    "field": "q",
    "empty": "No matches",
    "items": [
      {"key": "first", "text": "one", "action": "openOne"},
      {"key": "second", "text": "two", "action": "openTwo"}
    ]
  }
}
```

Each item points to an action ID and optionally a text component ID on
this screen. Use a summary such as `{first}` there. Keep editing on another
screen. All roles using this screen need the query field and row bindings.
Other actions such as Clear remain available. A blank query shows every row.
Matching trims whitespace, normalizes NFC and ignores letter case using
lowercase substring comparison. This model has a fixed number of records.

Keep the query through navigation. To test a search, give the selected
step an explicit `expect` such as `{"q":"sage"}` and establish the record
title in starting data or an earlier checked Save. With no query check or
guard, the verifier tries the empty query. Test a new title, similar titles,
zero matches, edits, cancellation and reload. Keep these operations in the
Board. A separate demo with its own data cannot verify the same journey.

## Stepwise review

Use `board: 1` and a stable project id for new Boards. Build into the same
directory each time. The previous HTML contains the baseline for comparison.
Back up prior inputs before edits. Legacy models without this flag retain
their old navigation and document format. Preserve legacy work in place
until its version history and decisions can be mapped explicitly.

Link the first partial Board from chat when review is agreed. Respect intake
waits. Read each source for its intended purpose. Pending cost estimates do
not discredit a description of a capability. Populate every supported topic
without advancing the discussion or treating a proposal as accepted.

- Use one document per supported topic in order. Use `intake` (brief, origin
  and internal source sections), `research`, `goals` (human and business
  needs), `value`, `rules`, `capabilities`, `scope`. Give each document a
  stable id, topic and title. Omit unsupported topics. Prepend versions with
  unique titles and a short body. Each can include source, sections
  [{title, body, source}], stories (IDs), assumptions [{body, reason}],
  questions and research. Keep old snapshots intact. Archive views are
  read-only summaries. Link current needs to actual Stories and cases.
- Link a Story only where a specific statement supports its context, intent,
  outcome or constraint. Test each link by naming that statement. A shared
  project, person or screen alone is insufficient. Leave unsupported links
  out. When several documents or just the rules document point to every Story, the CLI warns. Check
  each set individually and retain genuine shared evidence.
- For independent rules in one document, give each section a stable id
  and its own stories, for example
  `{"id":"renew","title":"Renewal","body":"Confirm the new term.","stories":["extend"]}`.
  Keep document-level stories for the body and unkeyed sections. Do not
  duplicate section links in the body's story list. Keep the same section id
  through rewording and reordering. Never backfill archived snapshots.
  Separately scope questions and studies with their own stories.
  Do this at intake. If sources disagree, preserve both references in one
  decision question and identify the dependent work that must wait. The
  builder cannot infer contradictions from prose. On a working copy vary
  one rule, then compare the reported runs with one expected change and one
  unrelated route. A shared screen may need review in both routes.
- Each current question has a stable project-wide positive integer number,
  title and optional context, source, options (strings), recommend (one-based
  option with reason) and affected stories (IDs). Explain why this option
  helps, state the decision needed in plain language and identify the source.
  Show the option text alongside its number. Label the rationale, required
  decision, source and related Stories separately. Remove answered questions
  from the newest snapshot. Reuse a number only to reopen the same issue.
  For a rewording, retain the previous title as rewordedFrom.
  Keep reversible assumptions beside the decision without counting them.
- Research entries in the research document take id, title, context (known
  and unknown), method, reason, evidence needed and stage suggested, prepared,
  started, received or applied. Include source on receipt and outcome on
  application. Keep past findings. Only prepare selected items on request.
  Match search prompts, interview guides and recruitment criteria, observation
  plans, comparison criteria or technical experiments to the evidence sought.
  Draft a request for the technical team for private information. Never send it.
- Both kinds use `blocked` (name the affected decision), reason and unblock
  for red. Otherwise work can proceed. Continue independent work. Starting
  a study cannot clear a blocker. If a scope change removes it, explain in
  clearReason. Use the builder counts in chat, separating questions and
  research. Ask isolated questions directly. For a batch, link Docs and
  point to the first blocker. Export is local and excludes research.
- Review chat and Annotate answers together by document, version and number.
  Resolve ambiguous or stale selections before applying them. Update the
  affected Story, mark it with a review explanation or list its ID under
  unchanged with reason on the decision. Recheck downstream cases, rules,
  routes and screens and explain impact and remaining gaps in chat. The
  builder checks explicit links, not the meaning of prose.
- On a rebuild read the CLI review candidates for changed evidence. It
  follows previous and current Story links to cases, runs and screens.
  Shared screens do not pull in unrelated cases. An unscoped change needs
  manual review. Distinguish candidates from actual edits. Check additional
  callers, unmodeled dependencies, tests, and at least one nearby unaffected
  path against the rule. Report what changed, what stayed valid and why.
  An old review note cannot close a new decision.
- History opens as a modal from the top left. Use single-select filter
  chips with counts. Dismiss without replacing the view or its draft.
  Following an event link intentionally opens the linked item.
  Append one dated decision per
  answer with a new id, resolves (question number), title, body (outcome),
  docs including its source, affected stories and other affected IDs. Keep
  previous events on reopening. Preserve their order for the same question.
  History pairs each decision with its last open wording before closure.
  Log only outcomes and completed changes.
  The legacy question kind below applies only to older projects.

## Design ownership and acceptance

Apply [Blueprint](../../../shared/design-system-work.md#blueprint-rules).
Fab owns the review shell (review.css), its behavior and the baseline prototype
(product.css). Each project owns its model, component contracts and product
theme. Do not patch generated HTML or translate, restyle or extend the shared
controls from project code. Report missing evidence outside the interface.
Preserve R44 shell behavior except for the explicit Board changes below.
Check for extra, missing and substituted controls. Board spacing omits 6.
This restriction is local to the shell. Log cards follow content height. The
other readers fill the available height and scroll. Keep State below the session
and role. Show internal routes only inside a module and never invent a caller.
Select a node to review its links. Open it separately with the named arrow
or double click. Keep the actual location distinct from map selection. Support
keyboard zoom and return. Keep destination buttons in the cards text-only.

In Board, render all permitted Stories in one continuous reading view.
Group the index by Human Jobs and Business Jobs using the Product parent's ID.
Retain unassigned drafts. Use the index to jump to a group and linked chips to
jump to the exact Story. Show the text and product response immediately.
Expand only the selected Story's links on click or keyboard activation.
Check comparison without opening individual entries.

Prefix Board destination chips by the linked item type. Use HS for Human
Story, BS for Business Story, UC for Use Case, DOC for document, SCR for
screen and BP for a Blueprint component. Keep the full destination type available
on hover and to screen readers. Derive it from the reference, including
in questions and History. Leave data titles, filters and state chips intact.

Use the shared index row for all five readers. Its section icon, text and
optional count have independent slots. Keep zero counts visible and leave
the trailing slot empty when there is no count. Log entries and guided run
details use the shared disclosure. Keep row control text, metadata and group
headings independently adjustable. Verify the actual rendered edges and
selected item after switching sections. Preserve keyboard focus by stable
identity, including when a filter has no matches. Closing a run returns to
the resumed screen. Product validation and actual caller focus take priority.

The Blueprint tab shows effective product styles, including template defaults.
Read each table as Category, Subcategory, Style, Mod and Value. Board chrome
has its own roles. A matching value does not imply shared ownership.
Keep project overrides in the project JSON under theme. For example
`"theme":{"accent":"#164ED8","edge":"24px","control":"500 14px/20px system-ui"}`.
Use six-digit hex for surface, choice, secondary, accent, highlight, ink,
selected, on-accent, border, divider, error and success. Use px for gap, inset
and edge. For heading, body, control and input supply weight, px size/leading
and family. These are the supported template bindings, not a complete theme
import. Check an existing project's rendered defaults before changing them.
Use the [neutral starting point](interaction-prototype.md#minimal-prototype-system)
for new projects without a design direction. Keep references and history local.

## Project definitions

For a new Board use the [minimal example](#minimal-input) below. Define each
reusable responsibility once in `definitions`. Use a stable id, reusable title,
purpose in body, type, group (Atoms, Molecules, Organisms or Templates) and
nonempty samples. Keep screen copy in its caller. A label, different data key
or option list does not create another component. The product owns these
definitions and its theme. The Board owns its own controls and annotations.

Use Apple's English terminology for finished controls in Blueprint. Keep Fab
styles, atomic groups, internal IDs and localized product copy independent.
Use the [HIG](https://developer.apple.com/design/human-interface-guidelines/)
for the design name and SwiftUI for control semantics. Check the actual
Android equivalent by behavior when targeting Material 3. These names do
not prescribe an implementation or imply native parity.

| Blueprint family | Purpose and Apple reference | Android candidate |
| --- | --- | --- |
| [Button](https://developer.apple.com/design/human-interface-guidelines/buttons) | Invoke an action | [Button](https://developer.android.com/develop/ui/compose/components/button) |
| [Text Field](https://developer.apple.com/design/human-interface-guidelines/text-fields) | Edit one line | [TextField](https://developer.android.com/develop/ui/compose/text/user-input) |
| [Picker](https://developer.apple.com/documentation/swiftui/picker) | Choose one value. Board displays options [inline](https://developer.apple.com/documentation/swiftui/inlinepickerstyle). | [RadioButton group](https://developer.android.com/develop/ui/compose/components/radio-button) for visible alternatives |
| [Toggle](https://developer.apple.com/design/human-interface-guidelines/toggles) | Change a binary state | [Switch](https://developer.android.com/develop/ui/compose/components/switch) for an on/off setting |
| [Tab Bar](https://developer.apple.com/design/human-interface-guidelines/tab-bars) | Navigate between top-level destinations | [NavigationBar](https://developer.android.com/develop/ui/compose/components/navigation-bar) |

Keep the internal choice key stable. A horizontal [Segmented Control](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)
is a distinct presentation. On Android check [segmented buttons](https://developer.android.com/develop/ui/compose/components/segmented-button).
For a future [list row](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables),
distinguish the row from a control inside it. Check [ListItem](https://developer.android.com/reference/kotlin/androidx/compose/material3/ListItem.composable)
on Android. Do not invent a family for unused components.

Input remains a Fab atom within Text Field. Screen is a Fab template.
Keep one Button entry across action definitions. Primary and Secondary are
Fab emphasis variants. Show both when present with their actual callers
for the active role. Selecting a style inspects a usage without executing
the action. Keep each binding's states and behavior independent.

- For field, choice, toggle and text, put instances in `components` with id,
  title, definition ID in `definition` and optional key (defaults to id).
  Reference their IDs in screen.components. Supply options for choice,
  content for text and a placeholder for field when useful. A field instance
  can override its definition's default placeholder.
- Give every action a stable id within its screen, a button definition ID in
  `component` and a named variant ID in `variant`. Buttons live in actions.
  Declare variants on the definition with id, title and style primary or
  secondary. Input variants can specify readOnly. Choose a variant whenever
  the definition lists variants. Keep permissions, guards, outcomes and
  navigation on the caller. History can refer to a definition or an instance.
- Give every sample a distinct title. Use value for a string field or boolean
  toggle, zero-based option for a choice, and optional disabled and note.
  For the neutral Component and States views use English slot labels.
  In Example, show filled contexts grouped by actual screen. Provide safe
  screen fill values or role defaults and meaningful sample values. Keep
  absent examples visible. Never copy a live draft. The Usage view lists
  individual bindings and provides the interactive example for each one.
  That example starts from role defaults. Samples cannot bypass permissions
  or create a missing module caller. Exercise returns from the caller.
- Compare the expected inventory with Screen → Components and Blueprint →
  usage → Screen for the actual role. Check the highlighted control, including
  repeated buttons on one screen. Inspect affected and unaffected callers
  after a shared edit and its reversal. Check a label edit, sample reset,
  the live draft and independent product and Board tokens. The input atom,
  tab bar and screen examples derive from the rendered template. Verify
  custom controls, semantic ownership and missing states independently.

Boards without definitions still open with the earlier catalog. Report the
builder's legacy warning as unverified coverage. Migrate by responsibility,
preserve data keys and existing history, and check original behavior before
claiming coverage. Do not silently drop definitions on the next build.

## Process and role maps

For a Board with handoffs, add a `process` object once dependencies are
known. Keep screens, roles, actions and Use Cases in their existing collections.
Use role IDs for ownership. Keep the receiver's required inputs independent
of the list of transfers so a missing transfer can be detected.

- `steps` is an array. Give each task a stable id, title, role and caseId.
  Two tasks can serve the same case. List required result IDs in `needs`.
  Bind the task's screen ID and exact action label when known.
- Give each step one `result` with a unique id and a title. Specify its
  screen ID and the scalar key/value pairs in `expect` that demonstrate the
  outcome. For a state-specific destination, supply `state` matching one
  visible state title and its data. Bind facts in screen or state body with
  `{key}` to make the value visible. A queued item and a checked item need
  distinct criteria. Use separate steps for independent outcomes.
- Each entry in `transfers` names from and to step IDs, result ID, recipient
  role and kind. Use `assign` for handing work over or `data` for availability.
  Add optional `wait` text for an actual wait condition. Describe retries in
  the case routes. A circular prerequisite with no initial result blocks work.

For example, the following partial model can be reviewed before screens exist.

```json
{"process":{
  "steps":[
    {"id":"approve","title":"Approve proof","role":"editor","caseId":"print",
     "result":{"id":"proof","title":"Approved proof"}},
    {"id":"produce","title":"Print batch","role":"printer","caseId":"print","needs":["proof"]}
  ],
  "transfers":[{"from":"approve","to":"produce","result":"proof","role":"printer","kind":"assign"}]
}}
```

Inspect the Process overview and each role in Architecture. For a role with
modules, Navigation groups module calls and opens their internal screens.
All Screens flattens the accessible nodes and uses automatic positions.
Use the case selector
for all alternatives and the scenario selector for one ordered route.
Open a runnable scenario on the diagram from Use Cases. Launch or resume
from the route panel in the active role. Inspecting another role keeps the
live session intact. Check actual callers and repeated visits. Return to Screen mid-run to check
the role, step, caller and draft. Report blockers and unresolved conditions
in chat, including affected downstream tasks. Keep partial maps reviewable.
Check missing dependencies, wrong recipients, denied actions and mismatched
destinations. Coverage is limited to declared dependencies, structural
reachability and modeled action values. Guards along an entire route,
external delivery and free-text claims still require independent review.
When a task has runnable paths, include its bound screen and action in a
feasible run of the linked Use Case for the receiving role. Sharing a screen
with another case is insufficient evidence of this handoff.
A valid run for the same role and case can reach an intermediate screen
outside free navigation. Do not invent a separate entry just to display it.
For a handoff, include a state with an explicit conflicting input, such as a
pending order before dispatch. Try the receiving action in that state. Enforce
the prerequisite with an action condition. A disabled preview alone cannot
protect free use. Process flags enabled actions in explicit states that
contradict every declared input branch for that role and action.
Expected outcomes are previews. No cross-role live synchronization occurs.

## Screen review in Board

- A case describes one goal. Connect it to Stories by ID and give it
  preconditions where known. List alternate executable paths in runs with
  their own initial data, role ID when restricted, result and exceptions.
  Use planned entries with title, optional body and reason for routes that
  cannot run yet. Leave absent coverage visible. Check each start, expected
  choice, actual destination and final outcome in the browser. The launch
  control checks declared transitions and reachable values in the active
  role. Check the visible result and meaning separately.
- Supply screen fill as a map from field data key to safe example string.
  Choice examples must match an option. Avoid real personal information.
  Respect readOnly and roles on controls. Fill affects only empty editable
  inputs on this screen. It does not submit or advance a step. Test normal
  validation, a partial manual draft and a read-only or hidden control.
- Set labels for session data. Use screen facts to select status keys where
  needed. Keep the screen title and Fill together above the status rows.
  Show actual prior navigation separately. Never manufacture an arrival
  for a deep link. Reset or restart acts outside the screen card.
- Author states from the rules and affected tasks. Include meaningful
  empty, populated, long, unavailable or recovery examples where relevant.
  Scope states by roles if necessary. Check the visible result of each
  preset. Review build warnings for missing examples. Use stateNote to
  explain why an additional state is unnecessary on a particular screen.
  Check preview actions and return during both free use and a guided run.
  Restore the step, data, role and original module caller after reload.

## Minimal input

```json
{"board":1,"id":"field-notes","name":"Field notes","start":"draft","data":{"text":""},
 "definitions":[
   {"id":"line","type":"field","group":"Molecules","title":"Text Field","body":"Edit one line.",
    "samples":[{"title":"Blank","value":""},{"title":"Filled","value":"Heron"}]},
   {"id":"action","type":"button","group":"Molecules","title":"Button","body":"Activate a screen action.",
    "variants":[{"id":"main","title":"Primary","style":"primary"},{"id":"other","title":"Secondary","style":"secondary"}],
    "samples":[{"title":"Default"},{"title":"Disabled","disabled":true}]}],
 "components":[{"id":"text","title":"Observation","definition":"line"}],
 "screens":[{"id":"draft","title":"Record a sighting","components":["text"],
 "fill":{"text":"A heron near the bridge"},
 "states":[{"title":"Blank","data":{"text":""}},{"title":"Long","data":{"text":"A heron near the bridge while the tide was going out."}}],
 "actions":[{"id":"review","component":"action","variant":"main","label":"Review","required":["text"],"to":"check"}]},
 {"id":"check","title":"Check observation","body":"{text}","stateNote":"Read-only summary of the captured observation.",
 "actions":[{"id":"edit","component":"action","variant":"other","label":"Edit","to":"draft"}]}]}
```

## Model

Use an object with name, optional id, revision string, start screen, initial
scalar data and labels by data key. Collections are optional arrays of objects
with unique ASCII id and title. Reference by ID, never by display name.
Set `start` explicitly when multiple screens exist. Set a role start where
it differs. An implicit default uses the first screen. Delivery verification
stops if an implicit start would change the previous Board entry point or
silently replace a role's distinct entry point with the default.
State an intentional new start in the model before rebuilding.

- log entries take date YYYY-MM-DD, kind change, decision, question or feedback,
  body, source, reason, status (review, conflict or a label), optional display
  tag, closed boolean and affected screens, components, docs, stories or cases
  ID arrays. Represent one consequential decision once and name the original
  comment and location. Review cascading changes in chat before applying them.
  Cosmetic changes alone need no history entry. No event feed or comment sync.
- docs take body or versions ordered newest first, each with title and body.
- Board jobs take id, kind (human or business) and title from the Product model.
  Stories take id, title, kind, body, optional how and one same-kind jobId when
  known. Map Product Job Stories to human (HS) and Business Stories to business
  (BS). Reuse jobId across contexts. Preserve distinct IDs even for identical
  titles. Legacy job text groups by name within a kind only when jobId is absent.
  Replace that text with jobId when migrating a resolved link. Report unresolved
  drafts at handoff. Never infer a new Job from each Story title.
- cases take body, stories and
  screens ID arrays plus runs. Each run has title, start, optional body, data,
  result and ordered steps of {screen, action, body}. Action is the exact button
  label at that screen. Supply expect for exact data after an action and
  target for a destination assertion. For example `"expect":{"size":"L"}`.
  A step with additional prose needs a nonempty expect binding for completion.
  Without it the step remains unverified. Never infer a selection from a label.
  Keep a full path from the job to its case, launch and actual control when known.
- roles can override start and data. A roles ID array on a screen, action or
  case limits access in simulation. Use only public demo values. Every role's
  data is in the HTML. This is not authorization. Each role has a separate
  session in this browser tab. Changing the model or file path resets the session.
- screens take body (scalar substitutions like {text}), goal, optional tab label,
  components ID array and actions. Put each action only once in its owner.
  An action takes its binding, label, optional set object of scalar values,
  message, when object of exact matches, reason, required array of nonblank
  keys and error. The secondary flag applies only to legacy actions. Use to for another
  screen in the same scope, call for a module ID, return for save or cancel,
  or set alone to update in place. A tab jumps within free exploration.
- modules take start and result. Mark each internal screen with its module ID
  in module. The following action fragments omit the binding. Call from two different screens with {"label":"Choose","call":"picker"}.
  Link internal screens with to. End with {"label":"Apply","return":"save"} or
  {"label":"Discard","return":"cancel"}. Save retains data, cancel restores the
  snapshot from that caller. Both return to the actual origin. Open a caller
  from Architecture to exercise its return. A standalone inspection has no caller.
  Architecture derives nodes and labeled routes. Use position [x,y] in pixels on screens
  for dense layouts. Drag, zoom and inspect the graph for hidden edges.
- screens can have states with title, heading, body, data overrides, hideControls
  and disabled. A preview uses a copy. Switch back to resume the live draft.
  In legacy models only, components take type field, choice (options string array), toggle, text
  (content template) or button (bind with action.component), optional key
  defaulting to id, placeholder and samples with title, value, disabled and note.
  The library uses the same controls with separate example values.
  For custom behavior beyond these primitives, retain the actual implementation
  and describe which behaviors the model only illustrates.

An older single-project array with items and edges imports tab 2 as screens,
other items as documents and edges as navigation. Enrich ambiguous calls,
conditional outcomes and roles explicitly. This adapter cannot infer application
logic from a layout. Do not promise arbitrary JSX import, native fidelity,
collaboration, production data storage or automatic version control.
