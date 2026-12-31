// Pass a scratch directory followed by one or more synthetic model paths.
// Use only working controls. Compare the resulting session to an independent
// call stack. This replays explicit values and does not infer steps from prose.
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {build}=require('../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const [dir,...files]=process.argv.slice(2)
fs.mkdirSync(dir,{recursive:true})
const by=(list,id)=>list.find(x=>x.id===id)
async function exercise(b,url,m,c,r,i){
 const p=await b.newPage({viewport:{width:Number(process.env.REPLAY_WIDTH)||1191,height:854}})
 p.setDefaultTimeout(2700)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const q=s=>p.locator(s),click=k=>q('[data-focus="'+k+'"]').click()
 const fits=async()=>{
  const geometry=await q('.device .scroll').evaluate(el=>[el.clientWidth,el.scrollWidth])
  assert.equal(geometry[0],geometry[1],c.id+' '+r.title+' overflow '+geometry)
 }
 const state=()=>p.evaluate(()=>{
  const key=Object.keys(sessionStorage).find(k=>k.startsWith('fab.dashboard.2:'))
  const x=JSON.parse(sessionStorage.getItem(key))
  return x.sessions[x.role].run
 })
 await p.goto(url)
 const role=r.role||c.roles?.[0]||m.roles[0]?.id
 if(role&&m.roles[0].id!==role){await click('view:Screen');await click('role:'+role)}
 await click('view:Use Cases')
 await click('cases:'+c.id)
 const start=q('[data-run="'+i+'"]')
 if(!await start.isVisible())await q('.reading .disclosure summary').nth(i).click()
 await start.click()
 const stack=[]
 let expected=r.start
 for(const [j,t] of r.steps.entries()){
  const s=by(m.screens,t.screen)
  await fits()
  const a=s.actions.find(a=>a.label===t.action&&(!a.roles.length||a.roles.includes(role)))
  assert.equal(expected,s.id)
  assert.equal(await q('.phone h1').innerText(),s.title)
  const rule=t.rule&&by(m.docs,t.rule.doc).versions[0].sections.find(x=>x.id===t.rule.section)
  const result={...rule?.expect,...t.expect}
  const before=await state()
  for(const id of s.components){
   const control=by(m.components,id),k=control.key||id
   // Defaults are examples. Preserve the supplied draft, including a
   // preselected picker whose accessible name includes the check mark.
   const required=a.required.includes(k)&&!String(before.data[k]??'').trim()
   const retained=a.return!=='cancel'&&!Object.hasOwn(a.set||{},k)
   const want=a.when?.[k]??(retained?result[k]:undefined)??(required?s.fill?.[k]:undefined)
   if(want===undefined)continue
   if(control.options?.includes(want)&&before.data[k]===want){
    const active=q('.phone [data-use="'+s.id+':field:'+id+'"] [aria-pressed="true"]')
    assert.equal(await active.textContent(),want)
    continue
   }
   const binding=q('.phone [data-use="'+s.id+':field:'+id+'"]')
   const input=binding.locator('input:enabled')
   if(await input.count())await input.fill(String(want))
   else if(control.options?.includes(want))await binding.getByRole('button',{name:want,exact:true}).click()
  }
  await q('.phone').getByRole('button',{name:a.label,exact:true}).click()
  if(a.call){stack.push(s.id);expected=by(m.modules,a.call).start}
  else expected=a.return?stack.pop():a.to||s.id
  const actual=await state()
  assert.equal(actual.screen,expected)
  assert.equal(actual.step,j+1,c.id+' '+r.title+' step '+(j+1))
  assert.deepEqual(actual.stack.map(frame=>frame.caller),stack)
  for(const [k,v] of Object.entries(result))assert.equal(actual.data[k],v)
 }
 await fits()
 assert.match(await q('.right').innerText(),/Готово/)
 assert.deepEqual(errors,[])
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 let total=0,steps=0
 try{
  for(const [n,file] of files.entries()){
   const m=JSON.parse(fs.readFileSync(file,'utf8'))
   const target=path.resolve(dir,'replay-'+n+'.html')
   fs.writeFileSync(target,build(m))
   for(const c of m.cases)for(const [i,r] of c.runs.entries()){
    console.log('Checking',m.id,c.id,i)
    await exercise(b,pathToFileURL(target).href,m,c,r,i)
    total++;steps+=r.steps.length
   }
  }
  assert.ok(total)
  console.log('PASS',total,'runs',steps,'steps')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
