import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path


NODE = shutil.which("node")
SCRIPT = (
    Path(__file__).resolve().parents[1]
    / "plugins/fab/skills/design-system/scripts/figma_readback.js"
)


class FigmaReadbackScopeTests(unittest.TestCase):
    def test_emitter_rejects_bad_scope_before_printing_javascript(self):
        cases = (
            ({"canvasPages": ["page"], "transitionLables": []}, "transitionLables"),
            ({"canvasPages": "page"}, "canvasPages must be a JSON array"),
            ({"styleInventory": {"paints": []}}, "Unknown styleInventory key(s): paints"),
            ({"styleInventory": {"paint": "Surface"}}, "array of style names"),
            ({"canvasPages": [], "styleInventory": {}}, "at least one supported readback sample"),
        )
        for scope, diagnostic in cases:
            with self.subTest(scope=scope):
                result = subprocess.run(
                    [sys.executable, "-B", str(SCRIPT.with_suffix(".py")),
                     "--scope", json.dumps(scope)],
                    capture_output=True, text=True, check=False,
                )
                self.assertEqual(result.returncode, 2)
                self.assertEqual(result.stdout, "")
                self.assertIn(diagnostic, result.stderr)

    def test_emitter_accepts_a_single_section_and_an_explicit_empty_inventory(self):
        for scope in ({"canvasPages": ["page"]}, {"styleInventory": {"paint": []}}):
            with self.subTest(scope=scope):
                emitted = subprocess.check_output(
                    [sys.executable, "-B", str(SCRIPT.with_suffix(".py")),
                     "--scope", json.dumps(scope)],
                    text=True,
                )
                self.assertIn(f"return await auditFabFigma(figma, {json.dumps(scope)});", emitted)


@unittest.skipUnless(NODE, "Node.js is needed for the Figma JavaScript mock")
class FigmaReadbackTests(unittest.TestCase):
    def test_scenario_transition_label_is_visible_and_in_scope(self):
        fixture = r"""
const assert = require("node:assert/strict");
const scenario = { id: "scenario" };
const frame = { visible: true, parent: scenario };
const label = { type: "TEXT", visible: true, parent: frame, characters: "Apply filter · Filtered results" };
const api = { getNodeByIdAsync: async () => label };
const scope = { transitionLabels: [{ node: "label", scope: scenario.id, text: label.characters }] };
(async () => {
  assert.equal((await auditFabFigma(api, scope)).ok, true);
  frame.visible = false;
  assert.equal((await auditFabFigma(api, scope)).ok, false);
  frame.visible = true;
  frame.parent = { id: "library" };
  assert.equal((await auditFabFigma(api, scope)).ok, false);
  frame.parent = scenario;
  label.characters = "action";
  assert.equal((await auditFabFigma(api, scope)).ok, false);
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [NODE, "-"], input=SCRIPT.read_text() + fixture, text=True,
            capture_output=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_authored_catalog_matches_the_review_contract(self):
        fixture = r"""
