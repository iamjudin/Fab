"""Distribution boundaries for text architecture and reader-facing research."""
from pathlib import Path
import subprocess
import sys
import unittest

PACKAGE = Path(__file__).resolve().parents[1] / "plugins/fab"
SKILLS = PACKAGE / "skills"


class ArchitectureTests(unittest.TestCase):
    def test_workspace_keeps_model_operations_without_vault(self):
        help_text = subprocess.check_output(
            [sys.executable, "-B", str(SKILLS / "product/scripts/product_workspace.py"), "--help"],
            text=True)
        for command in ("init", "validate", "impact", "track", "clean"):
            self.assertIn(command, help_text)
        self.assertNotIn("validate-canvas", help_text)

    def test_no_drawing_adapter_or_retired_commands(self):
        for name in ("canvas_preview.py", "canvas_table.py", "screen_flow.py",
                     "check_structure.py", "canvas-adapter.md"):
            self.assertFalse(list((SKILLS / "wireframe").rglob(name)))
        for owner in ("wireframe", "product"):
            for path in (SKILLS / owner).rglob("*.md"):
                self.assertNotRegex(path.read_text().lower(), r'validate-canvas|\.canvas\b|canvas-adapter|vault-root')

    def test_handoff_preserves_behavior_and_reader_format(self):
        refs = SKILLS / "wireframe/references"
        table = (refs / "table-view.md").read_text()
        flow = (refs / "screen-flow.md").read_text()
        for term in ("observable result", "return context", "sender", "recipient"):
            self.assertIn(term, table)
        for term in ("caller", "cancellation", "retained context"):
            self.assertIn(term, flow)
        research = SKILLS / "research/references/deep-research.md"
        self.assertIn("Markdown for Obsidian", research.read_text())
