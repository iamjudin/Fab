// Exercise the generated Board's own handlers and storage boundary in Node.
// This fixture provides no DOM event dispatch, layout or browser coverage.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {build}=require('../../../plugins/fab/skills/prototype/scripts/dashboard/build.cjs')
const m={
 board:1,id:'packing',name:'Packing',
 roles:[{id:'packer',title:'Packer',start:'parcel'},{id:'dispatcher',title:'Dispatcher',start:'queue'}],
 data:{memo:'draft'},
 definitions:[
  {id:'field',title:'Text Field',type:'field',group:'Molecules',body:'Edit',samples:[{title:'Blank',value:''}]},
  {id:'button',title:'Button',type:'button',group:'Molecules',body:'Continue',samples:[{title:'Active'}],
   variants:[{id:'main',title:'Primary',style:'primary'}]}],
 components:[{id:'memo',definition:'field',title:'Memo'}],
 modules:[{id:'address',title:'Address',start:'edit'},{id:'comment',title:'Comment',start:'note'}],
 screens:[
  {id:'parcel',title:'Parcel',roles:['packer'],actions:[{label:'Address',call:'address'}]},
  {id:'queue',title:'Queue',roles:['dispatcher'],actions:[{label:'Inspect',call:'address'}]},
  {id:'edit',title:'Edit',module:'address',components:['memo'],actions:[
   {label:'Note',call:'comment'},{label:'Discard',return:'cancel'},{label:'Accept',return:'save'}]},
  {id:'note',title:'Note',module:'comment',components:['memo'],
   states:[{title:'Example',data:{memo:'sample'}}],
   actions:[{label:'Save',return:'save'},{label:'Cancel',return:'cancel'}]}
 ]
}
for(const s of m.screens)for(const [i,a] of s.actions.entries())
 Object.assign(a,{id:'action'+i,component:'button',variant:'main'})
const html=build(m)
const source=html.split('<script>')[1].split('</script>')[0]
const entry=source.indexOf('\nrender()\n')
assert.ok(entry>0)
const script=new vm.Script(source.slice(0,entry)+'\nreturn {buttons,current,device,roleList,switchRole,persist,sample,restore,reset};})()')
const store=new Map()
function load(){
 const sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
 const model={textContent:html.match(/id="model">([^<]+)<\/script>/)[1]}
 const document={querySelector:q=>q==='#model'?model:{}}
 return script.runInNewContext({sessionStorage,document,window:{},location:{pathname:'/check'},structuredClone},{timeout:1000})
}
let ui=load()
function markup(){
 ui.buttons.length=0
 return ui.device(ui.current())
}
function press(label){
 const tag=markup().match(/<button [^>]+>[^<]*<\/button>/g).find(t=>t.endsWith('>'+label+'</button>'))
 assert.ok(tag&&!tag.includes(' disabled'))
 ui.buttons[+tag.match(/data-n="(\d+)"/)[1]]()
}
function enter(text){
 const index=markup().match(/data-edit="(\d+)"/)[1]
 ui.buttons[+index](text)
}
function resume(screen,memo,callers){
 ui.persist()
 ui=load()
 const x=ui.current()
 assert.equal(x.screen,screen)
 assert.equal(x.data.memo,memo)
 assert.deepEqual(Array.from(x.stack,f=>f.caller),callers)
}
for(const child of ['Save','Cancel'])for(const parent of ['Accept','Discard']){
 ui.reset()
 press('Address')
 enter('home')
 press('Note')
 enter('new')
 ui.sample('note',0)
 enter('preview')
 press('Save')
 resume('edit','preview',['parcel'])
 ui.restore()
 resume('note','new',['parcel','edit'])
 ui.switchRole(ui.roleList[1])
 ui.reset()
 press('Inspect')
 enter('desk')
 resume('edit','desk',['queue'])
 ui.switchRole(ui.roleList[0])
 resume('note','new',['parcel','edit'])
 press(child)
 const value=child==='Save'?'new':'home'
 resume('edit',value,['parcel'])
 press(parent)
 resume('parcel',parent==='Accept'?value:'draft',[])
 ui.switchRole(ui.roleList[1])
 press('Accept')
 resume('queue','desk',[])
 ui.switchRole(ui.roleList[0])
}
console.log('PASS nested save and cancel, two callers, role switch, preview and storage reload')
