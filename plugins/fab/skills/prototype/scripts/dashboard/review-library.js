function inspectUse(id,key){
  inspect(id)
  if(!key||current().screen!==id)return
  const s=screen(id),x=current()
  const hidden=hiddenRows(s,x).some(row=>key===id+':action:'+row.action||key===id+':field:'+row.text)
  if(hidden||x.state?.hideControls){
    v.preview={origin:id,screen:id,data:{...x.data},stack:[],trail:[],inspection:true}
    if(hidden)v.preview.data[s.filter.field]=''
    v.mode=-1
  }
  v.locate=key
}
// The index names control families. Product labels and definition IDs belong to uses.
const familyNames={field:'Text Field',choice:'Picker',button:'Button',toggle:'Toggle',text:'Text'}
const familyId=type=>'@family:'+type
function libraryDestination(id){
  const instance=by('components',id)
  const definition=by('definitions',instance?.definition||id)
  const family=catalog().find(d=>d.id===familyId(definition.type))
  const use=family?.uses.find(u=>u.definition===definition.id&&(!instance||u.control===instance))
  if(use)return {item:family,open:()=>{chooseUse(family.id,use);select('components',family.id)}}
}
// A use is a binding on a specific screen, even for two buttons of one kind.
function screenUses(s){
  const uses=[]
  for(const key of s.components){
    const c=by('components',key)
    if(allowed(c))uses.push({screen:s.id,key:s.id+':field:'+key,control:c,
      definition:c.definition,label:c.title,variant:c.variant})
  }
  for(const a of s.actions)if(allowed(a)){
    uses.push({screen:s.id,key:s.id+':action:'+a.id,action:a,
      definition:a.component,label:a.label,variant:a.variant})
  }
  return uses
}
function chooseUse(id,u){
  v.catalogView??={}
  v.catalogView[id]='uses'
  v.where??={}
  v.where[id]=u.key
  const k=u.key+':'+(v.specimen?.[u.key]??0)
  if(v.samples[k]&&v.samples[k].screen!==u.screen)delete v.samples[k]
}
function screenComponents(s,x){
  const hidden=hiddenRows(s,x)
  const uses=screenUses(s).filter(u=>u.action?!hidden.some(r=>r.action===u.action.id):
    !x.state?.hideControls&&!hidden.some(r=>r.text===u.control.id))
  if(!uses.length)return ''
  const rows=uses.map(u=>{
    const type=by('definitions',u.definition).type
    const id=familyId(type)
    return btn('BP · '+familyNames[type]+' · '+u.label,()=>{
      chooseUse(id,u)
      select('components',id)
    },'chip',false,false,focusKey('binding:'+u.key))
  }).join('')
  return '<details class="screenComponents"><summary>Компоненты · '+uses.length+'</summary>'+rows+'</details>'
}
function definitionCatalog(pages){
  const uses=pages.flatMap(screenUses)
  const rows=[]
  for(const [type,title] of Object.entries(familyNames)){
    const members=uses.filter(u=>by('definitions',u.definition).type===type)
    if(!members.length)continue
    const groups=new Set(members.map(u=>by('definitions',u.definition).group))
    const group=groups.size===1?[...groups][0]:type==='text'?'Atoms':'Molecules'
    rows.push({id:familyId(type),type,title,group,uses:members})
  }
  const fields=uses.filter(u=>u.control?.type==='field')
  if(fields.length)rows.unshift({id:'@input',title:'Input',group:'Atoms',body:'Поле внутри компонента с подписью.',uses:fields})
  return rows
}
const buttonNames={primary:'Primary',secondary:'Secondary'}
// Style samples select a real usage without executing the product action.
function buttonVariants(d,u,groups){
  const samples=groups.map(({style,name,uses})=>{
    const active=uses.includes(u)
    const attrs=focusKey('style:'+style)+(active?' aria-current="true"':'')
    const sample=btn(name+' · '+uses.length,()=>chooseUse(d.id,active?u:uses[0]),style,false,false,attrs)
    return '<div class="product">'+sample+'</div>'
  })
  return '<div class="variantSamples">'+samples.join('')+'</div>'
}
function definitionExample(d){
  const u=d.uses.find(u=>u.key===v.where?.[d.id])||d.uses[0]
  const definition=by('definitions',u.definition)
  const variant=definition.variants.find(t=>t.id===u.variant)
  const i=v.specimen?.[u.key]??0,state=definition.samples[i]
  const k=u.key+':'+i
  const baseline={...init(role),screen:u.screen}
  const c=u.control
  if(c&&(state.option!==undefined||state.value!==undefined))
    baseline.data[c.key||c.id]=state.option!==undefined?c.options[state.option]:state.value
  const x=v.samples[k]??=structuredClone(baseline)
  const reset=JSON.stringify(x)===JSON.stringify(baseline)?'':
    shellAction('Сбросить',()=>delete v.samples[k],{attrs:focusKey('resetSample')})
  const label=t=>screen(t.screen).title+' · '+t.label
  const groups=d.type==='button'?Object.entries(buttonNames).map(([style,name])=>({
    style,name,uses:d.uses.filter(t=>actionStyle(t.action)===style)
  })).filter(group=>group.uses.length):[]
  const choices=uses=>'<div class="bindingList">'+uses.map(t=>
    btn(label(t),()=>chooseUse(d.id,t),'chip',t===u,false,focusKey('use:'+t.key))).join('')+'</div>'
  const list=groups.length>1?groups.map(g=>title(g.name)+choices(g.uses)).join(''):choices(d.uses)
  const usages=d.uses.length>4?'<details class="otherUses"><summary>'+esc(label(u))+'</summary>'+list+'</details>':list
  const states=definition.samples.map((s,n)=>btn(s.title,()=>{
    v.specimen??={}
    v.specimen[u.key]=n
  },'chip',i===n,false,focusKey('sample:'+n))).join('')
  const example=x.screen===u.screen?{...u,disabled:state.disabled}:null
  const open=()=>inspectUse(u.screen,u.key)
  const variantName=d.type==='button'?buttonNames[variant.style]:variant?.title
  return blank(d.group+(variantName?' · '+variantName:''))+body(d.body||definition.body)+
    (d.type==='button'?buttonVariants(d,u,groups):'')+
    title('Места использования · '+d.uses.length)+usages+
    title('Состояния')+'<div class="bindingList">'+states+reset+'</div>'+body(state.note)+
    '<div class="example'+(d.id==='@input'?' inputAtom':'')+'">'+device(x,example)+forward('Открыть экран',open)+'</div>'
}

