
let c=sky.getContext('2d'),seed=77,R=()=> (seed=seed*16807%2147483647)/2147483647;
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),h)}
let mode=0
const colors=[
['#211952','#6548a9','#ed8cbb','#ffbb97','#9862ae','#282154'],
['#070e29','#172567','#494f99','#7abbd6','#304780','#101633'],
['#15386c','#5384ce','#ffa99d','#ffda9e','#e88388','#623886'],['#19498c','#528ed1','#96d9ed','#ffedc4','#516c8e','#16345b'],['#37205d','#955377','#fc915f','#ffc688','#9f5e68','#391f48']]
// Terrain expands horizontally. The scene always has 160 square pixels vertically.
let still, sunX, ledgeX, surfaceMap
const SKY_PIXEL=0, LAKE_PIXEL=1, LAND_PIXEL=2
function surfaceAt(x,y){
 return x>=0 && x<sky.width && y>=0 && y<160 ? surfaceMap[y*sky.width+x] : LAND_PIXEL
}
// Clip each pixel of an expanding effect, including where it meets the shore.
function glint(layer,x,y,length,color){
 x=Math.floor(x)
 y=Math.floor(y)
 c.fillStyle=color
 for(let i=0;i<length;i++)if(surfaceAt(x+i,y)===layer)c.fillRect(x+i,y,1,1)
}
function paint(){
 const w=sky.clientWidth, h=sky.clientHeight
 if(!w||!h)return
 const width=Math.max(1,Math.round(160*w/h))
 if(sky.width!==width)sky.width=width
 const small=w<=710
 const rail=Math.min(w*.92,1200)
 sunX=Math.round(width*(small ? .39 : .5+.174*rail/w))
 ledgeX=Math.round(width*(small ? .76 : .5+.36*rail/w))
 seed=77
 const g=c.createLinearGradient(0,0,0,160)
 colors[mode].forEach((v,i)=>g.addColorStop([0,.32,.56,.68,.72,1][i],v))
 box(0,0,width,160,g)
 if(mode<2)for(let i=0;i<width*.3;i++){
   const x=R()*width,y=R()*64
   box(x,y,1,1,'#ffeaff99')
   if(i%15===0){box(x-1,y,3,1,'#fff');box(x,y-1,1,3,'#fff')}
 }
 for(let j=-19;j<=19;j++){
   const radius=Math.floor(Math.sqrt(380-j*j))
   box(sunX-radius,69+j,radius*2+1,1,mode===1?'#e1fbff':'#ffebbc')
 }
 for(let i=0;i<width/8;i++)box(R()*width,49+R()*43,R()*40,1,'#ffc3b94d')
 // Cache the exact terrain silhouette once per landscape repaint.
 surfaceMap=new Uint8Array(width*160)
 surfaceMap.fill(LAKE_PIXEL,111*width)
 function land(x,y,w,h,color){
   box(x,y,w,h,color)
   const left=Math.max(0,Math.floor(x)),right=Math.min(width,Math.floor(x)+Math.ceil(w))
   if(left>=right)return
   const end=Math.min(160,Math.floor(y)+h)
   for(let row=Math.max(0,Math.floor(y));row<end;row++)surfaceMap.fill(LAND_PIXEL,row*width+left,row*width+right)
 }
 function tree(x,y,h,col){
   for(let i=0;i<h;i++){
     const half=Math.floor((i%5+i*.6)*.29)
     land(x-half,y-h+i,half*2+1,1,col)
   }
 }
 const ridges=[
   ['#ac639e','#734f9e','#463779','#282357'],
   ['#48539b','#303882','#202761','#14183d'],
   ['#df848c','#ac6589','#684978','#352954'],
   ['#739db2','#427a91','#295271','#182f51'],
   ['#b96765','#8b445c','#5e3052','#331c40']
 ]
 ridges[mode].forEach((color,k)=>{
   let n=0
   for(let x=0;x<width;x++){
     const dx=x-sunX
     n=.91*n+R()*2-1
     const slope=Math.min(39,Math.abs(dx)*.22)
     const y=Math.min(110,Math.round(89+6*k-slope+6*Math.sin(dx/24+k)+4*Math.cos(dx/10+k)+n))
     land(x,y,1,111-y,color)
     if(k>1&&R()<.48)tree(x,y,3+R()*9,color)
   }
 })
 for(let i=0;i<width*1.3;i++){
   const y=111+R()*49,x=R()*width
   box(x,y,1+R()*8,1,Math.abs(x-sunX)<R()*30?(mode===1?'#a7eaff':'#ffbc9a'):'#eb9bda55')
 }
 // Put the foreground at the mascot's feet, even with mobile controls below.
 const ground=small?124:138
 for(let x=0;x<width;x++){
   const dx=x-ledgeX
   const y=ground+Math.max(0,-dx-14)*.75+Math.sin(dx/6)
   if(y<160){
     land(x,y,1,160,'#120f2b')
     land(x,y,1,2,'#50417e')
   }
   const edge=Math.min(x,width-1-x)
   const rise=Math.min(86,Math.max(0,(width*.1-edge)*1.25))
   if(rise>0&&Math.abs(dx)>19&&R()<.46){
     const base=x<width/2?160:ground
     tree(x,base,rise+R()*18,'#120f2b')
   }
 }
 still=c.getImageData(0,0,width,160)
}
paint()
function clock(){document.querySelector('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}clock();setInterval(clock,10000)
let input=document.querySelector('#term input');
function run(s){if(command(s))return;if(s==="play"){term.close();startRunner();return}if(!term.open){log.textContent='';term.showModal()}if(s==='now'){location.href='now.html';return}if(s==='sky'){scene.click();term.close();return}let msg={help:'↑ ↓ history · Tab completes · Esc closes\n\ncat arthasky / cat quincy\nwork · skills · coffee · still\ntheme dusk · weather rain · weather clear\ncontact  Email and profiles\nnow      What I’m up to\nsky      Change the landscape\nwhoami   About Balu\nprojects Jump to my work\nplay     Launch Bug Runner\nclear    Clear screen\nexit     Close terminal',whoami:'I’m Bala Murali Gautham, aka secondstill. I’m based in Kochi, Kerala. I studied AI and data science and worked on Malayalam speech recognition at ARCA AI. I built warehouse software at VNG Foods. Now I’m learning Rust through ArthaSky.'}[s];
if(s==='contact'){term.close();document.getElementById('contact').focus();document.getElementById('contact').scrollIntoView();return}
if(s==='projects'){term.close();document.querySelector('#projects').scrollIntoView();return}if(s==='exit')return term.close();if(s==='clear'){log.textContent='';return}
log.textContent+='$ '+s+'\n'+(msg||'Try help for commands.')+'\n\n';log.scrollTop=log.scrollHeight;input.focus()}
document.querySelector('form').onsubmit=e=>{e.preventDefault();run(input.value.trim().toLowerCase());input.value=''}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let master,audio,interval,beat=0
function tone(freq){
 if(!interval)return
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 o.type='triangle';o.frequency.value=freq;o.connect(v);v.connect(master)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.047,t+.04)
 v.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.start();o.stop(t+1.4)
}
sound.onclick=()=>{
 if(interval){clearInterval(interval);interval=null;const old=audio;master.gain.setTargetAtTime(0,old.currentTime,.04);setTimeout(()=>old.close(),220);audio=null}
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
 const x=(sunX+j*73)%sky.width,y=10+j*39%48
 c.globalAlpha=(1+Math.sin(j+t*2))/2
 if(mode<2)glint(SKY_PIXEL,x,y,1,'white')
 glint(LAKE_PIXEL,sunX-23+(j*11%47)+Math.sin(j+t)*4,112+j%34,2+j%5,mode===1?'#aaedff':'#ffe9bd')
 }
 let f=t%10
 if(mode<2&&f<1.3)for(let j=0;j<16;j++){
 c.globalAlpha=(1-j/16)*Math.sin(f/1.3*Math.PI)
 glint(SKY_PIXEL,sunX+44-f*76+j,10+f*33-j*.44,1,'white')
 }
 c.globalAlpha=1
}

document.addEventListener('keydown',e=>{
 if(arcade.hidden&&e.key==='/'&&!term.open&&!e.metaKey&&!e.ctrlKey){e.preventDefault();run('help')}
})

quote.oninput=()=>{
 price.textContent='₹'+quote.value
 ret.textContent=(quote.value>100?'+':'')+(quote.value-100)+'%'
 ret.style.color=quote.value>=100?'#76eacf':'#ff998d'
}
quote.oninput()
task.onclick=()=>{
 doneTask.textContent='Mark done';doneTask.previousElementSibling.previousElementSibling.textContent='To do · Balu · Friday'
 result.hidden=!result.hidden
 task.setAttribute('aria-expanded',String(!result.hidden))
 task.textContent=result.hidden?'Extract task':'Reset'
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
