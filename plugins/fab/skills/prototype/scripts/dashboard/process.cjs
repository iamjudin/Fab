// Structural errors stop assembly. Broken product joins remain inspectable.
function inspectProcess(m,traces){
  if(!m.process)return null
  const {steps,transfers=[]}=m.process
  traces??=require('./routes.cjs').routes(m)
  const controls=require('./library.cjs').controlIndex(m)
  const check=(ok,message)=>{if(!ok)throw Error('Process: '+message)}
  const key=id=>typeof id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(id)
  const text=s=>typeof s==='string'&&s.trim()
  const by=(list,id)=>list.find(x=>x.id===id)
  const allowed=(item,role)=>item&&(!item.roles?.length||item.roles.includes(role))
  const editable=(screen,role,key)=>screen.components.some(id=>{
    const c=controls.get(id)
    return (c.key||id)===key&&allowed(c,role)&&!c.readOnly&&['field','choice','toggle'].includes(c.type)
  })
  // Structural reachability only. An edge does not prove its guard can be satisfied.
  function reachable(role){
    const seen=new Set([role.start])
    for(const s of m.screens)if(s.tab&&!s.module&&allowed(s,role.id))seen.add(s.id)
    for(const id of seen){
      for(const a of by(m.screens,id)?.actions||[]){
        const target=a.call?by(m.modules,a.call).start:a.to
        if(target&&allowed(a,role.id)&&allowed(by(m.screens,target),role.id))seen.add(target)
      }
    }
    return seen
  }
  const paths=new Map(m.roles.map(r=>[r.id,reachable(r)]))
  const issues=[],owners=new Map(),edges=[],needs=new Map()
  const add=(step,message,level='blocked')=>issues.push({step,message,level})
  check(Array.isArray(steps)&&Array.isArray(transfers),'expected steps and transfers')
  for(const s of steps){
    check(key(s.id)&&!needs.has(s.id)&&text(s.title),'invalid or duplicate step '+s.id)
    check(Array.isArray(s.needs??[])&&(s.needs??[]).every(key),'invalid inputs '+s.id)
    needs.set(s.id,new Set())
    const r=s.result
    if(!r)continue
    check(key(r.id)&&text(r.title)&&!owners.has(r.id),'invalid or duplicate outcome '+r.id)
    owners.set(r.id,s)
    if(r.expect!==undefined)check(r.expect&&typeof r.expect==='object'&&!Array.isArray(r.expect)
      &&Object.values(r.expect).every(x=>['string','number','boolean'].includes(typeof x)),'invalid expected state '+s.id)
  }
  for(const t of transfers){
    check(t&&key(t.from)&&key(t.to)&&key(t.result)&&['data','assign'].includes(t.kind),'invalid transfer')
    const src=by(steps,t.from),dst=by(steps,t.to)
    if(!src||!dst){add(dst?.id||src?.id,'Не найден этап передачи '+t.from+' → '+t.to);continue}
    const problem=message=>add(dst.id,src.title+' → '+dst.title+' · '+message)
    if(owners.get(t.result)!==src){problem('Источник не выдаёт результат '+t.result);continue}
    if(!(dst.needs||[]).includes(t.result)){problem('Получатель не ожидает этот результат');continue}
    if(t.role!==dst.role){problem('Другая роль получателя');continue}
    if(edges.some(e=>e.to===t.to&&e.result===t.result)){problem('Повторная передача');continue}
    if(t.wait!==undefined)check(text(t.wait),'missing wait condition')
    edges.push(t)
    needs.get(dst.id).add(src.id)
  }
  const handoffs=[]
  for(const s of steps){
    const fail=msg=>add(s.id,msg),unknown=msg=>add(s.id,msg,'open')
    const task=by(m.cases,s.caseId),role=by(m.roles,s.role)
    const input=new Map()
    for(const result of s.needs||[]){
      const source=owners.get(result)
      if(!source){fail('Нет источника результата '+result);continue}
      if(!edges.some(t=>t.to===s.id&&t.result===result)){
        fail('Нет передачи от «'+source.title+'» · '+source.result.title);continue
      }
      for(const [k,val] of Object.entries(source.result.expect||{})){
        if(input.has(k)&&input.get(k)!==val)fail('Входные условия противоречат друг другу · '+k)
        input.set(k,val)
      }
    }
    if(!role)fail('Неизвестная роль')
    if(!task)fail('Нет связанного Use Case')
    else if(!allowed(task,s.role))fail('Роли недоступен Use Case')
    const screen=by(m.screens,s.screen)
    if(!screen){s.screen?fail('Экран не найден'):unknown('Нет привязки к экрану');continue}
    if(!allowed(screen,s.role))fail('Экран недоступен роли')
    else if(role&&!paths.get(s.role).has(screen.id)&&!traces.some(t=>
      t.caseId===s.caseId&&t.role===s.role&&!t.issue&&
      (task.runs[t.i].start===screen.id||t.targets.includes(screen.id))))
      fail('Нет пути к экрану у этой роли')
    if(task?.screens.length&&!task.screens.includes(screen.id))fail('Экран вне Use Case')
    if(!s.action){unknown('Действие пока не указано');continue}
    const matches=screen.actions.filter(a=>a.label===s.action)
    if(!matches.length){fail('Нет действия «'+s.action+'»');continue}
    const permitted=matches.filter(a=>allowed(a,s.role))
    if(!permitted.length){fail('Действие недоступно роли');continue}
    if(permitted.length>1){unknown('Неоднозначное действие');continue}
    const a=permitted[0],r=s.result
    if(role&&allowed(screen,s.role)&&!a.call&&!a.return)
      handoffs.push({s,screen,a,input,role})
    const initial={...m.data,...role?.data,...Object.fromEntries(input)}
    for(const [k,val] of Object.entries(a.when||{})){
      if(input.has(k)&&input.get(k)!==val)fail('Вход не выполняет условие · '+k)
      else if(initial[k]!==val)unknown('Нужно подтвердить условие · '+k)
    }
    for(const k of a.required){
      if(!String(initial[k]??'').trim()&&!editable(screen,s.role,k))unknown('Неизвестно, откуда получить · '+k)
    }
    // A screen can be shared by unrelated cases. When runs exist, also
    // verify the action in a feasible run for this exact actor and case.
    if(task&&(!task.screens.length||task.runs.length)&&!traces.some(t=>
      t.caseId===task.id&&t.role===s.role&&!t.issue&&task.runs[t.i].steps.some(step=>
        step.screen===s.screen&&step.action===s.action)))
      unknown('Действие не связано со сценарием Use Case «'+task.title+'» для этой роли')
    if(!r){unknown('Результат не описан');continue}
    if(a.return||a.call){unknown('Требуется проверка маршрута модуля с вызвавшим экраном');continue}
    const target=by(m.screens,a.to||screen.id)
    if(!allowed(target,s.role))fail('Экран результата недоступен роли')
    if(!r.screen)unknown('Нет экрана результата')
    else if(target.id!==r.screen)fail('Действие ведёт на другой экран')
    const expected=Object.entries(r.expect||{})
    if(!expected.length)unknown('Нет критерия результата')
    else if(expected.every(([k])=>input.has(k)&&!Object.hasOwn(a.set||{},k)))
      unknown('Входные данные не подтверждают выполнение действия')
    for(const [k,val] of expected){
      if(Object.hasOwn(a.set||{},k)?a.set[k]!==val:input.has(k)&&input.get(k)!==val)
        fail('Действие не даёт результат «'+r.title+'» · '+k)
      else if(!Object.hasOwn(a.set||{},k)&&!input.has(k))
        unknown('Действие не подтверждает значение · '+k)
    }
    if(r.state){
      const candidates=target.states.filter(x=>x.title===r.state&&allowed(x,s.role))
      if(candidates.length>1){unknown('Неоднозначное состояние результата');continue}
      const state=candidates[0]
      if(!state||!allowed(state,s.role))fail('Состояние результата недоступно')
      else if(expected.some(([k,v])=>state.data?.[k]!==v))fail('Состояние «'+r.state+'» не подтверждает результат «'+r.title+'»')
      else if(expected.some(([k])=>!(state.body??target.body)?.includes('{'+k+'}')))unknown('Проверь видимость результата в состоянии «'+r.state+'»')
    }else if(expected.some(([k])=>!target.body?.includes('{'+k+'}')))unknown('Не указан показ результата на экране')
  }
  // Check explicit counterexamples as well as successful transfers. The same
  // action can accept different inputs on alternative branches of a process.
  for(const {s,screen,a,input,role} of handoffs){
    if(!input.size)continue
    const alternatives=handoffs.filter(h=>h.a===a&&h.role===role)
    for(const state of screen.states){
      if(state.disabled||!allowed(state,role.id))continue
      const conflicts=({input})=>Array.from(input).some(([k,v])=>
        Object.hasOwn(state.data||{},k)&&state.data[k]!==v)
      if(!alternatives.every(conflicts))continue
      const data={...m.data,...role.data,...state.data}
      if(Object.entries(a.when||{}).some(([k,v])=>data[k]!==v))continue
      // A person can supply an ordinary blank input. Keep the conflicting
      // process facts fixed while probing whether the action becomes enabled.
      if(a.required.some(k=>!String(data[k]??'').trim()&&(
        state.hideControls||Object.hasOwn(a.when||{},k)||alternatives.some(h=>h.input.has(k))||
        !editable(screen,role.id,k))))continue
      const row=screen.filter?.items.find(item=>item.action===a.id)
      if(row){
        const k=screen.filter.field
        const fixed=state.hideControls||Object.hasOwn(a.when||{},k)||alternatives.some(h=>h.input.has(k))
        if(fixed&&!require('./routes.cjs').matchesQuery(data[k],data[row.key]))continue
        if(a.required.includes(k)&&!String(data[row.key]??'').trim())continue
      }
      add(s.id,'Проверь действие «'+a.label+'» в состоянии «'+state.title+'» · входные условия передачи не выполнены','open')
    }
  }
  // Dependencies set the order. Repositioning a screen cannot change it.
  const order=[],pending=new Set(steps.map(s=>s.id))
  while(pending.size){
    const ready=[...pending].filter(id=>![...needs.get(id)].some(p=>pending.has(p)))
    if(!ready.length){
      for(const id of pending)add(id,'Зависимость от замкнутой цепочки без начального результата')
      order.push(...pending);break
    }
    for(const id of ready){order.push(id);pending.delete(id)}
  }
  for(const id of order){
    for(const prev of needs.get(id)){
      const upstream=issues.filter(x=>x.step===prev)
      if(upstream.length)add(id,'Зависит от этапа «'+by(steps,prev).title+'»',
        upstream.some(x=>x.level==='blocked')?'blocked':'open')
    }
  }
  return {order,edges,issues}
}
module.exports={inspectProcess}
