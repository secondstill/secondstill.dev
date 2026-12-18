
let c=sky.getContext('2d'),seed=77,R=()=> (seed=seed*16807%2147483647)/2147483647;
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),h)}
let mode=0
const colors=[
['#211952','#6548a9','#ed8cbb','#ffbb97','#9862ae','#282154'],
['#070e29','#172567','#494f99','#7abbd6','#304780','#101633'],
['#15386c','#5384ce','#ffa99d','#ffda9e','#e88388','#623886']]
let still;
function paint(){
seed=77
let g=c.createLinearGradient(0,0,0,160);colors[mode].forEach((v,i)=>g.addColorStop([0,.32,.56,.68,.72,1][i],v));box(0,0,432,160,g)
for(let i=0;i<115;i++){let x=R()*432,y=R()*64;box(x,y,1,1,'#ffeaff99');if(i%12==0){box(x-1,y,3,1,'#fff');box(x,y-1,1,3,'#fff')}}
for(let j=-19;j<=19;j++){let w=Math.round(Math.sqrt(380-j*j)*2.7*sky.clientHeight/sky.clientWidth);box(304-w,69+j,w*2,1,mode===1?'#e1fbff':'#ffebbc')}
for(let i=0;i<55;i++)box(R()*432,49+R()*43,R()*40,1,'#ffc3b94d')
function tree(x,y,h,col){for(let i=0;i<h;i++){let w=Math.floor((i%5+i*.6)*.29);box(x-w,y-h+i,w*2+1,1,col)}}
;[['#ac639e','#734f9e','#463779','#282357'],['#48539b','#303882','#202761','#14183d'],['#df848c','#ac6589','#684978','#352954']][mode].forEach((color,k)=>{let n=0;for(let x=0;x<432;x++){n=.9*n+R()*2-1;let y=Math.floor(90+6*k- Math.abs(x-305)*.17+6*Math.sin(x/18+k*2)+3*Math.cos(x/7)+n);box(x,y,1,111-y,color);if(k>1&&R()<.5)tree(x,y,3+R()*9,color)}})
for(let i=0;i<530;i++){let y=111+R()*49,x=R()*432;box(x,y,1+R()*11,1,Math.abs(x-301)<R()*30?(mode===1?'#a7eaff':'#ffbc9a'):'#eb9bda55')}
for(let x=320;x<432;x++){let y=Math.floor(138+Math.max(0,352-x)*.58+Math.sin(x/5));box(x,y,1,32,'#120f2b');box(x,y,1,2,'#50417e');if(x>393&&R()<.5)tree(x,y,(x-390)*(1+R())+10,'#120f2b')}
still=c.getImageData(0,0,432,160)
}
paint()
function clock(){document.querySelector('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}clock();setInterval(clock,10000)
let input=document.querySelector('#term input');
function run(s){if(s==="play"){term.close();startRunner();return}if(!term.open){log.textContent='';term.showModal()}if(s==='now'){location.href='now.html';return}if(s==='sky'){scene.click();term.close();return}let msg={help:'contact  Email and profiles\nnow      What I’m up to\nsky      Change the landscape\nwhoami   About Balu\nprojects Jump to my work\nplay     Launch Bug Runner\nclear    Clear screen\nexit     Close terminal',whoami:'I’m Bala Murali Gautham, aka secondstill. I’m based in Kochi, Kerala. I studied AI and data science and worked on Malayalam speech recognition at ARCA AI. I built warehouse software at VNG Foods. Now I’m learning Rust through ArthaSky.'}[s];
if(s==='contact'){term.close();document.getElementById('contact').focus();document.getElementById('contact').scrollIntoView();return}
if(s==='projects'){term.close();document.querySelector('#projects').scrollIntoView();return}if(s==='exit')return term.close();if(s==='clear'){log.textContent='';return}
log.textContent+='$ '+s+'\n'+(msg||'Try help for commands.')+'\n\n';log.scrollTop=log.scrollHeight;input.focus()}
document.querySelector('form').onsubmit=e=>{e.preventDefault();run(input.value.trim().toLowerCase());input.value=''}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
scene.onclick=()=>{
 mode=(mode+1)%3
 paint()
 scene.textContent=['☼ Dusk','☾ Night','☀ Dawn'][mode]
 if(!reduced.matches)sky.animate([{opacity:.5},{opacity:1}],450)
}
let audio,interval,beat=0
function tone(freq){
 if(!interval)return
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 o.type='triangle';o.frequency.value=freq;o.connect(v);v.connect(audio.destination)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.047,t+.04)
 v.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.start();o.stop(t+1.4)
}
sound.onclick=()=>{
 if(interval){clearInterval(interval);interval=null;audio.close();audio=null}
 else{
 audio=new AudioContext();audio.resume()
 const melody=()=>{if(!document.hidden)tone([220,330,440,494,392,330,294,165,196,294,392,440,330,294,247,165][beat++%16])}
 interval=setInterval(melody,560);melody()
 }
 sound.textContent=interval?'♫ Sound on':'♫ Sound off';sound.setAttribute('aria-pressed',String(!!interval))
}
function frame(){
 if(document.hidden||reduced.matches||sky.getBoundingClientRect().bottom<0)return
 let t=performance.now()/1000
 c.putImageData(still,0,0)
 for(let j=0;j<35;j++){
 const x=160+j*73%270,y=10+j*39%48
 c.globalAlpha=(1+Math.sin(j+t*2))/2
 box(x,y,1,1,'white')
 box(278+(j*11%47)+Math.sin(j+t)*4,112+j%34,2+j%5,1,mode===1?'#aaedff':'#ffe9bd')
 }
 let f=t%10
 if(f<1.3)for(let j=0;j<16;j++){
 c.globalAlpha=(1-j/16)*Math.sin(f/1.3*Math.PI)
 box(356-f*76+j,10+f*33-j*.44,1,1,'white')
 }
 c.globalAlpha=1
}
setInterval(frame,65)
reduced.onchange=paint
document.addEventListener('keydown',e=>{
 if(arcade.hidden&&e.key==='/'&&!term.open&&!e.metaKey&&!e.ctrlKey){e.preventDefault();run('help')}
})
chips.onclick=e=>{if(e.target.tagName==='BUTTON')run(e.target.textContent)}
quote.oninput=()=>{
 price.textContent='₹'+quote.value
 ret.textContent=(quote.value>100?'+':'')+(quote.value-100)+'%'
 ret.style.color=quote.value>=100?'#76eacf':'#ff998d'
}
quote.oninput()
task.onclick=()=>{
 result.hidden=!result.hidden
 task.setAttribute('aria-expanded',String(!result.hidden))
 task.textContent=result.hidden?'Show sample task':'Reset'
}

function revealCase(){
 const item=document.getElementById(location.hash.slice(1))
 if(item && item.tagName==='DETAILS')item.open=true
}
window.addEventListener('hashchange',revealCase)
revealCase()
new ResizeObserver(paint).observe(sky)

const copyMail = document.getElementById('copyMail')
let copyTimer
copyMail.onclick = async () => {
  const mail = document.getElementById('mail')
  clearTimeout(copyTimer)
  try {
    await navigator.clipboard.writeText(mail.textContent)
    copyMail.textContent = 'Copied!'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(mail)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copyMail.textContent = 'Selected · copy manually'
  }
  copyTimer = setTimeout(() => {copyMail.textContent = 'Copy email'}, 3000)
}
