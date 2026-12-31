// Compare route feasibility to exhaustive concrete input choices on each
// deterministic five-step sample. Nested Save and Cancel share one editable
// key. Only the finite values below occur in guards, writes and assertions.
const assert=require('node:assert/strict')
const root='../../../plugins/fab/skills/prototype/scripts/dashboard/'
const {routes}=require(root+'routes.cjs')
const {validate}=require(root+'build.cjs')
const strings=['',' ','a','b','c','other']
const values=[...strings,true,false]
const controls={field:strings,choice:['a','b'],toggle:[true,false],none:[]}
const nonempty=v=>!!String(v??'').trim()
const choices=['none','field','choice','toggle']
let seed=118,exercised=0,passed=0,wrong=0
function random(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
function pick(seq){return seq[random(seq.length)]}
function step(kind,control){
 return {kind,control,required:random(5)===0,guard:random(5)===0?pick(values):undefined,
  write:random(6)===0?pick(values):undefined,want:random(4)===0?pick(values):undefined}
}
function check(spec,initial){
 const c={id:'case',title:'Nested edits',runs:[{title:'Edit',start:'s0',steps:[]}]}
 const m={board:1,id:'nested',name:'Nested edits',roles:[],screens:[],modules:[],components:[],cases:[c],data:{key:initial}}
 // Each caller can have two actions. Distinct visits share its control.
 const visits=[0,1,2,1,0]
 let possible=[[initial]]
 for(const [i,t] of spec.entries()){
  const screen='s'+visits[i],action='a'+i
  let s=m.screens[visits[i]]
  if(!s){
   m.screens.push(s={id:screen,title:screen,module:i?'m'+(i-1):undefined,actions:[],components:[]})
   if(t.control!=='none'){
    s.components.push('input'+screen)
    m.components.push({id:'input'+screen,title:'Value',type:t.control,key:'key',options:['a','b']})
   }
  }
  const a={label:action,required:t.required?['key']:[]}
  if(t.kind==='call'){
   a.call='m'+i;m.modules.push({id:a.call,title:a.call,start:'s'+(i+1)})
  }else if(t.kind!=='end')a.return=t.kind
  else a.to=screen
  if(t.write!==undefined)a.set={key:t.write}
  if(t.guard!==undefined)a.when={key:t.guard}
  s.actions.push(a)
  c.runs[0].steps.push({screen,action,expect:t.want===undefined?undefined:{key:t.want}})
  const next=new Map()
  for(const stack of possible)for(const value of new Set([stack.at(-1),...controls[t.control]])){
   if(t.guard!==undefined&&value!==t.guard||t.required&&!nonempty(value))continue
   const frame=[...stack.slice(0,-1),value]
   if(t.kind==='call')frame.push(value)
   if(t.write!==undefined)frame[frame.length-1]=t.write
   if(t.kind==='cancel')frame.pop()
   if(t.kind==='save'){const saved=frame.pop();frame[frame.length-1]=saved}
   if(t.want!==undefined&&frame.at(-1)!==t.want)continue
   next.set(JSON.stringify(frame),frame)
  }
  possible=[...next.values()]
 }
 const expected=!!possible.length
 const result=routes(validate(m))[0]
 if(!result.issue)passed++
 if(expected!==!result.issue){
  if(wrong++<3)console.log(JSON.stringify({initial,spec,expected,result}))
 }
 exercised++
}
for(let n=0;n<Number(process.argv[2]||15000);n++){
 const [a,b,c]=[pick(choices),pick(choices),pick(choices)]
 const spec=['call','call',pick(['save','cancel']),pick(['save','cancel']),'end']
 check(spec.map((k,i)=>step(k,[a,b,c,b,a][i])),pick(values))
}
console.log({exercised,passed,wrong})
assert.ok(passed>0&&passed<exercised)
assert.equal(wrong,0)
