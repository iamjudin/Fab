// Shared by the checker and Screen. Do not copy resolved values into stored steps.
function expected(m,step){
  if(!step.rule)return step.expect
  const doc=m.docs.find(d=>d.id===step.rule.doc)
  const part=doc.versions[0].sections.find(s=>s.id===step.rule.section)
  return {...step.expect,...part.expect}
}
// A bounded collection uses the same keys that the record editors write.
function matchesQuery(query,value){
  const fold=x=>String(x??'').trim().normalize('NFC').toLowerCase()
  return fold(value).includes(fold(query))
}
// Check declared paths under one role. A field permits
// strings, a picker only its options. Screen fill examples are never actions.
const allowed=(item,role)=>!item.roles?.length||item.roles.includes(role.id)
const nonblank=value=>!!String(value??'').trim()
function trace(m,c,r,role,controls,screens){
  const targets=[],stack=[]
  let position=r.start,data={...m.data,...role.data,...r.data}
  // An editable control can keep its old value or supply one of its own.
  // A value unavailable on this control must already exist in its caller.
  // Retain that constraint when Cancel later restores the caller snapshot.
  function constrain(k,accept,wanted){
    let value=data[k]
    const inherited=[]
    while(typeof value==='object'){
      if(value.fixed!==undefined){value=value.fixed;break}
      if(wanted===undefined){
        // Each editable type offers at least one nonblank value.
        value.nonempty=true
        return true
      }
      if(value.nonempty&&!nonblank(wanted))return false
      inherited.push(value)
      if(value.text?typeof wanted==='string':value.options.includes(wanted)){
        value=wanted
        break
      }
      value=value.prior
    }
    if(!accept(value))return false
    for(const cell of inherited)cell.fixed=wanted
    return true
  }
  for(const [index,step] of r.steps.entries()){
    const s=screens.get(step.screen)
    const fail=(code,key)=>({targets,issue:{code,step:index+1,key}})
    if(!allowed(c,role)||!allowed(s,role))return fail('role')
    if(s.id!==position)return fail('sequence',position)
    const actions=s.actions.filter(a=>a.label===step.action&&allowed(a,role))
    if(!actions.length)return fail('role')
    if(actions.length>1)return fail('ambiguous',step.action)
    const a=actions[0]
    const outcome=expected(m,step)
    if(step.body&&step.body!==step.action&&!Object.keys(outcome||{}).length)return fail('unbound')
    for(const id of s.components){
      const control=controls.get(id)
      if(!allowed(control,role)||control.readOnly||control.type==='text')continue
      const k=control.key||id,prior=data[k],text=control.type==='field'
      data[k]={prior,text,options:control.type==='choice'?control.options:[true,false]}
    }
    for(const [k,v] of Object.entries(a.when||{})){
      if(!constrain(k,x=>x===v,v))return fail('guard',k)
    }
    for(const k of a.required)if(!constrain(k,nonblank))return fail('required',k)
    const row=s.filter?.items.find(item=>item.action===a.id)
    if(row){
      // Check visibility before the action mutates data or restores a caller.
      const k=s.filter.field
      const retained=key=>a.return!=='cancel'&&!Object.hasOwn(a.set||{},key)
      const query=a.when?.[k]??(retained(k)?outcome?.[k]:undefined)??''
      if(!constrain(k,x=>x===query,query))return fail('filter',k)
      if(nonblank(query)){
        const value=data[row.key]
        const title=(retained(row.key)?outcome?.[row.key]:undefined)??
          (typeof value==='object'?value.fixed:value)
        if(title===undefined||!matchesQuery(query,title)||
           !constrain(row.key,x=>x===title,title))return fail('filter',row.key)
      }
    }
    if(a.call)stack.push({position,data:{...data}})
    Object.assign(data,a.set)
    if(a.return){
      const parent=stack.pop()
      if(!parent)return fail('caller')
      position=parent.position
      if(a.return==='cancel')data=parent.data
    }else if(a.call)position=m.modules.find(t=>t.id===a.call).start
    else if(a.to)position=a.to
    if(!allowed(screens.get(position),role))return fail('role')
    if(step.target&&step.target!==position)return fail('destination',position)
    for(const [k,v] of Object.entries(outcome||{})){
      if(!constrain(k,x=>x===v,v))return fail('result',k)
    }
    targets.push(position)
  }
  return {targets}
}
function routes(m){
  const roles=m.roles.length?m.roles:[{id:'default'}]
  const screens=new Map(m.screens.map(s=>[s.id,s]))
  const controls=require('./library.cjs').controlIndex(m)
  const out=[]
  for(const c of m.cases)for(const [i,r] of c.runs.entries()){
    for(const role of roles){
      if(r.role&&r.role!==role.id)continue
      out.push({caseId:c.id,i,role:role.id,...trace(m,c,r,role,controls,screens)})
    }
  }
  return out
}
// Incomplete work remains reviewable. The opt-in delivery check also requires
// evidence and a usable run for each case in the submitted model.
function audit(m,paths,process){
  const issues=[]
  const add=(code,id)=>issues.push({code,id})
  if(!m.cases.length)add('no-cases',m.id)
  if(!m.definitions&&m.screens.some(s=>s.actions.length||s.components.length))add('missing-blueprint',m.id)
  const cited=new Set()
  for(const d of m.docs){
    const v=d.versions[0]
    for(const part of [v,...v.sections||[]])for(const id of part.stories||[])cited.add(id)
    for(const part of v.sections||[]){
      if(part.expect&&!m.cases.some(c=>c.runs.some(r=>r.steps.some(t=>
         t.rule?.doc===d.id&&t.rule.section===part.id))))add('untested-rule',d.id+'/'+part.id)
    }
    for(const q of [...v.questions||[],...v.research||[]])if(q.blocked)add('blocker',d.id+'/'+(q.number||q.id))
  }
  for(const s of m.stories){
    if(!s.jobId&&!s.job?.trim())add('missing-job',s.id)
    if(!cited.has(s.id))add('missing-evidence',s.id)
    if(!m.cases.some(c=>c.stories.includes(s.id)))add('missing-case',s.id)
  }
  for(const c of m.cases){
    if(!c.stories.length)add('missing-story',c.id)
    if(!c.runs.length)add('missing-run',c.id)
    for(const plan of c.planned)if(!plan.deferred)add('pending-run',c.id+'/'+plan.title)
    for(const [i,r] of c.runs.entries()){
      const candidates=paths.filter(t=>t.caseId===c.id&&t.i===i)
      if(!candidates.some(t=>!t.issue)){
        for(const t of candidates)issues.push({id:c.id,run:i+1,role:t.role,...t.issue})
      }
      if(!r.steps.at(-1).target&&!Object.keys(expected(m,r.steps.at(-1))||{}).length)add('unchecked-end',c.id+'/'+(i+1))
    }
  }
  for(const issue of process?.issues||[])issues.push({code:'process-'+issue.level,id:issue.step,message:issue.message})
  return issues
}
module.exports={routes,audit,expected,matchesQuery}
