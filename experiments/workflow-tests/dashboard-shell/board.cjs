// Local, synthetic Board review. Pass a screenshot path only when recording a milestone.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const builder=path.resolve(__dirname,'../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const {spawnSync}=require('node:child_process')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'fab-board-'))
const output=path.join(dir,'index.html'),source=path.join(dir,'model.json')
function capture(name){
  if(!process.argv[3])return
  const dest=path.join(process.argv[3],name)
  fs.mkdirSync(dest)
  for(const file of [source,output])fs.copyFileSync(file,path.join(dest,path.basename(file)),fs.constants.COPYFILE_EXCL)
}
function assemble(m,fail){
  fs.writeFileSync(source,JSON.stringify(m))
  const before=fs.existsSync(output)&&fs.readFileSync(output,'utf8')
  const r=spawnSync(process.execPath,[builder,source,dir],{encoding:'utf8'})
  if(fail){
    assert.notEqual(r.status,0);assert.match(r.stderr,fail)
    assert.equal(fs.readFileSync(output,'utf8'),before)
  }else assert.equal(r.status,0,r.stderr)
  return r.stdout
}
const first={name:'Мастерская',id:'studio',board:1,
  stories:[{id:'slot',kind:'human',title:'Забронировать стол',body:'Я хочу выбрать удобный день.'}],
  docs:[{id:'brief',topic:'intake',title:'Вводные',versions:[{title:'v1',body:'Мастерская сдаёт рабочие места. Оценка разработки ещё уточняется.',
    sections:[{title:'Задача посетителя',body:'Узнать, когда есть свободный стол, и забронировать его до поездки.'}],
    assumptions:[{body:'Одна бронь на человека.',reason:'Для проверки первого сценария достаточно одного места.'}],
    stories:['slot'],questions:[{number:1,title:'На какой срок можно забронировать стол?',options:['На весь день','На несколько часов'],recommend:2,source:'Бриф мастерской',blocked:'Расчёт доступности',reason:'Если бронировать по часам, за день одним столом смогут воспользоваться несколько человек.',unblock:'Разрешить бронь на несколько часов или только на весь день.',stories:['slot']},
      {number:2,title:'Можно ли перенести бронь?',options:['До начала встречи','До вечера накануне']}]}]}]}
const draft=structuredClone(first)
draft.docs.unshift({id:'goals',topic:'goals',title:'Цели и потребности',versions:[{title:'v1',body:'До поездки знать, что место свободно.',stories:['slot'],questions:[{number:3,title:'Нужно ли напоминание?'}]}]},
  {id:'study',topic:'research',title:'Исследования',versions:[{title:'v1',body:'Проверяем, как посетители выбирают время.',research:[{id:'timing',stage:'started',method:'Интервью',title:'Как выбирают время?',reason:'От этого зависит шаг расписания.',evidence:'Примеры последних визитов.',blocked:'Шаг расписания',unblock:'Получить примеры.'}]}]})
