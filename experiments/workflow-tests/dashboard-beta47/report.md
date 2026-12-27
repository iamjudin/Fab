# Dashboard transfer · 2026-12-27

A fixed reference failed on unrelated inputs. An absent archive crashed first,
a supplied revision left unrelated content in four views, and the graph and
screen depended on specific product IDs. The packaged replacement builds from
one JSON model with no project imports. Legacy navigation recovery alone cannot
recover missing business rules.

## Reproduce the transfer

Use Node 22, Chrome and Playwright 1.59 on the maintainer machine.
Run from this directory. The end user only needs Node to build the HTML.

```sh
node ../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs desk.json out
node verify.cjs out
```

The independent parcel case uses a role-specific start, two callers, two internal
screens and a pending draft. Chrome covered seven views, original decision,
document version, story to case launch, guided completion, required input,
temporary sample reset, live library isolation, graph entry, save and cancel,
role reload, return to a suspended draft and reset. Checked 1191 by 854 and
390 by 844. The first test expected generic completion copy despite the authored
result. It now checks the supplied result. An initial horizontal map edge hid
its label under a node. Routing below the row corrected this example.

A one-story partial model and a studio import opened all seven views. A separate
rental fixture exercised different roles, both callers, return, preview and guided
steps. Model and browser tests provide different evidence. Missing collections
render empty states. Dense graphs, other browsers, assistive technology, real
permissions, native behavior and general project coverage remain unverified.
Private reference products, captures and raw runs stay outside the package.

## One fresh brief

A separate GPT-6.3 Astra Medium CLI session with a temporary installed candidate,
memory reads and subagents disabled, received a museum brief requesting Fab
Dashboard. It produced a model, local HTML, a project stylesheet, a finishing
script and a Chrome check. A clean rebuild including that script matched the
HTML byte for byte and the browser check passed. The project script rewrites
generated source for floor filtering, accumulating rooms, staff visibility
and localization. These behaviors are **not** JSON-only features. The script
depends on this version. The first run opened the log instead of the prototype.
The project changed the initial view. No evidence of universal brief handling
or unprompted skill discovery. One turn took 205.4 seconds, 520,660 input tokens
including 489,712 cached, and 8,154 output. This excludes maintainer work.
