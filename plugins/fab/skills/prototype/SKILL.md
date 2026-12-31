---
name: prototype
description: Build a Fab Board (formerly Dashboard) for product review, linked stories, scenarios, maps and a live component library. Turn a product idea or brief into a clickable prototype with a live flow, or revise an executable prototype to check selected interactions from sufficient behavior and interface inputs. Use for functional interaction candidates before production, not static diagrams or claims of native platform readiness.
---
Read [shared core](../../shared/core.md), [decision policy](../../shared/decision-policy.md), and [project contract](../../shared/project-contract.md) for existing/durable work. Read only active references.
For a public promotional/offer landing-page task, read
[landing pages](../../shared/landing-pages.md). Apply this route to the
active object, not an app entry screen called landing or the whole project.
For visible interface wording/composition, read
[shared principles](../../shared/interface-principles.md). Read
[web layout](../../shared/web-layout.md) for an actual browser target and
[website content](../../shared/web-content.md) for a public-page scenario.
[Web implementation](../../shared/web-implementation.md) governs website code,
not the production stack or platform proof of a native-app prototype.

# Prototype
For a Fab Board, multi-view prototype review or linked inspection of product
decisions and live screens, use the [Board builder](references/dashboard.md).
Use the bundled builder on the current product. For a complete linked Board,
run the builder with `--verify` and exercise the real controls before handoff.
Use the same session for record entry and lookup. See the Board reference for
screen filters. Keep partial drafts inspectable and name missing links. Start with partial evidence
when appropriate. Preserve any existing implementation and separate app behavior
from review controls. A standalone prototype can stay standalone.

When the requested endpoint is a working prototype, read the [brief-to-prototype route](references/brief-to-prototype.md).
Use it for the scoped handoff and live flow. Keep narrower requests at their own boundary.

For requested creation, evolution or review of reusable interface definitions
or their Figma/code relationship, read [Blueprint](../../shared/design-system-work.md).
This conditional route does not turn an ordinary interface edit into a library task.

Read [interactive prototype contract](references/interaction-prototype.md).
Select question, applicable UC/rules/surfaces and minimum executable paths.
Existing inputs count; early prototypes can have explicit assumptions. Don't
reconstruct a whole product or style the app as a marketing landing.
Implement relevant validation, error/cancel/recovery and data lifetime honestly.
Keep simulation controls compact and separate from product UI. An actual saved
state, UI feedback and simulated OS/billing are different claims.
Inspect chosen interactions with actual available UI/runtime tools; code/syntax
can't substitute. If UI unavailable produce usable candidate/run instructions
and report unverified interaction; don't invent an observation. Use project
registry at ../product/scripts/product_workspace.py when it already applies.
For mobile candidates read [mobile structure](../../shared/methods/mobile-structure.md):
test selected viewport/input/return paths and distinguish browser observations
from native keyboard, gestures, system Back and lifecycle evidence.
Propagate changed behavior to Product/flows; stable IDs and scope persist.
Stop at requested interactive check. Production delivery is a different owner.
