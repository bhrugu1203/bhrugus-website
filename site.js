/* The points live on an undulating elliptical band. Back and front canvases
   keep its depth as the light moves around the healthcare mark. */
(() => {
  const art = document.querySelector('#art')
  const hero = document.querySelector('#home')
  const toggle = art.querySelector('.toggle-motion')
  const back = art.querySelector('.behind')
  const front = art.querySelector('.front')
  const ctxB = back.getContext('2d')
  const ctxF = front.getContext('2d')
  if (!ctxB || !ctxF) { toggle.hidden = true; return }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let play = !reduced.matches, inView = true, frame = 0, last = 0, time = 0
  const PI2 = Math.PI*2
  const sine = Math.sin(-.42), cosine = Math.cos(-.42)
  const colors = ['#9670dd','#af83fc','#c7a6ff','#d4c4ff','#faf6ff']
  let width, height, ratio
  let seed = 4861
  const random = () => ((seed = Math.imul(16807,seed) >>> 0) / 4294967296)
  const dust = Array.from({length: 200}, () => [random(),random(),random(),random()])
  function draw(t) {
    const w=width/1.38, h=height/1.32
    const scale = Math.max(.69,Math.min(1.35,w/590))
    ctxB.clearRect(0,0,width,height)
    ctxF.clearRect(0,0,width,height)
    ctxB.fillStyle = '#d3b3ff'
    for (const [u,v,l,r] of dust) {
      const x = (u-.5)*1.13, y=(v-.5)*.93
      const fade=Math.max(0, Math.min(1,(.64-Math.hypot(x,y))*6))
      ctxB.globalAlpha=(.24+.19*Math.sin(l*20+t*.68))*fade
      const size=(.65+r*1.3)*scale
      ctxB.fillRect(width/2+w*x+Math.cos(l*4+t*.18)*4, height/2+h*y+Math.sin(v*42+t*.26)*6, size, size)
    }
    for (let i=0; i<16; i++) {
      const f=i/15, r=f-.5
      const samples=162
      const phase = .073*t+i*.002
      for (let j=0; j<samples; j++) {
        const a=j/samples*PI2+phase
        const x=Math.cos(a), z=Math.sin(a)
        const dx=x*w*(.534+r*.119+.013*Math.cos(3*a+.4*t+f))
        const dy=h*(z*(.168+r*.136)+.031*Math.sin(3*a+f*3-.29*t)+r*.031*Math.sin(2*a+.2*t))
        const px=width/2+dx*cosine-dy*sine, py=height*.49+dx*sine+dy*cosine
        const isFront=z>.04
        const ctx=isFront?ctxF:ctxB
        const angleLight=.5+.5*Math.cos(3*a+2*f-t*.7)
        const depth=.76+.24*z
        const fade=Math.min(1,Math.abs(x)*1.55+.07)
        const alpha=(.26+angleLight*.59)*depth*(1-r*r*2)*(isFront?fade:.8*fade)
        const dotSize=(.73+angleLight*.89)*depth*scale
        ctx.fillStyle = colors[Math.min(4,Math.floor((.6*angleLight+.35*(1-f)+.05)*4.5))]
        ctx.globalAlpha=alpha
        ctx.beginPath()
        ctx.arc(px,py,dotSize,0,PI2)
        ctx.fill()
      }
    }
  }
  function resize(){
    const rect=back.getBoundingClientRect()
    width=rect.width
    height=rect.height
    ratio=Math.min(devicePixelRatio||1,2)
    if(!width||!height) return
    for(const canvas of [front,back]) {
      canvas.width=Math.round(width*ratio)
      canvas.height=Math.round(height*ratio)
      canvas.getContext('2d').setTransform(ratio,0,0,ratio,0,0)
    }
    draw(time)
  }
  function animate(t){
    if(!last)last=t
    const elapsed=t-last
    if(elapsed>=1000/30-1){
      time+=Math.min(elapsed,66)/1000
      last=t
      draw(time)
    }
    frame=requestAnimationFrame(animate)
  }
  function sync() {
    cancelAnimationFrame(frame)
    last=0
    const active=play && inView && !document.hidden
    if(active)frame=requestAnimationFrame(animate)
    else { art.style.setProperty('--dx','0px'); art.style.setProperty('--dy','0px') }
    toggle.classList.toggle('paused',!play)
    toggle.title=play?'Pause animation':'Play animation'
    toggle.setAttribute('aria-label',toggle.title)
  }
  function tracking(event){
    if (!play || event.pointerType !== 'mouse' || reduced.matches) return
    const r=hero.getBoundingClientRect()
    art.style.setProperty('--dx',((event.clientX-r.left)/r.width-.5)*19+'px')
    art.style.setProperty('--dy',((event.clientY-r.top)/r.height-.5)*16+'px')
  }
  hero.addEventListener('pointermove',tracking,{passive:true})
  hero.addEventListener('pointerleave',()=>{
    art.style.setProperty('--dx','0px')
    art.style.setProperty('--dy','0px')
  })
  toggle.addEventListener('click',()=>{play=!play;sync()})
  document.addEventListener('visibilitychange',sync)
  document.addEventListener('kav:panel',e=>{inView=!e.detail && art.getBoundingClientRect().bottom>0;sync()})
  reduced.addEventListener('change',()=>{play=!reduced.matches;sync()})
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(art)
  else window.addEventListener('resize',resize)
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting&&!document.querySelector('dialog[open]')
    sync()
  }).observe(art)
  resize()
  sync()
})()


