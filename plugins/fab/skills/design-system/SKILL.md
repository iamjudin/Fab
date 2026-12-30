---
name: design-system
description: Use Blueprint, the Fab design system, to build, extend or audit a code-based design system and its component library, semantic roles, states, patterns and screen compositions. Product owns product decisions. Prototype owns executable interactions.
---

# Design System

Read [core](../../shared/core.md) and [Blueprint](../../shared/design-system-work.md) first. Use the actual project and target platform. Figma links and sketches have the same authority as image references. For an explicitly requested Figma concept export only, the [historical mobile presentation guide](references/mobile-figma.md) applies to that export. It never makes a design file a prerequisite or source of truth.

Find the relevant definitions and consumers first. Start from the accepted library or derive the smallest reusable foundation as the first representative screen takes shape. At each new component, check the existing library again. Complete the applicable rules even when a request highlights a single aspect such as file organization. Treat an agreed project exception as scoped. Use the neutral mobile default when visual direction is open.

Use Blueprint for [style tables](../../shared/design-system-work.md#style-tables) and [atomic composition](../../shared/design-system-work.md#atomic-composition), including work with no Figma file. Read [native design-system knowledge](../../shared/methods/design-system-native.md) and [mobile structures](../../shared/methods/mobile-structure.md) when platform structure, components or interaction patterns determine the result. Prefer the relevant official UI kit and platform guidance for the target version. Research informs choices within accepted rules. Surface a material conflict before changing an agreement.

## System acceptance

Check the canon against intended roles, named consumers and real rendered states. Provide the library and evidence for the actual scope. A prototype-only request stops before a design pass.

## Optional Figma reference export only

The following file-specific checks apply only to an explicitly requested concept export and only to parts within the request. Skip this section for normal code work.

Before building, record the intended style inventory, component contracts and representative scenario states from the brief and accepted rules. Confirm names and roles across families independently of bindings. At handoff map the planned checks to saved nodes; do not derive expected names or roles from the artifact under review. Account for all applicable items and report which were checked, failed, or could not be verified. Treat a passing scoped script as evidence for those checks only.

- **Button:** verify applicable master states `Enabled`, `Pressed`, `Disabled` and `Loading`. Use the same composition model for both sizes. Check mirrored icon padding, text inset, and matching component and surface bounds. Check both Hug and Fill where used. Compare visible size and label position across state changes.
- **Field and search:** check visible field content in `Empty`, `Focused`, `Filling`, `Filled`, `Error`, and `FillingError` when validating during input. Verify floating title placement when used, retained values, clear/error visibility, and independent label and caption toggles. Put exact validation cases in a separate named vertical Auto Layout frame beside the form. Show the search entry and active results/exit on the screen.
- **Typography:** verify actual style bindings on representative section headings, field labels, action labels and content. Keep roles independent even when metrics match.
- **Color:** verify `Label/Primary` on text and icon atoms and their catalog specimens. Check that contextual recoloring preserves the icon's master link. Verify representative fill, label and stroke bindings. Component states select semantic color roles. Keep state names on variants.
- **Library and screen:** verify placement, colored Layout Guide bindings, and direct master links of material parts. Check size-first icon names and swap visibility. Verify organism composition from linked molecules and keep technical hosts out of the organism catalog. Verify saved catalog bounds with the readback and inspect the rendered library page. Create screen masters around template instances and use linked aliases for repeat appearances. Inspect scenario context and redundant controls on the rendered screens.
- **Organism stacking:** place a representative pair at screen width in the content stack with zero padding and gap. Verify the intended vertical separation comes from their own edge insets.
- **State specimens:** use full applicable specimens. Compare real configurations by column and states by row. Keep a single standard field column with the external title shown. Exercise optional visibility on an instance independently of the catalog.
- **Glyph quality:** use a coherent approved vector source and inspect rendered icons in context at their actual sizes. Geometry, naming and instance-link checks cannot verify glyph shape.
- **Content ownership:** check that library placeholder text uses the applied text-style family and property names reflect the component's reusable contract. Include nested instances and variants. Populate project content on actual screens. After a master edit, compare saved content and component links on existing screen instances.
- **File presentation:** verify the same neutral gray canvas on all pages and four visible screen edges. Keep catalog family headings and actual state specimens. Check that the canvas has no duplicate palette board or auxiliary specimen labels that repeat sidebar metadata. Trace visible action labels and route links to the intended destination or result. Verify that optional connectors remain attached when screens move. Check actual text styles and token bindings.

For Figma work with library masters, screen masters or new color or text styles, use the
[readback contract](references/figma-readback.md) before handoff. Match each alias's
direct main component to the owning screen ID. Before explicit palette approval,
use local paint styles for new solid colors and verify their actual assignment.

Inspect rendered screens at device size and page overview. Correct failed requirements before handoff or report the remaining gap. State whether the artifact is a static design or includes tested interactions.
