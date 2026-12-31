// Runs in the same closure as review.js. Export selection never mutates the model.
function topicsForReview(){
  return m.docs.filter(allowed).map(d=>({d,questions:d.versions[0].questions||[]})).filter(x=>x.questions.length)
}
function countsFor(d){
  const v=d.versions[0]
  return [['Вопросы',v.questions||[]],['Исследования',(v.research||[]).filter(r=>r.stage!=='applied')]].map(([label,rows])=>
    [true,false].map(flag=>{
      const n=rows.filter(x=>!!x.blocked===flag).length
      return n?'<small class="badge '+(flag?'stop':'wait')+'">'+label+' · '+(flag?'Блокируют':'Открыто')+' '+n+'</small>':''
    }).join('')).join('')
}
function recommendation(q){
  return q.number+'.'+q.recommend+' '+q.options[q.recommend-1]
}
function issueLabels(q,research=false){
  return [
    [q.recommend?'Почему рекомендуем':'Почему это важно',q.reason],
    [research?'Что нужно для продолжения':'Что нужно решить',q.unblock],
    ['Источник',q.source]
  ].filter(([,value])=>value)
}
function decisionText(q){
  return [q.blocked?'Что заблокировано · '+q.blocked:'Открыт',q.context,
    q.options?.length?'Варианты решения':'',...(q.options||[]).map((t,i)=>q.number+'.'+(i+1)+' '+t),
    q.recommend?'Рекомендация · '+recommendation(q):'',
    ...issueLabels(q).map(([label,value])=>label+' · '+value)].filter(Boolean).join('\n\n')
}
function issue(q,research=false){
  const stage={suggested:'Предложено',prepared:'Подготовлено',started:'В работе',received:'Материалы получены',applied:'Применено'}
  const done=research&&q.stage==='applied'
  const label=research?q.title:q.number+'. '+q.title
  const key=research?'research:'+q.id:'question:'+q.number
  const detail=research?blank(q.method+' · '+stage[q.stage])+body(q.context)+title('Что нужно узнать')+body(q.evidence)+(q.outcome?title('Результат')+body(q.outcome):''):
    body(q.context)+(q.options?.length?title('Варианты решения')+q.options.map((o,i)=>'<p class="option"><b>'+q.number+'.'+(i+1)+'</b><span>'+esc(o)+'</span></p>').join(''):'')+
    (q.recommend?title('Рекомендация')+body(recommendation(q)):'')
  const stories=links('stories',q.stories)
  const fields=issueLabels(q,research).map(([name,value])=>'<dt>'+name+'</dt><dd>'+esc(value)+'</dd>').join('')+
    (stories?'<dt>Связанные стори</dt><dd>'+stories+'</dd>':'')
  return '<div class="issue '+(done?'done':q.blocked?'stop':'wait')+'">'+disclosure(label,
    (q.blocked?body('Что заблокировано · '+q.blocked):'')+detail+(fields?'<dl>'+fields+'</dl>':''),
    {event:key,status:done?'Применено':q.blocked?'Блокирует':'Открыто',open:!!v.open[key]})+'</div>'
}
function documentText(doc,index){
  const a=doc.versions[index]||doc
  if(!m.board)return body(a.body)
  const active=index===0
  return (active?(a.questions||[]).map(q=>issue(q)).join('')+(a.research||[]).map(r=>issue(r,true)).join(''):'')+
    body(a.body)+(a.sections||[]).map(s=>title(s.title)+body(s.body)+blank(s.source)+(active?links('stories',s.stories):'')).join('')+
    (a.assumptions||[]).map(s=>title('Рабочее допущение')+body(s.body)+blank(s.reason)).join('')+
    blank(a.source)+(active?links('stories',a.stories):'')
}
function chooseExport(){
  const groups=topicsForReview()
  const dialog=document.createElement('dialog')
  dialog.className='exportQuestions'
  dialog.setAttribute('aria-labelledby','exportTitle')
  dialog.innerHTML='<h2 id="exportTitle">Выгрузить вопросы</h2>'+groups.map(({d,questions})=>
    '<fieldset><legend><label><input type="checkbox" checked>'+esc(d.title)+'</label></legend>'+
    questions.map(q=>'<label><input type="checkbox" checked value="'+q.number+'"><span>'+q.number+'. '+esc(q.title)+' <small class="badge '+(q.blocked?'stop':'wait')+'">'+(q.blocked?'Блокирует':'Открыто')+'</small></span></label>').join('')+'</fieldset>').join('')+
    '<footer><button>Отмена</button><button class="control"></button></footer>'
  document.body.append(dialog)
  const [cancel,save]=dialog.querySelectorAll('button')
  const selected=()=>Array.from(dialog.querySelectorAll('fieldset>label input:checked'),el=>+el.value)
  function update(e){
    for(const group of dialog.querySelectorAll('fieldset')){
      const head=group.querySelector('legend input'),boxes=[...group.querySelectorAll('fieldset>label input')]
      if(e?.target===head)boxes.forEach(x=>x.checked=head.checked)
      head.checked=boxes.every(x=>x.checked)
      head.indeterminate=!head.checked&&boxes.some(x=>x.checked)
    }
    const n=selected().length
    save.disabled=!n
    save.textContent='Скачать Markdown · '+n
  }
  dialog.onchange=update
  dialog.onclose=()=>dialog.remove()
  cancel.onclick=()=>dialog.close()
  save.onclick=()=>{
    const ids=selected()
    const text=groups.map(({d,questions})=>{
      const rows=questions.filter(q=>ids.includes(q.number))
      return rows.length?'## '+d.title+'\n\n'+rows.map(q=>'### '+q.number+'. '+q.title+'\n\n'+decisionText(q)+'\n\nОтвет команды\n').join('\n'):''
    }).filter(Boolean).join('\n')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}))
    link.download='questions.md'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    dialog.close()
  }
  update()
  dialog.showModal()
}
function resolvedTitle(event){
  const n=event.resolves
  if(event.question)return body(n+'. '+event.question)
  // Decisions are appended in answer order. Use the final open snapshot
  // before each closure, even when the same issue later reopens.
  const answers=m.log.filter(l=>l.resolves===n)
  const closed=[]
  for(const id of event.docs){
    const versions=by('docs',id).versions
    for(let i=versions.length-1;i>0;i--){
      const q=versions[i].questions?.find(q=>q.number===n)
      if(q&&!versions[i-1].questions?.some(q=>q.number===n))closed.push(q.title)
    }
  }
  const title=closed.length===answers.length&&closed[answers.indexOf(event)]
  return body(title?n+'. '+title:'Вопрос №'+n)
}