// The binding preview keeps its own interactive session. Catalog cards never
// read a live draft or dispatch an action to Screen.
function blueprintPanel(d){
  const mode=v.catalogView?.[d.id]||'component'
  const u=d.uses?.find(t=>t.key===v.where?.[d.id])||d.uses?.[0]
  const tabs=[['component','Компонент'],['states','Состояния'],['examples','Пример'],
    ['uses','Где используется · '+(d.uses||d.places).length]]
  const controls=tabs.map(([key,label])=>btn(label,()=>{
    v.catalogView??={}
    v.catalogView[d.id]=key
  },'chip',mode===key,false,focusKey('catalog:'+key))).join('')
  let content
  if(mode==='uses')content=u?definitionExample(d):placeExample(d)
  else if(mode==='examples')content=filledExamples(d)
  else content=neutralSamples(d,u,mode==='states')
  return '<div class="bindingList catalogViews" role="group" aria-label="'+esc(d.title)+'">'+controls+'</div>'+content
}
function neutralSamples(d,u,states){
  const rows=[]
  const add=(name,html)=>rows.push('<section class="specimen" lang="en">'+(name?title(name):'')+'<div class="product"'+(states?' inert':'')+'>'+html+'</div></section>')
  const field=d.id==='@input'
  const tabs=d.id==='@tabs'
  if(tabs||d.id==='@page'){
    const n=tabs?Math.min(d.places.length,4):0
    const render=active=>'<footer>'+Array.from({length:n},(_,i)=>btn('Tab '+(i+1),()=>{
      v.exampleTab=i
    },'tab',i===active)).join('')+'</footer>'
    if(tabs){
      if(states)for(let i=0;i<n;i++)add('Selected · '+(i+1),render(i))
      else add('',render((v.exampleTab||0)%n))
    }else{
      add(states?'Default':'','<h1>Title</h1><p>Body</p><p class="quiet">Caption</p>')
      if(states)add('Empty','<h1>Title</h1><p class="quiet">No items</p>')
    }
  }else if(d.type==='button'){
    const styles=[...new Set(d.uses.map(t=>actionStyle(t.action)))]
    for(const style of styles){
      add(states?buttonNames[style]+' · Enabled':buttonNames[style],btn('Label',()=>chooseUse(d.id,d.uses.find(t=>actionStyle(t.action)===style)),style))
      if(states)add(buttonNames[style]+' · Disabled',btn('Label',()=>{},style,false,true))
    }
  }else{
    const type=u.control.type
    const options=['Option 1','Option 2']
    const variants=type==='field'?[['Empty',''],['Filled','Body'],['Read Only','Body',false,true],['Disabled','Body',true]]:
      type==='choice'?[['Unselected',''],['Selected',options[0]],['Disabled',options[1],true]]:
      type==='toggle'?[['Off',false],['On',true],['Disabled',false,true]]:[['Default','Body']]
    for(const [name,value,disabled,readOnly] of states?variants:variants.slice(0,1)){
      const key='neutral:'+d.id+':'+(states?name:'default')
      const x=v.samples[key]??={data:{slot:value}}
      const c={id:'slot',type,title:'Title',placeholder:'Placeholder',content:'Body',options}
      const sample=component(c,x,disabled,'',readOnly)
      add(states?name:'',field?'<div class="atomSample">'+sample+'</div>':sample)
    }
  }
  return '<div class="specimenGrid">'+rows.join('')+'</div>'
}
function filledExamples(d){
  const pages=new Map()
  for(const t of d.uses||d.places){
    const id=t.screen||t.id
    if(!pages.has(id))pages.set(id,[])
    if(d.uses)pages.get(id).push(t)
  }
  const cards=[]
  for(const [id,uses] of pages){
    const s=screen(id)
    const x={...init(role),screen:id}
    const controls=s.components.map(k=>by('components',k)).filter(allowed)
    for(const c of controls){
      const k=c.key||c.id
      if(Object.hasOwn(s.fill||{},k))x.data[k]=s.fill[k]
      if(String(x.data[k]??'').trim())continue
      const samples=by('definitions',c.definition).samples
      const sample=samples.find(t=>!t.disabled&&(String(t.value??'').trim()||t.option!==undefined))
      if(sample)x.data[k]=sample.option===undefined?sample.value:c.options[sample.option]
    }
    const render=c=>{
      const sample=component(c,x)
      const content=d.id==='@input'?'<div class="atomSample">'+sample+'</div>':sample
      const missing=c.type==='field'&&!String(x.data[c.key||c.id]??'').trim()
      return content+(missing?blank('В модели нет заполненного примера'):'')
    }
    const prior=buttons.length
    let html
    if(d.id==='@page')html=device(x)
    else if(d.id==='@tabs')html='<footer>'+d.places.map(t=>btn(t.tab,()=>{},'tab',t===s)).join('')+'</footer>'
    else html=uses.map(t=>t.action?actionButton(t.action,x):render(t.control)).join('')
    buttons.length=prior
    const open=()=>inspectUse(id,uses[0]?.key)
    cards.push('<section class="specimen" data-context="'+esc(id)+'">'+title(s.title)+
      '<div class="product" inert>'+html+'</div>'+btn('Открыть экран',open,'chip',false,false,focusKey('context:'+id))+'</section>')
  }
  return '<div class="specimenGrid">'+cards.join('')+'</div>'
}
