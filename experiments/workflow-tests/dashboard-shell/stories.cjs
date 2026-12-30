// Run on a populated Board. Reading all stories must require zero item clicks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {build}=require('../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const folder=process.argv[2],m=JSON.parse(fs.readFileSync(path.join(folder,'model.json')))
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'fab-stories-'))
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1191,height:854}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(2000)
  const q=s=>p.locator(s),focus=k=>q('[data-focus="'+k+'"]'),go=t=>focus('view:'+t).click()
  const at=id=>q('[data-story="'+id+'"]')
  const near=async id=>assert(Math.abs((await at(id).boundingBox()).y-(p.viewportSize().width<=760?112:104))<3,id)
  const file=dir=>pathToFileURL(path.resolve(dir,'index.html')).href
  await p.goto(file(folder))
  await go('Stories')
  assert.equal(await q('.story').count(),m.stories.length)
  const text=await q('.reading').innerText()
  for(const s of m.stories){
    assert(text.includes(s.body)&&(!s.how||text.includes(s.how)),s.id)
    assert(await at(s.id).isVisible())
  }
  const first=m.stories[0],last=await q('.story').last().getAttribute('data-job')
  if(m.jobs){
    assert.equal(await q('.indexRow').count(),m.jobs.length)
    for(const job of m.jobs){
      const members=m.stories.filter(s=>s.jobId===job.id)
      const anchor=members[0].id
      assert.equal(await focus('stories:'+anchor).locator('span').innerText(),job.title)
      if(members.length>1)assert.equal(await focus('stories:'+anchor).locator('.rowCount').innerText(),String(members.length))
      for(const s of members)assert.equal(await at(s.id).getAttribute('data-job'),anchor)
    }
  }
  assert.equal(await q('.storyLinks:visible').count(),0)
  await at(first.id).locator('h2').click()
  assert.equal(await q('.storyLinks:visible').count(),1)
  assert.equal(await at(first.id).locator('.storyToggle').getAttribute('aria-expanded'),'true')
  if(process.argv[3])await p.screenshot({path:process.argv[3]})
  await at(first.id).locator('.storyToggle').press('Enter')
  assert.equal(await q('.storyLinks:visible').count(),0)
  await focus('stories:'+last).click()
  await near(last)
  assert.equal(await q('.story').count(),m.stories.length)
  await go('Docs');await go('Stories');await near(last)
  await q('.reading').evaluate(el=>el.scrollTop=0)
  await q('[aria-current][data-focus="stories:'+first.id+'"]').waitFor()
  await at(first.id).locator('p:visible').first().click()
  await at(first.id).getByRole('button',{name:/^Business Story/}).last().click()
  const dest=await q('.story h2:focus').getAttribute('id')
  await near(dest.slice(6))
  const linked=at(dest.slice(6))
  assert.equal(await q('.indexRow[aria-current]').getAttribute('data-focus'),'stories:'+await linked.getAttribute('data-job'))
  await linked.locator('.storyToggle').press('Space')
  await linked.getByRole('button',{name:/^Use Case/}).first().click()
  await q('[data-run]').first().waitFor({state:'attached'})
  await p.setViewportSize({width:390,height:844})
  await q('.reading').getByRole('button',{name:/^Human Story/}).first().click()
  await near(first.id)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(m.jobs){
    const sibling=m.stories.find(s=>s.id!==first.id&&s.jobId===first.jobId)
    if(sibling){
      const source=m.cases.find(c=>c.stories.includes(sibling.id)).stories
        .map(id=>m.stories.find(s=>s.id===id)).find(s=>s.kind==='business')
      await at(source.id).locator('.storyToggle').click()
      await at(source.id).getByRole('button',{name:'Human Story · '+sibling.title,exact:true}).click()
      await near(sibling.id)
      assert.equal(await q('.indexRow[aria-current]').getAttribute('data-focus'),'stories:'+first.id)
      assert.equal(await q('.storyLinks:visible').count(),0)
    }
  }
  const shared=structuredClone(m)
  delete shared.jobs
  for(const s of shared.stories){delete s.jobId;s.job=s.id}
  const pair=shared.stories.filter(s=>s.kind==='human')
  pair[1].job=pair[0].job
  pair[2].job=''
  fs.writeFileSync(path.join(tmp,'index.html'),build(shared))
  await p.goto(file(tmp))
  await go('Stories')
  assert.equal(await q('.story').count(),m.stories.length)
  assert.equal(await q('.indexRow').count(),m.stories.length-1)
  assert.equal(await focus('stories:'+first.id).locator('.rowCount').innerText(),'2')
  await focus('stories:'+last).click()
  await near(last)
  if(m.jobs){
    const same=structuredClone(m)
    same.jobs[1].title=same.jobs[0].title
    fs.writeFileSync(path.join(tmp,'index.html'),build(same))
    await p.reload()
    await go('Stories')
    assert.equal(await q('.indexRow').count(),m.jobs.length)
    const second=m.stories.find(s=>s.jobId===same.jobs[1].id)
    await focus('stories:'+second.id).click()
    await near(second.id)
  }
  assert.deepEqual(errors,[])
  console.log('PASS continuous stories, Job groups, direct links, scroll, narrow layout')
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})()
