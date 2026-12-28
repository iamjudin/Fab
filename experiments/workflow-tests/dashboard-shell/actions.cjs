// Render actual production action slots in an isolated page, without adding a
// component gallery to the project. Verify glyph and text boxes independently.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1191,height:854}})
  await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort())
  p.setDefaultTimeout(2500)
  const file=path.resolve(process.argv[2],'index.html')
  await p.goto(pathToFileURL(file).href)
  const button=name=>p.getByRole('button',{name,exact:true}).first()
  async function check(name,expected){
    const box=await button(name).evaluate(e=>{
      const r=e.getBoundingClientRect(),svg=e.querySelector('svg').getBoundingClientRect()
      return [e.offsetWidth,e.offsetHeight,Math.round(svg.left-r.left),svg.width]
    })
    assert.deepEqual(box,expected,name)
  }
  await button('Screen').click()
  await check('Сбросить',[105,32,8,16])
  await button('Use Cases').click()
  await check('Начать',[109,40,77,24])
  await button('Начать').click()
  await check('Перезапустить',[139,32,8,16])
  await check('Выключить сценарий',[32,32,8,16])
  const html=readFileSync(file,'utf8')
  const source=html.split('<script>')[1].split('\nrender()')[0]
  assert(source.includes('function shellAction('))
  await p.setContent(html.split('<script>')[0]+'<script>'+source+`
    root.onclick=null
    const variants=[{}, {start:'reset'}, {end:'forward'}, {start:'reset',end:'forward'},
      {start:'close',name:'Close'}, {start:'reset',busy:true}, {disabled:true}, {active:true}]
    root.innerHTML=variants.map((o,i)=>shellAction(i===4?'':'Example',()=>{},o)).join('')
    try{shellAction('',()=>{},{start:'close'})}catch{root.dataset.rejected='true'}
  })()</script>`)
  const buttons=p.locator('.reviewAction')
  assert.equal(await p.locator('#root').getAttribute('data-rejected'),'true')
  assert.equal(await button('Close').count(),1)
  for(const dir of ['ltr','rtl']){
    const dimensions=await buttons.evaluateAll((els,dir)=>{
      document.documentElement.dir=dir
      return els.map(e=>{
        const r=e.getBoundingClientRect()
        const boxes=[...e.querySelectorAll('.actionLabel,.actionIcon')].map(c=>c.getBoundingClientRect()).sort((a,b)=>a.x-b.x)
        const edges=[boxes[0].left-r.left,...boxes.slice(1).map((box,i)=>box.left-boxes[i].right),r.right-boxes.at(-1).right]
        return [r.height,r.width,edges.map(Math.round)]
      })
    },dir)
    const gaps=[[12,12],[8,8,12],[12,8,8],[8,8,8,8],[8,8],[8,8,12],[12,12],[12,12]]
    assert.deepEqual(dimensions.map(([h,,edges])=>[h,edges]),gaps.map(g=>[32,dir==='rtl'?g.reverse():g]))
    assert.deepEqual(dimensions[1],dimensions[5])
    assert.equal(dimensions[4][1],32)
  }
  assert(await buttons.nth(5).isDisabled())
  assert.equal(await buttons.nth(5).getAttribute('aria-busy'),'true')
  assert(await buttons.nth(6).isDisabled())
  await buttons.first().focus()
  await p.keyboard.press('Tab')
  assert(await buttons.nth(1).evaluate(e=>e===document.activeElement))
  await buttons.first().hover()
  await p.addStyleTag({content:'*{transition:none!important}'})
  const bg=i=>buttons.nth(i).evaluate(e=>getComputedStyle(e).backgroundColor)
  assert.equal(await bg(0),await bg(7))
  await p.mouse.down()
  assert.notEqual(await bg(0),await bg(7))
  await p.mouse.up()
  await buttons.nth(3).evaluate(e=>{
    e.style.fontSize='200%';e.style.maxWidth='160px'
    e.querySelector('span').textContent='Очень длинная подпись действия'
  })
  assert(await buttons.nth(3).evaluate(e=>e.clientHeight>64&&e.scrollWidth<=e.clientWidth&&e.clientHeight>=e.querySelector('span').clientHeight+8))
  console.log('PASS production sizes, compact slots, RTL, busy, disabled, pressed, hover, keyboard and 200% wrapping')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
