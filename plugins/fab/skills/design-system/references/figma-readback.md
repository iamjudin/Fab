# Read back ownership, paint, and typography in Figma

Before creating styles, fix the expected text and paint roles independently
from the output. For newly authored libraries pass the planned local names
in `styleInventory.text` and `styleInventory.paint`. Compare the inventory
as well as individual bindings. Existing libraries keep their agreed roles.
For created atomic masters, pass `layoutGuides` entries with `node` and
`level` (`Atoms`, `Molecules`, `Organisms`). Verify the actual style
binding, enabled single Stretch column, zero margin, 1 px gutter and tint.
Pass icon master IDs in `iconMasters` and
`iconUses` entries with the saved instance ID as `node` and the slot's
intended numeric `size`. Check the master and the visible instance size
before and after a representative swap. Inspect a real swap picker or
report that picker visibility was unverified. If editor access is unavailable,
record that boundary and finish the saved-file checks and handoff.
For a directly visible icon such as a field clear action, give its containing
control as `slot` when the icon defines the control's visible bounds. This
flags a larger wrapper whose only purpose is extending the touch target.

Use `buttonSpecimens` entries with `enabled` and `loading` objects. For each
state give the outer component as `node`, the actual visual surface as
`surface` (which can be the component itself), and the underlying visible
text node as `label` for text buttons. Check one pair per applicable size or
configuration. On `loading`, pass `progress: {node, master}` with the visible
indicator instance and the intended size-specific progress master. This
checks the indicator source even when an idle icon has matching geometry.
For a visible idle icon, pass `enabled.icon: {node, master}` to check that
the loading change also leaves the intended idle master intact.
If the Loading variant retains the swappable idle layer for override
continuity, give its stable visibility container as `loading.idle`. Check
the same properties on an instance after swapping its idle icon and
switching its state. Checking the presence of progress alone can miss both
icons showing in the same slot.
Crop, weight and legibility of actual glyphs still need a
render review. For a standard single-column field set, pass
`fieldStateSets` entries with the component `set` ID and ordered `states`.
Use `layerVisibility` for the external title and applicable support text.

Use `validationFrames` entries with the documentation frame ID as `node`
and its field frame IDs as `fields`. Check the placement beside the form,
negative text bindings and wrapping separately. Use `nativeLabels` with
the containing page or frame as `scope` and stage/column labels as
`labels` to detect duplicate top-level text. Include each material row
or action group in organism `linkedParts`. A linked template host does
not verify the organism's internal composition.

Decide which screens are masters, which appearances are aliases, and where the
empty-state composition belongs before building. Place the template instance
inside each master screen. Create subsequent appearances from the screen
master instance API, then apply local content or visibility overrides. A
different empty-state composition gets a main component on its owning scenario
or module page. The template is the layout source inside both masters.

Use an actual slot on the shared template when supported. A swappable linked
content host is sufficient when the Figma surface supports only instance swap.
Either way, the actual organism instances sit inside the template instance.
A separate sibling placed by coordinates is a different ownership model.
On a fresh file, prove one populated template instance before replicating this
seam across the remaining screen masters.

For library placement, use `libraryMasters` with the actual `master` ID and
the expected `column` ID chosen by component contract. The expected `type`
defaults to `COMPONENT`. Set it explicitly for a component set or an organism
defined as a plain frame. Include relocated or newly authored families.
Use `catalogColumns` for newly assembled columns with their saved `column`
ID and planned `families` entries. Give each family its `frame` ID and
`specimens` IDs, including the displayed organism and template masters.
The check measures full specimen bounds through enclosing frames and reports
family intersections, including specimens spilling beyond their family frame.
Inspect the saved library overview as well as the scenario overview.
For text-only navigation, use `transitionLabels` with the saved text layer
`node`, its enclosing scenario section or page `scope`, and the planned exact
`text`. Inspect the overview to verify that the label sits next to its source
and identifies the correct result. Check that the author omitted ordinary Back
and static drawn arrows. Verify optional connector movement in the editor.
For linked reuse, use `linkedParts` with the actual
`instance` ID, expected containing `owner` ID and expected direct `master`
ID. For example, sample a title row inside a screen shell and the linked
text atom inside the title row's own master. A plain text layer or a link
to a different master fails this check.

