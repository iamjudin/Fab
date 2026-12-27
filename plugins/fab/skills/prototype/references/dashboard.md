# Dashboard · project review in a browser

Use when the creator requests a Fab Dashboard or wants to inspect the reasoning
behind a live interface across views. Keep one product model in the project.
Read existing decisions and implementation first. Use the creator's language for
data. The review shell uses English tab labels and Russian controls.

1. Write or update a project JSON file from the actual brief or established
   artifacts. Preserve IDs and history. Label assumptions in the content. Leave
   missing collections empty. Never invent accepted decisions or review events.
   Start at any depth, without requiring the creator to provide JSON.
2. Resolve [build.cjs](../scripts/dashboard/build.cjs) from this installed skill.
   With Node 22 run `node <absolute-builder-path> model.json review`.
   Open review/index.html locally. It embeds the model, styles and behavior.
   No install, network, private templates, Figma or vault required.
3. Review in a browser. Check actual controls, conditions, two callers where
   applicable, cancel, save, reload, preview isolation and a library example.
   Check the critical path against the original request independently of JSON.
   Rebuild after edits and keep the previous revision when it matters. Deliver
   the working file and model, explain the first unresolved decision in chat.

## Minimal input

```json
{"name":"Field notes","start":"draft","data":{"text":""},
 "components":[{"id":"text","title":"Observation","type":"field"}],
 "screens":[{"id":"draft","title":"Record a sighting","components":["text"],
 "actions":[{"label":"Review","required":["text"],"to":"check"}]},
 {"id":"check","title":"Check observation","body":"{text}",
 "actions":[{"label":"Edit","to":"draft"}]}]}
```

## Model

Use an object with name, optional id, revision string, start screen, initial
scalar data and labels by data key. Collections are optional arrays of objects
with unique ASCII id and title. Reference by ID, never by display name.

- log entries take date YYYY-MM-DD, kind change, decision, question or feedback,
  body, source, reason, status (review, conflict or a label), optional display
  tag, closed boolean and affected screens, components, docs, stories or cases
  ID arrays. Represent one consequential decision once and name the original
  comment and location. Review cascading changes in chat before applying them.
  Cosmetic changes alone need no history entry. No event feed or comment sync.
- docs take body or versions ordered newest first, each with title and body.
  stories take kind human or business and body. cases take body, stories and
  screens ID arrays plus runs. Each run has title, start, optional body, data,
  result and ordered steps of {screen, action, body}. Action is the exact button
  label at that screen. Steps advance on the matching successful action.
  Keep a full path from the job to its case, launch and actual control when known.
- roles can override start and data. A roles ID array on a screen, action or
  case limits access in simulation. Use only public demo values. Every role's
  data is in the HTML. This is not authorization. Each role has a separate
  session in this browser tab. Changing the model or file path resets the session.
- screens take body (scalar substitutions like {text}), goal, optional tab label,
  components ID array and actions. Put each action only once in its owner.
  An action takes label, optional secondary boolean, set object of scalar values,
  message, when object of exact matches, reason, required array of nonblank
  keys, error and optional button component ID in component. Use to for another
  screen in the same scope, call for a module ID, return for save or cancel,
  or set alone to update in place. A tab jumps within free exploration.
- modules take start and result. Mark each internal screen with its module ID
  in module. Call from two different screens with {"label":"Choose","call":"picker"}.
  Link internal screens with to. End with {"label":"Apply","return":"save"} or
  {"label":"Discard","return":"cancel"}. Save retains data, cancel restores the
  snapshot from that caller. Both return to the actual origin. Open a caller
  from Map to exercise its return. A standalone inspection has no caller.
  Map derives nodes and labeled routes. Use position [x,y] in pixels on screens
  for dense layouts. Drag, zoom and inspect the graph for hidden edges.
- screens can have states with title, heading, body, data overrides, hideControls
  and disabled. A preview uses a copy. Switch back to resume the live draft.
  components take type field, choice (options string array), toggle, text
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
