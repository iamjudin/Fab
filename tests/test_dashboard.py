"""Portable Dashboard assembly and failure boundaries."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / 'plugins/fab/skills/prototype'
BUILD = SKILL / 'scripts/dashboard/build.cjs'
CASE = ROOT / 'experiments/workflow-tests/dashboard-beta47/desk.json'


class Dashboard(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.output = self.root / 'index.html'

    def assemble(self, model, valid=True):
        source = self.root / 'project.json'
        source.write_text(json.dumps(model))
        run = subprocess.run(['node', str(BUILD), str(source), str(self.root)],
                             capture_output=True, text=True, cwd=self.root)
        self.assertEqual(run.returncode == 0, valid, run.stderr)
        return self.output.read_bytes() if self.output.exists() else None

    def test_partial_deterministic(self):
        model = {'name': '</script><img src=x>', 'docs': [{'id': 'draft', 'title': 'First'}]}
        page = self.assemble(model)
        self.assertEqual(page, self.assemble(model))
        self.assertNotIn(b'<img src=x>', page)
        self.assertNotIn(b'<script src=', page)
        self.assertIn(b'First', page)
        self.assertNotIn(b'Locker finder', page)

    def test_references_and_preservation(self):
        model = json.loads(CASE.read_text())
        page = self.assemble(model)
        for group, key, value in [('roles', 'start', 'track'), ('screens', 'module', 'missing'),
                                  ('cases', 'stories', ['ghost']), ('components', 'key', '__proto__')]:
            invalid = json.loads(CASE.read_text())
            invalid[group][0][key] = value
            self.assertEqual(self.assemble(invalid, False), page)
        self.output.write_text('Existing project')
        self.assertEqual(self.assemble(model, False), b'Existing project')

    def test_legacy_and_route(self):
        page = self.assemble([{'name': 'New', 'start': 'demo', 'items': {
            'demo': {'title': 'Schedule', 'tab': 2},
            'info': {'title': 'Memo', 'tab': 0}}}])
        self.assertIn(b'Schedule', page)
        self.assertIn(b'Memo', page)
        self.assertIn('references/dashboard.md', (SKILL / 'SKILL.md').read_text())
        self.assertIn('scripts/dashboard/build.cjs', (SKILL / 'references/dashboard.md').read_text())
