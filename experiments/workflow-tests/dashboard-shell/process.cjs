// One synthetic workflow, its deliberately broken copy and independent mutations.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const base='../../../plugins/fab/skills/prototype/scripts/dashboard/'
const {build,validate}=require(base+'build.cjs')
const {inspectProcess}=require(base+'process.cjs')
const roles=['desk','stock','crew']
const pending='Ожидает проверки',checked='Проверено'
const choose={label:'Выбрать комплект',call:'picker'}
const confirm={label:'Передать на склад',to:'sent',set:{order:'Принята'}}
const main=[
  {screen:'request',action:choose.label,target:'list'},
  {screen:'list',action:'Дальше',target:'detail'},
  {screen:'detail',action:'Сохранить',target:'request',expect:{kit:'Свет'}},
  {screen:'request',action:'К проверке',target:'summary'}]
const finish={screen:'summary',action:confirm.label,target:'sent',expect:confirm.set}
const kit={title:'Выбор оборудования',id:'picker',start:'list',result:'Комплект для заявки'}
const step=(id,title,caseId,role,screen,action,needs,output,label,target,expect,state)=>({
  id,title,caseId,role,screen,action,needs,result:{id:output,title:label,screen:target,expect,state}
})
const transfer=(from,to,result,role,kind='assign')=>({from,to,result,role,kind})
const source={
  name:'Прокат оборудования',board:1,id:'rental-map',start:'request',
  roles:roles.map((id,i)=>({id,title:['Менеджер','Кладовщик','Съёмочная группа'][i],start:['request','assemble','receive'][i]})),
  data:{kit:'',note:'',order:'Черновик',receipt:'Не передано'},
  modules:[kit],components:[{id:'note',title:'Примечание',type:'field'}],
  screens:[
    {id:'request',title:'Заявка на прокат',components:['note'],fill:{note:'Утренний выезд'},body:'Комплект · {kit}',roles:['desk'],
      actions:[choose,{label:'К проверке',to:'summary',required:['kit']}]},
    {id:'summary',title:'Проверка заявки',body:'Комплект · {kit}',roles:['desk'],actions:[choose,confirm]},
    {id:'sent',title:'Заявка на складе',body:'Заявка · {order}',roles:['desk']},
    {id:'list',module:'picker',title:'Выбор комплекта',roles:['desk'],actions:[{label:'Дальше',to:'detail'},{label:'Выйти',return:'cancel'}]},
    {id:'detail',module:'picker',title:'Постоянный свет',roles:['desk'],actions:[{label:'Сохранить',set:{kit:'Свет'},return:'save'},{label:'Назад',to:'list'}]},
    {id:'assemble',title:'Сборка комплекта',roles:['stock'],body:'Заявка · {order}',actions:[{label:'Собрать',when:{order:'Принята'},set:{kit:'Свет'},to:'ready'}]},
    {id:'ready',title:'Выдача комплекта',roles:['stock'],body:'Подготовлен · {kit}',actions:[{label:'Выдать',when:{kit:'Свет'},set:{receipt:pending},to:'issued'}]},
    {id:'issued',title:'У получателя',roles:['stock'],body:'Получение · {receipt}'},
    {id:'receive',title:'Приёмка на площадке',roles:['crew'],body:'Получение · {receipt}',actions:[{label:'Проверить комплект',when:{receipt:pending},set:{receipt:checked}}],
      states:[{title:pending,data:{receipt:pending}},{title:checked,data:{receipt:checked}}]}
  ],
  cases:[
    {id:'book',title:'Заявить комплект',roles:['desk'],screens:['request','summary','sent','list','detail'],runs:[
      {title:'Обычная заявка',role:'desk',start:'request',steps:[...main,finish]},
      {title:'Перепроверить выбор',role:'desk',start:'request',steps:[...main,
        {screen:'summary',action:choose.label,target:'list'},{screen:'list',action:'Выйти',target:'summary'},finish]}]},
    {id:'supply',title:'Подготовить и выдать',roles:['stock'],screens:['assemble','ready','issued']},
    {id:'accept',title:'Сверить при получении',roles:['crew'],screens:['receive']}
  ],
  process:{steps:[
    step('order','Передать заявку','book','desk','summary',confirm.label,[],'ticket','Заявка принята','sent',confirm.set),
    step('pick','Собрать свет','supply','stock','assemble','Собрать',['ticket'],'kit','Комплект собран','ready',{kit:'Свет'}),
    step('issue','Выдать оборудование','supply','stock','ready','Выдать',['kit'],'pending','Передано на проверку','issued',{receipt:pending}),
    step('accept','Сверить комплект','accept','crew','receive','Проверить комплект',['pending'],'proof','Получение проверено','receive',{receipt:checked},checked)
  ],transfers:[transfer('order','pick','ticket','stock'),transfer('pick','issue','kit','stock','data'),
    {...transfer('issue','accept','pending','crew'),wait:'Приёмка'}]}
}
const mutation=fn=>{const m=structuredClone(source);fn(m.process.steps,m.process.transfers,m);return m}
const audit=m=>inspectProcess(validate(structuredClone(m)))
const bad=mutation(s=>s[3].result.state=pending)
const original=audit(source)
assert.deepEqual(original.issues,[])
assert.deepEqual(audit(mutation((s,t,m)=>{s.reverse();m.screens.reverse();m.screens[0].position=[21,135]})),original)
const rejects=(fn,pattern,level='blocked')=>{
 const problems=audit(mutation(fn)).issues
 assert(problems.some(x=>x.level===level&&pattern.test(x.message)),JSON.stringify(problems))
}
rejects(s=>s[3].result.state=pending,/не подтверждает результат/)
rejects(s=>s[3].result.screen='issued',/другой экран/)
rejects((s,t)=>t[0].role='crew',/Другая роль/)
rejects((s,t)=>t.pop(),/Нет передачи/)
rejects((s,t)=>t[1].from='issue',/Источник не выдаёт/)
rejects((s,t,m)=>m.screens.at(-1).actions=[],/Нет действия/)
rejects((s,t,m)=>m.screens.at(-1).actions[0].roles=['stock'],/недоступно роли/)
rejects((s,t,m)=>m.screens[0].actions[1].roles=['stock'],/Нет пути/)
rejects((s,t,m)=>m.screens.at(-1).actions[0].when={receipt:'Другое'},/не выполняет/)
rejects((s,t,m)=>m.screens.at(-1).actions[0].when={network:true},/подтвердить условие/,'open')
rejects((s,t,m)=>m.screens.at(-1).actions[0].set={receipt:pending},/не даёт результат/)
rejects((s,t)=>{s[0].needs=['proof'];t.push(transfer('accept','order','proof','desk'))},/замкнутой/)
rejects(s=>delete s[1].screen,/привязки/,'open')
assert.equal(audit(bad).issues.length,1)
if(process.argv[2]){
 const dir=process.argv[2]
 for(const [name,model] of [['index',source],['mismatch',bad]]){
  fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(model,null,2))
  fs.writeFileSync(path.join(dir,name+'.html'),build(structuredClone(model)))
 }
}
console.log('PASS process order, joins, waits, actor, action, state and partial data')
