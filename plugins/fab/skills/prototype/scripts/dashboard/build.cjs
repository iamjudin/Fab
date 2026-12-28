#!/usr/bin/env node
// Build one self-contained project review. No template evaluation or external assets.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const assert = (ok, message) => { if (!ok) throw Error(message) }
function adapt(raw) {
  if (!Array.isArray(raw)) return raw
  assert(raw.length === 1 && raw[0]?.items, 'Expected one project')
  const {name, items, start, edges = []} = raw[0]
  const screens = [], docs = []
  for (const [id, item] of Object.entries(items)) {
    const {title, body = ''} = item
    if (item.tab === 2) screens.push({id,title,body,actions:edges.filter(([a])=>a===id)
      .map(([,to,label])=>({label,to}))})
    else docs.push({id,title,body})
  }
  for (const [from] of edges) assert(screens.some(s => s.id === from),'Unknown edge source '+from)
  console.error('Imported items and edges only. Supply roles, modules, scenarios and interaction rules separately.')
  return {name, start, screens, docs}
}
function validate(raw) {
  const m = adapt(raw)
  const string = (s,key) => assert(typeof s === 'string' && s.trim(), 'Missing or empty '+key)
  const id = s => assert(typeof s==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(s)
    && !(s in Object.prototype),'Invalid key '+s)
  const list = (o,k) => {
    if (!(k in o)) o[k]=[]
    assert(Array.isArray(o[k]), 'Expected array '+k)
    return o[k]
  }
  const ids = (rows, key='title') => {
    const set=new Set()
    for (const r of rows) {
      id(r.id)
      assert(!set.has(r.id),'Duplicate '+r.id)
      set.add(r.id)
      string(r[key],r.id+' '+key)
    }
    return set
  }
  const fields = o => {
    if (o===undefined) return
    assert(o && typeof o==='object' && !Array.isArray(o),'Expected key-value object')
    for (const [k,v] of Object.entries(o)) {
      id(k)
      assert(['boolean','string','number'].includes(typeof v),'Expected scalar '+k)
    }
  }
  string(m.name,'name')
  fields(m.theme)
  for(const [key,value] of Object.entries(m.theme||{})){
    const color=['surface','highlight','selected','secondary','divider','choice','ink','border','accent','on-accent','error','success'].includes(key)
    const gap=['gap','inset','edge'].includes(key)
    const type=['body','heading','control','input'].includes(key)
    assert((color&&/^#[a-f0-9]{6}$/i.test(value))||(gap&&/^\d{1,2}px$/.test(value))||
      (type&&/^[1-9]00 \d{1,2}px\/\d{1,2}px [a-zA-Z ,"-]+$/.test(value)),'Invalid product style '+key)
  }
  if(m.id!==undefined) id(m.id)
  if(m.revision!==undefined) string(m.revision,'revision')
  const index={}
  for (const key of ['screens','docs','stories','cases','modules','components','roles','log']) {
    index[key]=ids(list(m,key))
  }
  function ref(group,value) {
    assert(index[group].has(value),'Unknown '+group+' reference '+value)
  }
  const refs=(o,key)=>list(o,key).forEach(v=>ref(key,v))
  const allowed=(o,role)=>!o.roles?.length || o.roles.includes(role)
  if (m.screens.length) {
    m.start ??= m.screens[0].id
    ref('screens',m.start)
  } else assert(!m.start,'Start needs a screen')
  fields(m.data)
  for(const role of m.roles) {
    fields(role.data)
    if (m.screens.length) {
      role.start ??= m.start
      ref('screens',role.start)
      assert(allowed(m.screens.find(s=>s.id===role.start),role.id),'Restricted start '+role.id)
    }
  }
  for(const row of m.log) {
    string(row.date,'date')
    assert(/^\d{4}-\d\d-\d\d$/.test(row.date) && new Date(row.date).toISOString().slice(0,10)===row.date,'Invalid date')
    assert(['change','decision','question','feedback'].includes(row.kind),'Invalid event kind')
    for(const k of ['screens','docs','stories','cases','components']) refs(row,k)
  }
  for(const doc of m.docs) {
    for(const v of list(doc,'versions')) {string(v.title,'version');string(v.body,'version body')}
    refs(doc,'screens')
  }
  for(const story of m.stories) assert(['human','business'].includes(story.kind),'Unknown story kind')
  for(const c of m.components) {
    id(c.key ?? c.id)
    assert(['field','toggle','choice','text','button'].includes(c.type),'Invalid component '+c.id)
    if(c.type==='choice') {
      assert(list(c,'options').length,'Empty choice')
      c.options.forEach(x=>string(x,'option'))
    }
    for(const sample of list(c,'samples')) string(sample.title,'sample')
  }
  for(const mod of m.modules) {
    ref('screens',mod.start)
    assert(m.screens.find(s=>s.id===mod.start).module===mod.id,'Wrong module start '+mod.id)
  }
  for(const s of m.screens) {
    refs(s,'roles');refs(s,'components')
    if(s.module) ref('modules',s.module)
    if(s.position) assert(Array.isArray(s.position)&&s.position.length===2&&s.position.every(x=>Number.isFinite(x)&&x>=0),'Invalid position')
    for(const sample of list(s,'states')) {string(sample.title,'state');fields(sample.data)}
    for(const a of list(s,'actions')) {
      string(a.label,'action label')
      refs(a,'roles');fields(a.set);fields(a.when)
      if(a.component) {ref('components',a.component);assert(m.components.find(c=>c.id===a.component).type==='button','Expected button')}
      assert([a.to,a.call,a.return].filter(Boolean).length<=1,'Ambiguous action '+a.label)
      if(a.to) {
        ref('screens',a.to)
        assert(m.screens.find(x=>x.id===a.to).module===s.module,'Use call or return across module boundary')
      }
      if(a.call) ref('modules',a.call)
      if(a.return)assert(s.module && ['save','cancel'].includes(a.return),'Invalid return')
      for(const field of list(a,'required'))id(field)
      assert(a.to||a.call||a.return||Object.keys(a.set||{}).length,'Missing outcome '+a.label)
    }
  }
  for(const u of m.cases) {
    refs(u,'stories');refs(u,'screens');refs(u,'roles')
    for(const run of list(u,'runs')) {
      string(run.title,'run');ref('screens',run.start);fields(run.data)
      assert(!m.screens.find(s=>s.id===run.start).module,'Launch from a caller')
      assert(list(run,'steps').length,'Empty run')
      for(const step of run.steps) {
        fields(step.expect)
        if(step.target)ref('screens',step.target)
        ref('screens',step.screen);string(step.action,'step action')
        const s=m.screens.find(s=>s.id===step.screen)
        assert(s.actions.some(a=>a.label===step.action),'Missing step action '+step.action)
      }
    }
  }
  assert(!m.screens.some(s=>s.module && (m.start===s.id||m.roles.some(r=>r.start===s.id))),'Start at a caller')
  return m
}
function build(raw) {
  const json=JSON.stringify(validate(raw)).replace(/</g,'\\u003c')
  const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
  const hash=createHash('sha256').update(json).digest('hex')
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fab</title>
<style>${read('review.css')}\n${read('product.css')}</style><div id="root"></div><script type="application/json" id="model">${json}</script>
<script>(()=>{'use strict';const revision="${hash}";\n${read('review.js')}\n})()</script></html>\n`
}
if(require.main===module) {
  try {
    const [input,output]=process.argv.slice(2)
    assert(input&&output,'Usage: node build.cjs model.json output-directory')
    const html=build(JSON.parse(fs.readFileSync(input,'utf8')))
    fs.mkdirSync(output,{recursive:true})
    const dest=path.join(output,'index.html')
    if(fs.existsSync(dest))assert(fs.readFileSync(dest,'utf8').startsWith('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fab</title>'),'Refusing to overwrite unrelated HTML')
    const tmp=dest+'.'+process.pid+'.tmp'
    fs.writeFileSync(tmp,html,{flag:'wx'})
    fs.renameSync(tmp,dest)
    console.log(dest)
  } catch(e) {console.error(e.message);process.exitCode=1}
}
module.exports={build,validate}
