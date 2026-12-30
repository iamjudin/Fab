// Extend the reviewed studio revision. The slot inventory and bookings are synthetic.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const builder=path.resolve(__dirname,'../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const folder=process.argv[3]
const m=JSON.parse(fs.readFileSync(process.argv[2]))
const first='10:00–12:00',late='14:00–16:00'
const step=(screen,action,target,expect,body)=>({screen,action,target,expect,body})
const enter=from=>step(from,from==='form'?'Выбрать время':'Изменить время','time')
const pick=(time,to)=>step('time','Применить',to,{time},'Выбери '+time+' и нажми «Применить»')
const check=step('form','Проверить бронь','review')
const confirm=time=>step('review','Подтвердить','done',{time,status:'Подтверждена'})
const run={title:'Забронировать на утро',start:'form',body:'Заполни имя и контакт для связи. Выбери утреннее время.',
  steps:[enter('form'),pick(first,'form'),check,confirm(first)],result:'Утренняя бронь подтверждена.',exceptions:'Без имени, контакта или времени перейти к проверке нельзя.'}
m.cases=[{id:'booking',title:'Забронировать стол',stories:['slot'],body:'Получить подтверждение до поездки в мастерскую.',
  preconditions:'На завтра есть свободные места.',screens:['form','time','review','done'],runs:[run,
    {...run,title:'Поменять время до подтверждения',body:'Сначала выбери утро. На проверке замени утренний интервал дневным.',
      steps:[enter('form'),pick(first,'form'),check,enter('review'),pick(late,'review'),confirm(late)],result:'Подтверждена только дневная бронь.'}],
  planned:[{title:'Перенести подтверждённую бронь',reason:'Нужно согласовать срок переноса. См. вопрос 2 во вводных.'}]}]
m.modules=[{id:'interval',title:'Выбор времени',start:'time',result:'Выбранное время или возврат без изменений'}]
m.components=[
  {id:'name',type:'field',title:'Имя',placeholder:'Как к тебе обращаться'},
  {id:'contact',type:'field',title:'Электронная почта',placeholder:'name@example.com'},
  {id:'time',type:'choice',title:'Свободные часы',options:[first,late]}]
m.labels={time:'Время',status:'Бронь'}
m.data={status:'Черновик',time:'',name:'',contact:''}
const fill={name:'Маша',contact:'studio@example.com'}
const empty={name:'',contact:'',time:''}
m.screens=[
  {id:'form',title:'Стол в мастерской',body:'Завтра · 2 часа  {time}',fill,components:['name','contact'],
    actions:[{label:'Выбрать время',call:'interval',secondary:true},{label:'Проверить бронь',to:'review',required:['name','contact','time'],error:'Укажи имя, почту и время брони.'}],
    states:[{title:'Пустая форма',data:empty},{title:'Заполнено',data:{...fill,time:first}},
      {title:'Длинное имя',data:{...fill,name:'Александра Константиновна Смирнова-Воронцова',time:late}},
      {title:'Нет свободных мест',body:'Все столы на завтра заняты.',hideControls:true,disabled:true,data:empty}]},
  {id:'time',title:'Время на завтра',module:'interval',components:['time'],fill:{time:first},
    states:[{title:'Без выбора',data:{time:''}},{title:'Вторая смена',data:{time:late}}],
    actions:[{label:'Применить',return:'save',required:['time'],error:'Выбери время.'},{label:'Отменить',return:'cancel',secondary:true}]},
  {id:'review',title:'Проверь бронь',body:'Завтра · {time}\n{name}\n{contact}',
    states:[{title:'Нет связи',body:'Проверь подключение. Данные сохранены в черновике.',disabled:true}],
    actions:[{label:'Изменить время',call:'interval',secondary:true},{label:'Подтвердить',set:{status:'Подтверждена'},to:'done',required:['name','contact','time']},{label:'Назад',to:'form',secondary:true}]},
  {id:'done',title:'Стол забронирован',body:'{name}, ждём тебя завтра. Время брони: {time}.\nКонтакт для связи: {contact}',
    stateNote:'One local confirmation with the selected time. No external delivery.'}]
