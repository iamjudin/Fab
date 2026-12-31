# Board continuity · 2026-12-31

Local beta.50 candidate with 118 files, fingerprint `e8a2ebc2dec1813b`.
The [initial review](rc50.md) used 117 files at `103d1b9`. This follow-up
tests whether the declared links still describe a path a person can finish.

## What broke

1. A print job opened Waiting. Its next step expected a control on a different
   screen. The first builder accepted both controls individually. A second
   failure omitted the final receipt from the change report when only the
   action identified the destination.
2. On a new cinema brief, a product button inherited four pixels of Board
   spacing. Chrome showed horizontal overflow at 320, 375, 430 and 1191 CSS
   pixels. The product now owns that margin. Scroll and client widths matched
   at all four sizes, including the long guest name case.

## Checks and results

- The build and both scenario views use the same path check for the current
  role. The broken draft shows the failing step in Use Cases and Architecture.
  Both withhold launch. The complete handoff check rejects 16 invalid updates
  while retaining the previous output byte for byte. It also checks unresolved
  blockers and current evidence. Partial intake remains readable.
- The print test follows a named rule through a Story and Use Case to a module,
  save, reload, queue and receipt. Changing the ink exposes the stale picker.
  Updating the picker changes one case and four screens including the receipt.
  The pickup case stays separate. Rebuilding unchanged input produces identical
  HTML. A disconnected rule, conflicting step values and mismatched Story links
  have separate checks.
- One authorized fresh context received a fictional cinema brief and isolated
  Fab source `670c9f51aade68df`, without the prepared project examples. It built
  six documents, three Jobs, four Stories, two Use Cases, six runs and six
  screens. Changing time retained the guest name. Conflicting cancellation terms
  remained an open question outside free booking. The first run exposed the
  margin defect above. The corrected candidate reused the unchanged model,
  with no second generation. The exact model, reasoning effort and token usage
  were unavailable. No budget-compliance claim.
- Updating the directions rule alone caught two stale results before write.
  Updating the product data identified two Stories, the directions case, its
  two paths and two screens. Four booking paths remained available. Chrome
  showed the updated address. Enter leaves the name field on the same form.
  The visible review button advances it.
- Chrome 159 drove 24 guided paths and 69 steps **at each width** across the
  workshop (8), rental (2), lending (6), print (2) and cinema (6). The 1191 ×
  854 pass used the original address. The 375 × 854 pass used the new one.
  Checks include actual controls, caller stack, screen, progress, declared
  values, horizontal fit and JavaScript errors. The retained seven-model
  comparison, process, history, Story, Blueprint and library checks also passed.


## Reproduction

From the repository root with Node 22, Playwright and its Chrome channel
available, use an empty temporary directory.

```sh
suite=experiments/workflow-tests/dashboard-shell
work=$(mktemp -d)
node "$suite/continuity.cjs" "$work"
node "$suite/continuity-ui.cjs" "$work"
node "$suite/replay.cjs" "$work/wide" "$work/input.json"
REPLAY_WIDTH=375 node "$suite/replay.cjs" "$work/narrow" "$work/input.json"
```

The first command using Node is part of the Python regression suite. Extra
synthetic model paths can follow the print input for browser replay. The full
local input set, first failures and raw runs stay private. The maintained
fixture exercises both primary and secondary product controls.

A passing check covers declared relationships and reachable outcomes for
the supplied data. A human still needs to judge prose, missed requirements
and dense diagrams. One fresh intake does not measure reliability across
briefs. No native app, installation or public release was tested here.
