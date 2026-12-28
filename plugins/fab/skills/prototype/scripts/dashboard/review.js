const m=JSON.parse(document.querySelector('#model').textContent)
for(const [key,value] of Object.entries(m.theme||{}))document.documentElement.style.setProperty('--app-'+key,value)
document.title=m.name+' · Fab'
const root=document.querySelector('#root')
const tabs=['Log','Docs','Stories','Use Cases','Map','Screen','Library']
const groups={screens:'Screen',cases:'Use Cases',stories:'Stories',docs:'Docs',components:'Library'}
const by=(kind,id)=>m[kind].find(x=>x.id===id)
const screen=id=>by('screens',id)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const buttons=[]
function buttonMarkup(content,fn,cls,active,disabled,attrs){
  const i=buttons.push(fn)-1
  return `<button type="button" class="${cls}" data-n="${i}" ${disabled?'disabled':''} ${active?'aria-pressed="true"':''} ${attrs}>${content}</button>`
}
function btn(label,fn,cls='',active=false,disabled=false,attrs=''){
  return buttonMarkup(esc(label),fn,cls,active,disabled,attrs)
}
// Review actions own their optical insets. Product controls and compound rows
// have separate contracts and never receive action glyphs by label matching.
const glyphs={
  reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  forward:'M4 12h16m-7-7 7 7-7 7',
  back:'M16 5l-7 7 7 7',
  plus:'M12 5v14M5 12h14',
  minus:'M5 12h14',
  close:'M6 6l12 12M6 18 18 6'
}
function shellAction(label,fn,{start,end,name,large=false,busy=false,disabled=false,active=false,attrs=''}={}){
  const text=label.trim()
  if(!text&&(!start||end||!name?.trim()))throw Error('An icon action needs one icon and an accessible name')
  const icon=key=>{
    if(!key)return ''
    if(!Object.hasOwn(glyphs,key))throw Error('Unknown action icon')
    return `<svg class="actionIcon ${key}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[key]}"/></svg>`
  }
  const slots=icon(start)+(text?'<span class="actionLabel">'+esc(text)+'</span>':'')+icon(end)
  const cls='reviewAction'+(large?' major':'')+(!text?' iconOnly':'')
  if(name)attrs+=' aria-label="'+esc(name)+'"'
  if(busy)attrs+=' aria-busy="true"'
  return buttonMarkup(slots+(busy?'<span class="spinner" aria-hidden="true"></span>':''),fn,cls,active,disabled||busy,attrs)
}
const forward=(label,fn,options)=>shellAction(label,fn,{large:true,end:'forward',...options})
const title=x=>'<h3>'+esc(x)+'</h3>'
const body=x=>x?'<p>'+esc(x)+'</p>':''
const blank=x=>'<p class="quiet">'+esc(x)+'</p>'
const card=x=>'<section class="card">'+x+'</section>'
const links=(kind,items=[])=>items.filter(id=>allowed(by(kind,id))&&
  (kind!=='components'||catalog().some(c=>c.id===id))).map(id=>
    btn(by(kind,id).title,()=>select(kind,id),'chip')).join('')
