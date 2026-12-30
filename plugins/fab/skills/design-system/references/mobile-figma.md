# Mobile Figma rules

Apply [Blueprint](../../../shared/design-system-work.md) for role names,
style tables and atomic composition. This guide adds mobile Figma details.

## Starting point

When organizing a project from scratch is requested, establish its project
and flow in the chosen workspace before making the Figma layouts. Carry the
same scenario and module IDs, entry actions and return destinations into Figma.
Small products can use one scenario. Introduce a module for actual reuse and a
NAV overview when the route benefits from it.

With no accepted visual direction, use a restrained system wireframe. Use
pure white, pure black, neutral grays and one functional accent, with
`#356AE6` as the starting blue. In iOS work, use iPhone Settings as a reference
for restraint and use the platform UI kit where it supplies a suitable control.
With an accepted design direction or existing library, preserve its identity.

For iOS and iPadOS use SF Pro by default. Choose role, point size, line height
and weight from Apple's Dynamic Type styles. At Large (default), reference
values include Large Title 34/41 pt Regular or Bold emphasis, Title 2 22/28 pt
Regular, Headline 17/22 pt Semibold and Body 17/22 pt Regular. Plan for wrapping,
growth and stacking at accessible sizes. Android follows its own system
typography, units and controls. Use the native sample for platform-specific
navigation and input behavior.
In Figma, resolve the exact available SF Pro family and styles, then try the
intended text style on one fresh atom before building the library. Prefer
applying the text style at text-node creation through the active Figma
builder. If direct font assignment fails on a variation axis, retry by
creating styled text without assigning the font again on the node. Read back
the effective font before cloning the pattern or declaring a fallback.
[Apple HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography) ·
[Apple design resources](https://developer.apple.com/design/resources/) ·
[Android Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3)

## Typography families

Use the accepted project names when extending an existing library. For a new
library using Fab defaults, assign reusable text styles by role before
choosing the metrics.

| Family | Role |
| --- | --- |
| `Title` | Names a screen or object, including form field names |
| `Heading` | Names a section or a content block |
| `Body` | Carries primary content and field values |
| `Caption` | Carries supporting text, annotations and errors |
| `Control` | Labels actions |

Use one slash between the family and base style such as `Body/Primary`.
Append an optional modifier to the base style without another slash. A weight
modifier such as `Semibold` changes weight while preserving the base size and
line height. For example, use `Body/Primary` for 17/22 Regular and
`Body/PrimarySemibold` for 17/22 Semibold in an iOS baseline. Store metrics in
style settings. `Small`, `Primary` and `Large` cover common levels. Add a
size or modifier when an actual consumer needs one.

Plan a family's levels before creating styles. Use the same naming axis across
the family. A floating title keeps its `Title` role as its presentation
shrinks. For a scale with 34/41, 22/28, 17/22 and 13/18, name those levels
`Large`, `Primary`, `Small` and `XSmall`, respectively. Reuse an existing
level first. Add a form-specific level only when it needs independent control.

Keep separate semantic roles even when their metrics match. Field names can
use `Title/Small`, as can the title of a compact form. Section headings can
use `Heading/Small`. Reserve `Caption` for supporting text. A button can
use `Control/Primary` with the same metrics as `Body/Primary`; preserve its
independent typography. `Label` names the color role for text and icons.
Reuse applicable text styles for avatar initials and keep review-board
formatting outside the product typography families.

## Definition owners

| Level | Contract |
| --- | --- |
| Atom | A component with a baseline configuration. Text masters use neutral content, a bound text style and Hug × Hug; their consumers provide any wrapping width. Icons are individual swappable component masters, with a square frame and a glyph sized for optical fit. A standalone system control owns its own states. |
| Molecule | A component that performs one function using atoms. Includes an outer Auto Layout frame from the start so optional parts or a caption can be added while preserving the core composition. Owns its parts, properties and applicable states. |
| Organism | A complete screen-width composition of molecules. Owns its edge insets and the placement of molecules. Drops into a content stack with zero padding and zero gap. A plain frame can be sufficient. |
| Template | A reusable screen shell visible in a separate Templates column. Owns the status area, navigation, screen-title position, optional navigation actions and the region for ready organisms. Open content regions belong here. |
| Page | A concrete use of the template that supplies title text, visible navigation actions, organisms, content and scenario state. The section or card owns its own local heading. |

Keep the organisms-from-molecules rule in use. Surface evidence of avoidable
wrappers for review before changing this accepted constraint.

Stack adjacent organisms at screen width in the template content area with
`padding: 0` and `gap: 0`. The organism's outer frame provides the top and
bottom spacing its composition needs. Plan the shared seam using the sum of
the upper organism's bottom inset and the lower organism's top inset. Check
that the sum matches the intended rhythm and that the first and last blocks
still have appropriate spacing. System safe areas and screen chrome belong
to the template.

Group the library in atomic-level columns with separate family frames inside
each. Keep icons, typography and avatars separate, and likewise buttons, fields,
rows and organism families. Use a neutral catalog backing distinct from the
canvas. Create and apply three reusable Figma Layout Guide styles to authored
atomic components: red `Atoms`, blue `Molecules`, green `Organisms`. Apply
the corresponding style to masters, including applicable variants and plain
organism frames. Guide visibility in the editor is optional. Across all pages use
the same neutral gray canvas, chosen so all four edges of each screen are
visible at overview zoom without selecting it. App surfaces use app styles.

Put each family heading and its specimens in the same vertical Auto Layout
frame, with specimens in the layout flow. Let the family frame and its column
grow with their contents. When a fixed layout is necessary, measure the full
specimen bounds before positioning siblings. Recheck after inserting masters
or changing their sizes. Inspect the library page at overview zoom.

Use one enabled Columns guide with Stretch alignment, Margin 0 and Gutter 1
for each level. Set `gutterSize: 1` explicitly when creating the style through
the Figma API. Figma's editor can fail to tint the full component when the
gutter is zero or unset. The single column has no inter-column gap.
Use a 14% tint, with `#356AE6` for Molecules. Leave the guide enabled in the
style and use the editor's guide visibility to hide it when needed.

Place each library master in the column for its own contract. Other
compositions use linked instances wherever that master is needed. Templates
hosts screen shells. A reusable title row such as `ScreenTitle` belongs in
Molecules, uses a linked text atom and appears as an instance in the shell.
A screen-ready header assembled from molecules belongs in Organisms when it
owns its full-width layout and side insets and fits a zero-padding screen.
Before handoff, check the master's actual column ancestry and the direct
master links of its representative uses and relevant nested parts.

Use the Figma sidebar to inspect the working palette, applied text styles
and variant properties. Omit a separate palette board and auxiliary labels
that repeat style names, states or other inspectable properties beside
specimens, including typography, buttons, fields, search and icons. Keep
native Figma frame names for library columns and screen frames. Keep one
visible family heading where needed for navigation. Show the actual specimens
for applicable states and keep annotations that explain scenario behavior.

Within each family, arrange state specimens as a grid. Each column holds
one stable configuration of the component, such as an icon-only button
or a button with a label. Each row aligns the same state across columns.
Choose the rows from that family's applicable states and leave unused
cells empty without shifting the remaining specimens. Use the same pattern
for buttons, text fields, search and other families with comparable states.
Keep the family heading and read state names from the variant properties.

Use a representative, fully populated specimen per state wherever the
parts are applicable. Optional visibility by itself does not earn another
column. For the standard text field, show one state column with the external
`Title` enabled and the supporting `Caption` where applicable. Exercise
the two independent visibility properties on a linked instance. Show an
additional column only for a distinct, used configuration worth comparing.

Use the same neutral `Label/Primary` color role for text and icon glyphs
in atom masters and their catalog specimens. Apply contextual roles, such
as an accent action or secondary text, to linked instances where they are
used. In the `Icons` frame, name each master `<frame size>/<Glyph>`, for
example `16/Search` and `24/Search`. The leading group must be visible in
the swap picker and must match the square frame, not the glyph's ink bounds.
Use one master per glyph and size across color uses. Check the actual
binding of both atom types and the preserved master link on a recolored
instance. Select the same-size master for each icon slot, including clear
and loading. Where the swap property supports preferred values, offer
appropriate same-size choices. Preserve both the source size and the
instance size through a representative swap.

Reuse approved, recognizable vector glyphs from one coherent source, such as
an available native library or an established vector icon set. Record that
source. When the source component uses a different asset name, put the
linked vector source inside a size-named local icon atom. Use that local
atom as the direct master in consuming controls and bind its level guide.
Inspect the glyph at its actual size in the catalog and in a consuming
component. Check that the entire shape survives cropping and resize, joins
read as intended, and line weight and alignment match adjacent glyphs. Do not
reconstruct standard symbols from positioned rectangles or ellipses.
In input fields, distinguish the status icon from a clear action. When a
trailing slot changes purpose, keep its alignment stable.

## Content ownership

Keep atoms and molecules, including nested instances, variants and catalog
specimens, free of project copy and sample records. For text placeholders,
use the English family of the applied text style. A layer using
`Title/Small` displays `Title`; a layer using `Body/Primary` displays
`Body`. Use neutral placeholders for replaceable media.
Organisms and templates follow the same default. A fixed composition may
carry specific content only when it is explicitly agreed as part of its
contract. Reusable lists and data-driven layouts keep neutral placeholders,
even when they show several populated rows.

Set scenario copy and records on linked instances inside actual screen
masters, or as local overrides on screen aliases when the scenario differs.
The screen's contact row instance carries the person's details. Expose content
through stable properties or overrides on linked nested instances. Name text
properties by what the component guarantees across contexts. Use `Title` and
`Body` where that hierarchy is fixed, or `First line` and `Second line`
where only the order is fixed. Reserve `Label` and `Value` for a component
that always represents a label–value pair. Carry the
same content properties across variants. When revising a master, preserve
existing property IDs and overridable layers wherever possible. If a
replacement is necessary, migrate affected instances and verify that their
content survives.

## Masters, properties and layout

Search for an equivalent before adding a master, including in a new library as
soon as a candidate exists. Compare role, behavior and existing consumers.
Reuse a linked instance when sufficient, extend a compatible master, or compose
existing parts. Create a new master for a distinct contract and explain the
difference. Preserve existing overrides when extending a master.

Use purpose-based names such as `ScreenTitle`, `Button` and `TextField`.
Use a Boolean for visibility, instance swap for icon identity, a text property
for content and variants for changes in state or geometry.
Catalog and form headers share a
`ScreenTitle` with an optional action. Add, Back and Edit share one button
family where the differences are icon identity and text visibility.

Shared container padding and inter-item spacing belong to Auto Layout. Extra
space for one optional part belongs to that part and disappears with it.

For a standard single-line button, give the leading icon's frame equal padding
to the left, top and bottom edges of the visible button. Mirror this for a
trailing icon. An icon-only button keeps equal padding on all four sides.
Between each visible icon and the text block, use an Auto Layout gap of at least
half the base padding. The text block contains a linked text atom and owns half
the base padding on each horizontal side for optical compensation. Hiding text
removes the text block and adjacent gap. For a 24-unit icon and 8-unit base
padding, the visible button is 40 units tall when the icon determines its
height, with at least 4 units of gap and 4 units of inset within the text
block. The icon-only visible button is 40 × 40. Use one composition model at
both button sizes. Size defines typography, icon size and insets. Content
width follows the parent through Hug or Fill independently of size or paint.
The component's bounds match its visible surface. Capture any extended hit
region in the interaction specification, outside the Figma composition.
Inspect filled examples with leading and trailing icons and with text hidden.
[Apple HIG buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)

Fields put label, input surface and feedback in the outer stack. Value text
takes the free width and a visible clear action owns its visible trailing
slot. Document any extended touch target in the interaction specification. When clear
is hidden, its space returns to the text. A wrapping error grows the molecule
without changing the input surface. Use named spacing and radius variables for
repeated geometry, including a deliberate zero spacing token. Bind values on
the relevant Auto Layout properties. Use color styles initially, then migrate
solid color roles to variables and remove superseded styles after explicit
palette approval and binding verification. Retain cohesive gradient styles.

## Semantic color roles

Respect existing accepted names. For new definitions using Fab defaults,
`Surface` owns the screen background and full-width sections, `Fill` owns
card and control surfaces, `Label` owns text and icon color, and `Stroke`
owns borders and dividers. An icon's vector stroke can use `Label` because
its function is to color the glyph. Separate roles that must evolve
independently even when they share the same value. For example, use
`Label/NegativePrimary` for error text, `Stroke/NegativePrimary` for the
field outline, and `Stroke/AccentPrimary` for focus. Keep canvas and review
board colors outside the product palette.

Name styles by color role and level. Use a qualifier such as `Accent`,
`Negative`, or `Inverse` when it explains the role. A component state
selects a suitable existing role. Keep `Pressed` and `Disabled` on the
component variant. In the reviewed Contacts palette, the pressed accent
button uses `Fill/AccentSecondary`. The disabled button uses `Fill/Tertiary`
and `Label/Tertiary`. Reuse those definitions when they fit the role.
Avoid creating another color solely because a component gained a state.

Prefer existing role and level names for full-width surfaces and fills.
Give a new level a distinct reusable purpose, such as `Surface/Secondary`
when a raised surface needs its own control. The default inverse label is
`Label/PrimaryInverse`. Use `Sys` for cross-component technical paints,
such as `Sys/Scrim` for modal dimming. Keep one-off part names such as
`Sheet` or `Handle` on layers; reuse a suitable semantic color or justify
a distinct reusable role.

## States and patterns

- Button families carry applicable Enabled, Pressed, Disabled and Loading
  states in the master. The screen selects the variant, including Disabled
  for a form that cannot submit. Its actual actions belong to the scenario.
  Show enough content in state specimens to inspect fill, text and icons.
  Keep the visible surface size and text position fixed through a state
  change for the same configuration. In Loading, use the existing icon slot
  for progress. Give it a direct link to the size-specific progress master.
  Leave the idle icon's instance-swap binding on idle variants. Give the
  progress layer its own link without that binding, so a change to either
  icon leaves the other states intact. Verify both visible sources for each
  size after combining variants. If sizes resolve to different icon masters,
  use distinct swap defaults per size so one master cannot replace the
  other. If a swapped idle icon reappears in Loading, own its visibility
  on a containing layer inside the existing slot. This retains the
  replacement for the return to idle while keeping the progress layer
  independently visible. Preserve the layout allocation if another icon
  is hidden.
- Text fields have distinct default presentations for `Empty`, `Focused`,
  `Filling`, `Filled` and `Error`. Add `FillingError` when the product
  validates during input. `Focused` with no text shows a placeholder and
  focus. `Filling` shows the entered value while editing. `Filled` shows a
  retained value outside active editing. `FillingError` preserves both active
  editing and the value while showing applicable error feedback. `Error`
  represents a validation failure outside active editing. Use linked text and
  icon atoms. Keep clear hidden when there is nothing to clear, and error
  feedback hidden in normal states. Check each populated variant on canvas
  instead of assuming that shared visibility defaults are correct. Verify a
  transition on a linked instance and preserve its entered value.
- A text field's visible label above the input and neutral gray supporting
  caption below it are independently optional. Expose Boolean properties
  `Show label` and `Show caption` on the field, consistently across states.
  The master shows `Title` and `Caption` when those style families are
  bound. When hidden, each
  layer and its Auto Layout gap collapse. A group of consecutive fields
  can share a visible heading, and each field still has its own accessible
  name. Show validation feedback in the supporting text position when an
  error applies, even if the normal caption is disabled. By default the
  error takes the caption's place while preserving the caption setting so
  it reappears when the error clears.
- In a floating-label field, keep the empty or focused-empty label in the
  placeholder position. With a value, show a compact title above it inside
  the same surface. Show an editing context, including the keyboard for a
  normal mobile text-input example, when a scenario frame depicts live input.
- Keep validation timing and copy with the scenario. On the form, a generic
  red message can show where feedback appears. Put exact messages in a named
  vertical Auto Layout frame beside the form. Inside, group cases by field
  in nested vertical Auto Layout frames. Each case shows the trigger and
  condition followed by the exact message in the negative text role.
  Let long messages wrap and grow their frame, shifting subsequent cases.
  Use the agreed product language. Keep supporting text alongside the error
  when the user needs it to resolve the problem; otherwise the usual
  caption-replacement behavior applies.
- Search has empty, focused and query content in the molecule. On the screen,
  show its entry, active placement, results and exit/return. For a local iOS
  directory, an entry under the title and active field with cancel at the top
  can fit. Confirm the target navigation structure against the platform sample.
  Choose results and return behavior by search scope.

## Screen and scenario organization

Use `NAV`, `SC01 · Name` and `MOD01 · Name` where applicable. Make each
distinct screen a plain main component on its owning SC or MOD page. Keep the
complete composition. A shorter list or another appearance uses a linked
instance (alias), with local visibility overrides if needed. The screen master
serves file organization and lives with its scenario, separate from the
library. A different empty-state composition is a separate screen master.
Use the same template where it fits. Avoid designing a screen-level variant
system or preinstalling hidden layers for hypothetical appearances.

For a scenario made from existing routes, show one representative instance
per referenced scenario or module. Link its screen comment to the full
owning route. By default, show the key forward transitions with short visible
labels that identify the initiating action and its destination or result.
Place each label beside its source screen and use the exact control wording
when it helps identify the action. One representative row can illustrate
equivalent row transitions. Omit ordinary Back. Explain a material return or
branch only when the scenario needs it.

Use Simpleflow optionally for a key transition that benefits from a visible
connector. Attach its ends to the two screen frames, name the action on the
connector, and verify that it follows a moved frame with the plugin closed.
Frame-level attachment is sufficient. When a supported connector is unavailable
or requires an impractical manual step, use the default text labels. Do not
draw or generate static arrow geometry.

Review the frames as one narrative. Show a usable baseline and give exceptional
states a coherent context. Prefer one clear entry when two controls would do
the same job without a scenario reason. If a sheet changes a selection, make
the selected value and the effect of confirmation understandable. For a
change example, show a pending selection different from the committed value.
Identify the frame showing the committed result in the confirmation label.
When that frame is outside the illustrated scope, describe the result beside
the sheet.
Reuse the base screen as a linked alias beneath a modal that leaves its
content unchanged. Keep the
template's technical content hosts with the template assembly and out of the
organism specimen catalog. Compose material organism parts from linked
molecules, including recurring rows and their states. Trace the actual links.
When the Figma builder is available, bind the content frame with
`.slotProp('Content')` while building the template. Resolve the saved slot
through its property reference and verify a populated instance. A failed
global API lookup does not establish that the builder cannot create a slot.
Materialize the target template instance and resolve the slot in that
instance before inserting content. Append content to the slot before applying
Fill and verify that the resolved owner supports that sizing mode. After a
failed write, recover the actual saved IDs before reading or editing them.

Expose scenario-controlled visibility, such as a keyboard in a sheet, as a
Boolean property on its owning component. Switch the property on the instance
before looking for the newly visible layer. Figma can omit hidden descendants
from readback. Inspect the rendered kit keyboard, including its accessory row.
Hide optional kit accessories when they show placeholder glyphs and the flow
does not use those controls.

## Before handoff

On two distinct screens trace the same template and its navigation/title
ownership. Inspect the master and a representative linked instance for each
applicable family and state, including whether a state change preserves content.
Inspect defaults in authored library components, including nested parts and
catalog specimens. When revising a content-bearing family, compare existing
screen instances before and after the master edit. Where available, use two
instances carrying different content and verify their exact values and links.
Inspect two representative neighboring organisms in the actual content stack
at screen width. Verify zero parent padding and gap, and confirm the visible
separation comes from the organisms' own vertical insets. Check optional
spacing and a long-content case. Confirm effective variable and style bindings,
master ownership, source links and visible screen boundaries. Verify visual
quality at device size. A visual override or a rendered specimen alone cannot
establish a library state or a valid instance link. Treat interaction behavior
as unverified until exercised in the requested runtime.