;
(() => {
  const nav = document.querySelector('#navigation')
  const mainMenu = document.querySelector('.menu-toggle')
  const dropdowns = [...document.querySelectorAll('.dropdown')]
  function closeMenu(){
    mainMenu.setAttribute('aria-expanded','false')
    mainMenu.setAttribute('aria-label','Open navigation')
    nav.classList.remove('open')
    dropdowns.forEach(el=>el.open=false)
  }
  mainMenu.addEventListener('click',()=>{
    if (nav.classList.contains('open')) return closeMenu()
    mainMenu.setAttribute('aria-expanded','true')
    mainMenu.setAttribute('aria-label','Close navigation')
    nav.classList.add('open');nav.querySelector('a').focus({preventScroll:true})
  })
  dropdowns.forEach(drop=>drop.addEventListener('toggle',()=>{
    if(drop.open) dropdowns.forEach(other=>{if(drop!==other)other.open=false})
  }))
  document.addEventListener('click',e=>{
    if(e.target.closest('a') || !e.target.closest('.nav-shell'))closeMenu()
    else if(!e.target.closest('.dropdown')) dropdowns.forEach(drop=>drop.open=false)
  })
  document.addEventListener('focusin', e=>{
    if(!e.target.closest('.nav-shell')) closeMenu()
    dropdowns.forEach(drop=>{ if(!drop.contains(e.target))drop.open=false })
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      const expanded = dropdowns.find(d=>d.open)
      if(expanded){expanded.open=false;expanded.querySelector('summary').focus()}
      else if(nav.classList.contains('open')){closeMenu();mainMenu.focus()}
    }
  })
  matchMedia('(max-width:679px)').addEventListener('change',closeMenu)
  const tabs=[...document.querySelectorAll('.solution-tabs [role="tab"]')]
  function selectTab(tab){
    tabs.forEach(el=>{
      const on=el===tab
      el.setAttribute('aria-selected',String(on))
      el.tabIndex=on?0:-1
      document.getElementById(el.getAttribute('aria-controls')).hidden=!on
    })
  }
  tabs.forEach((el,i)=>{
    el.addEventListener('click',()=>selectTab(el))
    el.addEventListener('keydown',e=>{
      let chosen = null
      if(e.key==='Home')chosen=tabs[0]
      if(e.key==='End')chosen=tabs.at(-1)
      if(e.key==='ArrowLeft')chosen=tabs[(i+tabs.length-1)%tabs.length]
      if(e.key==='ArrowRight')chosen=tabs[(i+1)%tabs.length]
      if(chosen){e.preventDefault();selectTab(chosen);chosen.focus()}
    })
  })
  selectTab(tabs[0])
})()


