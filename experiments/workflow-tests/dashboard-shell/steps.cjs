// Exercise the embedded renderer before mounting. Only the step assertion
// varies in memory. Do not edit the project or navigate by synthetic callers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync(process.argv[2],'utf8')
const model=html.split('id="model">')[1].split('</script>')[0]
const source=html.split('<script>')[1].split('\nrender()')[0]
for(const [choice,action,expect,done] of [
  ['B','Confirm',{bin:'B'},true],['A','Confirm',{bin:'B'},false],
  ['B','Discard',{bin:'B'},false],['B','Confirm',undefined,false]
]){
  const context={document:{querySelector:()=>({textContent:model})},location:{pathname:'offline'},choice,action,expect}
  vm.runInNewContext(source+`
    const u=m.cases[0],step=u.runs[0].steps.at(-1)
    step.body='Choose B'
    step.expect=expect
    launch(u,0)
    const click=name=>act(screen(current().screen).actions.find(a=>a.label===name))
    click('Change locker')
    click('Continue')
    component(by('components','locker'),current())
    buttons[choice==='B'?1:0]()
    click(action)
    globalThis.complete=current().step===3
  })()`,context)
  assert.equal(context.complete,done)
}
console.log('PASS correct, wrong, canceled and unbound exact steps')
