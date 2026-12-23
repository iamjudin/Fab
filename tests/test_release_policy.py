import copy
import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def module(path, name):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result

release = module('plugins/fab/skills/delivery/scripts/check_release.py', 'release_gate')
class ReleasePolicyTests(unittest.TestCase):
    def plan(self):
        return {'schema': 1, 'version': '1-beta', 'fingerprint': 'abc', 'channel': 'beta',
                'surfaces': [{'id': 'prototype', 'status': 'limited', 'default': True,
                              'limitations': 'Selected browser paths only',
                              'checks': [{'name': 'interaction', 'result': 'pass', 'evidence': 'observed paths'}]},
                             {'id': 'canvas', 'status': 'blocked', 'default': False,
                              'limitations': 'Labels overlap', 'checks': [{'name': 'readability', 'result': 'fail'}]}]}

    def errors(self, plan):
        return release.check(plan, '1-beta', 'abc')

    def test_failed_excluded_map_does_not_block_bounded_prototype(self):
        self.assertEqual([], self.errors(self.plan()))

    def test_failed_default_is_rejected(self):
        p = self.plan(); p['surfaces'][1]['default'] = True
        self.assertTrue(self.errors(p))

    def test_unknown_experimental_or_missing_checks_cannot_be_default(self):
        for state in ('unknown', 'experimental', 'blocked'):
            with self.subTest(state=state):
                p = self.plan(); p['surfaces'][0]['status'] = state
                self.assertTrue(self.errors(p))
        p = self.plan(); p['surfaces'][0]['checks'] = []
        self.assertTrue(self.errors(p))

    def test_evidence_failure_and_unknown_each_reject(self):
        for change in ({'result': 'fail'}, {'result': 'unknown'}, {'evidence': ''}, {'evidence': '  '}, {'evidence': True}):
            p = self.plan(); p['surfaces'][0]['checks'][0].update(change)
            self.assertTrue(self.errors(p))

    def test_stale_identity_and_duplicate_scope_reject(self):
        for key in ('version', 'fingerprint'):
            p = self.plan(); p[key] = 'old'
            self.assertTrue(self.errors(p))
        p = self.plan(); p['surfaces'].append(copy.deepcopy(p['surfaces'][0]))
        self.assertTrue(self.errors(p))

    def test_fab_registry_cannot_omit_a_skill_or_presentation(self):
        wrapper = module('scripts/check_fab_release.py', 'fab_coverage')
        ids = [p.parent.name for p in (ROOT / 'plugins/fab/skills').glob('*/SKILL.md')]
        ids += ['wireframe.table-view']
        plan = {'surfaces': [{'id': sid} for sid in ids]}
        self.assertEqual([], wrapper.coverage(plan))
        plan['surfaces'] = [s for s in plan['surfaces'] if s['id'] != 'wireframe.table-view']
        self.assertEqual(['Missing declared outcome: wireframe.table-view'], wrapper.coverage(plan))

    def test_stable_requires_verified_and_beta_limits_disclosed(self):
        p = self.plan(); p['channel'] = 'stable'
        self.assertTrue(self.errors(p))
        p['surfaces'][0]['status'] = 'verified'
        self.assertEqual([], self.errors(p))
        p = self.plan(); p['surfaces'][0]['limitations'] = ''
        self.assertTrue(self.errors(p))

    def test_no_defaults_or_undisclosed_exclusion_reject(self):
        p = self.plan(); p['surfaces'][0]['default'] = False
        self.assertTrue(self.errors(p))
        p = self.plan(); p['surfaces'][1]['limitations'] = ''
        self.assertTrue(self.errors(p))
