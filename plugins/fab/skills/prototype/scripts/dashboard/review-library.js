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
  v.where??={}
  v.where[id]=u.key
  const k=u.key+':'+(v.specimen?.[u.key]??0)
  if(v.samples[k]&&v.samples[k].screen!==u.screen)delete v.samples[k]
}
function screenComponents(s,x){
  const uses=screenUses(s).filter(u=>u.action||!x.state?.hideControls)
  if(!uses.length)return ''
  const rows=uses.map(u=>{
    const type=by('definitions',u.definition).type
    const id=familyId(type)
    return btn('LIB · '+familyNames[type]+' · '+u.label,()=>{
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
  const open=()=>{inspect(u.screen);v.locate=u.key}
  const variantName=d.type==='button'?buttonNames[variant.style]:variant?.title
  return blank(d.group+(variantName?' · '+variantName:''))+body(d.body||definition.body)+
    (d.type==='button'?buttonVariants(d,u,groups):'')+
    title('Места использования · '+d.uses.length)+usages+
    title('Состояния')+'<div class="bindingList">'+states+reset+'</div>'+body(state.note)+
    '<div class="example'+(d.id==='@input'?' inputAtom':'')+'">'+device(x,example)+forward('Открыть экран',open)+'</div>'
}
