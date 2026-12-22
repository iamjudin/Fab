"""Guard the packaged entry points and the highest-cost recovery boundaries."""
import re
import unittest
from pathlib import Path

SKILLS = Path(__file__).resolve().parents[1] / 'plugins/fab/skills'


class CaptureRouting(unittest.TestCase):
    def test_collection_routes_to_a_single_bundled_reference(self):
        for name in ('cowork', 'analysis'):
            self.assertIn('(../research/SKILL.md)', (SKILLS / name / 'SKILL.md').read_text())
        entry = (SKILLS / 'research/SKILL.md').read_text()
        description = entry.split('---')[1]
        for trigger in ('screenshots', 'visual references', 'Figma'):
            self.assertIn(trigger, description)
        self.assertIn('Skip capture for text-only', entry)
        refs = re.findall(r'\((references/full-page-captures.md)\)', entry)
        self.assertEqual(len(refs), 1)
        self.assertTrue((SKILLS / 'research' / refs[0]).is_file())

    def test_local_first_recovery_and_fallback(self):
        guide = (SKILLS / 'research/references/full-page-captures.md').read_text()
        text = ' '.join(guide.split())
        for clause in ('Do not reload, close or reopen', 'exact clean clickable URLs',
                       'header through intermediate sections to footer',
                       'inspect the editor and Downloads first', 'overlapping viewports',
                       'Do not ask the user to reopen websites', 'Do not use Upload & Share'):
            self.assertIn(clause, text)
        steps = ('Capture Full Page', 'Annotate Image', 'Done → Download',
                 'Check the new PNG', 'upload_assets', 'placedOnNodeId', 'in Figma**')
        positions = [text.index(step) for step in steps]
        self.assertEqual(positions, sorted(positions))
        self.assertNotRegex(guide, r'/Users/|figma\.com/design/|\b960\b')

    def test_direct_entry_and_incomplete_results(self):
        entry = (SKILLS / 'website-screenshots/SKILL.md').read_text()
        self.assertIn('(../research/references/full-page-captures.md)', entry)
        text = ' '.join((SKILLS / 'research/references/full-page-captures.md').read_text().split())
        for clause in ('take over capture', 'actual hyperlink destination', 'dead links',
                       'unverified', 'Inspect every join', 'Warn immediately',
                       'pages never captured', 'overall result partial'):
            self.assertIn(clause, text)
