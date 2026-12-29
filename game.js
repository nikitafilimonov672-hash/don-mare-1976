const $=s=>document.getElementById(s),ui=$('ui'),modal=$('modal'),man=$('man')
function esc(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function readData(){try{return JSON.parse(window.Cabinet?Cabinet.read():localStorage.getItem('don-mare-1'))||{}}catch{return {}}}
let book=readData(),slots=book.slots||[null,null,null],settings=Object.assign({volume:48,rain:32,fx:65,taps:25,motion:true,mute:false,station:0},book.settings)
let mode='home',pane='',desk=false,selected=-1,who=-1,timer,saveMode='',lastClick=0,preview=null
function flash(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',2400)}
function persist(){try{let raw=JSON.stringify({slots,settings,last:slot>=0?slot:book.last});if(window.Cabinet)Cabinet.store(raw);else localStorage.setItem('don-mare-1',raw)}catch{flash('Не удалось записать игру')}}
function save(){if(S&&slot>=0){S.pending=selected;S.atDesk=desk;slots[slot]=S;book.last=slot}persist()}
function btn(a,t,c=''){
 const kind=a.split(':')[0],icon=glyphs[kind]
 return '<button class="btn '+c+' cmd-'+kind+'" data-a="'+a+'">'+(icon?ico(icon):'')+'<span>'+t.replace(' &nbsp; ›','')+'</span></button>'
}
function cash(n){return '$'+Math.abs(n).toLocaleString('ru-RU')}
function signed(n){return (n>0?'+':'')+n}
function date(i){let d=new Date(1976,8,1+Math.floor(i/2));return d.toLocaleDateString('ru-RU',{month:'short',day:'numeric'}).replace('.','')+' '+d.getFullYear()}
function delta(a){return '<div class="delta">'+a.map((v,i)=>!v?'':'<span class="'+((i===3?v<0:v>0)?'up':'down')+'">'+[v<0?'−'+cash(v):'+'+cash(v),'Репутация '+signed(v),'Страх '+signed(v),'Розыск '+signed(v)][i]+'</span>').join('')+'</div>'}
function tile(type){
 let colors={x:'#160e0e',y:'#ffdd78',o:'#d38a35',b:'#8f4823',w:'#fff4bc',g:'#618c55',d:'#334c39',l:'#a5c877',r:'#bd3b2b',a:'#ff8153'}
 let rows=type?[
'      xxxx      ','    xxyyyyxx    ','   xywoooyyyx   ','  xyobrrrrboyx  ','  xwbrarraxbyx  ','  xybrroyrrbyx  ','  xyorryrrroox  ','  xbyobbbboyox  ','  xoyyyyyyyybx  ','  xowoxxxxoybx  ','  xoyx    xyox  ','   xyox  xobx   ','   xbyooooobx   ','    xbyyyyox    ','      xxxx      ']:[
'            xxx ','         xxxllx ','      xxxllwggx ','   xxxlllowogdx ','  xllgggwwyglgx ',' xlgggdggwyglgx ',' xlgddllgowyldx ',' xglggggggowydx ',' xdlglggllgywxx ',' xgdllllggdoyx  ',' xddggggdddxx   ',' xgdldddxxx     ',' xddgxxx        ',' xxxx           ']
 let paths={};rows.forEach((s,y)=>[...s].forEach((a,x)=>{if(colors[a])paths[a]=(paths[a]||'')+'M'+x+' '+y+'h1v1h-1Z'}))
 return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges">'+Object.entries(paths).map(([k,d])=>'<path fill="'+colors[k]+'" d="'+d+'"/>').join('')+'</svg>'
}
const bank=tile(0),rep=tile(1)
function show(n,title,content,close=true){pane=n;modal.innerHTML='<section class="sheet screen-'+n+'">'+(close?'<button class="close" aria-label="Закрыть" data-a="back">×</button>':'')+'<h2>'+title+'</h2><div class="body">'+content+'</div></section>'}
function clear(){pane='';modal.innerHTML='';$('toast').textContent=''}
function title(){
 clear();ui.className='';mode='home';man.innerHTML='';who=-1
 let last=book.last
 ui.innerHTML='<section class="home"><div class="eyebrow">Порт-Леоне &nbsp; ◆ &nbsp; 1976</div><h1><span>ДОН</span>МАРЕ</h1><div class="subtitle">ЦЕНА СЛОВА</div><div class="col">'+(slots[last]?btn('resume','Продолжить &nbsp; ›','gold primary'):btn('new','Новая игра &nbsp; ›','gold primary'))+'<div class="row">'+(slots[last]?btn('new','Новая игра'):'')+btn('load','Загрузить')+btn('settings','Настройки')+'</div></div><button class="foot small" data-a="credits">Музыка и авторы</button></section>'
}
function picker(kind){
 saveMode=kind;show('slots',{load:'Загрузить игру',new:'Новая игра',save:'Сохранить в слот'}[kind],'<p class="small muted">'+(kind==='save'?'Автосохранение продолжится в выбранном слоте.':'Три независимых слота. После каждого решения игра сохраняется.')+'</p><div class="col">'+slots.map((v,i)=>'<button class="wood slot" data-a="slot:'+i+'" '+(!v&&kind==='load'?'disabled':'')+'><i>0'+(i+1)+'</i><span>'+(v?((v.ending?'Финал':'День '+(1+(v.i>>1)))+' &nbsp; · &nbsp; '+cash(v.cash)+'<small>Репутация '+signed(v.rep)+' &nbsp; / &nbsp; '+date(Math.min(511,v.i))+(slot===i?' &nbsp; • &nbsp; текущий':'')+'</small>'):'Пустой слот')+'</span></button>').join('')+'</div>')
}
function chooseSlot(n){
 if(slots[n]&&saveMode!=='load'&&!(saveMode==='save'&&n===slot)){show('overwrite','Перезаписать слот 0'+(n+1)+'?','<p>Предыдущая партия в этом слоте будет потеряна.</p><div class="row">'+btn('slots','Отмена')+btn('commit:'+n,'Перезаписать','red')+'</div>',false)}
 else useSlot(n)
}
function useSlot(n){
 clear();slot=n
 if(saveMode==='save'){S=JSON.parse(JSON.stringify(S));save();flash('Сохранено в слот 0'+(n+1));return}
 S=saveMode==='new'?fresh():slots[n];if(!S)return title()
 mode='play';pageOwner=null;selected=S.pending??-1;desk=!!S.atDesk;who=-1;save();render()
 if(!S.begun&&!S.ending)intro()
 
}
function intro(){show('intro','Порт-Леоне, сентябрь 1976','<div class="paper"><h3>Дон Маре</h3>Отец ушёл, и его кресло теперь ваше. Вечером и ночью в кабинет приходят люди — с долгами, сделками, страхом и угрозами.<p>У вас на столе телефон, досье, записная книжка, городские газеты и фамильная печать. Каждое ваше слово здесь имеет свою цену.</p></div><div class="row">'+btn('begin','Сесть в кресло','gold')+btn('settings','Настроить звук')+'</div>',false)}
function cur(){return improveScene(storyAt(S.i))}
function render(){
 if(mode==='home')return title()
 clear();if(S.ending)return ending()
 const e=cur(),a=actors[e.who],list=options(e)
 if(!list[selected]||reason(list[selected][1],e))selected=-1
 if(S.showReport){who=-1;man.replaceChildren();ui.className='';ui.innerHTML='';return report()}
 displayVisitor(e.who)

 let bar=topBar(),other=deskLink()
 ui.className=desk?'atDesk':'talkingDesk'
 if(!desk){
  ui.innerHTML=bar+caseTag(e)+other+guestScene(e,a,list)
  readSpeech()
 }else{
 let info=selected<0?'<span class="label">Кабинет</span><strong>На столе</strong><span class="small">Звонки · '+S.calls+' из 2</span>':'<span class="label">Ваш приказ</span><strong>'+list[selected][0]+'</strong>'+delta(effect(list[selected][1],e))+'<span class="small">Скрепите приказ печатью</span>'
 ui.innerHTML=bar+'<div class="deskbar">'+info+'</div>'+other+foldedPress()+[['phone','Телефон',0,23],['folder','Папка',23,37],['book','Записи',60,25],['stamp','Печать',85,15],['radio','',80,15]].map(([k,t,x,w])=>'<button aria-label="'+(t||'Приёмник')+'" data-a="'+k+'" class="tool '+(k==='stamp'&&selected>=0?'live':'')+'" style="left:'+x+'%;width:'+w+'%;'+(t?'':'bottom:56%;height:15%')+'">'+(t?'<span>'+t+'</span>':'')+'</button>').join('')
 }
}
function stats(){show('stats','Семья Маре · '+date(S.i),'<div class="paper"><h3>'+cash(S.cash)+' в кассе</h3>Репутация <b>'+signed(S.rep)+'</b> из ±100 — уважение улицы, доход с районов и поддержка докеров.<p>Страх <b>'+S.fear+'</b> из 100 — от 45 угрозы приносят больше денег, от 70 район платит внеплановую дань.</p><p>Розыск <b>'+S.heat+'</b> из 100 — при 85 полиция проведёт рейд и изымет до $900.</p>Улик — '+S.clue+' · Союзов — '+S.alliances+' · Под контролем — '+S.territory+' · Устранено — '+S.kills+'<p>Звоните по телефону до печати: <b>Тони</b> даёт компромат (+1 улика), <b>Лу</b> сбивает розыск и заминает дела, <b>Роза</b> поднимает уважение и открывает связи, <b>Винс</b> приносит $300 и готовит боевиков к расстрелу.</p><p>Сдержано слов Дона — '+S.good+' · Нарушено — '+S.broken+'</p></div>')}
function pause(){show('pause','День '+day()+' &nbsp; / &nbsp; '+date(S.i),'<div class="eyebrow">Глава '+(chapter()+1)+' · '+titles[chapter()]+'</div><p>Слот 0'+(slot+1)+' &nbsp; · &nbsp; Автосохранение включено</p><div class="row">'+btn('back','Продолжить','gold')+btn('save','Сохранить')+btn('load','Загрузить')+'</div><div class="row">'+btn('settings','Настройки')+btn('help','Как играть')+btn('new','Новая игра')+btn('home','В меню')+'</div>')}
function endDay(){transition(()=>{S.showReport=false;save();render()})}
function report(){
 let due=S.due.findIndex(v=>v.d<=day())
 if(due>=0){show('report','Пришло время платить','<div class="paper"><h3>'+S.due[due].name+'</h3>Три дня назад вы дали слово. Сейчас от вас ждут $400. В кассе '+cash(S.cash)+'.</div><div class="row">'+(S.cash>=400?btn('honor:'+due,'Заплатить · +6 к репутации','gold'):'')+btn('break:'+due,'Нарушить · −9 к репутации','red')+'</div>',false);return}
 let mainStart=S.i%64===0
 show('report',mainStart?'Глава '+(chapter()+1)+' · '+titles[chapter()]:'День '+day()+' · '+date(S.i),digest()+'<div class="row">'+btn('book','Записи')+btn('next','Принять гостя','gold')+'</div>',false)
}
function ending(){man.innerHTML='';ui.innerHTML='';who=-1;show('end',S.ending[0],'<div class="paper"><div class="label">Эпилог · '+date(S.i-1)+'</div><p>'+S.ending[1]+'</p><b>'+S.logs.length+' решений · '+cash(S.cash)+' · Репутация '+signed(S.rep)+'</b><p>Договоры с районами — '+S.alliances+'. Под контролем — '+S.territory+'. Выполнено обещаний — '+S.good+'.</p></div><div class="row">'+btn('new','Новая игра','gold')+btn('home','В меню')+'</div>',false)}
function settingsMenu(){
 show('settings','Настройки',[['volume','Музыка'],['rain','Дождь'],['fx','Звуки предметов'],['taps','Нажатия']].map(([k,l])=>'<label class="line soundline">'+l+'<input type="range" min="0" max="100" data-var="'+k+'" value="'+settings[k]+'"></label>').join('')+'<div class="row">'+btn('mute',settings.mute?'Включить звук':'Выключить звук')+btn('motion','Анимация · '+(settings.motion?'вкл':'выкл'))+btn('back','Готово','gold')+'</div>')
}
function closePane(){
 let old=pane;leaveProp(old);clear()
 if(old==='overwrite')return picker(saveMode)
 if(old==='edit')return notebook(3,pageIndex)
 if(mode!=='play')return
 if(!S.begun)return intro()
 if(S.ending)return ending()
 if(S.showReport){if(old==='report'&&!S.due.some(v=>v.d<=day()))return endDay();return report()}
 render()
}
function backGame(){if(performance.now()<curtainUntil)return;if(pane==='bulletin')return newsAction('leaveNews');if(pane==='talking')return endCall();if(pane==='result')return transition(render);if(pane)return closePane();if(mode==='home'){if(window.Cabinet)Cabinet.leave();return}
 if(desk){desk=false;save();render()}else pause()}
function stamp(){
 let e=cur(),list=options(e)
 if(selected<0||!list[selected])return flash('Сначала выберите решение')
 if(!confirmDecision(e,selected))return flash('Выберите другой ответ')
 sound('seal');selected=-1;desk=false;let r=S.logs[S.logs.length-1];save()
 return sealPage(r)
}
function handle(a,n){
 if(performance.now()<curtainUntil||newsAction(a,n)||toolAction(a,n))return
 switch(a){
 case 'new':case 'load':case 'save':return picker(a)
 case 'slot':return chooseSlot(n)
 case 'commit':return useSlot(n)
 case 'slots':return picker(saveMode)
 case 'home':save();return title()
 case 'resume':saveMode='load';return useSlot(book.last)
 
 case 'pause':return pause()
 case 'help':return intro()
 case 'back':return closePane()
 
 
 case 'honor':case 'break':settle(n,a==='honor');save();return report()
 case 'stats':return stats()
 case 'desk':desk=!desk;save();return render()
 case 'pick':{if(sheetPage<speechPages(cur()).length)return;
 let e=cur(),v=options(e)[n];if(!v)return
 let lock=reason(v[1],e)
 if(lock){show('locked',v[0],'<p>'+lock+'</p><div class="row">'+btn('folder','Папка')+btn('phone','Телефон')+btn('back','К решениям','gold')+'</div>');return}
 selected=n;desk=true;save();return render()}
 case 'stamp':return sealPage()
 case 'phone':return phone()
 case 'call':return startCall(n)
 case 'folder':return folder()
 case 'book':return notebook()
 case 'flag':S.marked[n]=((S.marked[n]||0)+1)%4;save();return notebook(1,pageIndex)
 case 'tab':return notebook(n)
 case 'note':return notebook(3,0,-1)
 case 'edit':return notebook(3,pageIndex,n)
 case 'put':{let t=$('notearea').value.trim();if(!t)return flash('Введите текст записи');if(n<0)S.notes.push({t,d:day(),who:actors[cur().who][0]});else S.notes[n].t=t;save();return notebook(3)}
 case 'radio':return radio()
 case 'station':return setStation(n)
 case 'mute':settings.mute=!settings.mute;persist();mix();return settingsMenu()
 case 'motion':settings.motion=!settings.motion;document.body.classList.toggle('nomotion',!settings.motion);persist();return settingsMenu()
 case 'settings':return settingsMenu()
 case 'credits':return show('credits','Дон Маре · Цена слова','<div class="paper">Оригинальная криминальная драма. Все персонажи и события вымышлены.<p><b>Джазовое радио</b><br>«I Knew a Guy» и «George Street Shuffle» — Kevin MacLeod, incompetech.com. Creative Commons Attribution 4.0. Адаптация громкости и кодирования для игры.</p><small>https://creativecommons.org/licenses/by/4.0/<br>incompetech.com/music/royalty-free/<br>USUAN1100199 · USUAN1300035</small><p>«Огни гавани» и дождь — Sound. Графика — ImageGen. Рукописный шрифт Caveat © The Caveat Project Authors, SIL OFL 1.1.</p><p>Записи Freesound · CC0<br><small>cookies+policy · 556491, 556479<br>SarahAGGross · 736902<br>Valerie-Vivegnis · 843922<br>eZZin · 641757<br>Timbre · 511699<br>I.fekry · 470710</small></p></div>')
 }}
document.addEventListener('click',ev=>{
 let b=ev.target.closest('button[data-a]');if(!b||b.disabled)return
 activate();let [a,n]=b.dataset.a.split(':');handle(a,+n)
})
document.addEventListener('input',ev=>{let k=ev.target.dataset.var;if(k){settings[k]=+ev.target.value;if(k==='volume'&&settings.volume)settings.paused=false;persist();mix()}})
window.addEventListener('keydown',e=>{if(e.key==='Escape')backGame();if(!pane&&mode==='play'&&!desk){if(/^[1-6]$/.test(e.key))handle('pick',+e.key-1);if(e.key==='ArrowRight'&&sheetPage<speechPages(cur()).length)handle('forward');if(e.key==='ArrowLeft')handle('previous')}})
document.body.classList.toggle('nomotion',!settings.motion)
drawRain()
ui.innerHTML='<section class="home"><h1><span>ДОН</span>МАРЕ</h1><div class="eyebrow">Загрузка кабинета…</div></section>'
Promise.race([artReady,new Promise(done=>setTimeout(done,4000))]).then(title)

