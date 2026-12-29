let ctx,started=false,bg=new Audio(),drip=new Audio('rain.mp3'),tune=-1
const music=['vibes','noir','shuffle'],tracks=['I Knew a Guy','Огни гавани','George Street Shuffle']
drip.loop=true;bg.loop=true
function mix(){
 if(!started||document.hidden)return
 if(tune!==settings.station){tune=settings.station;bg.src=music[tune]+'.mp3'}
 bg.volume=settings.volume*(pane==="talking"?.0022:.005);drip.volume=settings.rain*.007
 for(let a of [bg,drip]){if(!a.volume||settings.mute||a===bg&&settings.paused)a.pause();else if(a.paused)a.play().catch(err=>{if(a===bg&&err.name!=='AbortError'){radioError=true;refreshRadio()}})}
}
function wake(){if(started){mix();if(ctx)ctx.resume().catch(()=>{})}}
function silence(){stopFX();bg.pause();drip.pause();if(ctx)ctx.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>document.hidden?silence():wake())
function activate(){
 if(!started){started=true;try{ctx=new(window.AudioContext||window.webkitAudioContext)();const u=ctx.createBufferSource();u.buffer=ctx.createBuffer(1,1,ctx.sampleRate);u.connect(ctx.destination);u.start();decodeFX()}catch{}mix()}
 if(ctx&&ctx.state==='suspended')wake()
}
const fxBank={},playing=new Set(),gains={openDoor:.77,closeDoor:.79,shut:0,key:.20,lift:.62,dial:.62,rest:.60,papers:0,page:0,write:0,cover:0,tune:.34,seal:.85}
function decodeFX(){
 for(const [k,s] of Object.entries(samples)){
 let bytes=Uint8Array.from(atob(s),x=>x.charCodeAt(0))
 fxBank[k]=ctx.decodeAudioData(bytes.buffer).catch(()=>null)
 }}
function stopFX(k){
 for(let f of playing)if(!k||k===f.key){
  let t=ctx.currentTime;f.g.gain.cancelScheduledValues(t);f.g.gain.setTargetAtTime(0,t,.007);try{f.o.stop(t+.04)}catch{}
 }}
function sound(k,amp=1,rate=1,delay=0){
 if(!ctx||document.hidden||settings.mute)return
 
 let vol=k==='key'?settings.taps:settings.fx
 if(!vol||!fxBank[k])return
 if(['dial','rest'].includes(k))stopFX('lift')
 if(['rest','lift'].includes(k))stopFX('dial')
 if(k==='tune')stopFX('tune')
 fxBank[k].then(b=>{
 if(!b||settings.mute||document.hidden)return
 let o=ctx.createBufferSource(),g=ctx.createGain(),f={key:k,o,g}
 o.buffer=b;o.playbackRate.value=rate
 g.gain.value=vol*.01*gains[k]*amp
 o.connect(g);g.connect(ctx.destination);playing.add(f)
 o.onended=()=>{playing.delete(f);o.disconnect();g.disconnect()}
 o.start(ctx.currentTime+delay)
 })
}
document.addEventListener('change',ev=>{if(ev.target.dataset.var==='taps')sound('key');if(ev.target.dataset.var==='fx')sound('seal',.65)})



for(const event of ['playing','pause','canplay','waiting','error','emptied'])bg.addEventListener(event,()=>{if(event==='playing')radioError=false;refreshRadio()})