;(() => {
  const $ = (selector,root=document) => root.querySelector(selector)
  const $$ = (selector,root=document) => [...root.querySelectorAll(selector)]
  const panels = new Map($$('dialog.panel').map(panel=>['#'+panel.id,panel]))
  const root = document.documentElement
  const baseTitle = document.title
  const inquiry = $('#inquiry')
  const topic = inquiry.elements.topic
  let active=null, origin=null, returnTo=null
  const status=$('.copy-status')
  const copyManual=$('.copy-manual')
  const toggleState = () => document.dispatchEvent(new CustomEvent('kav:panel',{detail:!!active}))
  const updateTitle = panel => {
    const name = panel ? $('h2',panel).textContent.replace(/\.$/,'') : ''
    document.title = name ? name+' | KAV Consulting · Design Preview' : baseTitle
  }
  function show(panel){
    if(panel===active)return
    if(active)active.close()
    active=panel
    status.textContent=''
    copyManual.hidden=true
    root.classList.add('locked')
    panel.showModal()
    panel.scrollTop=0
    $('h2',panel).focus({preventScroll:true})
    updateTitle(panel)
    toggleState()
  }
  function dismiss(focus=true){
    if(!active)return
    active.close()
    active=null
    root.classList.remove('locked')
    updateTitle(null)
    if(focus) {
      const fallback = matchMedia('(max-width:679px)').matches?$('.menu-toggle'):$('.header-contact')
      const previous = origin?.getClientRects().length ? origin : fallback
      previous.focus({preventScroll:true})
    }
    origin=null
    toggleState()
  }
  function exit(){
    if(!active)return
    if(history.state?.kavPanel) {history.back();return}
    history.replaceState(null,'',returnTo || location.href.split('#')[0])
    dismiss()
  }
  function followHistory(){
    const panel=panels.get(location.hash)
    if(panel)show(panel)
    else dismiss()
  }
  window.addEventListener('popstate',followHistory)
  window.addEventListener('hashchange',followHistory)
  for(const panel of panels.values()) {
    $('.close-panel',panel).addEventListener('click',exit)
    panel.addEventListener('cancel',e=>{e.preventDefault();exit()})
    let backdrop=false
    const outside=e=> {
      const box=panel.getBoundingClientRect()
      return e.target===panel && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)
    }
    panel.addEventListener('pointerdown',e=>{backdrop=outside(e)})
    panel.addEventListener('click',e=>{if(backdrop&&outside(e))exit();backdrop=false})
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button!==0)return
    const href=a.getAttribute('href')
    const panel=panels.get(href)
    if(!panel)return
    e.preventDefault()
    if(panel.id==='contact' && (a.dataset.inquiry || !inquiry.elements.message.value)) topic.value=a.dataset.inquiry || 'General inquiry'
    if(!active){
      origin=a
      returnTo=location.href
      history.pushState({kavPanel:true},'',href)
    }else if(location.hash!==href)history.replaceState(history.state,'',href)
    show(panel)
  })
  const people=$$('.person')
  const search=$('#team-search')
  const prepare=word=>word.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const records=people.map(person=>prepare(person.textContent))
  function filter(){
    const keys=prepare(search.value).split(/\s+/)
    let count=0
    people.forEach((person,i)=>{
      person.hidden=!keys.every(key=>records[i].includes(key))
      if(!person.hidden)count++
    })
    $('.result-count').textContent=count+' consultant'+(count===1?'':'s')
    $('.no-results').hidden=!!count
  }
  search.addEventListener('input',filter)
  $('[data-reset="team"]').addEventListener('click',()=>{search.value='';filter();search.focus()})
  const controls=$$('[data-group]')
  const cases=$$('[data-cases]')
  function changeGroup(key){
    controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===key)))
    cases.forEach(section=>{section.hidden=section.dataset.cases!==key})
  }
  controls.forEach(b=>b.addEventListener('click',()=>changeGroup(b.dataset.group)))
  changeGroup('0')
  const mail=$('.direct-mail a').getAttribute('href')
  const address=mail.replace('mailto:','')
  const message=inquiry.elements.message
  function getDraft(){
    const form=new FormData(inquiry)
    const name=form.get('contactName').trim()
    const email=form.get('workEmail').trim()
    const text=form.get('message').trim()
    return {subject:'KAV Consulting — '+form.get('topic'),body:[text,'',name,email].join('\r\n')}
  }
  function validate(){
    message.setCustomValidity(message.value.trim()?'':'Please describe your project.')
    return inquiry.reportValidity()
  }
  inquiry.addEventListener('input',()=>{message.setCustomValidity('');status.textContent='';copyManual.hidden=true})
  inquiry.addEventListener('submit',event=>{
    event.preventDefault()
    if(!validate())return
    const {subject,body}=getDraft()
    status.textContent='Send the draft in your email app. If it didn’t open, copy your message or use KAV’s web form.'
    copyManual.hidden=true
    window.location.href=mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
  })
  $$('button[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
    const isAddress=button.dataset.copy==='email'
    if(!isAddress&&!validate())return
    const {subject,body}=getDraft()
    const val=isAddress?address:subject+'\r\n\r\n'+body
    const result=isAddress?'Email address copied.':'Message copied. Paste it into an email to '+address+'.'
    try {
      await navigator.clipboard.writeText(val)
      copyManual.hidden=true
      status.textContent=result
      const old=button.innerHTML
      if(!button.dataset.busy){
        button.dataset.busy='true'
        if(isAddress)button.innerHTML=$('#sample-etm .i-check').outerHTML
        else button.textContent='Copied'
        setTimeout(()=>{button.innerHTML=old;delete button.dataset.busy},1800)
      }
    } catch{
      status.textContent='Select and copy the text below.'
      copyManual.hidden=false
      copyManual.value=val
      copyManual.focus()
      copyManual.select()
    }
  }))
  followHistory()
})()