// Synthetic history for exercising day groups, links and filters.
draft.log=[
  [25,'change','Добавили бриф мастерской','Собрали условия аренды и вопросы о бронировании.','brief'],
  [25,'feedback','Уточнили задачу посетителя','До поездки важно знать, будет ли свободен стол.','goals'],
  [25,'decision','Выделили бронирование в отдельную задачу','Первым проверяем выбор времени и места.','goals'],
  [26,'change','Связали цель с историей посетителя','Из документа о целях можно перейти к бронированию.','goals'],
  [26,'feedback','Получили замечание о переносе','Посетителям важно поменять время, если планы изменились.','brief'],
  [27,'decision','Разделили срок брони и шаг расписания','Срок выбирает мастерская. Для шага расписания изучаем визиты.','study'],
  [27,'change','Добавили план интервью','Соберём примеры последних визитов и длительности работы.','study'],
  [28,'change','Начали интервью','До получения примеров шаг расписания остаётся открытым.','study'],
  [28,'feedback','Получили комментарий о напоминаниях','Посетители планируют поездку заранее. Предложили напоминать о брони.','goals'],
  [28,'decision','Отделили оценку разработки от требований','Продолжаем разбирать сценарий, пока уточняется стоимость.','brief']
].map(([day,kind,title,body,doc],i)=>({id:'event-'+i,date:'2026-12-'+day,kind,title,body,docs:[doc]}))
const next=structuredClone(draft)
const versions=next.docs[2].versions
versions.unshift({...structuredClone(versions[0]),title:'v2',body:'Бронь на несколько часов.',questions:versions[0].questions.slice(1)})
next.log=[...next.log,{id:'hours',date:'2026-12-29',kind:'decision',title:'Срок брони',resolves:1,body:'Бронь на несколько часов.',docs:['brief'],stories:['slot']}]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1191,height:854}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(2000)
  const q=s=>p.locator(s),focus=k=>q('[data-focus="'+k+'"]')
  assemble(first)
  await p.goto(pathToFileURL(output).href)
  await focus('history').click()
  assert.match(await q('dialog').innerText(),/Здесь пока нет событий/)
  await p.keyboard.press('Escape')
  assert.equal(await q('.indexRow').count(),1)
  assert.match(assemble(draft),/"questions":{"blocked":1,"open":2}/)
  await p.reload()
  capture('before')
  assert.equal(await q('.indexRow').count(),3)
  await q('summary').first().click()
  assert.equal(await q('.issue details[open]').count(),1)
  assert.deepEqual(await q('.issue dt').allTextContents(),['Почему рекомендуем','Что нужно решить','Источник','Связанные истории'])
  const scroll=await q('.reading').evaluate(el=>{el.scrollTop=70;return el.scrollTop})
  await focus('history').click()
  assert.equal(await q('dialog .disclosure').count(),10)
  assert.equal(await q('dialog .card').count(),4)
  await focus('filter:feedback').click()
  assert.equal(await q('dialog .disclosure').count(),3)
  await focus('filter:all').click()
  assert(await q('.historyDays').evaluate(el=>{el.scrollTop=100;return el.scrollTop>0}))
  await p.keyboard.press('Escape')
  assert(await focus('history').evaluate(el=>document.activeElement===el))
  assert.equal(await q('.reading').evaluate(el=>el.scrollTop),scroll)
  assert.equal(await q('.issue details[open]').count(),1)
  await q('.reading').evaluate(el=>el.scrollTop=0)
  if(process.argv[2])await p.screenshot({path:process.argv[2]})
  await focus('export').click()
  const check=q('dialog fieldset>label input')
  assert.equal(await check.count(),3)
  await check.first().uncheck()
  assert(await q('legend input').first().evaluate(e=>e.indeterminate))
  await q('legend input').first().check()
  for(const el of await q('legend input').all())await el.uncheck()
  assert(await q('dialog button').last().isDisabled())
  await check.first().check()
  const download=p.waitForEvent('download')
  await q('dialog button').last().click()
  const md=fs.readFileSync(await (await download).path(),'utf8')
  assert.match(md,/1.2 На несколько часов/);assert.doesNotMatch(md,/перенести|напоминание/)
  assemble({...next,log:[]},/Missing decision/)
  assemble(next,/Review affected story/)
  next.stories[0].body='Я хочу выбрать несколько часов до поездки.'
  assemble(next);assemble(next)
  capture('after')
  await p.reload()
  assert.match(await focus('export').innerText(),/2/)
  assert.equal(await q('.issue').count(),1)
  await focus('version:brief:1').click()
  assert.equal(await q('.issue').count(),0)
  await focus('history').click()
  assert.equal(await q('dialog .disclosure').count(),11)
  await focus('filter:change').click()
  assert.equal(await q('dialog .disclosure').count(),4)
  await focus('filter:decision').click()
  assert.equal(await q('dialog .disclosure').count(),4)
  await q('dialog summary').first().click()
  assert.match(await q('dialog').innerText(),/На какой срок/)
  if(process.argv[4])await p.screenshot({path:process.argv[4]})
  await p.getByRole('button',{name:'Закрыть историю'}).click()
  assert.equal(await q('dialog').count(),0)
  assert.match(await q('.reading').innerText(),/Оценка разработки/)
  await focus('version:brief:0').click()
  assert.equal(await q('.reading .linkType').innerText(),'HS')
  await q('.reading .chip').click()
  assert.match(await q('.reading').innerText(),/выбрать несколько часов/)
  await q('.storyToggle').click()
  assert.equal(await q('.reading .linkType').first().innerText(),'DOC')
  await q('.reading .chip').first().click()
  await p.setViewportSize({width:390,height:844})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await focus('history').click()
  assert(await q('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
  assert.equal(await q('dialog .historyFilters .linkType').count(),0)
  await q('dialog .expanded').getByRole('button',{name:'Human Story · Забронировать стол'}).click()
  assert.equal(await q('dialog').count(),0)
  assert.match(await q('.reading').innerText(),/выбрать несколько часов/)
  const bad=structuredClone(next)
  bad.docs[2].versions.pop()
  assemble(bad,/Missing question history/)
  const rewrite=structuredClone(next)
  rewrite.docs[2].versions[1].body='Changed archive'
  assemble(rewrite,/Preserve versions/)
  const lost=structuredClone(next)
  const study=lost.docs[1].versions
  study.unshift({...study[0],title:'v2',research:[]})
  assemble(lost,/Missing research/)
  const reopened=structuredClone(next)
  const history=reopened.docs[2].versions
  history.unshift({...history[1],title:'v3'})
  assert.match(assemble(reopened),/"questions":{"blocked":1,"open":2}/)
  await p.reload()
  assert.match(await focus('export').innerText(),/3/)

  const live={...reopened,components:[{id:'text',title:'Note',type:'field'}],
    screens:[{id:'home',title:'Draft',components:['text']}]}
  assemble(live)
  await p.reload()
  await focus('view:Screen').click()
  await q('.phone input').fill('keep this draft')
  await focus('history').click()
  await focus('filter:all').click()
  await p.keyboard.press('Escape')
  assert.equal(await q('.phone input').inputValue(),'keep this draft')
  assert.deepEqual(errors,[])
  console.log('Board review passed')
 }finally{await b.close();fs.rmSync(dir,{recursive:true,force:true})}
})()
