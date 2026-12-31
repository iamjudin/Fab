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

    def test_board_job_identity(self):
        job = dict(id='HJ-01', title='Plan a visit', kind='human')
        story = dict(id='book', kind='human', title='Book ahead', jobId='HJ-01')
        model = dict(name='Tours', id='tours', board=1, jobs=[job],
                     stories=[story, dict(story, id='wait', title='Join a waitlist')])
        page = self.assemble(model)
        for invalid in [dict(model, jobs=[job, job]), dict(model, jobs=[]),
                        dict(model, jobs=[dict(job, kind='business')]),
                        dict(model, stories=[dict(story, job='Other')]),
                        dict(model, stories=[dict(story, jobId=['HJ-01'])])]:
            self.assertEqual(self.assemble(invalid, False), page)

    def test_process_before_screens(self):
        project = dict(id='poster', name='Poster', board=1,
                       roles=[dict(id='editor', title='Editor'), dict(id='print', title='Printer')],
                       cases=[dict(id='publish', title='Print the approved poster')],
                       process=dict(steps=[
                           dict(id='sign', title='Approve', caseId='publish', role='editor',
                                result=dict(id='proof', title='Approved proof')),
                           dict(id='make', title='Print', caseId='publish', role='print', needs=['proof'])
                       ], transfers=[dict(kind='data', result='proof', role='print', **{'from': 'sign', 'to': 'make'})]))
        partial = self.assemble(project)
        self.assertIn(b'"level":"open"', partial)
        self.assertNotIn(b'"level":"blocked"', partial)
        project['process']['transfers'].clear()
        missing = self.assemble(project)
        self.assertIn(b'"step":"make","message"', missing)
        self.assertIn(b'"level":"blocked"', missing)
        project['process']['steps'][1]['id'] = 'sign'
        self.assertEqual(self.assemble(project, False), missing)

    def test_board_continuity(self):
        suite = ROOT / 'experiments/workflow-tests/dashboard-shell'
        for name in ('continuity', 'process', 'nested', 'session', 'filter'):
            with self.subTest(scenario=name):
                args = [self.root] if name == 'continuity' else []
                run = subprocess.run(['node', str(suite / (name + '.cjs')), *args],
                                     capture_output=True, text=True, timeout=60)
                self.assertEqual(run.returncode, 0, run.stderr + run.stdout)
                if name == 'continuity':
                    self.assertIn('identical rebuild', run.stdout)

    def test_selective_rule_impact(self):
        def run():
            source = self.root / 'input.json'
            source.write_text(json.dumps(model))
            r = subprocess.run(['node', str(BUILD), str(source), str(self.root)],
                               text=True, capture_output=True, check=True)
            return r.stderr

        tags = ['search', 'extend']
        sections = [dict(id=k, title=k, body=k, stories=[k]) for k in tags]
        initial = dict(title='v1', body='Terms', sections=sections)
        doc = dict(id='terms', title='Terms', topic='rules', versions=[initial])
        model = dict(board=1, name='Passes', id='passes', docs=[doc],
                     stories=[dict(id=k, kind='human', title=k) for k in tags],
                     cases=[dict(id=k, title=k, stories=[k], screens=['list']) for k in tags],
                     screens=[dict(id='list', title='Passes', actions=[dict(label='Open', to='confirm')]),
                              dict(id='confirm', title='Confirm')])
        model['cases'][1]['runs'] = [dict(title='Extend', start='list', steps=[
            dict(screen='list', action='Open', target='confirm')])]
        run()
        revised = json.loads(json.dumps(initial))
        revised.update(title='v2')
        revised['sections'].reverse()
        revised['sections'][0]['body'] = 'Confirm before extending'
        doc['versions'].insert(0, revised)
        result = json.loads(run().split('Review candidates: ')[1].splitlines()[0])
        self.assertEqual(result, [dict(doc='terms', part='sections/extend', stories=['extend'],
                                      cases=['extend'], screens=['list', 'confirm'], runs=['extend/Extend'])])
        self.assertNotIn('Review candidates:', run())
        doc['versions'].insert(0, dict(title='v3', body='Terms', sections=sections[:1]))
        self.assertIn('"cases":["extend"]', run())
        doc['versions'].insert(0, dict(title='v4', body='Unmapped rule'))
        self.assertIn('Unscoped change', run())
        saved = self.output.read_bytes()
        for bad in [[dict(sections[0], stories=['unknown'])], sections * 2,
                    [dict(title='Missing identity', body='x', stories=['extend'])]]:
            doc['versions'].insert(0, dict(title='v5', body='Terms', sections=bad))
            self.assertEqual(self.assemble(model, False), saved)
            doc['versions'].pop(0)

    def test_single_rules_document_with_blanket_links(self):
        stories = [dict(id=k, kind='human', title=k) for k in ['a', 'b']]
        doc = dict(id='terms', title='Terms', topic='rules', versions=[
            dict(title='v1', body='Independent terms', stories=['a', 'b'])])
        model = dict(board=1, id='work', name='Workshop', docs=[doc], stories=stories)
        source = self.root / 'input.json'
        source.write_text(json.dumps(model))
        run = subprocess.run(['node', str(BUILD), str(source), str(self.root)],
                             text=True, capture_output=True, check=True)
        self.assertIn('Check all-story links on terms', run.stderr)

    def test_broad_context_is_a_warning(self):
        links = ['a', 'b']
        model = dict(board=1, id='work', name='Workshop',
                     stories=[dict(id=k, kind='human', title=k) for k in links],
                     docs=[dict(id=k, title=k, topic=k, versions=[
                         dict(title='v1', body='Shared context', stories=links)])
                         for k in ['intake', 'scope']])
        source = self.root / 'input.json'
        source.write_text(json.dumps(model))
        run = subprocess.run(['node', str(BUILD), str(source), str(self.root)],
                             text=True, capture_output=True, check=True)
        self.assertIn('Check all-story links on intake, scope', run.stderr)
        self.assertTrue(self.output.exists())

    def test_prior_review_does_not_close_a_new_question(self):
        story = dict(id='extend', kind='human', title='Extend', review='Earlier review')
        question = dict(number=4, title='How long?', stories=['extend'])
        initial = dict(title='v1', body='Limit', questions=[question])
        doc = dict(id='rule', topic='rules', title='Rules', versions=[initial])
        model = dict(name='Passes', id='passes', board=1, docs=[doc], stories=[story])
        page = self.assemble(model)
        doc['versions'].insert(0, dict(title='v2', body='Two days'))
        model['log'] = [dict(id='length', kind='decision', title='Limit', body='Two days',
                             date='2026-12-30', resolves=4, docs=['rule'])]
        self.assertEqual(self.assemble(model, False), page)
        model['log'][0].update(unchanged=['extend'], reason='The existing term is two days')
        self.assertNotEqual(self.assemble(model), page)

    def test_board_history(self):
        question = dict(number=7, title='When?', stories=['visit'])
        initial = dict(title='v1', body='First draft', questions=[question])
        doc = dict(id='start', topic='intake', title='Brief', versions=[initial])
        story = dict(id='visit', kind='human', title='Book a visit', body='Choose a time')
        model = dict(name='Tours', id='tours', board=1, docs=[doc], stories=[story])
        page = self.assemble(model)
        doc['versions'].insert(0, dict(title='v2', body='Morning only'))
        self.assertEqual(self.assemble(model, False), page)
        model['log'] = [dict(id='hours', kind='decision', title='Hours', body='Morning only',
                             date='2026-12-29', resolves=7, docs=['start'])]
        self.assertEqual(self.assemble(model, False), page)
        story['review'] = 'Check morning availability'
        updated = self.assemble(model)
        self.assertNotEqual(updated, page)
        self.assertEqual(self.assemble(model), updated)
        initial['body'] = 'Edited archive'
        self.assertEqual(self.assemble(model, False), updated)
        self.assertEqual(self.assemble(dict(name='Other'), False), updated)

    def test_board_invalid_inputs(self):
        version = dict(title='v1', body='First draft')
        doc = dict(id='start', topic='intake', title='Brief', versions=[version])
        model = dict(name='Tours', id='tours', board=1, docs=[doc])
        for question in [dict(number=1, title='Date?', blocked='Launch'),
                         dict(number=1, title='Date?', options=['Now'], recommend=2),
                         dict(number=1, title='Date?', stories=['missing'])]:
            version['questions'] = [question]
            self.assertIsNone(self.assemble(model, False))
        version['questions'] = [dict(number=2, title='Date?')] * 2
        self.assertIsNone(self.assemble(model, False))

    def test_board_fill_and_variants(self):
        choice = dict(id='slot', type='choice', options=['AM', 'PM'], title='Time')
        form = dict(id='form', title='Book', components=['slot'], fill={'slot': 'AM'},
                    states=[dict(title='Full', data={'slot': 'PM'})])
        model = dict(name='Tours', id='tours', board=1, screens=[form], components=[choice])
        page = self.assemble(model)
        for data in [{'slot': 'unknown'}, {'elsewhere': 'AM'}, {'slot': ''}]:
            form['fill'] = data
            self.assertEqual(self.assemble(model, False), page)
        form['fill'] = {'slot': 'AM'}
        choice['readOnly'] = True
        self.assertEqual(self.assemble(model, False), page)
        choice['readOnly'] = False
        form['states'] = [dict(title='Label only')]
        self.assertEqual(self.assemble(model, False), page)
        form['states'] = [dict(title='Restricted', disabled=True, roles=['unknown'])]
        self.assertEqual(self.assemble(model, False), page)

    def test_library_definitions_and_caller_coverage(self):
        field = dict(id='entry', title='Text field', type='field', group='Molecules',
                     body='Edit one value', samples=[dict(title='Empty', value='')])
        button = dict(id='button', title='Action', type='button', group='Molecules',
                      body='Submit or revise', samples=[dict(title='Enabled')],
                      variants=[dict(id='main', title='Primary', style='primary')])
        name = dict(id='name', title='Name', definition='entry')
        note = dict(id='note', title='Comment', definition='entry')
        save = dict(id='save', label='Save', component='button', variant='main', set={'saved': True})
        form = dict(id='form', title='Profile', components=['name', 'note'], actions=[save])
        model = dict(name='Tours', id='tours', board=1, definitions=[field, button],
                     components=[name, note], screens=[form])
        page = self.assemble(model)
        self.assertEqual(self.assemble(model), page)
        for bad in [dict(model, components=[name, dict(note, definition='unknown')]),
                    dict(model, components=[name, dict(note, definition='button')]),
                    dict(model, components=[name, dict(note, key='name')]),
                    dict(model, components=[name, note, dict(note, id='orphan')]),
                    dict(model, definitions=[field, button, dict(field, id='extra', title='Extra')]),
                    dict(model, definitions=[dict(field, samples=[]), button]),
                    dict(model, screens=[dict(form, actions=[save, save])]),
                    dict(model, screens=[dict(form, actions=[dict(save, component='entry')])]),
                    dict(model, screens=[dict(form, actions=[dict(save, secondary=True)])]),
                    dict(model, screens=[dict(form, actions=[dict(save, variant='missing')])]),
                    dict(model, screens=[dict(form, actions=[dict(label='Save', to='form')])]),
                    dict(name='Tours', id='tours', board=1, screens=[dict(id='form', title='Profile')])]:
            self.assertEqual(self.assemble(bad, False), page)
        note['title'] = 'Remarks'
        self.assertIn(b'Remarks', self.assemble(model))

    def test_library_example_in_board_guide(self):
        guide = (SKILL / 'references/dashboard.md').read_text()
        sample = guide.split('## Minimal input')[1].split('```json')[1].split('```')[0]
        self.assertIn(b'"definitions"', self.assemble(json.loads(sample)))
