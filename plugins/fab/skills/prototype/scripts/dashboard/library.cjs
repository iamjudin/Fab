// A project owns the definitions. Screen and action IDs locate each use.
function resolveControl(d,c) {
  const variant=d.variants.find(v=>v.id===c.variant)
  return {...c,type:d.type,placeholder:c.placeholder??d.placeholder,readOnly:variant?.readOnly??c.readOnly}
}
// Resolve the same product bindings for process, route and fill diagnostics.
function controlIndex(m){
  const defs=new Map((m.definitions||[]).map(d=>[d.id,d]))
  return new Map(m.components.map(c=>[c.id,m.definitions?resolveControl(defs.get(c.definition),c):c]))
}
function inspectLibrary(m,{assert,id,ids,list,string}) {
  assert(m.board===1,'Component definitions need board 1')
  ids(list(m,'definitions'))
  const defs=new Map(m.definitions.map(d=>[d.id,d]))
  const used=new Set(),names=new Set(),bound=new Set()
  const distinct=(rows,where)=>{
    assert(new Set(rows).size===rows.length,'Duplicate '+where)
  }
  for(const d of defs.values()){
    assert(!('roles' in d||'places' in d||'uses' in d),'Derive definition scope from actual callers '+d.id)
    const name=d.title.trim().toLowerCase()
    assert(!names.has(name),'Duplicate definition name '+d.title)
    names.add(name)
    string(d.body,'purpose '+d.id)
    assert(['Atoms','Molecules','Organisms','Templates'].includes(d.group),'Invalid group '+d.id)
    assert(['text','choice','field','button','toggle'].includes(d.type),'Unknown definition type '+d.id)
    assert(!('key' in d||'options' in d||'content' in d||'secondary' in d||'readOnly' in d),
      'Keep content and behavior on the binding or variant '+d.id)
    if('placeholder' in d)assert(d.type==='field'&&typeof d.placeholder==='string','Invalid placeholder '+d.id)
    const variants=list(d,'variants')
    ids(variants)
    if(d.type==='button')assert(variants.length,'Missing button variants '+d.id)
    for(const v of variants){
      if(d.type==='button')assert(['primary','secondary'].includes(v.style),'Unknown button style '+v.id)
      else assert(!('style' in v),'Unexpected style '+v.id)
      if('readOnly' in v)assert(['field','toggle','choice'].includes(d.type)&&typeof v.readOnly==='boolean','Invalid readOnly variant '+v.id)
    }
    const samples=list(d,'samples')
    assert(samples.length,'Missing examples '+d.id)
    for(const s of samples){
      string(s.title,'sample '+d.id)
      if('disabled' in s)assert(typeof s.disabled==='boolean','Invalid disabled sample '+d.id)
      if('option' in s)assert(d.type==='choice'&&Number.isSafeInteger(s.option)&&s.option>=0,'Invalid sample option '+d.id)
      if('value' in s)assert((d.type==='field'&&typeof s.value==='string')||
        (d.type==='toggle'&&typeof s.value==='boolean'),'Invalid sample value '+d.id)
    }
    distinct(samples.map(s=>s.title.trim()),'sample '+d.id)
  }
  const check=(binding,key,action)=>{
    assert(!(action?'definition' in binding:'component' in binding),'Ambiguous component owner '+binding.id)
    const d=defs.get(key)
    assert(d&&((d.type==='button')===action),'Missing or incompatible definition '+key+' for '+binding.id)
    assert(!('secondary' in binding||'style' in binding||'samples' in binding||'group' in binding||'type' in binding),
      'Define shared properties once for '+binding.id)
    if(d.variants.length||binding.variant!==undefined)
      assert(d.variants.some(v=>v.id===binding.variant),'Unknown or missing variant '+binding.id)
    return d
  }
  const controls=new Map()
  for(const c of m.components){
    assert(!defs.has(c.id),'Instance reuses definition ID '+c.id)
    const d=check(c,c.definition,false)
    const variant=d.variants.find(v=>v.id===c.variant)
    assert(!('readOnly' in c&&variant?.readOnly!==undefined),'Conflicting readOnly '+c.id)
    if('placeholder' in c)assert(d.type==='field'&&typeof c.placeholder==='string','Invalid placeholder '+c.id)
    if('content' in c)assert(d.type==='text'&&typeof c.content==='string','Invalid content '+c.id)
    if(d.type==='choice'){
      assert(list(c,'options').length,'Empty choice '+c.id)
      c.options.forEach(o=>string(o,'option'))
      distinct(c.options,'option '+c.id)
      for(const s of d.samples)if('option' in s)assert(s.option<c.options.length,'Missing sample option '+c.id)
    }else assert(!('options' in c),'Unexpected options '+c.id)
    controls.set(c.id,resolveControl(d,c))
  }
  for(const s of m.screens){
    const inputs=list(s,'components')
    distinct(inputs,'control on '+s.id)
    const keys=[]
    for(const key of inputs){
      const c=controls.get(key)
      assert(c,'Unknown instance '+key+' on '+s.id)
      if(c.type!=='text')keys.push(c.key??c.id)
      bound.add(key)
      used.add(c.definition)
    }
    distinct(keys,'input key on '+s.id)
    const actions=list(s,'actions')
    ids(actions,'label')
    for(const a of actions){
      check(a,a.component,true)
      used.add(a.component)
    }
  }
  for(const c of m.components)assert(bound.has(c.id),'Unused instance '+c.id)
  for(const d of defs.values())assert(used.has(d.id),'Unused definition '+d.id)
  return controls
}
module.exports={inspectLibrary,resolveControl,controlIndex}