// Keep the underlying view mounted, including focusable fields and scroll positions.
function showHistory(){
  const dialog=document.createElement('dialog')
  dialog.className='historyDialog'
  dialog.setAttribute('aria-labelledby','historyTitle')
  root.append(dialog)
  const base=buttons.length
  function paint(){
    buttons.length=base
    dialog.innerHTML='<div class="historyHead"><h2 id="historyTitle">История</h2>'+
      shellAction('',dismiss,{name:'Закрыть историю',start:'close',attrs:'autofocus'})+'</div>'+log()
  }
  function dismiss(){
    dialog.close()
    dialog.remove()
    buttons.length=base
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  dialog.onclick=e=>{
    e.stopPropagation()
    const b=e.target.closest('button[data-n]')
    if(!b){
      if(e.target===dialog){
        const r=dialog.getBoundingClientRect()
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
      }
      return
    }
    const key=b.dataset.focus
    buttons[+b.dataset.n]()
    if(!dialog.open)return
    if(key?.startsWith('filter:')){
      paint()
      dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true})
      persist()
    }else{
      dismiss()
      render()
      const dest=v.tab==='Stories'?document.getElementById('story-'+v.pick.stories):root.querySelector('.indexRow[aria-current],.phone h1')
      dest?.focus({preventScroll:true})
    }
  }
  paint()
  dialog.showModal()
}

