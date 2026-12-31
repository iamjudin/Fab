// Version snapshots are authoritative. Only the newest version participates in review.
const {isDeepStrictEqual:equal}=require('node:util')
const topics=['intake','research','goals','value','rules','capabilities','scope']
const check=(ok,message)=>{if(!ok)throw Error(message)}
const required=(x,k)=>check(typeof x[k]==='string'&&x[k].trim(),'Missing '+k)
const items=(x,k)=>{
  if(x[k]===undefined)return []
  check(Array.isArray(x[k]),'Expected array '+k)
  return x[k]
}
function current(m,kind){
  return m.docs.flatMap(d=>items(d.versions[0],kind).map(item=>({doc:d.id,item})))
}
function inspect(m){
  if(m.board===undefined)return
  check(m.board===1&&m.id,'Expected board 1 and stable project id')
  const seen=new Set(), numbers=new Map(), stories=new Set(m.stories.map(s=>s.id))
  for(const entry of m.stories)if(entry.review!==undefined)required(entry,'review')
  for(const row of m.log){
    check(row.kind!=='question','Keep questions in Docs')
    if(row.resolves!==undefined){
      check(row.kind==='decision'&&Number.isSafeInteger(row.resolves)&&row.resolves>0,'Expected numbered decision')
      required(row,'body')
      for(const id of items(row,'unchanged'))check(stories.has(id),'Unknown unchanged story '+id)
    }
  }
  for(const d of m.docs){
    check(topics.includes(d.topic)&&!seen.has(d.topic),'Missing or duplicate topic '+d.topic)
    seen.add(d.topic)
    check(d.versions.length&&new Set(d.versions.map(v=>v.title)).size===d.versions.length,'Expected unique versions for '+d.id)
    for(const v of d.versions){
      const ids=new Set()
      for(const section of items(v,'sections')){
        required(section,'title');required(section,'body')
        if(section.id===undefined&&section.stories===undefined)continue
        required(section,'id')
        check(!ids.has(section.id),'Duplicate section '+section.id)
        ids.add(section.id)
        const links=items(section,'stories')
        if(v===d.versions[0])for(const id of links)check(stories.has(id),'Unknown section story '+id)
      }
      for(const a of items(v,'assumptions')){required(a,'body');required(a,'reason')}
      const local=new Set()
      for(const q of items(v,'questions')){
        check(Number.isSafeInteger(q.number)&&q.number>0&&!local.has(q.number),'Invalid or duplicate question '+q.number)
        local.add(q.number)
        check(!numbers.has(q.number)||numbers.get(q.number)===d.id,'Question number reused across documents')
        numbers.set(q.number,d.id)
        required(q,'title')
        for(const option of items(q,'options'))required({option},'option')
        if(q.recommend!==undefined){
          check(Number.isInteger(q.recommend)&&q.recommend>0&&q.recommend<=q.options?.length,'Unknown recommendation')
          required(q,'reason')
        }
      }
      for(const r of items(v,'research')){
        check(d.topic==='research','Research belongs in research topic')
        for(const k of ['id','title','method','reason','evidence','stage'])required(r,k)
        check(['suggested','prepared','started','received','applied'].includes(r.stage),'Unknown research stage')
        if(['received','applied'].includes(r.stage))required(r,'source')
        if(r.stage==='applied'){required(r,'outcome');check(!r.blocked,'Applied research still blocked')}
      }
      for(const x of [...items(v,'questions'),...items(v,'research')]){
        if(x.blocked!==undefined){required(x,'blocked');required(x,'reason');required(x,'unblock')}
        for(const s of items(x,'stories'))check(stories.has(s),'Unknown affected story '+s)
      }
    }
    for(const s of items(d.versions[0],'stories'))check(stories.has(s),'Unknown story '+s)
  }
  m.docs.sort((a,b)=>topics.indexOf(a.topic)-topics.indexOf(b.topic))
  const research=current(m,'research')
  check(new Set(research.map(x=>x.item.id)).size===research.length,'Duplicate research')
  for(const l of m.log)if(l.resolves)check(l.docs.includes(numbers.get(l.resolves)),'Missing question history for '+l.resolves)
  for(const d of m.docs){
    const active=d.versions[0].questions||[]
    for(const v of d.versions.slice(1))for(const q of v.questions||[]){
      check(active.some(a=>a.number===q.number)||m.log.some(l=>l.resolves===q.number),'Missing decision for '+q.number)
    }
  }
  m.topicOrder=topics
}
function compare(old,m){
  if(old?.board!==1)return
  check(m.board===1&&m.id===old.id,'Wrong Board or lost review history')
  for(const d of old.docs){
    const next=m.docs.find(n=>n.id===d.id)
    check(next?.topic===d.topic&&equal(next.versions.slice(-d.versions.length),d.versions),'Preserve versions for '+d.id)
  }
  const studies=current(m,'research')
  for(const {item:r} of current(old,'research')){
    const next=studies.find(x=>x.item.id===r.id)?.item
    check(next,'Missing research '+r.id)
    if(r.blocked&&!next.blocked)check(next.stage==='applied'||next.clearReason?.trim(),'Explain cleared research blocker '+r.id)
  }
  for(const {item:q} of current(m,'questions')){
    const prior=old.docs.flatMap(d=>d.versions).flatMap(v=>v.questions||[]).find(x=>x.number===q.number)
    if(prior)check(prior.title===q.title||q.rewordedFrom===prior.title,'Question changed without rewordedFrom '+q.number)
  }
  const added=m.log.filter(l=>!old.log.some(o=>o.id===l.id))
  for(const l of old.log)check(m.log.some(n=>equal(l,n)),'Preserve event '+l.id)
  // History joins each resolution to a closure of the same numbered question.
  for(const n of new Set(old.log.map(l=>l.resolves).filter(Boolean))){
    const ids=model=>model.log.filter(l=>l.resolves===n).map(l=>l.id)
    const prior=ids(old)
    check(equal(ids(m).slice(0,prior.length),prior),'Preserve decision order for '+n)
  }
  const open=current(m,'questions').map(x=>x.item.number)
  const closed=current(old,'questions').filter(x=>!open.includes(x.item.number))
  for(const {item:q} of closed){
    check(added.filter(l=>l.resolves===q.number).length===1,'Expected one decision for '+q.number)
    for(const id of q.stories||[]){
      const before=old.stories.find(s=>s.id===id),after=m.stories.find(s=>s.id===id)
      check(after&&(!equal(before,after)||added.some(l=>l.resolves===q.number&&l.unchanged?.includes(id)&&l.reason?.trim())),'Review affected story '+id)
    }
  }
  for(const l of added)if(l.resolves)check(closed.some(x=>x.item.number===l.resolves),'Unexpected resolution '+l.resolves)
}
// Navigation is context. Only the changed evidence seeds a review.
// Include removed links and former routes. Shared screens never seed other cases.
function impact(old,m){
  const changes=[], warnings=[]
  const all=m.docs.filter(d=>m.stories.length>1&&new Set(d.versions[0].stories||[]).size===m.stories.length)
  if(all.length>1||all.some(d=>d.topic==='rules'))warnings.push('Check all-story links on '+all.map(d=>d.id).join(', ')+'. Link specific evidence where possible.')
  if(old?.board!==1)return {changes,warnings}
  const traces=new Map()
  function paths(model){
    if(!traces.has(model))traces.set(model,require('./routes.cjs').routes(model))
    return traces.get(model)
  }
  function record(doc,part,before,after){
    if(equal(before,after))return
    const stories=[...new Set([...(before?.stories||[]),...(after?.stories||[])])]
    if(!stories.length)warnings.push('Unscoped change: '+doc+'/'+part+'. Review dependencies manually.')
    const cases=new Set(),runs=new Set(),screens=new Set()
    for(const model of [old,m])for(const c of model.cases){
      if(!c.stories.some(id=>stories.includes(id)))continue
      cases.add(c.id)
      for(const id of c.screens)screens.add(id)
      for(const [i,r] of c.runs.entries()){
        runs.add(c.id+'/'+r.title)
        screens.add(r.start)
        for(const step of r.steps){
          screens.add(step.screen)
          if(step.target)screens.add(step.target)
        }
        // A final action can open a screen without an explicit target assertion.
        for(const path of paths(model))if(path.caseId===c.id&&path.i===i)
          for(const id of path.targets)screens.add(id)
      }
    }
    changes.push({doc,part,stories,cases:[...cases],runs:[...runs],screens:[...screens]})
  }
  for(const d of m.docs){
    const a=old.docs.find(x=>x.id===d.id)?.versions[0], b=d.versions[0]
    if(equal(a,b))continue
    // Older sections without an identity stay at document granularity.
    const general=v=>v&&({body:v.body,source:v.source,stories:v.stories,
      assumptions:v.assumptions,sections:(v.sections||[]).filter(s=>!s.id)})
    record(d.id,'body',general(a),general(b))
    for(const [kind,key] of [['sections','id'],['questions','number'],['research','id']]){
      const index=v=>new Map((v?.[kind]||[]).filter(x=>x[key]!=null).map(x=>[x[key],x]))
      const left=index(a),right=index(b)
      for(const id of new Set([...left.keys(),...right.keys()]))
        record(d.id,kind+'/'+id,left.get(id),right.get(id))
    }
  }
  return {changes,warnings}
}
function counts(m){
  return Object.fromEntries(['questions','research'].map(k=>{
    const rows=current(m,k).filter(x=>x.item.stage!=='applied')
    const blocked=rows.filter(x=>x.item.blocked).length
    return [k,{blocked,open:rows.length-blocked}]
  }))
}
module.exports={inspect,compare,counts,impact}
