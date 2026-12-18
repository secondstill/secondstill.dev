// One world unit is a pixel at the native sprite resolution.
const startRunner = (() => {
  const el = id => document.getElementById(id)
  const panel = el('arcade'), field = el('track'), ctx = field.getContext('2d')
  const pause = el('pauseRun'), quit = el('quitRun'), action = el('go')
  const floor = 132, playerX = 33, gravity = 315, lift = 164
  let state = 'closed', width, time, road, next, y, vy, points, commits, items, trail
  let last, loop, focusBefore, best = 0, reason, queued = 0
  try {best = Number(localStorage.getItem('secondstill.bug-runner.best')) || 0} catch {}
  const palette = {v:'#ad96ff',h:'#e5dbff',k:'#14102f',w:'#fff',r:'#ff547c',o:'#ffb18b',g:'#8fffd1',d:'#526286'}
  const bot = [
    '..hh......hh..','....v....v....','...hhhhhhhh...',
    '..vvvvvvvvvv..','.vvkkkkkkkkvv.','.vvkwkkkkkkvv.',
    '.vvkkwkkkkkvv.','vvvkwkkwwwkvvv','v.vkkkkkkkkv.v',
    'v.vvvvvvvvvv.v','...vvvvvvvv...']
  const bug = ['..r......r..','...r....r...','..roooooor..','rrrkkkkkkrrr','..rkwkkwkr..',
    '.rrkkkkkkrr.','r.rroooorr.r','..rrrrrrrr..','..r......r..']
  const merge = ['.o....o.','ooo..ooo','.o....o.','.o....o.','.o...o..','.o..o...','.o.o....','.oo.....','.o......','ooo.....','.o......']
  const gem = ['...ggg...','..gwwwg..','.gwggggg.','gwggkgggg','gggkkkggg','ggggkgggg','.ggggggg.','..ggggg..','...ggg...']
  function rect(x,y,w,h,color){
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function sprite(rows,x,y){
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='.')rect(x+i,y+j,1,1,palette[v])}))
  }
  function resize(){
    if(state==='closed')return
    width = Math.max(165, Math.round(160*field.clientWidth/field.clientHeight))
    field.width=width
    field.height=160
    draw()
  }
  function draw(){
    ctx.clearRect(0,0,width,160)
    rect(0,floor,width,28,'#13102c')
    rect(0,floor,width,2,'#c3acff')
    for(let i=-(road%26);i<width;i+=26){
      rect(i,134,21,2,'#765ea7');rect(i+9,140,6,2,'#463a70');rect(i+19,151,3,2,'#342e56')
    }
    for(const a of items){
      if(a.type==='commit')sprite(gem,a.x-4,floor-a.h-4)
      else if(a.type==='bug'){
        sprite(bug,a.x-6,floor-9)
        const step=Math.floor(time*10)%2
        rect(a.x-5+step,floor-1,2,1,palette.r);rect(a.x+3+step,floor-1,2,1,palette.r)
      }else{
        rect(a.x-7,floor-16,14,16,palette.r)
        rect(a.x-6,floor-15,12,15,palette.k)
        sprite(merge,a.x-4,floor-14)
      }
    }
    for(const dot of trail)rect(dot.x,dot.y,2,2,dot.color)
    const step=y>0?2:Math.floor(road/6)%2
    rect(playerX-7,floor-1,14,1,'#322552')
    sprite(bot,playerX-7,floor-y-14)
    sprite([['....vv..vv....','...vv....vv...','..vvv....vvv..'],
            ['....vv..vv....','.....vvvv.....','....vv..vv....'],
            ['...vv....vv...','..vv......vv..','..........vv..']][step],playerX-7,floor-y-3)
    el('score').textContent='PTS '+points+'  ·  BEST '+Math.max(points,best)
  }
  function screen(label,description,button){
    el('headline').textContent=label
    el('tip').textContent=description
    action.textContent=button
    el('prompt').hidden=false
    pause.hidden=true
  }
  function reset(){
    time=road=y=vy=points=commits=queued=0
    next=0; items=[];trail=[]
  }
  function burst(x,h,color){
    for(let i=0;i<9;i++)trail.push({x,y:floor-h,vx:Math.random()*42-24,vy:-Math.random()*45,t:.34,color})
  }
  function end(type){
    state='over'
    reason=type==='bug'?'Hit a bug':'Merge conflict'
    const record=points>best
    best=Math.max(best,points)
    try {localStorage.setItem('secondstill.bug-runner.best',String(best))}catch{}
    tone(110)
    screen(record?'New best!':reason,points+' points · '+commits+' commits','Run again')
  }
  function jump(){
    if(y<=0){vy=lift;queued=0;tone(493)}
    else queued=.11
  }
  function tick(dt){
    time+=dt
    const speed=Math.min(143,81+time*1.8), dx=speed*dt
    road+=dx
    if(next<=0){
      // Each obstacle has a collectible near the apex of a well-timed jump.
      const x=width+10
      items.push({type:time>6&&Math.random()<.45?'merge':'bug',x},{type:'commit',x,h:48})
      next=1.38+Math.random()*.58
    }
    next-=dt
    vy-=gravity*dt
    y+=vy*dt
    queued-=dt
    if(y<=0){y=vy=0;if(queued>0)jump()}
    points=Math.floor(road/10)+commits*25
    for(const a of items){
      a.x-=dx
      let gap=Math.abs(a.x-playerX)
      if(a.type==='commit'){
        if(!a.taken&&gap<10&&Math.abs(y+7-a.h)<11){
          a.taken=true;commits++;points+=25;tone(880);burst(a.x,a.h,palette.g)
        }
      }else if(gap<(a.type==='bug'?10:11)&&y<(a.type==='bug'?8:15)){end(a.type);break}
    }
    items=items.filter(a=>!a.taken&&a.x>-12)
    for(const d of trail){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=105*dt;d.t-=dt}
    trail=trail.filter(d=>d.t>0)
  }
  function animate(now){
    if(state!=='running')return
    let dt=Math.min(.08,(now-last)/1000)
    last=now
    while(dt>0&&state==='running'){const step=Math.min(dt,1/120);tick(step);dt-=step}
    draw()
    if(state==='running')loop=requestAnimationFrame(animate)
  }
  function play(){
    if(state==='running'){jump();return}
    if(state==='closed')return
    if(state==='over')reset()
    if(state!=='paused')jump()
    state='running'
    el('prompt').hidden=true
    pause.hidden=false
    field.focus({preventScroll:true})
    last=performance.now()
    loop=requestAnimationFrame(animate)
  }
  function freeze(){
    if(state!=='running')return
    cancelAnimationFrame(loop);state='paused'
    screen('Paused','Your run is on hold.','Resume')
  }
  function close(){
    cancelAnimationFrame(loop)
    state='closed'
    panel.hidden=true
    panel.parentElement.classList.remove('running')
    focusBefore?.focus({preventScroll:true})
  }
  document.addEventListener('keydown',e=>{
    if(state==='closed'||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'){close();return}
    if(e.key.toLowerCase()==='p'){if(!e.repeat)state==='paused'?play():freeze();return}
    if(e.target.tagName==='BUTTON'&&e.code==='Space')return
    if(e.code==='Space'||e.key==='ArrowUp'){
      e.preventDefault()
      if(!e.repeat)play()
    }
  })
  field.onclick=action.onclick=play
  quit.onclick=close
  pause.onclick=freeze
  window.addEventListener('blur',freeze)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()})
  document.addEventListener('focusin',e=>{if(!panel.contains(e.target))freeze()})
  new ResizeObserver(resize).observe(field)
  function open(){
    if(state!=='closed')return
    focusBefore=document.activeElement
    state='ready'
    reset()
    panel.hidden=false
    panel.parentElement.classList.add('running')
    resize()
    screen('Bug Runner','Jump over bugs and merge conflicts. Grab green commits for +25.','Space or tap to jump')
    panel.scrollIntoView({block:'center'})
    field.focus({preventScroll:true})
  }
  el('pet').onclick=open
  return open
})()
