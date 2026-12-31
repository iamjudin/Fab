// A print desk must approve a proof before queuing it. Authors can separately
// check the pickup location. Intake and the press disagree on permitted inks.
// The press confirms blue, then replaces it with black. Pickup must not change.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const folder=process.argv[2]
const builder=path.resolve(__dirname,'../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const {build,validate}=require(builder)
const {routes,audit}=require(path.join(path.dirname(builder),'routes.cjs'))
const job={id:'poster',kind:'human',title:'Collect a poster before the show'}
const intake={id:'paper',board:1,name:'Print desk',jobs:[job],stories:[
 {id:'proof',title:'Check the ink',kind:'human',jobId:'poster',body:'I want to approve the ink before the press starts.'},
 {id:'collect',title:'Find the desk',kind:'human',jobId:'poster',body:'I need the pickup point before I leave.'}],
 docs:[{id:'terms',topic:'rules',title:'Printing',versions:[{title:'v1',body:'Press terms',questions:[
  {number:1,title:'Which ink is available?',source:'Intake allows red. Press sheet specifies blue.',
   blocked:'Ink choice',reason:'The documents disagree.',unblock:'Confirm the press sheet.',stories:['proof']}],
  sections:[{id:'pickup',title:'Pickup',body:'Collect at Dock 2.',stories:['collect']}]}]}]}
function production(ink){
 const m=structuredClone(intake)
 const versions=m.docs[0].versions
 versions.unshift({title:'v2',body:'Press terms',sections:[...versions[0].sections,
   {id:'ink',title:'Ink',body:'Approve '+ink+' ink.',source:'Press confirmation',expect:{ink},stories:['proof']}]})
 m.stories[0].review='Confirmed '+ink
 m.log=[{id:'choose',title:'Press confirmed',date:'2026-12-31',kind:'decision',resolves:1,
  docs:['terms'],stories:['proof'],body:'Use '+ink+' ink.'}]
 m.definitions=[
  {id:'pick',type:'choice',title:'Picker',group:'Molecules',body:'Choose the ink',samples:[{title:'Selected',option:0}]},
  {id:'action',type:'button',title:'Button',group:'Molecules',body:'Proceed',samples:[{title:'Enabled'}],variants:[{id:'main',title:'Primary',style:'primary'},
    {id:'other',title:'Secondary',style:'secondary'}]}]
 m.components=[{id:'ink',title:'Ink',definition:'pick',options:[ink,'Red']}]
 const a=(id,label,options)=>({id,label,component:'action',variant:'main',...options})
 m.start='draft'
 m.modules=[{id:'preview',title:'Approve proof',start:'proof'}]
 m.screens=[
  {id:'draft',title:'Draft',actions:[a('open','Review',{call:'preview'}),a('send','Send',{to:'queue',when:{ink}}),a('where','Where',{to:'desk',variant:'other'})]},
  {id:'proof',title:'Proof',module:'preview',components:['ink'],fill:{ink},actions:[
    a('approve','Approve',{return:'save',required:['ink']}),a('cancel','Cancel',{return:'cancel'})]},
  {id:'queue',title:'Waiting',actions:[a('next','Print',{to:'print',set:{ready:true}})]},
  {id:'print',title:'Printed',body:'Printed in {ink}.'},{id:'desk',title:'Dock 2'}]
 m.cases=[
  {id:'send',title:'Send to press',stories:['proof'],runs:[{title:'Print proof',start:'draft',steps:[
    {screen:'draft',action:'Review'},{screen:'proof',action:'Approve',rule:{doc:'terms',section:'ink'}},
    {screen:'draft',action:'Send'},{screen:'queue',action:'Print',expect:{ready:true,ink}}]}]},
  {id:'pickup',title:'Find pickup',stories:['collect'],runs:[{title:'Check location',start:'draft',steps:[
    {screen:'draft',action:'Where',target:'desk'}]}]}]
 return m
}
const original=production('Blue'), revision=production('Black')
revision.docs[0].versions=[{...revision.docs[0].versions[0],title:'v3'},...original.docs[0].versions]
revision.log=original.log
const compile=(m,verify=true)=>{
 const file=path.join(folder,'input.json')
 fs.writeFileSync(file,JSON.stringify(m))
 return spawnSync(process.execPath,[builder,file,folder,...verify?['--verify']:[]],{encoding:'utf8'})
}
const output=()=>fs.readFileSync(path.join(folder,'index.html'))
const check=(m,verify=true)=>{
 const result=compile(m,verify)
 assert.equal(result.status,0,result.stderr)
 return result
}
fs.mkdirSync(folder,{recursive:true})
assert.equal(fs.readdirSync(folder).length,0,'Use an empty test directory')
check(intake,false)
assert.match(compile(intake).stderr,/blocker/)
check(original)
const saved=output()
const implicit=structuredClone(original)
delete implicit.start
assert.match(check(implicit).stderr,/Implicit Board start/)
const previousImplicit=output()
implicit.screens.reverse()
assert.match(compile(implicit).stderr,/implicit-start-changed/)
assert.deepEqual(output(),previousImplicit)
implicit.start='draft'
check(implicit)
check(original)
assert.deepEqual(output(),saved)
const byRole=structuredClone(original)
byRole.roles=[{id:'desk',title:'Desk',start:'desk'},{id:'press',title:'Press'}]
check(byRole)
const savedRoles=output()
delete byRole.roles[0].start
assert.match(compile(byRole).stderr,/implicit-role-start-changed/)
assert.deepEqual(output(),savedRoles)
byRole.roles[0].start='draft'
check(byRole)
check(original)
assert.deepEqual(output(),saved)
const inspect=m=>{const x=validate(structuredClone(m));return audit(x,routes(x))}
const later=structuredClone(original)
later.cases[0].planned=[{title:'Reprint',reason:'Outside the first version',deferred:true}]
assert.deepEqual(inspect(later),[])
later.cases[0].planned[0].deferred='false'
assert.throws(()=>inspect(later),/Invalid deferred/)
const cases=[
 ['pending-run',m=>m.cases[0].planned=[{title:'Review changes',reason:'No route yet'}]],
 ['sequence',m=>m.cases[0].runs[0].steps.splice(2,1)],
 ['destination',m=>m.cases[0].runs[0].steps[1].target='desk'],
 ['ambiguous',m=>m.screens[0].actions.push({...m.screens[0].actions[0],id:'other'})],
 ['result',m=>m.screens[2].actions[0].set.ready=false],
 ['result',m=>m.screens[1].actions[0].return='cancel'],
 ['result',m=>{m.components[0].options[0]='Yellow';delete m.screens[1].fill}],
 ['required',m=>{m.components[0].readOnly=true;delete m.screens[1].fill}],
 ['guard',m=>m.screens[0].actions[1].when.ink='Red'],
 ['unbound',m=>m.cases[0].runs[0].steps[0].body='Check before printing'],
 ['role',m=>{m.roles=[{id:'author',title:'Author'},{id:'press',title:'Press'}];m.screens[2].roles=['press'];m.cases[0].runs[0].role='author'}],
 ['missing-case',m=>m.cases.pop()],
 ['missing-job',m=>delete m.stories[0].jobId],
 ['missing-story',m=>delete m.cases[1].stories],
 ['missing-evidence',m=>m.stories.push({id:'extra',title:'Unknown',kind:'human',jobId:'poster'})],
 ['missing-run',m=>delete m.cases[1].runs],
 ['unchecked-end',m=>delete m.cases[1].runs[0].steps[0].target]]
for(const [code,mutate] of cases){
 const m=structuredClone(original)
 mutate(m)
 const result=compile(m)
 assert.equal(result.status,1,code)
 assert.ok(result.stderr.includes('"code":"'+code+'"'),code+' '+result.stderr)
 assert.deepEqual(output(),saved)
 if(code==='sequence')fs.writeFileSync(path.join(folder,'broken.html'),build(m))
}
const unlinked=structuredClone(original)
delete unlinked.cases[0].runs[0].steps[1].rule
unlinked.cases[0].runs[0].steps[1].expect={ink:'Blue'}
assert.ok(inspect(unlinked).some(i=>i.code==='untested-rule'))
for(const [mutation,reason] of [
 [m=>m.cases[0].runs[0].steps[1].rule.section='other',/Unknown current rule/],
 [m=>m.cases[0].runs[0].steps[1].expect={ink:'Red'},/Conflicting rule/],
 [m=>m.cases[0].stories=['collect'],/common Story/]
]){
 const m=structuredClone(original)
 mutation(m)
 assert.throws(()=>build(m),reason)
}
// A prose update with an explicit new criterion must catch a stale picker.
const stale=structuredClone(original)
stale.docs=revision.docs
assert.match(compile(stale).stderr,/"code":"result"/)
assert.deepEqual(output(),saved)
const reordered=structuredClone(original)
for(const items of [reordered.screens,reordered.stories,reordered.cases,reordered.definitions])items.reverse()
assert.deepEqual(inspect(reordered),[])
const returned=structuredClone(original)
returned.cases[0].runs[0].data={ink:'Blue'}
returned.cases[0].runs[0].steps[1].action='Cancel'
assert.deepEqual(inspect(returned),[])
// Text may be entered deliberately without a sample. A required value cannot
// simultaneously be blank. A role-scoped input is not available to its peer.
const free=structuredClone(original)
free.definitions[0].type='field'
free.definitions[0].samples=[{title:'Blank',value:''}]
delete free.components[0].options
delete free.screens[1].fill
assert.deepEqual(inspect(free),[])
free.roles=[{id:'desk',title:'Desk'},{id:'guest',title:'Guest'}]
free.components[0].roles=['desk']
assert.deepEqual(inspect(free),[])
free.cases[0].runs[0].role='guest'
assert.ok(inspect(free).some(i=>i.code==='required'))
free.cases[0].runs[0].role='desk'
free.docs[0].versions[0].sections[1].expect.ink=''
assert.ok(inspect(free).some(i=>i.code==='result'))
// The process must see the same editable control as Screen, including variants.
for(const type of ['field','choice','toggle']){
 const p=structuredClone(original)
 const form=p.screens[0]
 const field=p.components[0],def=p.definitions[0]
 def.type=type
 def.variants=[{id:'editable',title:'Editable',readOnly:false}]
 def.samples=[{title:'Default'}]
 if(type!=='choice')delete field.options
 field.variant='editable'
 field.key='recipient'
 delete p.screens[1].fill
 form.components=[field.id]
 form.actions[2].required=['recipient']
 form.actions[2].set={received:true}
 p.screens.at(-1).body='Received · {received}'
 p.roles=[{id:'desk',title:'Desk'},{id:'other',title:'Other'}]
 p.process={steps:[{id:'sign',title:'Sign',caseId:'pickup',role:'desk',screen:'draft',
   action:'Where',result:{id:'receipt',title:'Receipt',screen:'desk',expect:{received:true}}}]}
 const issues=()=>{let result;build(structuredClone(p),null,r=>result=r.issues);return result}
 assert.deepEqual(issues(),[])
 def.variants[0].readOnly=true
 assert.match(issues()[0].message,/recipient/)
 def.variants[0].readOnly=false
 field.roles=['other']
 assert.match(issues()[0].message,/recipient/)
}
const update=check(revision)
const changed=JSON.parse(update.stderr.split('Review candidates: ')[1].split('\n')[0])
assert.equal(changed.length,1)
assert.equal(changed[0].part,'sections/ink')
assert.deepEqual(changed[0].cases,['send'])
assert.deepEqual(changed[0].screens,['draft','proof','queue','print'])
const current=output()
assert.doesNotMatch(check(revision).stderr,/Review candidates/)
assert.deepEqual(output(),current)
// A reopened question can have a new title. Earlier decisions keep the title
// from the last open version before their own closure, regardless of sorting.
const reopened=structuredClone(revision)
const versions=reopened.docs[0].versions
const previousQuestion=versions.at(-1).questions[0]
const changedTitle='Which ink is available for the second batch?'
versions.unshift({...structuredClone(versions[0]),title:'v4',questions:[
 {...previousQuestion,title:changedTitle,rewordedFrom:previousQuestion.title}]})
function historyTitles(model){
 const page=build(structuredClone(model))
 const code=page.split('<script>')[1].split('\nrender()\n')[0]
 const data=page.match(/id="model">([^<]+)<\/script>/)[1]
 const document={querySelector:q=>q==='#model'?{textContent:data}:{}}
 return require('node:vm').runInNewContext(code+'\nreturn m.log.map(resolvedTitle).join("|");})()',
  {document,window:{},location:{pathname:'/history'}},{timeout:1000})
}
const first='<p>1. '+previousQuestion.title+'</p>'
assert.equal(historyTitles(reopened),first)
const second=structuredClone(reopened)
second.docs[0].versions.unshift({...structuredClone(versions[1]),title:'v5'})
second.log.push({...second.log[0],id:'batch',title:'Second batch approved',body:'Black again.',
 unchanged:['proof'],reason:'Same ink'})
build(structuredClone(second),validate(structuredClone(reopened)))
assert.equal(historyTitles(second),first+'|<p>1. '+changedTitle+'</p>')
const reversed=structuredClone(second)
reversed.log.reverse()
assert.throws(()=>build(reversed,validate(structuredClone(second))),/Preserve decision order/)
console.log('PASS print intake, decision, '+cases.length+' rejected updates, two controls, scoped change and identical rebuild')
