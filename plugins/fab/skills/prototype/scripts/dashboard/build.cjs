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
  const bindings=m.definitions===undefined?null:
    require('./library.cjs').inspectLibrary(m,{assert,id,ids,list,string})
  if(bindings)index.definitions=new Set(m.definitions.map(d=>d.id))
  else if(m.board)assert(!m.components.some(c=>c.definition!==undefined||c.variant!==undefined)&&
    !m.screens.some(s=>s.actions?.some(a=>a.variant!==undefined)),'Missing component definitions')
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
    for(const k of ['screens','docs','stories','cases']) refs(row,k)
    list(row,'components').forEach(k=>ref(bindings&&!bindings.has(k)?'definitions':'components',k))
  }
  for(const doc of m.docs) {
    for(const v of list(doc,'versions')) {string(v.title,'version');string(v.body,'version body')}
    refs(doc,'screens')
  }
  for(const story of m.stories) assert(['human','business'].includes(story.kind),'Unknown story kind')
  if(m.board){
    const jobs=m.jobs===undefined?[]:list(m,'jobs')
    index.jobs=ids(jobs)
    const kinds=new Map()
    for(const job of jobs){
      assert(['human','business'].includes(job.kind),'Unknown job kind '+job.id)
      kinds.set(job.id,job.kind)
    }
    for(const story of m.stories){
      if(story.job!==undefined)assert(typeof story.job==='string','Invalid job label '+story.id)
      if(story.jobId===undefined)continue
      assert(!story.job?.trim(),'Use one job reference for '+story.id)
      ref('jobs',story.jobId)
      assert(kinds.get(story.jobId)===story.kind,'Wrong job kind for '+story.id)
    }
  }
  for(const c of m.components) {
    if(m.board){
      refs(c,'roles')
      if(c.readOnly!==undefined)assert(typeof c.readOnly==='boolean','Invalid readOnly '+c.id)
    }
    id(c.key ?? c.id)
    if(bindings)continue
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
    if(m.board){
      fields(s.fill)
      const controls=s.components.map(id=>bindings?.get(id)??m.components.find(c=>c.id===id))
      for(const [key,value] of Object.entries(s.fill||{})){
        const field=controls.find(c=>(c.key||c.id)===key)
        assert(field&&!field.readOnly&&['choice','field'].includes(field.type),'Unknown editable field '+key)
        string(value,'fill '+key)
        if(field.type==='choice')assert(field.options.includes(value),'Invalid fill option '+key)
      }
      for(const k of list(s,'facts'))id(k)
      if(s.stateNote!==undefined)string(s.stateNote,'stateNote')
    }
    for(const sample of list(s,'states')){
      string(sample.title,'state');fields(sample.data)
      if(m.board){
        refs(sample,'roles')
        assert(sample.heading||sample.body!==undefined||sample.hideControls||sample.disabled||
          Object.keys(sample.data||{}).length,'State needs an observable change '+sample.title)
      }
    }
    for(const a of list(s,'actions')) {
      string(a.label,'action label')
      refs(a,'roles');fields(a.set);fields(a.when)
      if(!bindings&&a.component) {ref('components',a.component);assert(m.components.find(c=>c.id===a.component).type==='button','Expected button')}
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
    if(m.board)for(const route of list(u,'planned')){
      string(route.title,'planned scenario');string(route.reason,'missing scenario dependency')
    }
    for(const run of list(u,'runs')) {
      if(m.board&&run.role!==undefined)ref('roles',run.role)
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
  if(m.board!==undefined) require('./review-model.cjs').inspect(m)
  return m
}
function build(raw,previous,reportProcess) {
  const model=validate(raw)
  if(previous?.definitions&&model.definitions===undefined)
    throw Error('Cannot drop the project component definitions on update')
  if(previous?.board===1)require('./review-model.cjs').compare(previous,model)
  const json=JSON.stringify(model).replace(/</g,'\\u003c')
  const analysis=model.board?require('./process.cjs').inspectProcess(model):null
  if(analysis&&reportProcess)reportProcess(analysis)
  const report=JSON.stringify(analysis).replace(/</g,'\\u003c')
  const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
  const hash=createHash('sha256').update(json).digest('hex')
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fab</title>
<style>${read('review.css')}\n${read('product.css')}</style><div id="root"></div><script type="application/json" id="model">${json}</script>
<script>(()=>{'use strict';const revision="${hash}",boardProcess=${report};\n${model.definitions?require('./library.cjs').resolveControl.toString():''}\n${model.board?read('review-docs.js')+read('review-map.js')+read('review-library.js'):''}\n${read('review.js')}\n})()</script></html>\n`
}
if(require.main===module) {
  try {
    const [input,output]=process.argv.slice(2)
    assert(input&&output,'Usage: node build.cjs model.json output-directory')
    const raw=JSON.parse(fs.readFileSync(input,'utf8'))
    fs.mkdirSync(output,{recursive:true})
    const dest=path.join(output,'index.html')
    const existing=fs.existsSync(dest)?fs.readFileSync(dest,'utf8'):null
    const previous=existing?.match(/<script type="application\/json" id="model">([^<]+)<\/script>/)
    if(existing!==null)assert(previous&&existing.startsWith('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fab</title>'),'Refusing to overwrite unrelated HTML')
    const baseline=previous?JSON.parse(previous[1]):undefined
    const html=build(raw,baseline,analysis=>{
      for(const issue of analysis.issues)
        console.warn('Process',issue.level,issue.step||'-',issue.message)
    })
    if(raw.board===1){
      const {changes,warnings}=require('./review-model.cjs').impact(baseline,raw)
      for(const warning of warnings)console.warn('Review:',warning)
      if(changes.length)console.warn('Review candidates:',JSON.stringify(changes))
    }
    const tmp=dest+'.'+process.pid+'.tmp'
    fs.writeFileSync(tmp,html,{flag:'wx'})
    fs.renameSync(tmp,dest)
    if(raw.board===1){
      console.log(JSON.stringify(require('./review-model.cjs').counts(raw)))
      if(!raw.definitions&&(raw.components.length||raw.screens.some(s=>s.actions.length)))
        console.warn('Legacy Library: component identity and action coverage are unverified. Supply definitions.')
      const controls=raw.components.map(c=>{
        const d=raw.definitions?.find(d=>d.id===c.definition)
        return d?require('./library.cjs').resolveControl(d,c):c
      })
      for(const s of raw.screens){
        if(!s.states.length&&!s.stateNote)console.warn('Review state coverage:',s.id)
        const missing=s.components.map(id=>controls.find(c=>c.id===id))
          .filter(c=>c.type==='field'&&!c.readOnly&&!s.fill?.[c.key||c.id])
        if(missing.length)console.warn('Review missing fill examples:',s.id,missing.map(c=>c.id).join(', '))
      }
    }
    console.log(dest)
  } catch(e) {console.error(e.message);process.exitCode=1}
}
module.exports={build,validate}