Keep initial local solid colors as paint styles. Build numeric spacing and
radius variables even in this phase. Tool guidance about variable foundations
does not imply palette approval or authorize migrating Fab's color phase.
An existing library's approved bindings remain in place. Imported/native
resources keep their own bindings. Only sample newly authored addressable
layers and their solid paint channels for the initial color phase. Select
representative surfaces, text and action paints when present. Set the expected
semantic name in the optional `style` field of each sample to check the actual
binding. Include distinct focus and error outlines when applicable. Pick the
role before readback. Matching RGB alone is insufficient.

After the write, run the bundled [script emitter](../scripts/figma_readback.py)
on its own. Use the installed skill path and enough command-output space for
about 3 KB of JavaScript. Example:

```sh
python3 -B <installed-design-system-skill>/scripts/figma_readback.py --scope \
  '{"screens":[{"screen":"SCREEN_ID","template":"TEMPLATE_ID","aliases":["ALIAS_ID"],"content":["LIST_INSTANCE_ID"]}],"initialPaints":[{"node":"SURFACE_ID","channel":"fills","style":"Surface/Primary"}],"textStyles":[{"node":"ACTION_TEXT_LAYER_ID","style":"Control/Primary"}],"canvasPages":["LIBRARY_PAGE_ID","SCENARIO_PAGE_ID"]}'
```

Replace all example IDs with actual IDs. Include each applicable master and
alias from the planned screens, including empty-state masters, even if a
write attempt produced the wrong node type. For each populated screen, supply
the actual content instances or frames in `content`, rather than the empty
placeholder in the template. Omit paint samples only when that phase is out of
scope and explain why.
Use the documented section names and types. The emitter rejects unknown
sections and malformed section containers before printing JavaScript. Correct
the scope and rerun the emitter before calling Figma.
For newly authored typography, supply representative text layer IDs and their
expected semantic style names in `textStyles`. Sample the applicable roles
from the actual library and screen. Use the underlying text node of a linked
text atom. Decide the expected role from its use before readback. Matching
font metrics alone are insufficient, and an unbound or mixed style fails.
For a platform font requirement, add `fontFamily` to representative samples
and check the actual text layer, even when the style name already matches.
For master text specimens add the expected style family as `text` (for
example, `"style":"Title/Small","text":"Title"`)
in the same sample. Include nested library defaults that could mask a neutral
atom with a project-specific override. For master changes affecting content,
record the instance's exact text and component link before editing. After the
edit, sample the same screen instances and use the recorded string as the
expected `text`; verify their direct main component links. Use two instances
with different values when available to catch a shared default overwriting
their individual content. To distinguish field states, use `layerVisibility`
samples with the actual layer `node` and expected Boolean `visible`.
Check clear and feedback on saved normal and error specimens. Readback
includes the layer's parent visibility and treats a missing layer ID as
unverified. Figma can omit a hidden descendant from the saved instance tree.
When checking its control, pass the owning instance as `node`, the property
`name` without its generated suffix, and the expected `value` in
`instanceProperties`. Verify effective visibility on the render separately.
For a new file include all pages in `canvasPages`. The guard compares actual
background colors and rejects a tint, even when all pages share the same tint.
Screen-edge legibility still needs a visual check at page overview.

Send only the emitted JavaScript as the `code` of a dedicated read-only
`use_figma` call. The first line starts with `async function auditFabFigma`;
the last line returns that function's result. Output headers and truncation
markers are tool metadata. The generated script resolves the specified IDs
itself. Keep unrelated inspection and page loading in separate calls.
The function returns expected and observed IDs for each check. If a check
fails, fix the source of the relationship or binding and run it again before
calling that part complete. Inspect the rendered artifact separately.
