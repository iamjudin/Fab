<img src="plugins/fab/assets/icon.png" alt="Fab icon" width="96" height="96">

# Fab — brainstorm, build, ship

**Fab**, short for **Fabricator**, helps indie creators turn ideas into useful
products. Think through decisions, shape an interface, build a prototype or
prepare a release. Use one skill on its own or connect the steps your project needs.

## Use cases

- **Challenge an idea.** “Is this app worth building? Challenge my assumptions and recommend a first test.”
- **Explore possibilities.** “Suggest three approaches, explain the tradeoffs and recommend one.”
- **Review what exists.** “Audit this onboarding flow and identify the most useful improvement.”
- **Use research.** “Turn this study into decisions we can apply to our project.”
- **Collect visual references.** “Compare these full pages and flag incomplete captures.”
- **Shape and prototype.** “Define this feature's behavior, organize the screens and build a prototype of the critical interaction.”
- **Design mobile screens in Figma.** “Build this mobile flow with a reusable component library and verify the saved design.”
- **Build a landing page.** “Use this offer and approved copy to build a responsive landing page, keeping the stack simple.”
- **Build and ship a plugin.** “Repair this skill, check its installed package and prepare a GitHub release.”
- **Continue a project.** “Recover our decisions, open questions and next useful action.”

- **Review a product in context.** “Build a Fab Board from the current product. Let me follow a story to a screen and inspect the same control in another flow.”

## How Fab works

**Brainstorm:** Cowork, Research, Website Screenshots, Analysis, Brainstorm and Testing help you frame
questions, gather evidence, compare options and run focused checks.

**Build:** Product, Wireframe, Design System, Prototype and Plugin define
behavior, build interfaces and libraries, and create executable candidates or
plugin packages.

**Ship:** Delivery checks feasibility, prepares handoff and organizes a release
for the agreed channel. Each skill also works independently.

## Install

Use a Codex client with marketplace support.

```sh
codex plugin marketplace add iamjudin/Fab --ref v0.1.0-beta.50
codex plugin add fab@fab-local
```

Already installed? See [update and rollback](docs/install.md).

Brainstorm develops ideas through grounded critique, meaningful alternatives and
focused questions. Six Thinking Hats perspectives are optional, not a fixed answer
format. When a task grows into an independent workstream, Fab proposes a separate
chat and transfers context after your agreement, subject to host support.

## Beta status

**Current beta 0.1.0-beta.50.** Mobile apps are the current focus, not a
product-size ceiling. Skills work independently; websites and landing pages have
conditional routes.

The [optional Board](plugins/fab/skills/prototype/references/dashboard.md)
builds one local HTML review from a partial or complete project model with
Node 22. Inspect changes, versions, stories, cases, maps, screens and components.

Fab connects a brief to a working prototype with a live flow view.
[Follow the route](plugins/fab/skills/prototype/references/brief-to-prototype.md)
or start with a single interaction. A separate design file is optional.

Use [Blueprint](plugins/fab/shared/design-system-work.md) for reusable components,
semantic roles and checks. Board has its own styling. The Blueprint tab shows the effective product
theme, neutral states, filled examples and interactive usage previews. Use a Figma reference or request a concept
export when useful. Only file operations require Figma access. Prototype owns
executable interactions.

Review interface architecture in Markdown. Trace actions to their owners,
follow success and recovery paths, and check where each caller resumes.
Fab no longer creates or validates Obsidian Canvas files. Deep Research
prompts still request readable Markdown for Obsidian. Browser prototypes
can check selected interactions without a diagram or a vault.

The registered knowledge migration is included. Test products, private run logs
and unselected working research are excluded.

Read [known limits](docs/limitations.md), [release notes](docs/releases/0.1.0-beta.50.md)
and [release scope](docs/release-plan.json).

## Development and license

[Development checks](docs/development.md) · [MIT](LICENSE) · [Attribution](NOTICE.md).
