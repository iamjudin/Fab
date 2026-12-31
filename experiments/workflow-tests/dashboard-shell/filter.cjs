// Test the product screen and checker together without a browser or external dependencies.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {build,validate}=require('../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const {routes}=require('../../../plugins/fab/skills/prototype/scripts/dashboard/routes.cjs')
const action=(id,label,props)=>({id,label,component:'button',variant:'main',...props})
const m={
 board:1,id:'seeds',name:'Seeds',start:'stock',data:{q:'',first:'Blue corn',second:'Blue sage'},
 definitions:[
  {id:'field',title:'Text Field',type:'field',group:'Molecules',body:'Edit',samples:[{title:'Blank',value:''}]},
  {id:'caption',title:'Text',type:'text',group:'Atoms',body:'Name',samples:[{title:'Label'}]},
  {id:'button',title:'Button',type:'button',group:'Molecules',body:'Continue',samples:[{title:'Active'}],
   variants:[{id:'main',title:'Primary',style:'primary'}]}],
 components:[{id:'search',key:'q',definition:'field',title:'Find seeds'},
  {id:'one',definition:'caption',title:'Packet one',content:'{first}'},
  {id:'two',definition:'caption',title:'Packet two',content:'{second}'},
  {id:'first',definition:'field',title:'Change name'}],
 modules:[{id:'seed',title:'Packet',start:'edit'}],
 screens:[
  {id:'stock',title:'Stock',components:['search','one','two'],
   filter:{field:'q',items:[{key:'first',text:'one',action:'a'},{key:'second',text:'two',action:'b'}],empty:'No <matches>'},
   actions:[action('a','First',{call:'seed'}),action('b','Second',{to:'other'}),action('clear','Clear',{set:{q:''}})]},
  {id:'edit',title:'Edit',module:'seed',components:['first'],
   actions:[action('save','Save',{return:'save'}),action('cancel','Cancel',{return:'cancel'})]},
  {id:'other',title:'Second',body:'{second}',actions:[action('back','Back',{to:'stock'})]}],
 cases:[{id:'check',title:'Find packet',runs:[{title:'Find sage',start:'stock',steps:[
  {screen:'stock',action:'Second',target:'other',expect:{q:' SAGE '}}]}]}]
}
function issue(change){
 const copy=structuredClone(m)
 change(copy)
 return routes(validate(copy))[0].issue?.code
}
assert.equal(issue(()=>{}),undefined)
assert.equal(issue(x=>x.data.second='Corn'),'filter')
assert.equal(issue(x=>x.cases[0].runs[0].data={second:'Blueberry'}),'filter')
assert.equal(issue(x=>x.screens[0].actions[1].when={q:'corn'}),'filter')
assert.equal(issue(x=>x.screens[0].actions[1].set={q:' SAGE '}),undefined)
for(const change of [
 (s,x)=>x.components[0].readOnly=true,
 s=>s.filter.field='search',s=>s.filter.field='missing',s=>s.filter.items=[],
 s=>s.filter.items[0].text='search',s=>s.filter.items[0].key='q',
 s=>s.filter.items[1].action='a',s=>s.filter.items[0].action='save',
 s=>s.filter.items[0].key='missing',s=>s.filter.items[0].text='two']){
 const copy=structuredClone(m)
 change(copy.screens[0],copy)
 assert.throws(()=>validate(copy),/filter|record key/)
}
const html=build(m)
const code=html.split('<script>')[1].split('\nrender()\n')[0]
const script=new vm.Script(code+'\nreturn {buttons,current,device,screen,screenComponents,inspectUse,restore,persist,launch,by};})()')
const store=new Map()
function load(){
 const sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
 const model={textContent:html.match(/id="model">([^<]+)<\/script>/)[1]}
 const document={querySelector:q=>q==='#model'?model:{}}
 return script.runInNewContext({sessionStorage,document,window:{},location:{pathname:'/check'},structuredClone},{timeout:1000})
}
let ui=load()
const view=()=>ui.device(ui.current())
const enter=value=>ui.buttons[+view().match(/data-edit="(\d+)"/)[1]](value)
function click(label){
 const tag=view().match(/<button [^>]+>[^<]*<\/button>/g).find(t=>t.endsWith('>'+label+'</button>'))
 assert.ok(tag&&!tag.includes(' disabled'),label)
 return ui.buttons[+tag.match(/data-n="(\d+)"/)[1]]
}
const stale=click('First')
enter(' blue ')
assert.match(view(),/Blue corn.*Blue sage/)
enter('SAGE')
assert.doesNotMatch(view(),/Blue corn|>First</)
const bindings=ui.screenComponents(ui.screen('stock'),ui.current())
assert.doesNotMatch(bindings,/Packet one|First/)
assert.match(bindings,/Packet two/)
stale()
assert.equal(ui.current().screen,'stock')
ui.inspectUse('stock','stock:field:one')
assert.match(view(),/Blue corn/)
ui.restore()
assert.equal(ui.current().data.q,'SAGE')
enter('absent')
assert.match(view(),/role="status">No &lt;matches&gt;/)
assert.doesNotMatch(view(),/>First<|>Second</)
click('Clear')()
click('First')()
enter('Café <new>')
click('Save')()
enter('CAFE\u0301')
ui.persist()
ui=load()
assert.match(view(),/Café &lt;new&gt;/)
assert.doesNotMatch(view(),/Blue sage/)
click('First')()
enter('Replacement')
click('Cancel')()
assert.match(view(),/Café &lt;new&gt;/)
click('First')()
enter('Replacement')
click('Save')()
assert.match(view(),/No &lt;matches&gt;/)
enter('place')
assert.match(view(),/Replacement/)
ui.launch(ui.by('cases','check'),0)
enter(' SAGE ')
click('Second')()
assert.equal(ui.current().step,1)
console.log('PASS filter validation, route visibility, state, edit, cancel, preview, reload and launch')
