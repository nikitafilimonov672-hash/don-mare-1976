const gameStage=document.getElementById('stage'),safeBounds=document.getElementById('safeBounds')
function fitScreen(){
 const r=safeBounds.getBoundingClientRect()
 const w=r.width,h=r.height
 if(!w||!h)return
 const rotate=h>w
 const width=Math.min(rotate?h:w,(rotate?w:h)*2.40)
 const height=Math.min(rotate?w:h,width*9/16)
 const root=document.documentElement.style
 root.setProperty('--uh',height/100+'px');root.setProperty('--uw',width/100+'px')
 Object.assign(gameStage.style,{
  width:width+'px',height:height+'px',
  left:(r.left+(w-width)/2)+'px',top:(r.top+(h-height)/2)+'px',
  transform:rotate?'rotate(90deg)':'none'
 })
 const el=gameStage.querySelector('.talk')
 if(el&&typeof passage!=='undefined'&&passage&&passage.node===el){
  const t=el.textContent;el.style.fontSize='';el.textContent=passage.text
  let size=parseFloat(getComputedStyle(el).fontSize)
  while(el.scrollHeight>el.clientHeight+1&&size>height*.034){size-=.4;el.style.fontSize=size+'px'}
  el.textContent=t
 }
}
fitScreen()
let sizeFrame=0
function refit(){cancelAnimationFrame(sizeFrame);sizeFrame=requestAnimationFrame(fitScreen)}
window.addEventListener('resize',refit)
window.addEventListener('orientationchange',()=>setTimeout(refit,120))
window.addEventListener('pageshow',refit)
if(window.visualViewport)window.visualViewport.addEventListener('resize',refit)
if(window.ResizeObserver)new ResizeObserver(refit).observe(safeBounds)