// A job is an anchor into the complete reading order, never a story filter.
function storyList(all){
  const sections=[],index=[]
  const parents=new Map((m.jobs||[]).map(job=>[job.id,job]))
  for(const [kind,label] of [['human','Human'],['business','Business']]){
    const jobs=new Map()
    for(const s of all.filter(s=>s.kind===kind)){
      const parent=parents.get(s.jobId)
      const job=parent?.title||s.job?.trim()||''
      const key=parent?'id:'+parent.id:'label:'+job
      if(!jobs.has(key))jobs.set(key,{job,stories:[]})
      jobs.get(key).stories.push(s)
    }
    const rows=[]
    for(const {job,stories} of jobs.values()){
      const first=stories[0].id
      rows.push(indexRow('stories',first,job||'Без указанной задачи',()=>select('stories',first),false,stories.length>1?stories.length:undefined))
      for(const s of stories){
        const cases=m.cases.filter(c=>allowed(c)&&c.stories.includes(s.id))
        const related=all.filter(t=>t.kind!==kind&&cases.some(c=>c.stories.includes(t.id)))
        const docs=m.docs.filter(d=>{
          const current=d.versions[0]
          return allowed(d)&&(current.stories?.includes(s.id)||['sections','questions','research'].some(
            key=>current[key]?.some(part=>part.stories?.includes(s.id))))
        })
        const targets=links('cases',cases.map(c=>c.id))+links('stories',related.map(t=>t.id))+links('docs',docs.map(d=>d.id))
        sections.push('<article class="card story" data-story="'+s.id+'" data-job="'+first+'" aria-labelledby="story-'+s.id+'">'+
          (targets?'<button class="storyToggle" aria-expanded="false" aria-controls="links-'+s.id+'" aria-label="Связи стори «'+esc(s.title)+'»"></button>':'')+
          '<div class="storyJob">'+label+(job?' Job · '+esc(job):' Story')+'</div>'+
          '<h2 id="story-'+s.id+'" tabindex="-1">'+esc(s.title)+'</h2>'+
          blank(s.status)+body(s.review)+body(s.body)+
          (s.how?'<p><strong>В продукте</strong> · '+esc(s.how)+'</p>':'')+
          (targets?'<div class="storyLinks" id="links-'+s.id+'" hidden>'+targets+'</div>':'')+'</article>')
      }
    }
    if(rows.length)index.push([label+' Jobs',rows])
  }
  return pair('',index,sections.join(''))
}
function bindStories(){
  const pages=Array.from(root.querySelectorAll('[data-story]'))
  if(!pages.length)return
  const panel=root.querySelector('.reading'),rail=root.querySelector('.docIndex')
  panel.onclick=e=>{
    const page=e.target.closest('[data-story]')
    const toggle=page?.querySelector('.storyToggle')
    if(!toggle||e.target.closest('.storyLinks'))return
    if(!e.target.closest('.storyToggle')&&!window.getSelection().isCollapsed)return
    const links=page.querySelector('.storyLinks')
    links.hidden=!links.hidden
    toggle.setAttribute('aria-expanded',String(!links.hidden))
  }
  const rows=Array.from(rail.querySelectorAll('.indexRow'))
  const narrow=matchMedia('(max-width:760px)').matches
  const host=narrow?root.querySelector('main'):panel
  const top=()=>narrow?112:parseFloat(getComputedStyle(panel).paddingTop)
  function mark(page){
    if(!page.isConnected)return
    const row=rows.find(el=>el.dataset.focus==='stories:'+page.dataset.job)
    if(!row.hasAttribute('aria-current')){
      rail.querySelector('[aria-current]')?.removeAttribute('aria-current')
      row.setAttribute('aria-current','location')
      const y=row.getBoundingClientRect().top-rail.getBoundingClientRect().top
      if(y<0||y+row.offsetHeight>rail.clientHeight)rail.scrollTop+=y-rail.clientHeight/2
    }
    if(v.pick.stories!==page.dataset.story){
      v.pick.stories=page.dataset.story
      persist()
    }
  }
  const target=pages.find(page=>page.dataset.story===v.pick.stories)
  if(target)host.scrollTop+=target.getBoundingClientRect().top-top()
  mark(target||pages[0])
  host.onscroll=()=>{
    const line=top()+12
    mark(pages.findLast(page=>page.getBoundingClientRect().top<=line)||pages[0])
  }
}