m.docs.push({id:'limits',topic:'scope',title:'Границы версии',versions:[{title:'v1',body:'Проверяем выбор времени и подтверждение одной брони. Два интервала на завтра приведены для примера. Оплата, отправка писем и перенос после подтверждения пока не реализованы.',stories:['slot']}]})
m.log.push({id:'booking-preview',date:'2026-12-29',kind:'change',title:'Добавили проверку бронирования',body:'Два пути от выбора времени до подтверждения.',cases:['booking'],docs:['limits']})
const model=path.join(folder,'model.json')
fs.writeFileSync(model,JSON.stringify(m,null,2))
execFileSync(process.execPath,[builder,model,folder],{stdio:'inherit'})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1191,height:854}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(2000)
  const q=s=>p.locator(s),focus=k=>q('[data-focus="'+k+'"]')
  const go=k=>focus('view:'+k).click()
  const tap=t=>q('.phone').getByRole('button',{name:t,exact:true}).click()
  const field=k=>q('.phone [data-key="'+k+'"]')
  const fillButton=focus('fill')
  const preset=i=>focus('state:'+i).click()
  const back=()=>focus('state:restore').click()
  const shot=name=>p.screenshot({path:path.join(folder,name+'.png')})
  await p.goto(pathToFileURL(path.resolve(folder,'index.html')).href)
  await go('Stories');await q('.storyToggle').click()
  await q('.reading').getByRole('button',{name:'Use Case · Забронировать стол',exact:true}).click()
  assert.equal(await q('[data-run]').count(),2)
  assert.equal(await q('.disclosure').count(),3)
  await shot('routes')
  await q('.reading summary').nth(1).click()
  await q('[data-run="1"]').click()
  assert.equal(await q('.previousScreen').count(),0)
  await tap('Проверить бронь')
  assert.equal(await q('.phone [role=alert]').count(),1)
  await field('name').fill('Лена');await fillButton.click()
  assert.equal(await field('name').inputValue(),'Лена')
  assert.equal(await field('contact').inputValue(),fill.contact)
  assert.equal(await fillButton.count(),0)
  await tap('Выбрать время');await tap(first);await tap('Применить')
  assert.match(await q('.previousScreen').innerText(),/Время на завтра/)
  assert.match(await q('.right').innerText(),/3\/6/)
  await preset(3);assert.equal(await fillButton.count(),0)
  assert.equal(await q('.phone input').count(),0)
  await preset(0);await fillButton.click()
  await tap('Выбрать время');await tap(late);await tap('Применить')
  await tap('Проверить бронь');await tap('Подтвердить')
  await p.reload();await back()
  assert.equal(await field('name').inputValue(),'Лена')
  assert.match(await q('.right').innerText(),/3\/6/)
  await tap('Проверить бронь');await tap('Изменить время')
  await preset(1);await tap('Применить')
  await go('Map');await go('Screen');await back()
  assert.match(await q('.phone h1').innerText(),/Время на завтра/)
  await tap(late);await tap('Применить')
  assert.match(await q('.phone h1').innerText(),/Проверь бронь/)
  await tap('Подтвердить')
  assert.match(await q('.right').innerText(),/Готово/)
  assert.equal(await q('.statePanel').count(),0)
  await focus('reset').click();await shot('session')
  await tap('Выбрать время');await tap(late);await tap('Отменить')
  assert.match(await q('.right').innerText(),/Шаг не подтверждён/)
  await go('Use Cases');await q('.reading summary').first().click();await q('[data-run="0"]').click()
  await fillButton.click();await tap('Выбрать время');await fillButton.click()
  await tap('Применить');await tap('Проверить бронь');await tap('Подтвердить')
  assert.match(await q('.right').innerText(),/Готово/)
  await q('.runName button').click()
  assert.equal(await field('name').inputValue(),'')
  await p.setViewportSize({width:390,height:844})
  await field('name').fill('Аня');await preset(1);await back()
  assert.equal(await field('name').inputValue(),'Аня')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  // Check a separate product with two roles, a read-only control and a hidden preset.
  const desk=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dashboard-beta47/desk.json')))
  Object.assign(desk,{board:1,id:'parcel',docs:[],log:[]})
  const queue=desk.screens[0]
  queue.fill={note:'At reception'}
  queue.states[1].roles=['guest']
  desk.components.push({id:'code',title:'Code',type:'field',readOnly:true})
  queue.components.push('code')
  const other=path.join(folder,'transfer')
  fs.mkdirSync(other)
  const input=path.join(other,'model.json')
  fs.writeFileSync(input,JSON.stringify(desk))
  execFileSync(process.execPath,[builder,input,other])
  await p.goto(pathToFileURL(path.resolve(other,'index.html')).href)
  await go('Screen')
  assert.equal(await focus('state:1').count(),0)
  assert(await field('code').isDisabled())
  await fillButton.click()
  assert.equal(await field('note').inputValue(),'At reception')
  assert.equal(await field('code').inputValue(),'')
  await focus('role:guest').click()
  assert.equal(await fillButton.count(),0)
  await p.reload();await focus('role:clerk').click()
  assert.equal(await field('note').inputValue(),'At reception')
  assert.deepEqual(errors,[])
  console.log('PASS two routes, fill, caller, cancel, state isolation, reload, narrow')
 }finally{await b.close()}
})()
