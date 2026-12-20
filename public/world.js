// The existing pixel renderer is the only ambient animation loop.
const byId = id => document.getElementById(id)
const hero = sky.parentElement
const quietButton = byId('quiet')
const names = ['Dusk','Night','Dawn','Day','Evening']
function setting(key,value) {
  try {
    if(value===undefined)return localStorage.getItem('ss.'+key)
    localStorage.setItem('ss.'+key,value)
  } catch {}
}
let chosen = Math.max(0,names.indexOf(setting('scene')))
let paused = setting('still')==='yes', visible=true, timer, rain=false, touch=null
const calm = () => paused || reduced.matches
function selectScene(index) {
  chosen=index
  mode=index
  scene.textContent=names[index]
  setting('scene',names[index])
  paint()
  if(!calm())sky.animate?.([{opacity:.6},{opacity:1}],{duration:400})
}
scene.onclick=()=>selectScene((chosen+1)%names.length)
function resetFace() {byId('face').removeAttribute('transform')}
function syncMotion(){
  document.documentElement.classList.toggle('quiet',paused)
  quietButton.textContent=paused?'▶ Resume':'Ⅱ Still'
  quietButton.title=paused?'Leave Still Mode':'Pause motion and sound'
  quietButton.setAttribute('aria-pressed',String(paused))
  bubble.textContent=paused?'Take a second. Be still.':'play bug runner'
  if(paused&&interval)sound.click()
  sound.disabled=paused
  resetFace()
  touch=null
  syncTimer()
}
quietButton.onclick=()=>{
  paused=!paused
  setting('still',paused?'yes':'no')
  syncMotion()
}
sky.addEventListener('pointermove',e=>{
  if(calm()||e.pointerType==='touch')return
  const r=pet.getBoundingClientRect()
  const dx=Math.sign(e.clientX-r.left-r.width/2)*.85
  const dy=Math.sign(e.clientY-r.top-r.height/2)*.45
  byId('face').setAttribute('transform','translate('+dx+' '+dy+')')
})
hero.addEventListener('pointerleave',resetFace)
sky.onclick=e=>{
  if(calm())return
  const r=sky.getBoundingClientRect()
  const x=Math.floor(sky.width*(e.clientX-r.left)/r.width)
  const y=Math.floor(160*(e.clientY-r.top)/r.height)
  const layer=surfaceAt(x,y)
  if(layer===LAND_PIXEL)return
  touch={x,y,layer,width:sky.width,at:performance.now()}
}
function draw(){
  frame()
  if(rain){
    const t=performance.now()/10
    for(let i=0;i<sky.width/8;i++){
      const y=(t+i*17)%160
      box((i*71-y*.22+sky.width)%sky.width,y,1,3,'#cacaff70')
    }
  }
  if(!touch)return
  const {x,y,at}=touch, f=(performance.now()-at)/1000
  if(f>=1 || touch.width!==sky.width){touch=null;return}
  c.globalAlpha=1-f
  if(touch.layer===LAKE_PIXEL){
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20
      glint(LAKE_PIXEL,x+Math.cos(a)*34*f,y+Math.sin(a)*6*f,2,'#fff1cd')
    }
  }else{
    for(let j=0;j<15;j++){
      c.globalAlpha=(1-j/15)*(1-f)
      glint(SKY_PIXEL,x-f*95+j*1.5,y+f*30-j*.5,2,'#fff5da')
    }
  }
  c.globalAlpha=1
}
function syncTimer(){
  clearInterval(timer)
  if(visible&&!document.hidden&&!calm())timer=setInterval(draw,65)
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  syncTimer()
}).observe(sky)
document.addEventListener('visibilitychange',syncTimer)
reduced.addEventListener('change',()=>{paint();syncMotion()})
selectScene(chosen)
syncMotion()

// The chart is illustrative. Its two paths have identical endpoints.
const pick=byId('dayPick')
function compare(){
  const n=Number(pick.value)
  const a=[100,101,102,102,103,104][n], b=[100,109,92,108,96,104][n]
  const line=byId('marker')
  line.setAttribute('transform','translate('+(10+n*60)+' 0)')
  line.children[1].setAttribute('cy',52-(a-100)*4)
  line.children[2].setAttribute('cy',52-(b-100)*4)
  byId('values').innerHTML=(n?'Day '+n:'Start')+' · <b>Steady ₹'+a+'</b> · <b>Volatile ₹'+b+'</b>'
}
pick.oninput=compare
compare()
byId('plot').onpointermove=e=>{
  const r=e.currentTarget.getBoundingClientRect()
  pick.value=Math.round(((e.clientX-r.left)*320/r.width-10)/60)
  compare()
}
const doneButton=byId('doneTask')
doneButton.onclick=()=>{
  const done=doneButton.textContent==='Mark done'
  doneButton.textContent=done?'Reopen':'Mark done'
  byId('result').firstElementChild.textContent=(done?'Done':'To do')+' · Balu · Friday'
}