const assert = require("node:assert/strict");
const nodes = {
  icon: { type: "COMPONENT", name: "24/Search", width: 24, height: 24, gridStyleId: "red" },
  doc: { type: "FRAME", layoutMode: "VERTICAL" },
  field: { type: "FRAME", layoutMode: "VERTICAL", parent: { id: "doc" } },
  column: { children: [] },
  use: {type: "INSTANCE", width: 16, height: 16, getMainComponentAsync: async () => ({ name: "16/Search", width: 16, height: 16 })}
};
const text = [{ name: "Title/Small" }, { name: "Title/XSmall" }];
const paint = [{ name: "Sys/Scrim" }];
const grid = { type: "GRID", name: "Atoms", layoutGrids: [{
  pattern: "COLUMNS", alignment: "STRETCH", count: 1, offset: 0, gutterSize: 1,
  visible: true, color: {r: 1, g: 0, b: 0, a: 0.14}
}] };
const api = {
  getNodeByIdAsync: async id => nodes[id] ?? null,
  getStyleByIdAsync: async id => id === "red" ? grid : null,
  getLocalTextStylesAsync: async () => text,
  getLocalPaintStylesAsync: async () => paint
};
const scope = {
  styleInventory: {text: ["Title/XSmall", "Title/Small"], paint: ["Sys/Scrim"]},
  layoutGuides: [{node: "icon", level: "Atoms"}],
  iconMasters: ["icon"],
  validationFrames: [{node: "doc", fields: ["field"]}],
  nativeLabels: [{scope: "column", labels: ["Atoms"]}]
};
(async () => {
  assert.equal((await auditFabFigma(api,scope)).ok, true);
  for (const [gutter, observed] of [[0, 0], [undefined, null]]) {
    grid.layoutGrids[0].gutterSize = gutter;
    const result = await auditFabFigma(api, { layoutGuides: scope.layoutGuides });
    assert.deepEqual(result.checks.filter(check => !check.ok), [
      { kind: "layout-guide-gutter", node: "icon", expected: 1, observed, ok: false }
    ]);
  }
  grid.layoutGrids[0].gutterSize = 1;
  grid.layoutGrids[0].pattern = "GRID";
  grid.layoutGrids[0].visible = false;
  const guideResult = await auditFabFigma(api,{ layoutGuides: scope.layoutGuides });
  assert.deepEqual(guideResult.checks.map(check => check.ok), [true, true, true, false, false]);
  const usage = { iconUses: [{ node: "use", size: 16 }] };
  assert.equal((await auditFabFigma(api,usage)).ok, true);
  nodes.use.getMainComponentAsync = async () => nodes.icon;
  const scaled = await auditFabFigma(api,usage);
  assert.deepEqual(scaled.checks.map(check => check.ok), [false, true]);
  text[0].name = "Title/Input";
  paint[0].name = "Overlay/Scrim";
  nodes.icon.name = "16/Search";
  nodes.icon.gridStyleId = "";
  nodes.doc.layoutMode = "NONE";
  nodes.field.parent = null;
  nodes.column.children.push({ type: "TEXT", visible: true, characters: "Atoms" });
  const result = await auditFabFigma(api,scope);
  assert.equal(result.ok, false);
  assert.equal(result.checks.length, 11);
  assert(result.checks.every(check => !check.ok));
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [NODE, "-"], input=SCRIPT.read_text() + fixture, text=True,
            capture_output=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_button_visible_geometry_and_field_catalog(self):
        fixture = r"""
const assert = require("node:assert/strict");
const nodes = {};
function box(id, x, y, width, height, parent) {
  nodes[id] = {id, absoluteBoundingBox: {x, y, width, height}, parent};
  return nodes[id];
}
const enabled = box("enabled", 20, 10, 112, 36);
const loading = box("loading", 20, 90, 112, 36);
box("label", 52, 18, 48, 20, enabled);
box("loadingLabel", 52, 98, 48, 20, loading);
const progress = box("progress", 32, 98, 16, 16, loading);
Object.assign(progress, {type: "INSTANCE", visible: true,
  getMainComponentAsync: async () => ({id: "progress-master"})});
const idle = box("idle", 32, 18, 16, 16, enabled);
Object.assign(idle, {type: "INSTANCE", visible: true,
  getMainComponentAsync: async () => ({id: "idle-master"})});
const hiddenIdle = box("hiddenIdle", 32, 98, 16, 16, loading);
hiddenIdle.visible = false;
nodes.fields = {type: "COMPONENT_SET", children: [
  {x: 0, y: 0, height: 50, variantProperties: {State: "Empty"}},
  {x: 0, y: 60, height: 50, variantProperties: {State: "Focused"}}
]};
const scope = {
  buttonSpecimens: [{
    enabled: {node: "enabled", surface: "enabled", label: "label",
      icon: {node: "idle", master: "idle-master"}},
    loading: {node: "loading", surface: "loading", label: "loadingLabel",
      progress: {node: "progress", master: "progress-master"}, idle: "hiddenIdle"}
  }],
  fieldStateSets: [{set: "fields", states: ["Empty", "Focused"]}]
};
const api = {getNodeByIdAsync: async id => nodes[id] ?? null};
(async () => {
  assert.equal((await auditFabFigma(api,scope)).ok, true);
  box("surface", 26, 90, 100, 36, loading);
  scope.buttonSpecimens[0].loading.surface = "surface";
  nodes.loadingLabel.absoluteBoundingBox.x = 50;
  progress.getMainComponentAsync = async () => ({id: "idle-master"});
  idle.getMainComponentAsync = async () => ({id: "progress-master"});
  hiddenIdle.visible = true;
  nodes.fields.children.push({x: 120, y: 0, height: 50, variantProperties: {State: "Empty"}});
  const result = await auditFabFigma(api,scope);
  assert.deepEqual(result.checks.filter(check => !check.ok).map(check => check.kind), [
    "button-visible-bounds", "button-loading-label", "button-enabled-icon", "button-loading-progress",
    "button-loading-idle-visibility",
    "field-state-order", "field-single-column"
  ]);
  const clearSlot = box("clearSlot", 0, 0, 44, 44);
  const clear = box("clear", 10, 10, 24, 24, clearSlot);
  Object.assign(clear, {type: "INSTANCE", width: 24, height: 24,
    getMainComponentAsync: async () => ({name: "24/Close", width: 24, height: 24})});
  const icons = await auditFabFigma(api,{iconUses: [{node: "clear", size: 24, slot: "clearSlot"}]});
  assert.deepEqual(icons.checks.map(check => check.ok), [true, true, false]);
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [NODE, "-"], input=SCRIPT.read_text() + fixture, text=True,
            capture_output=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_catalog_bounds_detect_clipped_specimens_and_overlapping_families(self):
        fixture = r"""
const assert = require("node:assert/strict");
const nodes = {};
function box(id, type, y, height, parent) {
  const node = {id, type, parent, visible: true,
    absoluteBoundingBox: {x: 0, y, width: 402, height}};
  nodes[id] = node;
  return node;
}
const organisms = box("organisms", "FRAME", 0, 360);
const order = box("order", "FRAME", 0, 21, organisms);
box("order-master", "COMPONENT", 37, 148, order);
const pickup = box("pickup", "FRAME", 45, 200, organisms);
box("pickup-master", "COMPONENT", 82, 150, pickup);
const templates = box("templates", "FRAME", 0, 69);
const shell = box("shell", "FRAME", 24, 21, templates);
box("shell-master", "COMPONENT", 61, 852, shell);
const scope = {catalogColumns: [
  {column: "organisms", families: [
    {frame: "order", specimens: ["order-master"]},
    {frame: "pickup", specimens: ["pickup-master"]}
  ]},
  {column: "templates", families: [{frame: "shell", specimens: ["shell-master"]}]}
]};
const api = {getNodeByIdAsync: async id => nodes[id] ?? null};
(async () => {
  const fail = async () => (await auditFabFigma(api,scope)).checks
    .filter(check => !check.ok).map(({kind, node}) => [kind, node]);
  assert.deepEqual(await fail(), [
    ["catalog-specimen-bounds", "order-master"],
    ["catalog-family-overlap", "pickup"],
    ["catalog-specimen-bounds", "shell-master"]
  ]);
  order.absoluteBoundingBox.height = 185;
  pickup.absoluteBoundingBox.y = 185;
  organisms.absoluteBoundingBox.height = 385;
  nodes["pickup-master"].absoluteBoundingBox.y = 222;
  shell.absoluteBoundingBox.height = 889;
  templates.absoluteBoundingBox.height = 937;
  assert.deepEqual(await fail(), []);
  nodes["shell-master"].visible = false;
  assert.deepEqual(await fail(), [["catalog-specimen-bounds", "shell-master"]]);
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [NODE, "-"], input=SCRIPT.read_text() + fixture, text=True,
            capture_output=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_emitter_outputs_only_executable_figma_source(self):
        scope = {"textStyles": [
            {"node": "action", "style": "Control/Primary", "fontFamily": "SF Pro"},
            {"node": "fallback", "style": "Control/Primary", "fontFamily": "SF Pro"},
        ]}
        emitted = subprocess.check_output(
            [sys.executable, "-B", str(SCRIPT.with_suffix(".py")),
             "--scope", json.dumps(scope)],
            text=True,
        )
        result = subprocess.run(
            [NODE, "-"],
            input=r"""
const figma = {
  getNodeByIdAsync: async (id) => ({ type: "TEXT", textStyleId: "control-style",
    fontName: { family: id === "action" ? "SF Pro" : "Inter" } }),
  getStyleByIdAsync: async () => ({ type: "TEXT", name: "Control/Primary" })
};
(async () => {
""" + emitted + r"""
})().then((result) => {
  const assert = require("node:assert/strict");
  assert.deepEqual(result.checks.map(({ok}) => ok), [true, true, true, false]);
})
    .catch((error) => { console.error(error); process.exitCode = 1; });
""",
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_instance_property_checks_use_saved_values_and_generated_keys(self):
        fixture = r"""
const assert = require("node:assert/strict");
const field = {type: "INSTANCE", componentProperties: {
  "Show label#4:1": {value: false},
  "Show caption#4:2": {value: true},
  State: {value: "Empty"}
}};
const scope = {instanceProperties: [
  {node: "field", name: "Show label", value: false},
  {node: "field", name: "Show caption", value: true},
  {node: "field", name: "State", value: "Filling"},
  {node: "field", name: "Missing", value: false}
]};
const api = {getNodeByIdAsync: async () => field};
(async () => {
  let result = await auditFabFigma(api,scope);
  assert.deepEqual(result.checks.map(({ok,observed}) => [ok,observed]),
    [[true,false],[true,true],[false,"Empty"],[false,null]]);
  field.componentProperties["Show label#4:3"] = {value: false};
  result = await auditFabFigma(api,scope);
  assert.equal(result.checks[0].ok, false);
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [NODE, "-"], input=SCRIPT.read_text() + fixture, text=True,
            capture_output=True, check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_saved_relationships_and_paint_bindings(self):
        fixture = r"""
const assert = require("node:assert/strict");
const instance = (id) => ({
  type: "INSTANCE",
  getMainComponentAsync: async () => ({ id })
});
const component = (templateId) => ({
  type: "COMPONENT",
  findAllWithCriteria: () => [instance(templateId)]
});
const solid = { type: "SOLID" };
const nodes = {
  screen: component("template"),
  empty: component("template"),
  alias: instance("screen"),
  surface: { fills: [solid], fillStyleId: "color-style" },
  outline: { strokes: [solid], strokeStyleId: "stroke-style" },
  action: { type: "TEXT", textStyleId: "control-style" },
  content: { type: "TEXT", textStyleId: "body-style", characters: "Value" },
  feedback: { visible: true, parent: { visible: false } },
  clear: { visible: true }
};
const shell = { ...instance("template"), id: "shell" };
const molecules = { id: "molecules" };
const templates = { id: "templates" };
nodes.title = { id: "title", type: "COMPONENT", parent: { parent: molecules } };
nodes.template = { id: "template", type: "COMPONENT", parent: templates };
nodes.titleUse = { ...instance("title"), parent: nodes.template };
nodes.titleText = { ...instance("text-atom"), parent: nodes.title };
nodes.screen.findAllWithCriteria = () => [shell];
nodes.body = { parent: { id: "content-region", parent: shell } };
const canvas = (r, g, b) => ({ type: "PAGE", backgrounds: [{ ...solid, color: { r, g, b } }] });
nodes.library = canvas(0.85, 0.85, 0.85);
nodes.scenario = canvas(0.85, 0.85, 0.85);
const styles = {
  "color-style": { type: "PAINT", remote: false, name: "Fill/AccentSecondary", paints: [solid] },
  "wrong-color-role": { type: "PAINT", remote: false, name: "Fill/Pressed", paints: [solid] },
  "stroke-style": { type: "PAINT", remote: false, name: "Stroke/AccentPrimary", paints: [solid] },
  "control-style": { type: "TEXT", name: "Control/Primary", fontSize: 17 },
  "body-style": { type: "TEXT", name: "Body/Primary", fontSize: 17 }
};
const api = {
  getNodeByIdAsync: async (id) => nodes[id] ?? null,
  getStyleByIdAsync: async (id) => styles[id] ?? null
};
const scope = {
  libraryMasters: [{ master: "title", column: "molecules" }],
  linkedParts: [
    { instance: "titleUse", owner: "template", master: "title" },
    { instance: "titleText", owner: "title", master: "text-atom" }
  ],
  screens: [
    { screen: "screen", template: "template", aliases: ["alias"], content: ["body"] },
    { screen: "empty", template: "template" }
  ],
  initialPaints: [
    { node: "surface", channel: "fills", style: "Fill/AccentSecondary" },
    { node: "outline", channel: "strokes", style: "Stroke/AccentPrimary" }
  ],
  textStyles: [
    { node: "action", style: "Control/Primary" },
    { node: "content", style: "Body/Primary", text: "Value" }
  ],
  layerVisibility: [
    { node: "feedback", visible: false },
    { node: "clear", visible: true }
  ],
  canvasPages: ["library", "scenario"]
};

(async () => {
  assert.equal((await auditFabFigma(api, scope)).ok, true);
  nodes.title.parent = templates;
  const linkedTitleText = nodes.titleText;
  nodes.titleText = { type: "TEXT", parent: nodes.title };
  assert.deepEqual((await auditFabFigma(api, scope)).checks.filter((check) => !check.ok), [
    { kind: "library-master-column", node: "title", expected: "molecules", observed: null, ok: false },
    { kind: "linked-part-master", node: "titleText", expected: "text-atom", observed: null, ok: false }
  ]);
  nodes.title.parent = { parent: molecules };
  nodes.titleText = linkedTitleText;
  nodes.surface.fillStyleId = "wrong-color-role";
  assert.deepEqual((await auditFabFigma(api, scope)).checks.filter((check) => !check.ok), [
    { kind: "paint-role-fills", node: "surface", expected: "Fill/AccentSecondary",
      observed: "Fill/Pressed", ok: false }
  ]);
  nodes.surface.fillStyleId = "color-style";
  nodes.alias = instance("template");
  nodes.body.parent = { id: "screen" };
  nodes.empty = instance("template");
  nodes.surface.fills = [{ ...solid, boundVariables: { color: { id: "variable" } } }];
  nodes.outline.strokeStyleId = "";
  nodes.action.textStyleId = "body-style";
  nodes.content.textStyleId = Symbol("mixed");
  nodes.content.characters = "anna@";
  nodes.feedback.parent.visible = true;
  delete nodes.clear;
  nodes.scenario = canvas(0.85, 0.85, 0.88);
  const failed = await auditFabFigma(api, scope);
  assert.equal(failed.ok, false);
  assert.deepEqual(failed.checks.filter((check) => !check.ok).map((check) =>
    [check.kind, check.observed]), [
    ["content-inside-template", null],
    ["alias-direct-master", "template"],
    ["screen-master", "INSTANCE"],
    ["template-inside-screen", null],
    ["initial-paint-fills", "color-variable"],
    ["paint-role-fills", null],
    ["initial-paint-strokes", "no-local-paint-style"],
    ["paint-role-strokes", null],
    ["text-style", "Body/Primary"],
    ["text-style", null],
    ["text-content", "anna@"],
    ["effective-visibility", true],
    ["effective-visibility", null],
    ["shared-neutral-canvas", "217,217,224"]
  ]);
  assert.equal((await auditFabFigma(api)).ok, false);
})().catch((error) => { console.error(error); process.exitCode = 1; });
"""
        result = subprocess.run(
            [NODE, "-"],
            input=SCRIPT.read_text() + "\n" + fixture,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
