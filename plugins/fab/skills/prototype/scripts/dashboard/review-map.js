// The reviewer can inspect another lane. Screen alone owns the live role.
function mapActor(){
  return roleList.find(r=>r.id===v.mapRole)||role
}
function mapAllows(x,r=mapActor()){
  return x&&(!x.roles?.length||x.roles.includes(r.id))
}
function roleChips(selected,onSelect,prefix){
  return roleList.map(r=>btn(r.title,()=>onSelect(r),'control roleChip',selected===r.id,false,focusKey(prefix+r.id))).join('')
}
function scopeMap(r,s,caseId,run){
  delete v.mapPoint
  if(r!==mapActor())delete v.allScreens
  v.mapRole=r.id
  v.mapProcess=false
  v.inside=s?.module
  v.selected=s?.id
  v.mapCase=caseId
  v.mapRun=run
  v.centerMap=true
}
// Derive a preview from declared handoffs only. Never copy a different role's session.
function processPoint(s){
  if(!boardProcess)return
  const steps=m.process.steps
  const actor=mapActor()
  const point=v.mapPoint
  const entries=steps.filter(x=>x.role===actor.id&&x.screen===s.id)
  const selected=steps.find(x=>x.id===point?.step&&x.role===actor.id)
  const outcome=selected&&point.output&&selected.result?.screen===s.id
  const task=outcome||selected?.screen===s.id?selected:entries.length===1?entries[0]:null
  if(!task)return
  const issues=boardProcess.issues.filter(i=>i.step===task.id)
  if(issues.length)return {text:issues.map(i=>i.message).join('\n')}
  const inputs=boardProcess.edges.filter(e=>e.to===task.id).map(e=>steps.find(t=>t.id===e.from).result)
  if(!outcome&&!inputs.length)return
  const state=outcome?s.states.find(st=>st.title===task.result.state&&mapAllows(st)):undefined
  const data=Object.assign({},m.data,actor.data,...inputs.map(x=>x.expect),outcome?task.result.expect:{},state?.data)
  return {state,data,text:(outcome?'После действия':'При получении')+' · '+substitute(state?.body??s.body,data)}
}
function openMapScreen(s){
  const point=processPoint(s)
  if(!point?.data){inspect(s.id);return}
  v.preview={origin:s.id,screen:s.id,stack:[],trail:[],inspection:true,data:point.data,state:point.state}
  v.mode=point.state?s.states.indexOf(point.state):-1
  tab('Screen')
}
function roleSnapshot(s,actor){
  const point=processPoint(s)
  const x={...init(actor),screen:s.id,actor}
  if(point?.data)Object.assign(x,{data:point.data,state:point.state})
  const dialog=document.createElement('dialog')
  dialog.className='roleSnapshot'
  dialog.setAttribute('aria-label','Предпросмотр · '+actor.title)
  const count=buttons.length
  dialog.innerHTML='<div><strong>'+esc(actor.title)+'</strong><button>Закрыть</button></div>'+
    blank(point?.data?point.text:'Предпросмотр · исходные данные роли')+
    '<div inert>'+device(x)+'</div>'
  buttons.length=count
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
}
function routeFocus(){
  const c=m.cases.find(x=>x.id===v.mapCase&&mapAllows(x))
  const pathFor=r=>routeTrace(c,c.runs.indexOf(r),mapActor())
  const visibleRun=r=>!!pathFor(r)&&pathFor(r).issue?.code!=='role'
  const chosen=c?.runs[v.mapRun]
  const run=chosen&&visibleRun(chosen)?chosen:null
  const routes=run&&visibleRun(run)?[run]:c?.runs.filter(visibleRun)||[]
  const nodes=new Set(),pairs=new Set(),returns=[],gaps=[]
  if(c&&!run)for(const id of c.screens)nodes.add(id)
  const key=id=>!v.allScreens&&!v.inside&&screen(id)?.module?'module:'+screen(id).module:id
  const marked=new Map()
  for(const route of routes){
    const path=pathFor(route)
    if(path.issue)gaps.push(route.title+' · '+routeProblem(path.issue))
    for(const [i,t] of route.steps.entries()){
      const source=screen(t.screen)
      const to=path.targets[i]
      nodes.add(t.screen)
      if(to){
        const a=source.actions.find(a=>a.label===t.action&&mapAllows(a))
        nodes.add(to)
        pairs.add(key(t.screen)+'/'+key(to))
        if(a.return)returns.push({s:source,a,t:screen(to)})
      }
      if(run){
        const id=key(t.screen)
        if(!marked.has(id))marked.set(id,[])
        marked.get(id).push(i+1)
      }
    }
  }
  return {c,run,routes,visibleRun,nodes:new Set([...nodes].map(key)),pairs,marked,returns,gaps}
}
function mapBar(process){
  const overview=boardProcess?btn('Процесс',()=>{v.mapProcess=true},'control roleChip',process,false,focusKey('process')):''
  const roles=roleList.length>1||boardProcess?roleChips(process?null:mapActor().id,r=>scopeMap(r,screen(r.start)),'mapRole:'):''
  const option=(value,label,current)=>'<option value="'+esc(value)+'"'+(current?' selected':'')+'>'+esc(label)+'</option>'
  let filters=''
  if(!process){
    const {c,visibleRun}=routeFocus(),cases=m.cases.filter(x=>mapAllows(x))
    if(m.screens.some(s=>s.module&&mapAllows(s))){
      const change=flat=>{
        v.allScreens=flat
        if(!flat)v.inside=screen(v.selected)?.module
        v.centerMap=true
      }
      filters=btn('Навигация',()=>change(false),'control roleChip',!v.allScreens,false,focusKey('diagram:nav'))+
        btn('Все экраны',()=>change(true),'control roleChip',!!v.allScreens,false,focusKey('diagram:all'))
    }
    if(cases.length)filters+='<select aria-label="Задача" data-map-case>'+option('','Архитектура',!c)+
      cases.map(x=>option(x.id,'UC · '+x.title,x===c)).join('')+'</select>'
    if(c?.runs.some(visibleRun))filters+='<select aria-label="Сценарий" data-map-run>'+option('','Все сценарии',v.mapRun==null)+
      c.runs.map((r,i)=>visibleRun(r)?option(i,r.title,i===v.mapRun):'').join('')+'</select>'
  }
  return overview||roles||filters?'<div class="mapBar" role="group" aria-label="Вид карты">'+overview+roles+filters+'</div>':''
}
function bindMapBar(){
  const bar=root.querySelector('.mapBar')
  if(!bar)return
  bar.onchange=e=>{
    const pick=e.target.hasAttribute('data-map-case')
    if(pick)v.mapCase=e.target.value
    v.mapRun=pick||e.target.value===''?null:Number(e.target.value)
    const c=by('cases',v.mapCase)
    const id=c?.runs[v.mapRun]?.start||c?.screens.find(id=>mapAllows(screen(id)))
    scopeMap(mapActor(),screen(id),v.mapCase,v.mapRun)
    render()
    root.querySelector(pick?'[data-map-case]':'[data-map-run]')?.focus()
  }
}
function routePanel({c,run,routes,visibleRun,gaps}){
  if(!c)return ''
  const active=run&&role===mapActor()&&v.run?.caseId===c.id&&v.run.i===v.mapRun
  const status=run&&role===mapActor()&&allowed(c)&&runStatus(c,v.mapRun)
  const start=status?.ok&&!status.problem&&!gaps.length?
    forward(active?'Продолжить':'Начать',()=>active?(restore(),tab('Screen')):launch(c,v.mapRun),{attrs:focusKey('diagram:launch')}):''
  const showStep=(t,i)=>{
    const s=screen(t.screen)
    const ok=mapAllows(s)&&s.actions.some(a=>a.label===t.action&&mapAllows(a)&&(!dest(a)||mapAllows(screen(dest(a)))))
    const label=(i+1)+'. '+s.title+' · '+t.action
    return btn(ok?label:label+' · Нет доступа',()=>scopeMap(mapActor(),s,c.id,v.mapRun),'routeRow',
      active&&v.run.step===i,!ok,focusKey('routeStep:'+i))
  }
  return title(run?'Сценарий':'Use Case')+card('<strong>'+esc(run?.title||c.title)+'</strong>'+gaps.map(blank).join('')+
    (run?body(run.body||c.preconditions)+run.steps.map(showStep).join('')+body(run.result)+start:
      body(c.body)+c.runs.map((r,i)=>visibleRun(r)?btn(r.title,()=>scopeMap(mapActor(),screen(r.start),c.id,i),'chip'):'').join('')+
      c.planned.map(p=>blank((p.deferred?'Отложено · ':'Только описание · ')+p.title+' · '+p.reason)).join('')+(!routes.length?blank('Нет маршрута для этой роли'):''))
    +(allowed(c)?links('cases',[c.id]):''))
}
function processMap(){
  const {order,edges,issues}=boardProcess
  const steps=order.map(id=>m.process.steps.find(s=>s.id===id))
  const lanes=m.roles.filter(r=>steps.some(s=>s.role===r.id))
  const active=steps.find(s=>s.id===v.processPick)||steps.find(s=>issues.some(x=>x.step===s.id))||steps[0]
  const status=s=>issues.some(x=>x.step===s.id&&x.level==='blocked')?'blocked':issues.some(x=>x.step===s.id)?'open':''
  const pick=s=>{v.processPick=s.id;v.centerMap=true}
  const notices=issues.map(x=>{
    const s=steps.find(s=>s.id===x.step)
    return btn((x.level==='blocked'?'Блокер':'Уточнить')+' · '+(s?s.title+' · ':'')+x.message,()=>pick(s),'processIssue '+x.level,false,!s)
  }).join('')
  let cards=title('Проверка связей')+(notices||blank(steps.length?'Противоречий в описанных связях не найдено':'Этапы пока не описаны'))
  if(active){
    const r=by('roles',active.role),c=by('cases',active.caseId),s=screen(active.screen)
    const target=screen(active.result?.screen)
    const jump=(node,label,output=false)=>node&&r&&mapAllows(node,r)?btn(label,()=>{
      scopeMap(r,node,active.caseId)
      v.mapPoint={step:active.id,output}
    },'chip'):''
    cards+=title('Этап')+card(blank(r?.title)+body(active.title)+body(active.action)+
      jump(s,'На карте · '+s?.title)+(c&&allowed(c)?links('cases',[c.id]):''))
    for(const edge of edges.filter(e=>e.to===active.id)){
      const source=steps.find(s=>s.id===edge.from)
      cards+=title(edge.kind==='assign'?'Передача работы':'Доступные данные')+
        card(blank(source.title)+body(source.result.title)+(edge.wait?body('Ожидание · '+edge.wait):''))
    }
    const result=active.result
    if(result)cards+=title('Ожидаемый результат')+card(body(result.title)+blank(result.state)+
      jump(target,'На карте · '+target?.title,true)+
      (r===role&&target&&allowed(target)&&result.state&&!issues.some(i=>i.step===active.id)&&target.states.some(x=>allowed(x)&&x.title===result.state)?
        btn('Предпросмотр состояния',()=>{
          sample(target.id,target.states.findIndex(x=>allowed(x)&&x.title===result.state))
          tab('Screen')
        },'chip'):''))
  }
  const pitch=224,W=Math.max(1,lanes.length)*pitch,H=steps.length*166+64
  const pos=s=>({x:18+Math.max(0,lanes.findIndex(r=>r.id===s.role))*pitch,y:54+steps.indexOf(s)*166})
  const headers=lanes.map((r,i)=>'<div class="lane" style="left:'+i*pitch+'px;width:'+pitch+'px">'+esc(r.title)+'</div>').join('')
  const nodes=steps.map(s=>{
    const {x,y}=pos(s),flag=status(s)
    const note=flag==='blocked'?'Блокер':flag?'Уточнить':by('cases',s.caseId)?.title
    const node=buttonMarkup('<small>'+esc(note)+'</small><strong>'+esc(s.title)+'</strong>',
      ()=>{v.processPick=s.id},'node processNode '+flag,s===active,false,focusKey('process:'+s.id))
    return '<div class="nodeSlot" style="left:'+x+'px;top:'+y+'px;height:96px">'+node+'</div>'
  }).join('')
  let paths='',labels=''
  for(const e of edges){
    const src=steps.find(s=>s.id===e.from),dst=steps.find(s=>s.id===e.to)
    const a=pos(src),b=pos(dst),x=a.x+94,u=b.x+94,y=a.y+96,z=b.y,mid=y+35
    const long=z-y>90||z<y
    const rail=a.x+206
    const d=long?'M'+x+' '+y+' V'+mid+' H'+rail+' V'+(z-22)+' H'+u+' V'+z:
      'M'+x+' '+y+' V'+mid+' H'+u+' V'+z
    paths+=connector(d,e.kind)
    const label=e.wait?'Ожидание · '+e.wait:src.result.title
    labels+='<text x="'+(long?x:(x+u)/2)+'" y="'+mid+'">'+esc(label.length>29?label.slice(0,27)+'…':label)+'</text>'
  }
  const legend=['assign','data'].map((k,i)=>'<span><svg width="32" height="12" aria-hidden="true">'+connector('M0 6H31',k)+'</svg>'+(i?'Данные':'Передача работы')+'</span>').join('')
  return mapBar(true)+mapPlane(':process',W,H,headers+nodes,paths,labels,cards,'','<div class="mapKey">'+legend+'</div>')
}
