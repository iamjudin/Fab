const m=JSON.parse(document.querySelector('#model').textContent)
document.title=m.name+' · Fab'
const root=document.querySelector('#root')
const tabs=['Log','Docs','Stories','Use Cases','Map','Screen','Library']
const groups={screens:'Screen',cases:'Use Cases',stories:'Stories',docs:'Docs',components:'Library'}
const by=(kind,id)=>m[kind].find(x=>x.id===id)
const screen=id=>by('screens',id)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const buttons=[]
function btn(label,fn,cls='',active=false,disabled=false,attrs='') {
  const i=buttons.push(fn)-1
  return `<button class="${cls}" data-n="${i}" ${disabled?'disabled':''} ${active?'aria-pressed="true"':''} ${attrs}>${esc(label)}</button>`
}
const title=x=>'<h3>'+esc(x)+'</h3>'
const body=x=>x?'<p>'+esc(x)+'</p>':''
const blank=x=>'<p class="quiet">'+esc(x)+'</p>'
const card=x=>'<section class="card">'+x+'</section>'
const links=(kind,items=[])=>items.map(id=>btn(by(kind,id).title,()=>select(kind,id),'chip')).join('')
const roleList=m.roles.length?m.roles:[{id:'default',title:'Default'}]
const init=role=>({screen:role.start||m.start,data:{...m.data,...role.data},stack:[],trail:[]})
function fresh(role) {
  return {live:init(role),run:null,preview:null,mode:-1,pick:{},versions:{},samples:{},pan:{},open:{},tab:m.log.length?'Log':m.docs.length?'Docs':m.stories.length?'Stories':m.cases.length?'Use Cases':m.screens.length?'Screen':'Library'}
}
const key='fab.dashboard.1:'+location.pathname+':'+revision
let stored={},memoryOnly=false
try {stored=JSON.parse(sessionStorage.getItem(key))||{}}catch{memoryOnly=true}
let role=roleList.find(r=>r.id===stored.role)||roleList[0]
const sessions=stored.sessions||{}
let v=sessions[role.id]||fresh(role)
function persist(){
  sessions[role.id]=v
  try{sessionStorage.setItem(key,JSON.stringify({role:role.id,sessions}))}catch{memoryOnly=true}
}
const current=()=>v.preview||v.run||v.live
const allowed=x=>!x.roles?.length||x.roles.includes(role.id)
const home=()=>role.start||m.start
const visible=s=>s && allowed(s)
const dest=a=>a.call?by('modules',a.call).start:a.to
const permitted=a=>allowed(a)&&(!dest(a)||visible(screen(dest(a))))
const can=(a,data)=>Object.entries(a.when||{}).every(([k,x])=>data[k]===x)
function tab(name){v.tab=name}
function select(kind,id) {
  if(kind==='screens'){inspect(id);return}
  v.pick[kind]=id;tab(groups[kind])
}
function inspect(id) {
  if(!visible(screen(id)))return
  if(v.tab==='Library'&&!v.fromLibrary)v.fromLibrary={preview:structuredClone(v.preview),mode:v.mode}
  const base=v.run||v.live
  if(current().screen!==id) {
    v.preview={origin:id,screen:id,data:{...base.data},stack:[],trail:[],inspection:true}
    v.mode=-1
  }
  tab('Screen')
}
function restore(){v.preview=null;v.mode=-1}
function launch(u,i){
  delete v.fromLibrary
  const run=u.runs[i]
  restore()
  v.run={...init(role),screen:run.start,data:{...m.data,...role.data,...run.data},caseId:u.id,i,step:0}
  tab('Screen')
}
function stepInfo(){
  if(!v.run)return
  return by('cases',v.run.caseId).runs[v.run.i]
}
function reset(){
  delete v.fromLibrary
  if(v.preview) {
    const id=v.preview.origin||v.preview.screen
    if(v.mode>=0) sample(id,v.mode)
    else {restore();inspect(id)}
  }else if(v.run)launch(by('cases',v.run.caseId),v.run.i)
  else v.live=init(role)
}
function sample(id,index) {
  const original=v.preview?.base||v.preview||v.run||v.live
  const base={...original,base:undefined,screen:id}
  const state=screen(id).states[index]
  v.mode=index
  v.preview={...base,base,origin:id,data:{...base.data,...state.data},stack:structuredClone(base.stack),trail:base.trail.slice(),state}
}
function act(a){
  delete v.fromLibrary
  const x=current(),before=x.screen
  if(!permitted(a)||!can(a,x.data))return
  const missing=a.required.filter(k=>!String(x.data[k]??'').trim())
  if(missing.length){x.error=a.error||'Заполни обязательные поля';x.invalid=missing[0];return}
  if(a.return&&!x.stack.length)return
  delete x.error;delete x.invalid;delete x.state
  if(a.call)x.stack.push({caller:x.screen,scroll:x.scroll||0,data:{...x.data},trail:x.trail.slice(),action:a.label})
  Object.assign(x.data,a.set)
  if(a.return){
    const parent=x.stack.pop()
    if(a.return==='cancel')x.data=parent.data
    x.scroll=parent.scroll;x.trail=parent.trail;x.screen=parent.caller;x.focus=parent.action
  }else if(dest(a)){
    x.trail.push(before);x.screen=dest(a)
  }
  if(a.message)x.message=a.message
  else delete x.message
  if(x===v.run){
    const step=stepInfo().steps[x.step]
    if(step&&step.screen===before&&step.action===a.label)x.step++
  }
  if(!a.return)x.scroll=0
}
function pair(label,groups,detail){
  return '<div class="docsView"><aside class="docIndex">'+groups.map(([group,rows])=>title(group)+rows.join('')).join('')+
    '</aside><div class="reading">'+(detail||card(blank(label)))+'</div></div>'
}
function log(){
  const filters=[['all','Все события'],['change','Изменения'],['feedback','Собранные правки'],['decision','Решения'],['review','На ревью'],['question','Открытые вопросы'],['conflict','Конфликты']]
  const key=v.pick.log||'all'
  const matches=k=>m.log.filter(l=>k==='all'||(k==='question'?l.kind==='question'&&!l.closed:l.kind===k||l.status===k))
  const rows=filters.map(([k,t])=>btn(t,()=>v.pick.log=k,'side',key===k,false,'data-count="'+matches(k).length+'"'))
  const days=new Map()
  for(const l of matches(key).sort((a,b)=>b.date.localeCompare(a.date))){
    if(!days.has(l.date))days.set(l.date,[])
    const open=v.open[l.id]
    const sub=Object.keys(groups).map(k=>links(k,l[k])).join('')
    days.get(l.date).push('<div class="event">'+btn(l.title,()=>v.open[l.id]=!open,'fold',!!open,false,
      'aria-expanded="'+!!open+'" data-status="'+esc(l.tag||({review:'На ревью',conflict:'Конфликт'}[l.status]||l.status))+'"')+
      (open?'<article>'+body(l.body)+body(l.reason)+blank(l.source||'')+sub+'</article>':'')+'</div>')
  }
  const dated=[...days].map(([day,entries])=>card('<h4>'+new Date(day+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'})+'</h4>'+entries.join(''))).join('')
  return pair('Здесь пока нет событий',[['Журнал',rows.slice(0,4)],['Требуют внимания',rows.slice(4)]],dated)
}
function reader(kind){
  const all=m[kind].filter(allowed)
  const item=all.find(x=>x.id===v.pick[kind])||all[0]
  const groups=new Map()
  for(const x of all){
    const group=kind==='stories'?(x.kind==='business'?'Business':'Human'):x.group||tabsByKind(kind)
    if(!groups.has(group))groups.set(group,[])
    groups.get(group).push(btn(x.title,()=>v.pick[kind]=x.id,'side',x===item))
  }
  if(!item)return pair('Пока нет данных для этого раздела',[[tabsByKind(kind),[]]],'')
  const x=item
  let text='<h2>'+esc(x.title)+'</h2>'+blank(x.status||'')
  if(kind==='docs'&&x.versions.length){
    const selected=v.versions[x.id]??0
    text+=x.versions.map((a,i)=>btn(a.title,()=>v.versions[x.id]=i,'chip',selected===i)).join('')+body(x.versions[selected].body)
  }else text+=body(x.body)
  if(kind==='stories'){
    const uses=m.cases.filter(u=>allowed(u)&&u.stories.includes(x.id))
    text+=title('Use Cases')+links('cases',uses.map(u=>u.id))
  }
  if(kind==='cases'){
    text+=links('stories',x.stories)+x.runs.map((r,i)=>{
      const ok=visible(screen(r.start))&&r.steps.every(t=>visible(screen(t.screen))&&screen(t.screen).actions.some(a=>a.label===t.action&&permitted(a)))
      return '<section class="run">'+title(r.title)+body(r.body)+btn(ok?'Запустить':'Недоступно для роли',()=>launch(x,i),'primary',false,!ok,'data-run="'+i+'"')+'</section>'
    }).join('')
  }
  if(kind==='components'){
    const ids=m.screens.filter(s=>visible(s)&&used(s).includes(x.id)).map(s=>s.id)
    text+=library(x)+title('На экранах')+links('screens',ids)
    if(v.fromLibrary)text+=btn('Вернуться к экземпляру',()=>{Object.assign(v,v.fromLibrary);delete v.fromLibrary;tab('Screen')},'chip')
  }
  text+=links('screens',(x.screens||[]).filter(k=>visible(screen(k))))
  return pair('',[...groups],card(text))
}
function tabsByKind(k){return groups[k]}
const used=s=>[...new Set([...s.components,...s.actions.map(a=>a.component).filter(Boolean)])]
function substitute(str,data){return String(str||'').replace(/\{([\w.-]+)\}/g,(_,k)=>data[k]??'')}
function component(c,x,disabled=false){
  const k=c.key||c.id, value=x.data[k]??'',label=esc(c.title)
  const update=value=>{x.data[k]=value;delete x.error;delete x.invalid}
  if(c.type==='text')return body(substitute(c.content||c.title,x.data))
  if(c.type==='toggle')return btn(c.title,()=>update(!value),'choice',!!value,disabled)
  if(c.type==='choice')return '<fieldset><legend>'+label+'</legend>'+c.options.map(y=>btn(y,()=>update(y),'choice',value===y,disabled)).join('')+'</fieldset>'
  if(c.type==='button')return btn(c.title,()=>update(!value),'primary',!!value,disabled)
  const idx=buttons.push(update)-1
  return '<label>'+label+'<input data-edit="'+idx+'" data-key="'+esc(k)+'" aria-invalid="'+(x.invalid===k)+'" value="'+esc(value)+'" placeholder="'+esc(c.placeholder)+'" '+(disabled?'disabled':'')+'></label>'
}
function library(c){
  let out=''
  for(const [i,s] of (c.samples.length?c.samples:[{title:'Пример'}]).entries()){
    const k=c.id+':'+i
    const x=v.samples[k]??={data:{[c.key||c.id]:s.value??''}}
    out+='<div class="example">'+title(s.title)+component(c,x,s.disabled)+body(s.note)+'</div>'
  }
  return out+btn('Сбросить примеры',()=>v.samples={},'chip')
}
function phone(){
  const x=current(),s=screen(x.screen)
  if(!s)return pair('Добавь экран в модель', [['Screen',[]]],'')
  const preview=!!v.preview, run=stepInfo(), frame=x.stack.at(-1),state=x.state
  const info=title(preview?'Предпросмотр':run?'Steps · '+Math.min(v.run.step+1,run.steps.length)+'/'+run.steps.length:'Session')
  const roles=roleList.length>1?title('Роль')+roleList.map(r=>btn(r.title,()=>switchRole(r),'side',r===role)).join(''):''
  const facts=Object.entries(x.data).map(([k,val])=>'<dt>'+esc(m.labels?.[k]||k)+'</dt><dd>'+esc(val)+'</dd>').join('')
  let status=card((frame?blank('↩ '+screen(frame.caller).title):'')+
     (facts?'<dl>'+facts+'</dl>':blank(m.name))+
     (x.trail.length?blank('← '+screen(x.trail.at(-1)).title):''))
  if(run&&!preview)status=card('<strong>'+esc(run.title)+'</strong>'+run.steps.map((t,i)=>
    '<p class="'+(v.run.step===i?'now':'quiet')+'">'+(i<v.run.step?'✓ ':i+1+'. ')+esc(t.body||t.action)+'</p>').join('')+
    (v.run.step===run.steps.length?body(run.result||'Сценарий пройден'):''))
  const buttonsForState=screen(x.origin||s.id).states.map((a,i)=>btn(a.title,()=>sample(x.origin||s.id,i),'control side',v.mode===i)).join('')
  const session=info+status+btn(preview?'Сбросить пример':'Сбросить',reset,'chip')+
    (preview?btn('Вернуться к сессии',restore,'chip'):run?btn('Выключить сценарий',()=>v.run=null,'chip'):'')+roles
  const cc=used(s).map(id=>btn(by('components',id).title,()=>{
    v.fromLibrary={preview:structuredClone(v.preview),mode:v.mode}
    select('components',id)
  },'side')).join('')
  const cases=m.cases.filter(u=>allowed(u)&&(u.screens.includes(s.id)||u.runs.some(r=>r.start===s.id||r.steps.some(t=>t.screen===s.id))))
  const context=(s.goal?title('Цель')+body(s.goal):'')+links('cases',cases.map(u=>u.id))+(cc?title('Library')+cc:'')
  const actions=s.actions.map(a=>{
    const noCaller=a.return&&!frame
    const blocked=noCaller||!permitted(a)||!can(a,x.data)||state?.disabled
    const reason=noCaller?'Открой модуль из вызывающего экрана':!permitted(a)?'Недоступно для роли':a.reason||'Не выполнено условие'
    return btn(a.label,()=>act(a),a.secondary?'secondary':'primary',false,blocked)+(blocked?blank(reason):'')
  }).join('')
  const inner='<h1>'+esc(state?.heading||s.title)+'</h1>'+body(substitute(state?.body??s.body,x.data))+
    (state?.hideControls?'':s.components.map(id=>component(by('components',id),x,state?.disabled)).join(''))+
    (x.error?'<p role="alert">'+esc(x.error)+'</p>':'')+actions+(x.message?'<p role="status">'+esc(x.message)+'</p>':'')
  const nav=m.screens.filter(t=>visible(t)&&t.tab&&!t.module)
  const bar=nav.length&&!s.module?'<footer>'+nav.map(t=>btn(t.tab,()=>{
    if(x.screen===t.id)return
    x.trail.push(x.screen);x.screen=t.id;x.scroll=0
    delete x.error;delete x.state;delete x.message
  },'tab',t===s)).join('')+'</footer>':''
  return '<div class="workspace"><div class="device"><div class="phone"><div class="scroll">'+inner+'</div>'+bar+'</div></div>'+
    '<aside class="right">'+session+'<section class="statePanel">'+title('State')+
    btn(run?'Сценарий':'Текущее',restore,'control side',!preview)+buttonsForState+'</section>'+
    (context?'<details '+(v.context?'open':'')+'><summary>Контекст</summary>'+context+'</details>':'')+'</aside></div>'
}
function switchRole(r){
  sessions[role.id]=v
  role=r
  v=sessions[role.id]||fresh(role)
  tab('Screen')
}
function graph(){
  const available=m.screens.filter(visible)
  if(!available.length)return pair('Добавь экран в модель',[['Map',[]]],'')
  const inside=v.inside
  const id=s=>s.module&&!inside?'module:'+s.module:s.id
  const nodes=available.filter(s=>inside?s.module===inside:!s.module||by('modules',s.module).start===s.id)
  if(!nodes.length){v.inside=null;return graph()}
  const sel=nodes.find(s=>id(s)===v.selected)||nodes.find(s=>id(s)===id(screen(current().screen)))||nodes[0]
  const all=available.flatMap(s=>s.actions.filter(a=>permitted(a)&&dest(a)).map(a=>({s,a,t:screen(dest(a))})))
  const shown=all.filter(e=>nodes.some(s=>id(s)===id(e.s))&&nodes.some(s=>id(s)===id(e.t))&&id(e.s)!==id(e.t))
  const depth=new Map(),placed=new Map()
  function place(s,level){
    if(depth.has(id(s)))return
    depth.set(id(s),level)
    for(const e of shown.filter(e=>id(e.s)===id(s)))place(nodes.find(x=>id(x)===id(e.t)),level+1)
  }
  for(const s of nodes.filter(s=>!shown.some(e=>id(e.t)===id(s))))place(s,0)
  for(const s of nodes)place(s,0)
  const levels=[...new Set(depth.values())].map(d=>nodes.filter(s=>depth.get(id(s))===d))
  const count=Math.max(...levels.map(l=>l.length))
  const height=s=>Math.max(82,52+Math.ceil((!inside&&s.module?by('modules',s.module):s).title.length/16)*18)
  const stride=Math.max(...nodes.map(height))+90
  for(const row of levels)row.forEach((s,i)=>{
    const [x,y]=s.position||[26+((count-row.length)/2+i)*235,24+depth.get(id(s))*stride]
    placed.set(id(s),{x,y,h:height(s)})
  })
  const box=s=>placed.get(id(s))
  const W=Math.max(...nodes.map(s=>box(s).x))+242,H=Math.max(...nodes.map(s=>box(s).y+height(s)))+70
  let paths='',labels=''
  const seen=new Set()
  for(const {s,t,a} of shown){
    const pair=id(s)+'/'+id(t)
    if(seen.has(pair))continue
    seen.add(pair)
    const p=box(s),q=box(t),down=q.y>p.y
    let x=p.x+94,y=p.y+p.h,u=q.x+94,z=q.y
    let mx=(x+u)/2,my=(y+z)/2,d
    if(q.y===p.y){
      x=p.x+94;u=q.x+94;y=p.y+p.h;z=q.y+q.h;my=Math.max(y,z)+37
      d='M'+x+' '+y+' V'+my+' H'+u+' V'+z
    }else if(down)d='M'+x+' '+y+' C'+x+' '+my+' '+u+' '+my+' '+u+' '+z
    else {
      x=p.x+188;y=p.y+p.h/2;u=q.x+188;z=q.y+q.h/2;mx=Math.max(x,u)+35;my=(y+z)/2
      d='M'+x+' '+y+' H'+mx+' V'+z+' H'+u
    }
    paths+='<path d="'+d+'" marker-end="url(#arrow)"/>'
    labels+='<text x="'+mx+'" y="'+(my-4)+'">'+esc(a.label.length>23?a.label.slice(0,21)+'…':a.label)+'</text>'
  }
  const graphKey=inside||':overview'
  const pan=v.pan[graphKey]??={zoom:1,x:0,y:0}
  const link=(s,label)=>card('<strong>'+esc(s.title)+'</strong>'+body(label)+btn('Открыть экран',()=>inspect(s.id),'destinationLink chip'))
  const mod=sel.module&&by('modules',sel.module)
  const entrances=all.filter(e=>mod?e.a.call===mod.id:e.t.id===sel.id)
  const exits=all.filter(e=>e.s.id===sel.id)
  const summary=mod&&!inside?mod:sel
  const open=()=>{if(mod&&!inside){v.inside=mod.id;v.selected=mod.start}else inspect(sel.id)}
  const goBack=()=>{v.selected='module:'+inside;v.inside=null}
  const cards=title(mod&&!inside?'Модуль':'Экран')+card('<strong>'+esc(summary.title)+'</strong>'+body(summary.body)+
    btn(mod&&!inside?'Открыть модуль':'Открыть экран',open,'chip destinationLink'))+
    (entrances.length?title('Точки входа')+entrances.map(e=>link(e.s,e.a.label)).join(''):'')+
    (mod?title('Возврат')+card(body(mod.result||'К вызвавшему экрану')+body(m.screens.filter(s=>s.module===mod.id&&visible(s)).flatMap(s=>s.actions.filter(a=>a.return&&permitted(a)).map(a=>s.title+' · '+a.label)).join('\n'))):'')+
    (exits.length?title('Куда ведёт действие')+exits.map(e=>link(e.t,e.a.label)).join(''):'')
  const html=nodes.map(s=>{
    const p=box(s),module=!inside&&s.module
    const name=module?by('modules',s.module).title:s.title
    return '<button class="node '+(id(s)===id(screen(current().screen))?'active':'')+'" data-n="'+(buttons.push(()=>v.selected=id(s))-1)+'" style="left:'+p.x+'px;top:'+p.y+'px;height:'+p.h+'px" aria-pressed="'+(s===sel)+'"><small>'+(module?'◇ Модуль':s.tab?'Вкладка':'Экран')+'</small>'+esc(name)+'</button>'
  }).join('')
  return '<div class="map"><div class="plane" style="width:'+W+'px;height:'+H+'px"><svg width="'+(W+80)+'" height="'+H+'"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M1 1L7 4L1 7"/></marker></defs>'+paths+labels+'</svg>'+html+'</div></div>'+
    '<aside class="right destinations">'+cards+'</aside><div class="mapControls">'+(inside?btn('‹ К разделам',goBack,'chip'):'')+btn('−',()=>pan.zoom=Math.max(.35,pan.zoom-.15),'chip')+btn('+',()=>pan.zoom=Math.min(2,pan.zoom+.15),'chip')+btn('1:1',()=>v.pan[graphKey]={zoom:1,x:0,y:0},'chip')+'</div>'
}
function bindMap(){
  const map=root.querySelector('.map')
  if(!map)return
  const plane=map.firstChild,pan=v.pan[v.inside||':overview']
  function paint(){
    const dx=Math.max(0,(map.clientWidth-plane.offsetWidth*pan.zoom)/2)
    plane.style.transform='translate('+(pan.x+dx)+'px,'+pan.y+'px) scale('+pan.zoom+')'
  }
  let drag
  map.onwheel=e=>{e.preventDefault();pan.zoom=Math.max(.35,Math.min(2,pan.zoom*(e.deltaY>0?.91:1.1)));paint();persist()}
  map.onpointerdown=e=>{
    if(e.target.closest('button'))return
    drag=[e.clientX-pan.x,e.clientY-pan.y]
    map.setPointerCapture(e.pointerId)
  }
  map.onpointermove=e=>{if(drag){pan.x=e.clientX-drag[0];pan.y=e.clientY-drag[1];paint()}}
  map.onpointerup=map.onpointercancel=()=>{drag=null;persist()}
  window.onresize=paint;paint()
}
function render(){
  buttons.length=0
  window.onresize=null
  const navigation=tabs.map(t=>btn(t,()=>{if(t==='Map'&&v.tab==='Screen'){
    const s=screen(current().screen)
    v.inside=s?.module;v.selected=s?.id
  }tab(t)},'link',t===v.tab)).join('')
  const content=v.tab==='Screen'?phone():v.tab==='Map'?graph():v.tab==='Log'?log():reader(Object.keys(groups).find(k=>groups[k]===v.tab))
  root.innerHTML='<header><nav>'+navigation+'</nav></header><main>'+content+'</main>'+(memoryOnly?'<small class="warning">Сессия хранится до перезагрузки</small>':'')
  bindMap()
  const scroll=root.querySelector('.scroll')
  if(scroll){
    const x=current()
    scroll.scrollTop=x.scroll||0
    scroll.onscroll=()=>{x.scroll=scroll.scrollTop;persist()}
    if(x.focus){
      Array.from(scroll.querySelectorAll('button')).find(b=>b.textContent===x.focus)?.focus({preventScroll:true})
      delete x.focus
    }
    if(x.invalid)Array.from(scroll.querySelectorAll('input')).find(el=>el.dataset.key===x.invalid)?.focus()
    const detail=root.querySelector('details')
    if(detail)detail.ontoggle=()=>{v.context=detail.open;persist()}
  }
  persist()
}
root.onclick=e=>{
  const b=e.target.closest('button[data-n]')
  if(!b||b.disabled)return
  const aside=root.querySelector('.right'),pos=aside?.scrollTop,old=v.tab
  buttons[+b.dataset.n]()
  render()
  if(old===v.tab&&pos&&root.querySelector('.right'))root.querySelector('.right').scrollTop=pos
}
root.oninput=e=>{
  if(e.target.dataset.edit===undefined)return
  const el=e.target
  const idx=Array.from(root.querySelectorAll('input')).indexOf(el)
  const pos=el.selectionStart
  const previous=root.querySelector('main').scrollTop
  const rail=root.querySelector('.right')?.scrollTop
  buttons[+el.dataset.edit](el.value)
  persist()
  if(e.isComposing)return
  render()
  root.querySelector('main').scrollTop=previous
  if(rail)root.querySelector('.right').scrollTop=rail
  const field=root.querySelectorAll('input')[idx]
  if(field){field.focus({preventScroll:true});field.setSelectionRange(pos,pos)}
}
render()
