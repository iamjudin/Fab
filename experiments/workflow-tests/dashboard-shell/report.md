# Dashboard shell review · 2026-12-28

The first portable release omitted the design-system canon from the separate
workstream and collapsed distinct review views into a generic reader. A smoke
check passed despite an incorrect module shortcut, unverified step completion,
short readers, missing component hierarchy and unapproved Screen context.
The older Canon placeholder app is not the final R44 shell. Integrated only
the three method changes from d35365e. The shell uses the final spacing
exception. No reference product data or project-specific renderer was imported.

## One product

Use Node 22, Playwright and local Chrome. From this directory run:

```sh
node ../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs ../dashboard-beta47/desk.json out
node steps.cjs out/index.html
node verify.cjs out
```

Local version 0.1.0-beta.47+local.dashboard.20261228, 111 files / a6e8ffef3606d6ec.
The source manifest retains the published version. The local snapshot changes
only that field. Trial and primary installations matched the snapshot, enabled,
29 other plugin and marketplace sections unchanged. No public update. To revert,
re-register the marketplace from the beta.47 tag per the installation guide.
No new model session. The earlier beta.47 browser runner targets the old UI.

- Same parcel JSON, SHA256 082f3714958b50d50640c4450e237e90db602ddd509e8a0ab396788c50adebbe.
  Installed build matched local HTML. Browser checks passed at 1191 × 854,
  short viewport State access and 390 × 844 main width. Seven views, versions,
  story to case, both callers, save, discard, draft, reload, roles and isolation.
  The initial split altered active tab colors. Restored them. Compared eight
  start-screen selectors against the original for bounds, font, text paint,
  background, padding and radius. No remaining difference in that sample.
- The step check varies only in-memory expectations on the same renderer.
  A matching choice completes. Wrong choice, cancellation and extra prose
  without an assertion do not. Prose cannot be automatically verified.
- Library derives styles from the active prototype template with project overrides.
  This fixture has no independent theme. Screen and component examples share
  rendering with isolated values. Checked two uses, disabled input, sample reset,
  typing, color, type and spacing changes and reversal. The shell has its own CSS.
  This is partial isolation evidence. No claim of complete canon compliance.
- Open: inspect all shell variants against R44, audit every nested semantic binding
  and independent control against a planned inventory, check alternate themes,
  keyboard, scaling, custom controls, genuine project-owned design systems and
  migration of existing project scripts. No native or cross-product claim.

## R03 · shared shell actions · source only

The installed snapshot described above still represents R02. The new source
has 111 files / ba541ba5a8f25187. Use the same build command and run
`node actions.cjs out`, `node verify.cjs out` and `node steps.cjs out/index.html`.
The original R44, R02 and parcel model stayed unchanged. No model invocation.

The old text reset measured 85 × 32 with no icon. R44 and R03 use 105 × 32,
a 16 px leading glyph at 8 px, gap 8 and end inset 12. Restart is 139 × 32.
The named close inside the active run is 32 square. The major launch is
109 × 40 with a 24 px trailing glyph at x77 (rounded). The first correction
measured 101 px. R44 contributes 8 px from the label plus 8 px from the
gap. The new shell assigns the whole 16 px distance once. These widths are
macOS Chrome measurements at 1191 × 854 with the reference labels and font.
Verify relative optical edges on other platforms before interpreting widths.

The five compact compositions passed in both directions. Checked disabled,
pressed, active, keyboard focus, stable busy bounds and wrapping at 200%.
The browser journey checked restart, keyboard dismissal, library action and
arrow-free Map cards. The first verifier counted an obsolete chip class.
It now checks actual actions. The isolated test initially remounted the app
after mouse release. The fixture now disconnects navigation only in its
isolated panel. A helper name shadowed the step harness input and was renamed.
All three final checks passed. This does not establish parity for compound
rows, every action, other fonts, full keyboard flow or assistive technology.

## R04 · shared compound rows and focus · source only

Build the original parcel fixture as above. Add `node rows.cjs out` to the
three R03 commands. Source 111 files / 49f2e9fba3413e66. Installed R02 and
public beta.47 are unchanged. No new model run or product changes.

Chrome at 1191 × 854 reproduced R03 losing focus to body on filter selection.
Both measured trailing insets were 12 px. R44 and R04 use 16 px at the
counter and status edges, 12 px at the leading edge and 8 px between slots.
Both rows have a 32 px minimum. Index radius is 16 px, disclosure radius 8 px.
Five readers share an index row. Log and Use Cases share a native disclosure.
A first check lost the expanded entry across a fast section change. Observe
the open attribute before replacing the view. Starting the observer during
pre-mount initialization broke the headless step harness. It now starts after
mount. Recorded failures are scoped to this iteration.

Passed the four checks on the final HTML. Keyboard selection, document
versions, filter with no results, restart, dismissal, preview, caller and
invalid input focus were exercised. An isolated DOM check used a long label,
a five-digit count, both directions, 390 px width and 200% root text size.
Changed and restored row control and metadata fonts independently. The
group heading and navigation stayed unchanged. This covers two role changes,
not the full role inventory. Open work includes all shell states, zoom tools,
independent projects, native controls and assistive technology.
