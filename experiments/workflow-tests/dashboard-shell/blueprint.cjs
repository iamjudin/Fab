// Pass the synthetic lending model and an empty output directory. No network required.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {build}=require('../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const [file,out]=process.argv.slice(2)
const model=JSON.parse(fs.readFileSync(file,'utf8'))
model.docs.reverse()
model.theme={...model.theme,accent:'#1442ab'}
const url=name=>pathToFileURL(path.resolve(out,name+'.html')).href
function write(name,input){
 fs.mkdirSync(out,{recursive:true})
 fs.writeFileSync(path.resolve(out,name+'.html'),build(structuredClone(input)))
}
write('review',model)
const noData=structuredClone(model)
for(const s of noData.screens)delete s.fill
for(const d of noData.definitions)if(d.type==='field')d.samples=[{title:'Empty',value:''}]
write('missing',noData)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1191,height:854}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(2500)
  const q=s=>p.locator(s),focus=k=>q('[data-focus="'+k+'"]'),click=k=>focus(k).click()
  const go=k=>click('view:'+k),item=id=>click('components:'+id)
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
   [...document.querySelectorAll('.specimen')].every(e=>e.scrollWidth<=e.clientWidth+1)))
  await p.goto(url('review'))
  assert.deepEqual(await q('nav button').allTextContents(),['Docs','Stories','Use Cases','Blueprint','Architecture','Screen'])
  assert.deepEqual((await q('.indexRow span').allTextContents()).map(s=>s.slice(0,2)),['00','02','03','04','05','06'])
  await go('Library')
  for(const [name,count] of [['Colors',12],['Typography',4],['Spacing',3]]){
   await item('@'+name)
   assert.deepEqual(await q('th').allTextContents(),['Category','Subcategory','Style','Mod','Value'])
   const values=await q('td:last-child').allTextContents()
   assert.equal(values.length,count)
   assert.ok(values.every(x=>x.trim()))
   if(name==='Colors')assert.ok(values.includes('#1442AB'))
  }
  for(const id of ['@family:text','@family:button','@page','@input','@family:field']){
   await item(id)
   for(const mode of ['component','states']){
    await click('catalog:'+mode)
    const grid=q('.specimenGrid')
    assert.ok(await grid.locator('section[lang="en"]').count())
    const copy=await grid.evaluate(e=>[e.textContent,...Array.from(e.querySelectorAll('input'),i=>i.value+i.placeholder)].join(' '))
    assert.doesNotMatch(copy,/[а-яё]/i)
    if(id==='@input'||id==='@family:field'){
     assert.equal(await grid.locator('input[readonly]').count(),Number(mode==='states'))
     assert.equal(await grid.locator('input:disabled').count(),Number(mode==='states'))
    }
   }
   await click('catalog:examples')
   const contexts=await q('[data-context]').evaluateAll(els=>els.map(e=>e.dataset.context))
   assert.equal(new Set(contexts).size,contexts.length)
   assert.ok(contexts.length>1)
   if(id==='@input'||id==='@family:field'){
    const pages=model.screens.filter(s=>s.fill)
    assert.deepEqual(contexts,pages.map(s=>s.id))
    assert.equal(contexts.length,6)
    for(const s of pages){
     const values=await q('[data-context="'+s.id+'"] input').evaluateAll(els=>els.map(e=>e.value))
     assert.deepEqual(values,Object.values(s.fill))
    }
   }
   await fit()
  }
  await p.screenshot({path:path.resolve(out,'examples.png')})
  await p.setViewportSize({width:390,height:844})
  await fit()
  await p.setViewportSize({width:1191,height:854})
  await click('context:drillLend')
  assert.equal(await q('.phone [data-match]').count(),1)
  await go('Use Cases')
  await click('cases:uc-check')
  await click('diagram:uc-check:0')
  await click('diagram:all')
  assert.equal(await q('.node').count(),model.screens.length)
  assert.equal(await q('.node.onRoute').count()>0,true)
  assert.equal(await q('[data-map-run]').inputValue(),'0')
  await click('diagram:nav')
  assert.equal(await q('[data-map-case]').inputValue(),'uc-check')
  await click('diagram:launch')
  await go('Map')
  assert.equal(await q('[data-map-case]').inputValue(),'uc-check')
  assert.equal(await q('[data-map-run]').inputValue(),'0')
  await p.goto(url('missing'))
  await go('Library')
  await item('@family:field')
  await click('catalog:examples')
  assert.ok(await q('.specimen .quiet').count())
  assert.deepEqual(errors,[])
  console.log('PASS reordered partial Docs, product roles, neutral specimens, six filled contexts, missing sample, exact screen, map and run')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
