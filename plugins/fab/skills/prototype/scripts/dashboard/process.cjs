// Structural errors stop assembly. Broken product joins remain inspectable.
function inspectProcess(m){
  if(!m.process)return null
  const {steps,transfers=[]}=m.process
  const check=(ok,message)=>{if(!ok)throw Error('Process: '+message)}
  const key=id=>typeof id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(id)
  const text=s=>typeof s==='string'&&s.trim()
  const by=(list,id)=>list.find(x=>x.id===id)
  const allowed=(item,role)=>item&&(!item.roles?.length||item.roles.includes(role))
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
    else if(role&&!paths.get(s.role).has(screen.id)&&!task?.runs.some(run=>run.start===screen.id&&(!run.role||run.role===s.role)))
      fail('Нет пути к экрану у этой роли')
    if(task?.screens.length&&!task.screens.includes(screen.id))fail('Экран вне Use Case')
    if(!s.action){unknown('Действие пока не указано');continue}
    const matches=screen.actions.filter(a=>a.label===s.action)
    if(!matches.length){fail('Нет действия «'+s.action+'»');continue}
    const permitted=matches.filter(a=>allowed(a,s.role))
    if(!permitted.length){fail('Действие недоступно роли');continue}
    if(permitted.length>1){unknown('Неоднозначное действие');continue}
    const a=permitted[0],r=s.result
    const initial={...m.data,...role?.data,...Object.fromEntries(input)}
    for(const [k,val] of Object.entries(a.when||{})){
      if(input.has(k)&&input.get(k)!==val)fail('Вход не выполняет условие · '+k)
      else if(initial[k]!==val)unknown('Нужно подтвердить условие · '+k)
    }
    for(const k of a.required){
      if(!String(initial[k]??'').trim()&&!screen.components.some(id=>{
        const c=by(m.components,id)
        return (c.key||id)===k&&allowed(c,s.role)&&!c.readOnly&&['field','choice'].includes(c.type)
      }))unknown('Неизвестно, откуда получить · '+k)
    }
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