const roleList=m.roles.length?m.roles:[{id:'default',title:'Default'}]
const init=role=>({screen:role.start||m.start,data:{...m.data,...role.data},stack:[],trail:[]})
function fresh(role) {
  return {live:init(role),run:null,preview:null,mode:-1,pick:{},versions:{},samples:{},pan:{},open:{},tab:m.log.length?'Log':m.docs.length?'Docs':m.stories.length?'Stories':m.cases.length?'Use Cases':m.screens.length?'Screen':'Library'}
}
const key='fab.dashboard.2:'+location.pathname+':'+revision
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
  const base=v.run||v.live
  if(current().screen!==id) {
    v.preview={origin:id,screen:id,data:{...base.data},stack:[],trail:[],inspection:true}
    v.mode=-1
  }
  tab('Screen')
}
function restore(){v.preview=null;v.mode=-1}
function launch(u,i){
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
function act(a,x=current()){
  const before=x.screen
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
    if(step&&step.screen===before&&step.action===a.label&&
      (!step.body||step.body===step.action||Object.keys(step.expect||{}).length)&&
      can({when:step.expect},x.data)&&(!step.target||step.target===x.screen))x.step++
  }
  if(!a.return)x.scroll=0
}
const menuIcons={
 log:"M3 5h10M3 8h7M3 11h5",
 docs:"M4 2h5l3 3v9H4zM9 2v4h3M6 9h4M6 11h3",
 stories:"M2 3h12v8H7l-4 3v-3H2z",
 components:"M8 1.5l6.5 3.6L8 9 1.5 5.1zM1.5 8L8 11.6 14.5 8M1.5 11L8 14.5 14.5 11",
 cases:"M5 3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M5 3.5h5a2.25 2.25 0 0 1 0 4.5H6a2.25 2.25 0 0 0 0 4.5h7m-2.5-2.5 2.5 2.5-2.5 2.5"
}
const focusKey=key=>'data-focus="'+esc(key)+'"'
function indexRow(kind,id,label,select,current,count){
  const icon='<svg class="menuIcon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="'+menuIcons[kind]+'"/></svg>'
  const meta=count===undefined?'':'<small class="rowCount">'+esc(count)+'</small>'
  const attrs=focusKey(kind+':'+id)+' title="'+esc(label)+'"'+(current?' aria-current="page"':'')
  return buttonMarkup(icon+'<span>'+esc(label)+'</span>'+meta,select,'side indexRow',false,false,attrs)
}
function disclosure(label,content,{event,status,open=true}={}){
  const meta=status?'<small>'+esc(status)+'</small>':''
  const attrs=event?'data-event="'+esc(event)+'"':''
  return '<details class="disclosure" '+attrs+(open?' open':'')+'><summary class="fold"><span>'+esc(label)+'</span>'+meta+'</summary><div class="expanded">'+content+'</div></details>'
}
function pair(label,groups,detail){
  return '<div class="docsView '+(v.tab==='Log'?'timeline':'')+'"><aside class="docIndex">'+groups.map(([group,rows])=>title(group)+rows.join('')).join('')+
    '</aside><div class="reading">'+(detail||card(blank(label)))+'</div></div>'
}
function log(){
  const filters=[['all','Все события'],['change','Изменения'],['feedback','Собранные правки'],['decision','Решения'],['review','На ревью'],['question','Открытые вопросы'],['conflict','Конфликты']]
  const key=v.pick.log||'all'
  const matches=k=>m.log.filter(l=>k==='all'||(k==='question'?l.kind==='question'&&!l.closed:l.kind===k||l.status===k))
  const rows=filters.map(([k,t])=>indexRow('log',k,t,()=>v.pick.log=k,key===k,matches(k).length))
  const days=new Map()
  for(const l of matches(key).sort((a,b)=>b.date.localeCompare(a.date))){
    if(!days.has(l.date))days.set(l.date,[])
    const sub=Object.keys(groups).map(k=>links(k,l[k])).join('')
    const status=l.tag||({review:'На ревью',conflict:'Конфликт'}[l.status]||l.status)
    days.get(l.date).push(disclosure(l.title,body(l.body)+body(l.reason)+blank(l.source)+sub,
      {event:l.id,status,open:!!v.open[l.id]}))
  }
  const dated=[...days].map(([day,entries])=>card('<h4>'+new Date(day+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'})+'</h4>'+entries.join(''))).join('')
  return pair('Здесь пока нет событий',[['Журнал',rows.slice(0,4)],['Требуют внимания',rows.slice(4)]],dated)
}
function reader(kind){
  const all=kind==='components'?catalog():m[kind].filter(allowed)
  const item=all.find(x=>x.id===v.pick[kind])||all[0]
  const groups=new Map()
  for(const [i,x] of all.entries()){
    const start=x.runs?.[0]?.start||x.screens?.[0]
    const group=kind==='stories'?(x.kind==='business'?'Business Stories':'Human Stories'):
      kind==='docs'?'Документы':kind==='cases'&&start?screen(start).title:x.group||tabsByKind(kind)
    if(!groups.has(group))groups.set(group,[])
    const name=kind==='docs'?String(i+1).padStart(2,'0')+'  '+x.title:x.title
    groups.get(group).push(indexRow(kind,x.id,name,()=>v.pick[kind]=x.id,x===item))
  }
  if(!item)return pair('Пока нет данных для этого раздела',[[tabsByKind(kind),[]]],'')
  const x=item
  let text='<h2>'+esc(x.title)+'</h2>'+blank(x.status||'')
  if(kind==='docs'){
    const selected=v.versions[x.id]??0
    text+=x.versions.length?'<div class="places">'+x.versions.map((a,i)=>btn(a.title+(i?' · Архив':' · Текущая'),()=>v.versions[x.id]=i,'',selected===i,false,focusKey('version:'+x.id+':'+i))).join('')+'</div>'+body(x.versions[selected].body):body(x.body)
  }
  if(kind==='stories'){
    const uses=m.cases.filter(u=>allowed(u)&&u.stories.includes(x.id))
    const related=all.filter(y=>y.kind!==x.kind&&uses.some(u=>u.stories.includes(y.id)))
    text+=(x.job?blank((x.kind==='human'?'Human':'Business')+' Job · '+x.job):'')+body(x.body)
    if(x.how)text+=title('Как это работает в «'+m.name+'»')+body(x.how)
    if(uses.length)text+=title('Use Cases')+links('cases',uses.map(u=>u.id))
    if(related.length)text+=title(x.kind==='human'?'Business Stories':'Job Stories')+links('stories',related.map(y=>y.id))
  }
  if(kind==='cases'){
    text+=body(x.body)+links('stories',x.stories)+x.runs.map((r,i)=>{
      const ok=visible(screen(r.start))&&r.steps.every(t=>visible(screen(t.screen))&&screen(t.screen).actions.some(a=>a.label===t.action&&permitted(a)))
      const resume=v.run?.caseId===x.id&&v.run.i===i
      return blank('Начало · '+screen(r.start).title)+title('Основной путь')+
        body(r.body||r.steps.map(t=>t.body||t.action).join(' → '))+
        (r.result?title('Результат')+body(r.result):'')+title('Сценарии')+
        disclosure(r.title,forward(ok?resume?'Продолжить':'Начать':'Недоступно для роли',()=>resume?(restore(),tab('Screen')):launch(x,i),{disabled:!ok,attrs:'data-run="'+i+'"'}))
    }).join('')
  }
  if(kind==='components')text+=library(x)
  if(kind==='docs')text+=links('screens',(x.screens||[]).filter(k=>visible(screen(k))))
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
const levels=['Foundations','Atoms','Molecules','Organisms','Templates']
function catalog(){
  const pages=m.screens.filter(visible)
  const rows=!pages.length&&!m.components.length?[]:['Colors','Typography','Spacing'].map(title=>({id:'@'+title,title,group:'Foundations',foundation:true}))
  for(const c of m.components.filter(allowed)){
    const places=pages.filter(s=>used(s).includes(c.id))
    if(!places.length&&m.screens.some(s=>used(s).includes(c.id)))continue
    rows.push({...c,places,group:c.group||(c.type==='text'?'Atoms':'Molecules')})
  }
  const inputs=pages.filter(s=>s.components.some(id=>by('components',id).type==='field'))
  if(inputs.length)rows.push({id:'@input',title:'Поле ввода',group:'Atoms',places:inputs})
  const tabs=pages.filter(s=>s.tab&&!s.module)
  if(tabs.length)rows.push({id:'@tabs',title:'Нижняя навигация',group:'Organisms',places:tabs})
  if(pages.length)rows.push({id:'@page',title:'Экран приложения',group:'Templates',places:pages})
  return levels.flatMap(g=>rows.filter(c=>c.group===g)).concat(rows.filter(c=>!levels.includes(c.group)))
}
function foundation(name){
  const css=getComputedStyle(document.documentElement)
  const token=k=>css.getPropertyValue('--app-'+k).trim()
  if(name==='Colors')return body('Цветовые роли продукта.')+[
    ['Surface/Primary','surface'],['Fill/Primary','choice'],['Fill/Secondary','secondary'],['Fill/AccentPrimary','accent'],
    ['Fill/Highlight','highlight'],['Label/Primary','ink'],['Label/AccentPrimary','selected'],
    ['Label/PrimaryInverse','on-accent'],['Stroke/Divider','divider'],['Stroke/Primary','border'],['Label/NegativePrimary','error'],['Label/PositivePrimary','success']
  ].map(([label,key])=>{
    const hex=token(key).toUpperCase()
    return '<div class="swatch"><i class="paint" style="background:var(--app-'+key+')"></i><div>'+label+'<small>'+esc(hex)+'</small></div>'+esc(hex)+'</div>'
  }).join('')
  if(name==='Typography')return ['heading','body','control','input'].map(k=>'<div class="typeSample"><small>'+k+' · '+esc(token(k))+'</small><p style="font:var(--app-'+k+')">'+esc(m.name)+'</p></div>').join('')
  return [['gap','Между элементами'],['inset','Внутри кнопки'],['edge','Поля экрана']].map(([k,label])=>
    '<div class="swatch">'+esc(token(k))+'<i style="width:var(--app-'+k+');background:var(--app-accent);height:12px"></i>'+label+'</div>').join('')
}
function library(c){
  if(c.foundation)return blank(c.group)+foundation(c.title)
  const places=c.places,place=places.find(s=>s.id===v.where?.[c.id])||places[0]
  const k=c.id+':'+(place?.id||'')
  const baseline={...init(role),screen:place?.id}
  const initial={demo:baseline,values:(c.samples?.length?c.samples:[{}]).map(s=>({data:{...baseline.data,[c.key||c.id]:s.value??baseline.data[c.key||c.id]??''}}))}
  const sample=v.samples[k]??=structuredClone(initial)
  const x=sample.demo
  const dirty=JSON.stringify(initial)!==JSON.stringify(sample)
  let out=blank(c.group+(places.length?' · Мест использования — '+places.length:''))+body(c.body)
  out+='<div class="places">'+places.map(s=>btn(s.title,()=>{v.where??={};v.where[c.id]=s.id},'',s===place,false,focusKey('place:'+s.id))).join('')+'</div>'
  let spec=''
  if(c.type){
    if(c.type==='button'&&place){
      const a=place.actions.find(a=>a.component===c.id)
      if(a)spec=actionButton(a,x,x.screen!==place.id)
    }
    if(!spec)spec=sample.values.map((z,i)=>{
      const state=c.samples[i]
      return (state?title(state.title):'')+component(c,z,state?.disabled)+body(state?.note)
    }).join('')
  }else if(c.id==='@input'){
    const field=place.components.map(id=>by('components',id)).find(c=>c.type==='field')
    spec=component(field,x)
  }else if(c.id==='@tabs')spec='<footer>'+places.map(s=>btn(s.tab,()=>{x.screen=s.id},'tab',x.screen===s.id,!!x.stack.length)).join('')+'</footer>'
  return out+'<div class="example">'+(spec?'<div class="product spec">'+spec+'</div>':'')+
    (dirty?shellAction('Сбросить',()=>delete v.samples[k]):'')+
    (place?title('Пример · '+screen(x.screen).title)+device(x)+forward('Открыть экран',()=>inspect(place.id)):'')+'</div>'
}
function phone(){
  const x=current(),s=screen(x.screen)
  if(!s)return pair('Добавь экран в модель', [['Screen',[]]],'')
  const preview=!!v.preview, run=stepInfo(), frame=x.stack.at(-1),state=x.state
  const info=title(preview?'Предпросмотр':run?'Steps · '+(v.run.step===run.steps.length?'Готово':(v.run.step+1)+'/'+run.steps.length):'Session')
  const roles=roleList.length>1?title('Роль')+roleList.map(r=>btn(r.title,()=>switchRole(r),'side',r===role,false,focusKey('role:'+r.id))).join(''):''
  const facts=Object.entries(x.data).map(([k,val])=>'<dt>'+esc(m.labels?.[k]||k)+'</dt><dd>'+esc(val)+'</dd>').join('')
  let status=card((frame?blank('↩ '+screen(frame.caller).title):'')+
     (facts?'<dl>'+facts+'</dl>':blank(m.name))+
     (x.trail.length?blank('← '+screen(x.trail.at(-1)).title):''))
  if(run&&!preview)status=card('<div aria-live="polite">'+run.steps.map((t,i)=>
    '<p class="'+(v.run.step===i?'now':'quiet')+'">'+(i<v.run.step?'✓ ':i+1+'. ')+esc(t.body||t.action)+'</p>').join('')+
    (v.run.step===run.steps.length?body(run.result||'Сценарий пройден'):'')+'</div>')
  const buttonsForState=screen(x.origin||s.id).states.map((a,i)=>btn(a.title,()=>sample(x.origin||s.id,i),'control side',v.mode===i,false,focusKey('state:'+i))).join('')
  const runName=run?'<div class="runName"><span>'+esc(run.title)+'</span>'+
    shellAction('',()=>{restore();v.run=null},{start:'close',name:'Выключить сценарий'})+'</div>':''
  const resetAction=shellAction(preview?'Сбросить пример':run?'Перезапустить':'Сбросить',reset,{start:'reset',attrs:focusKey('reset')})
  const session=runName+info+status+resetAction+
    (preview&&!run?btn('Вернуться к сессии',restore,'chip',false,false,focusKey('state:restore')):'')+roles
  return '<div class="workspace"><div class="device">'+device(x)+'</div>'+
    '<aside class="right">'+session+'<section class="statePanel">'+title('State')+
    btn(run?'Сценарий':'Текущее',restore,'control side',!preview,false,focusKey('state:current'))+buttonsForState+'</section></aside></div>'
}
function actionButton(a,x,disabled=false){
  const noCaller=a.return&&!x.stack.length
  const blocked=noCaller||!permitted(a)||!can(a,x.data)||x.state?.disabled
  const reason=noCaller?'Открой модуль из вызывающего экрана':!permitted(a)?'Недоступно для роли':a.reason||'Не выполнено условие'
  return btn(a.label,()=>act(a,x),a.secondary?'secondary':'primary',false,disabled||blocked)+(blocked?blank(reason):'')
}
function device(x){
  const s=screen(x.screen),state=x.state
  const actions=s.actions.map(a=>actionButton(a,x)).join('')
  const inner='<h1>'+esc(state?.heading||s.title)+'</h1>'+body(substitute(state?.body??s.body,x.data))+
    (state?.hideControls?'':s.components.map(id=>component(by('components',id),x,state?.disabled)).join(''))+
    (x.error?'<p role="alert">'+esc(x.error)+'</p>':'')+actions+(x.message?'<p role="status">'+esc(x.message)+'</p>':'')
  const nav=m.screens.filter(t=>visible(t)&&t.tab&&!t.module)
  const bar=nav.length&&!s.module?'<footer>'+nav.map(t=>btn(t.tab,()=>{
    if(x.screen===t.id)return
    x.trail.push(x.screen);x.screen=t.id;x.scroll=0
    delete x.error;delete x.state;delete x.message
  },'tab',t===s)).join('')+'</footer>':''
  return '<div class="product phone"><div class="scroll">'+inner+'</div>'+bar+'</div>'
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
  const mod=sel.module&&by('modules',sel.module)
  const overview=mod&&!inside
  const entrances=all.filter(e=>overview?e.a.call===mod.id:e.t.id===sel.id)
  const exits=all.filter(e=>overview?e.s.module===mod.id&&e.t.module!==mod.id:e.s.id===sel.id)
  const drill=id=>{v.inside=id;v.selected=by('modules',id).start}
  const link=(s,label,call)=>card('<small>'+esc(call?by('modules',call).title:s.title)+'</small>'+body(label)+
    btn(call?'Открыть модуль':'Открыть экран',()=>call?drill(call):inspect(s.id),'chip destinationLink'))
  const goBack=()=>{v.selected='module:'+inside;v.inside=null}
  const origin=current().stack.at(-1)?.caller
  const actual=mod&&screen(current().screen)?.module===mod.id&&origin
  const returns=mod&&(overview||sel.actions.some(a=>a.return&&permitted(a)))
  const cards=title(overview?'Модуль':'Экран')+(overview?card(esc(mod.title)+
    btn('Открыть модуль',()=>drill(mod.id),'chip destinationLink')):link(sel,substitute(sel.body,current().data)))+
    (entrances.length?title('Точки входа')+entrances.map(e=>link(e.s,e.a.label)).join(''):'')+
    (returns||exits.length?title('Куда ведёт действие'):'')+
    (returns?(actual?link(screen(actual),mod.result||'Возврат'):card('<small>Возврат к вызвавшему экрану</small>'+body(mod.result))):'')+
    exits.map(e=>link(e.t,e.a.label,e.a.call)).join('')
  const openNode=s=>!inside&&s.module?drill(s.module):inspect(s.id)
  const html=nodes.map(s=>{
    const p=box(s),module=!inside&&s.module
    const name=module?by('modules',s.module).title:s.title
    const selected=s===sel,active=id(s)===id(screen(current().screen))
    const label=(module?'Карта модуля ':'Открыть ')+name
    const node=buttonMarkup('<small>'+(module?'◇ Модуль':s.tab?'Вкладка':'Экран')+'</small>'+esc(name),
      ()=>{v.selected=id(s)},'node'+(active?' active':''),false,false,
      'aria-pressed="'+selected+'"'+(active?' aria-current="location"':''))
    const open=selected?shellAction('',()=>openNode(s),{start:'forward',name:label,attrs:'data-open-node'}):''
    return '<div class="nodeSlot" style="left:'+p.x+'px;top:'+p.y+'px;height:'+p.h+'px">'+node+open+'</div>'
  }).join('')
  const zoom=(icon,name,amount)=>shellAction('',()=>{
    pan.zoom=Math.max(.35,Math.min(2,pan.zoom+amount))
  },{start:icon,name,attrs:focusKey('zoom:'+icon)})
  const controls=(inside?shellAction('К карте',goBack,{start:'back',attrs:'data-back-map'}):'')+
    zoom('minus','Уменьшить',-.15)+zoom('plus','Увеличить',.15)+
    shellAction('1:1',()=>v.pan[graphKey]={zoom:1,x:0,y:0},{name:'Масштаб 1:1',attrs:focusKey('zoom:reset')})
  return '<div class="map"><div class="plane" style="width:'+W+'px;height:'+H+'px"><svg aria-hidden="true" width="'+(W+80)+'" height="'+H+'"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M1 1L7 4L1 7"/></marker></defs>'+paths+labels+'</svg>'+html+'</div></div>'+
    '<aside class="right destinations">'+cards+'</aside><div class="mapControls" role="group" aria-label="Управление картой">'+controls+'</div>'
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
  }tab(t)},'link',t===v.tab,false,focusKey('view:'+t))).join('')
  const content=v.tab==='Screen'?phone():v.tab==='Map'?graph():v.tab==='Log'?log():reader(Object.keys(groups).find(k=>groups[k]===v.tab))
  root.innerHTML='<header><nav aria-label="Представления">'+navigation+'</nav></header><main>'+content+'</main>'+(memoryOnly?'<small class="warning" role="status">Сессия хранится до перезагрузки</small>':'')
  bindMap()
  const scroll=root.querySelector('.scroll')
  if(scroll&&v.tab==='Screen'){
    const x=current()
    scroll.scrollTop=x.scroll||0
    scroll.onscroll=()=>{x.scroll=scroll.scrollTop;persist()}
    if(x.focus){
      Array.from(scroll.querySelectorAll('button')).find(b=>b.textContent===x.focus)?.focus({preventScroll:true})
      delete x.focus
    }
    if(x.invalid)Array.from(scroll.querySelectorAll('input')).find(el=>el.dataset.key===x.invalid)?.focus()
  }
  persist()
}
root.onclick=e=>{
  const b=e.target.closest('button[data-n]')
  if(!b||b.disabled)return
  const aside=root.querySelector('.right'),pos=aside?.scrollTop,old=v.tab
  const key=b.dataset.focus==='state:restore'?'state:current':b.dataset.focus,keyboard=e.detail===0
  const destination=b.closest('.destinationLink,.nodeSlot,[data-back-map]')
  const quickOpen=e.detail===2&&b.matches('.node[aria-pressed=true]')&&b.nextElementSibling
  const navLeft=root.querySelector('nav').scrollLeft
  const reader=root.querySelector('.reading')?.scrollTop,index=root.querySelector('.docIndex')?.scrollTop
  buttons[+(quickOpen||b).dataset.n]()
  render()
  root.querySelector('nav').scrollLeft=navLeft
  if(old===v.tab&&index&&root.querySelector('.docIndex'))root.querySelector('.docIndex').scrollTop=index
  if(old===v.tab&&reader&&b.closest('.example'))root.querySelector('.reading').scrollTop=reader
  if(old===v.tab&&pos&&root.querySelector('.right'))root.querySelector('.right').scrollTop=pos
  // Product validation and module returns take priority over review controls.
  if(root.contains(document.activeElement))return
  const target=key&&Array.from(root.querySelectorAll('[data-focus]')).find(el=>el.dataset.focus===key)
  if(target){
    target.focus({preventScroll:true})
    if(key.startsWith('view:')||keyboard)target.scrollIntoView({block:'nearest',inline:'nearest'})
  }else if(keyboard){
    if(v.tab==='Screen'&&(b.closest('.runName')||b.hasAttribute('data-run')||old!==v.tab)){
      const heading=root.querySelector('.phone h1')
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
    }else if(v.tab==='Map'&&destination){
      root.querySelector('.node[aria-pressed=true]')?.focus({preventScroll:true})
    }else if(old!==v.tab||b.closest('.reading .chip')){
      root.querySelector('.indexRow[aria-current]')?.focus({preventScroll:true})
    }
  }
}
root.oninput=e=>{
  if(e.target.dataset.edit===undefined)return
  const el=e.target
  const idx=Array.from(root.querySelectorAll('input')).indexOf(el)
  const pos=el.selectionStart
  const host=()=>root.querySelector('.reading')||root.querySelector('main')
  const previous=host().scrollTop
  const rail=root.querySelector('.right')?.scrollTop
  buttons[+el.dataset.edit](el.value)
  persist()
  if(e.isComposing)return
  render()
  host().scrollTop=previous
  if(rail)root.querySelector('.right').scrollTop=rail
  const field=root.querySelectorAll('input')[idx]
  if(field){field.focus({preventScroll:true});field.setSelectionRange(pos,pos)}
}
render()
// Capture native disclosure changes before a new view can replace the DOM.
// The browser may defer a toggle event until after the next interaction.
new MutationObserver(records=>{
  for(const {target} of records){
    if(target.isConnected&&target.matches('details[data-event]'))v.open[target.dataset.event]=target.open
  }
  persist()
}).observe(root,{subtree:true,attributes:true,attributeFilter:['open']})
