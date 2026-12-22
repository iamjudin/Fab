from pathlib import Path
import unittest

SKILLS = Path(__file__).resolve().parents[1] / 'plugins/fab/skills'


class PrototypeRoute(unittest.TestCase):
    def test_scoped_entry_points(self):
        route = SKILLS / 'prototype/references/brief-to-prototype.md'
        for name in ('product', 'wireframe', 'cowork', 'prototype'):
            entry = SKILLS / name / 'SKILL.md'
            relative = entry.read_text().split('[brief-to-prototype route](')[1].split(')')[0]
            self.assertEqual((entry.parent / relative).resolve(), route.resolve())
        self.assertIn('Stop at the agreed working prototype', route.read_text())
        self.assertIn('without remounting', route.read_text())

    def test_offline_renderer(self):
        helper = (SKILLS / 'prototype/scripts/live_flow.js').read_text()
        self.assertIn('panel.replaceChildren', helper)
        self.assertIn('item.reason', helper)
        for token in ('innerHTML', 'fetch(', 'https://', 'localStorage'):
            self.assertNotIn(token, helper)
