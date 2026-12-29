const assets=new Map()
function loadPicture(path){
 if(assets.has(path))return assets.get(path)
 const image=new Image()
 image.decoding='async'
 const loaded=new Promise(done=>{image.onload=()=>done(true);image.onerror=()=>done(false)})
 image.src=path
 let record={image,ready:loaded.then(async ok=>{
  if(ok&&image.decode)try{await image.decode()}catch{}
  return !!image.naturalWidth
 })}
 assets.set(path,record)
 return record
}
const textures=['tel','book','folder','radio','stamp']
function visitorImage(n){return loadPicture('guest-'+n+'.png')}
function prepareGame(){
 let critical=[loadPicture('room.png').ready,...textures.map(name=>loadPicture(name+'pic.webp').ready),loadPicture('photos.webp').ready,loadPicture('news_events.webp').ready,loadPicture('news_mass.webp').ready]
 if(document.fonts)critical.push(document.fonts.load('650 18px Ink','Тони').catch(()=>{}))
 const done=Promise.all(critical)
 done.then(()=>{for(let n=0;n<24;n++)visitorImage(n)})
 return done
}
const artReady=prepareGame()
function displayVisitor(n){
 if(who===n&&man.firstElementChild)return
 who=n
 let image=visitorImage(n).image
 image.alt=actors[n][0];image.className='visitor'+(n>=12?' blocky':'')
 const show=()=>{if(who!==n)return;man.replaceChildren(image);man.className='in'}
 if(image.complete&&image.naturalWidth)show()
 else visitorImage(n).ready.then(ok=>{if(ok)show();else if(who===n)man.replaceChildren()})
}

function drawRain(){
 const c=document.getElementById('rain'),q=c.getContext('2d')
 let t=0,streaks=Array.from({length:116},()=>[Math.random()*490,Math.random()*170,2+Math.random()*5])
 function frame(ms){
 requestAnimationFrame(frame);if(ms-t<48 || document.hidden)return;t=ms;q.clearRect(0,0,480,160);if(!settings.motion)return
 for(let [x,y,h] of streaks){let dy=Math.round((y+ms*.017*h)%178)-10,dx=Math.round(x-dy*.105);q.fillStyle='rgba(179,221,255,'+h*.047+')';q.fillRect(dx,dy,1,h);q.fillRect(dx-1,dy+Math.round(h),1,h*.5)}
 }
 requestAnimationFrame(frame)
}