// Keyboard launcher and terminal share the same actions.
const historyList=[]
let cursor=0
const targets={'cat arthasky':'arthasky','cat quincy':'quincy',work:'experience',experience:'experience',about:'balu','cd projects':'projects'}
const responses={
  coffee:'One day, a little café where interesting people meet and interesting things get built.',
  skills:'Python · C/C++ · JavaScript · SQL · learning Rust',
  sudo:'Nice try. The purple bot has admin rights.',
  neofetch:'secondstill.dev / Balu\nKochi, Kerala · '+navigator.language+'\nScene · '+names[mode],
  ls:'projects  work  about  now  contact'
}
const actions=['projects','cat arthasky','cat quincy','work','about','contact','now','play','sky','still','coffee','skills','weather rain','weather clear','github','whoami','help']
const commands=[...new Set([...actions,...Object.keys(targets),...Object.keys(responses),'clear','exit',...names.map(n=>'theme '+n.toLowerCase())])]
function command(s){
  if(!s)return false
  if(historyList.at(-1)!==s)historyList.push(s)
  cursor=historyList.length
  if(Object.hasOwn(targets,s)){
    term.close()
    const item=byId(targets[s])
    if(item.tagName==='DETAILS')item.open=true
    if(location.hash!=='#'+item.id)history.pushState(null,'','#'+item.id)
    const focus=item.querySelector('summary')||item
    focus.tabIndex=focus===item?-1:0
    focus.focus({preventScroll:true})
    item.scrollIntoView()
    return true
  }
  if(s==='still'){term.close();quietButton.click();return true}
  if(s==='github'){location.href='https://github.com/secondstill';return true}
  if(s==='weather rain'||s==='weather clear'){
    rain=s==='weather rain'
    if(!calm()){term.close();hero.scrollIntoView({block:'center'});return true}
    responses[s]='Motion is paused. Weather will change when motion resumes.'
  }
  const index=names.findIndex(n=>s==='theme '+n.toLowerCase())
  if(index!==-1){term.close();selectScene(index);return true}
  if(!Object.hasOwn(responses,s))return false
  log.textContent+='$ '+s+'\n'+responses[s]+'\n\n'
  log.scrollTop=log.scrollHeight
  input.focus()
  return true
}
function suggest(){
  const q=input.value.toLowerCase().trim()
  const list=q?commands.filter(v=>v.startsWith(q)):actions
  chips.replaceChildren()
  list.slice(0,7).forEach(v=>{
    const button=document.createElement('button')
    button.textContent=v
    chips.append(button)
  })
}
chips.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  input.value=''
  run(e.target.textContent)
  suggest()
}
input.oninput=suggest
input.addEventListener('keydown',e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault()
    cursor=Math.max(0,Math.min(historyList.length,cursor+(e.key==='ArrowUp'?-1:1)))
    input.value=historyList[cursor]||''
    suggest()
  }
  if(e.key==='Tab'&&!e.shiftKey&&input.value&&chips.firstChild&&input.value!==chips.firstChild.textContent){
    e.preventDefault();input.value=chips.firstChild.textContent;suggest()
  }
})
term.addEventListener('submit',suggest)
term.addEventListener('close',()=>{input.value='';suggest()})
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&arcade.hidden){
    e.preventDefault()
    if(term.open){term.close();return}
    log.textContent='Jump to a section or type a command.'
    term.showModal()
    input.focus()
  }
})
input.placeholder='Try coffee, weather rain or help'
suggest()

const links=[...document.querySelectorAll('nav a[href^="#"]')]
let queued=false
function markSection(){
  queued=false
  const current=innerHeight+scrollY>=document.documentElement.scrollHeight-3?links.at(-1):
    links.filter(a=>byId(a.hash.slice(1)).getBoundingClientRect().top<=innerHeight*.32).at(-1)
  links.forEach(a=>{
    if(a===current)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(markSection)}},{passive:true})
addEventListener('resize',markSection)
markSection()
