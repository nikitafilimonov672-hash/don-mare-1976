let pageIndex=0,tab=0,convo=null,typing=0
const contacts=[
 ['Тони','Разведка','24-16',100,'Нарыть компромат'],
 ['Лу','Адвокат','36-04',250,'Прикрыть от копов'],
 ['Роза','Связи','58-21',150,'Пробить по улицам'],
 ['Винс','Боевики','79-30',0,'Выбить долг и зачистить']
]
function prop(name,pic,body,back='back',label='К столу'){

 let layer=modal.firstElementChild
 if(!layer||layer.dataset.scene!==pic){
  const next=document.createElement('section')
  next.dataset.scene=pic
  const image=loadPicture(pic+'pic.webp').image
  image.className='sceneArt';image.alt='';image.draggable=false
  next.append(image)
  layer=next
 }
 layer.className='prop '+name
 const wrap=document.createElement('div')
 wrap.className='inkLayer'
 wrap.innerHTML=body+'<button class="leave" data-a="'+back+'">‹ '+label+'</button>'
 if(layer.children[1])layer.replaceChild(wrap,layer.children[1]);else layer.append(wrap)
 if(layer.parentNode!==modal)modal.replaceChildren(layer)
 pane=name

}
function leaveProp(old){
 if(old==='phone')sound('rest')
}
function phone(){
 let pins=contacts.map(([n,r,num,m,action],i)=>{
 let used=S.plans.includes(i),locked=!used&&(!S.calls||S.cash<m)
 return '<button class="pin '+(locked?'faint':'')+'" data-a="call:'+i+'" style="left:'+(i%2?71.9:44.9)+'%;top:'+(i>1?49.3:9.6)+'%"><b>'+n+' · '+num+'</b><i>'+r+'</i><span>'+action+'</span><strong>'+(used?'На связи':!S.calls?'Линия занята':S.cash<m?'Мало наличных':m?cash(m):'Доля с долгов')+'</strong></button>'
 }).join('')
 prop('phone','tel',pins+'<div class="phoneInfo">Звонки '+S.calls+'/2 &nbsp; · &nbsp; '+cash(S.cash)+'</div><button class="receiver" aria-label="Положить трубку" data-a="back"></button>','back','Положить трубку')
}
function clueHint(e,repeat=false){
 const answers=options(e),proof=answers.find(o=>o[1]==='proof'),deal=answers.find(o=>o[1]==='case')
 if(proof)return 'Компромат готов, Дон. Теперь можешь прижать их прямо за столом.'
 if(deal)return S.clue>=12?'Собранных бумаг хватит, чтобы выбить сделку у прокурора.':'Бумаги подшиты в дело, но прокурору понадобится ещё компромат.'
 return 'Всё записано и подшито в семейное досье.'
}
function intelLou(e){
 if([12,13,14].includes(e.who))return 'В участке по вам сегодня нервно — этот гость работает на копов, каждое лишнее слово пойдёт в папку. Я прикрою вас и собью розыск.'
 if([9,3].includes(e.who))return 'Мэрия и газеты уже точат зубы на фамилию Маре. Если сейчас раздуть скандал, прокурор проснётся. Я подготовлю конверт и прикрою хвосты.'
 if(S.heat>=55)return 'За вами уже плотно наблюдают федералы. Любой громкий выстрел сегодня аукнется рейдом — я заранее договорюсь с нужными судьями.'
 return 'В управлении пока тихо, ордеров на «'+e.name+'» нет. Если дадите команду — я замну вопрос за деньги, и никто не пикнет.'
}
function intelRosa(e){
 const q=actors[e.who][0],rel=S.links[e.who]
 const mood=rel>=2?'На улице говорят, что '+q+' вас уважает и не сдаст при первом шуме.':rel<=-2?'Осторожнее, Дон: '+q+' держит на вас зуб и легко продаст врагам.':S.fear>=40?'В квартале шепчутся, что '+q+' вас боится, но за спиной ищет другую крышу.':'На улице про этого гостя болтают разное — сам не знает, чью сторону взять.'
 return mood+' Мои люди уже переговорили с нужными фигурами по делу «'+e.name+'» — можем разрулить всё красиво через меня.'
}
function intelVince(e){
 const q=actors[e.who][0]
 const hasKill=options(e).some(o=>o[1]==='kill')
 const tactic=hasKill?'Ребята зачистят всё чисто — полиция и следов не найдёт, а с их карманов ещё снимем наличку.':'Двое моих парней с «томпсонами» уже стоят в чёрном седане у выхода. Пока '+q+' не успеет дойти до угла — вопрос закроем навсегда.'
 return 'Три сотни с должников я уже снял и занёс в кассу. '+tactic
}
function startCall(i){
 let e=cur(),[name,,num,m]=contacts[i],repeat=S.plans.includes(i)
 if(!repeat&&(!S.calls||S.cash<m))return flash(!S.calls?'Звонки на сегодня закончились':'Не хватает денег')
 if(!repeat){
  call(i,e)
  save()
 }
 let q=actors[e.who][0]
 let lines=[
  ['Тони на проводе, Дон. По ком роем?','У меня '+q+', дело «'+e.name+'». Вытащи всё грязное, что на них есть.','Поднял своих информаторов. Вот что скрывают: '+e.doc,clueHint(e,repeat)],
  ['Это Лу. Опять копы лезут в дела семьи?','По делу «'+e.name+'» может стать жарко. Что знают в участке?',intelLou(e),'Я уже перезвонил нужным людям в управлении. Если скажешь — замну это дело тихо, копы отвернутся.'],
  ['Роза слушает, Дон. Кто сидит напротив?','У меня '+q+'. Пробей по улицам, чем он дышит и кто за ним стоит.',intelRosa(e),'Свои люди в квартале уже на ушах. Если не хочешь марать руки — можешь закрыть вопрос через меня.'],
  ['Винс на связи, босс. Стволы чистые — кого убираем?','Дело «'+e.name+'», у меня '+q+'. Собери дань с должников и подгони парней к выходу.',intelVince(e),'Три сотни уже в кассе, а седан с ребятами стоит за углом. Только отдай приказ — и от них следа не останется.']
 ][i]

 convo={name,lines,step:-1,i,full:false}
 let pinned=Array.from(modal.querySelectorAll('.pin')).map(el=>el.outerHTML).join('');prop('talking','tel',pinned+'<div class="spinDial"></div><div class="callShade"></div><button class="subtitles" data-a="advance"><small id="person">Набор номера · '+num+'</small><div id="words">Соединение…</div><span id="continue"></span></button>','hang','Положить трубку')
 sound('dial');mix();typing=setTimeout(nextLine,1540)
}
function nextLine(){
 clearTimeout(typing);if(!convo)return
 if(++convo.step>=convo.lines.length)return endCall()
 let c=convo,line=c.lines[c.step],pos=0;c.full=false
 $('person').textContent=c.step%2===1&&c.step<3?'Дон Маре':c.name;$('continue').textContent=''
 function add(){if(convo!==c)return
 if(!settings.motion)pos=line.length
 $('words').textContent=line.slice(0,++pos)
 if(pos<line.length)typing=setTimeout(add,/[.,?!]/.test(line[pos-1])?115:23)
 else completeLine()}
 add()
}
function completeLine(){clearTimeout(typing);convo.full=true;$('words').textContent=convo.lines[convo.step];$('continue').textContent=convo.step===3?'Положить трубку  ▸':'Далее  ▸'}
function endCall(){clearTimeout(typing);convo=null;sound('rest');render();mix()}
function folder(){
 let e=cur();S.read=true;save()
 let logs=S.logs.filter(l=>e.job?l.name===e.name:l.who===e.who)
 prop('folder','folder','<div class="dossier"><div class="labelInk">'+e.file+'</div><div class="printPhoto" style="background-position:'+((e.photo%3)*50)+'% '+(e.photo>=3?'100%':'0')+'"></div><b>'+e.name+'</b><div class="hand">'+actors[e.who][0]+'</div></div><article class="evidence"><small>'+date(S.i)+'</small><h3>Досье семьи</h3>'+e.doc+'<p class="hand">'+(S.checked?'Проверено · Тони':'Тони (24-16) может пробить это дело')+'</p>'+(e.job?'<b>Точка</b> · '+e.job.where+'<p>'+context[e.job.id][0]+'</p>':'')+logs.slice(-3).map(l=>'<p>День '+l.d+' · '+l.label+'</p>').join('')+'</article><button class="docCall inkBtn" data-a="phone">Телефон · 24-16 ↗</button>')
}
function notebook(t=0,p=0,edit=null){
 tab=t;pageIndex=p
 const labels=['Приказы','Люди','Обещания','Заметки','Главы']
 let content='',list=[],size=3,shown=0
 let index=labels.map((v,i)=>'<button data-a="tab:'+i+'" class="'+(t===i?'marked':'')+'">'+v+'<span>'+['I','II','III','IV','V'][i]+'</span></button>').join('')
 let tabs=labels.map((v,i)=>'<button aria-label="'+v+'" class="rib" style="top:'+(14.8+13.65*i)+'%" data-a="tab:'+i+'">'+(i+1)+'</button>').join('')
 if(t===0||t===4){
 let history=t===4?S.storyLog:S.logs;shown=history.length;p=Math.max(0,Math.min(p,Math.ceil(shown/2)-1));list=history.slice(Math.max(0,shown-p*2-2),shown-p*2).reverse().map(l=>'<div class="record"><small>День '+l.d+' · '+actors[l.who][0]+'</small><br><b>'+l.name+'</b> · '+l.label+'<br>'+l.bullet+'</div>');size=2
 }else if(t===1){
 list=[...new Set([cur().who,...S.logs.map(a=>a.who)])].map(i=>'<div class="record"><b>'+actors[i][0]+'</b> · '+actors[i][1]+'<br><button data-a="flag:'+i+'" class="inkBtn">'+['Метка +','Крыса','Должник','Свой'][S.marked[i]||0]+'</button> &nbsp; '+(isDead(i)?'Убит':signed(S.links[i]))+'</div>')
 }else if(t===2){
 list=S.due.map(v=>'День '+v.d+' · '+v.name+' · $400').concat(S.payments.map(v=>'День '+v.d+' · '+v.name+' · доля'))
 for(let [i,j] of [[2,9],[23,27],[51,52]])if(S.main[i]==='vow'&&!S.main[j])list.push(files[i].name+' · слово Дона в силе')
 list.unshift('Сдержано '+S.good+' · Нарушено '+S.broken);list=list.map(v=>'<div class="record">'+v+'</div>')
 }else{
 size=2;shown=S.notes.length;p=Math.max(0,Math.min(p,Math.ceil(shown/2)-1));list=S.notes.slice(Math.max(0,shown-p*2-2),shown-p*2).reverse().map((n,i)=>'<div class="record"><small>День '+n.d+' · '+n.who+'</small><div class="written">'+esc(n.t)+'</div><button class="inkBtn" data-a="edit:'+(S.notes.length-2*p-i-1)+'">Исправить</button></div>')
 }
 let total=Math.max(1,Math.ceil((shown||list.length)/size));p=pageIndex=Math.min(total-1,Math.max(0,p))
 content=(shown?list:list.slice(p*size,p*size+size)).join('')||'<p class="hand">Здесь пока пусто.</p>'
 if(t===3)content='<button class="inkBtn" data-a="note">+ Сделать запись</button>'+content
 let bottom='<button data-a="flip:'+(p-1)+'" '+(p===0?'disabled':'')+'>‹</button> '+(p+1)+' / '+total+' <button data-a="flip:'+(p+1)+'" '+(p+1===total?'disabled':'')+'>›</button>'
 if(edit!==null){content='<textarea id="notearea" maxlength="400" placeholder="Написать…">'+esc(S.notes[edit]?.t||'')+'</textarea>';bottom='<button class="inkBtn" data-a="put:'+edit+'">Сохранить</button><button class="inkBtn" data-a="tab:3">Отмена</button>'}
 prop(edit!==null?'edit':'book','book','<div class="journalIndex"><div class="hand">Дон Маре</div>'+index+'</div><article class="journalPage"><h3>'+labels[t]+'</h3><div class="records">'+content+'</div><footer>'+bottom+'</footer></article>'+tabs+'<button class="fountain" aria-label="Сделать запись" data-a="note"></button>','back',edit!==null?'Отмена':'Закрыть')
}

const fmValues=['89,3','96,7','104,2']
const fmNames=['Ночной джаз','Огни гавани','Старый свинг']
let fmPreview=null,radioError=false
function refreshRadio(){
 if(pane!=='radio'||!$('playState'))return
 const id=fmPreview===null?settings.station:fmPreview
 const active=!settings.mute&&settings.volume>0&&!settings.paused
 const live=active&&bg.readyState>=2&&!bg.paused&&!bg.error&&!radioError
 let status=!active?'Пауза':radioError||bg.error?'Нет звука · Повторить':live?'В эфире':'Настройка…'
 $('playState').textContent=status
 $('playState').classList.toggle('liveNow',!!live)
 $('freqLabel').textContent=fmValues[id]+' FM'
 $('nowPlaying').textContent=tracks[id]
 $('dialNeedle').style.left=(id*42+8)+'%'
 $('volNow').textContent=settings.volume+'%'
 $('power').setAttribute('aria-label',live?'Пауза':'Включить')
 $('power').textContent=live?'Ⅱ':'▶'
 $('waveStation').textContent=fmNames[id]
 $('vknob').style.setProperty('--tilt',(-130+2.6*settings.volume)+'deg')
 $('sknob').style.setProperty('--tilt',(-95+95*id)+'deg')
 document.querySelectorAll('.preset').forEach((el,i)=>{el.classList.toggle('current',i===id);el.setAttribute('aria-pressed',String(i===id))})
}
function radio(){
 let presets=fmValues.map((v,i)=>'<button data-a="station:'+i+'" class="preset" aria-label="'+v+' FM">'+v+'</button>').join('')
 const body='<div class="readout"><div><b id="freqLabel"></b><small id="playState"></small></div><strong id="nowPlaying"></strong></div>'+
 '<button class="newsTag" data-a="news">Новости ↗</button><button id="power" class="playToggle" data-a="radioPower"></button>'+
 '<div class="tuner"><b id="dialNeedle"></b><div class="tuningMarks">'+fmValues.map(x=>'<span>'+x+'</span>').join('')+'</div><input id="wave" type="range" min="0" max="100" step="1" value="'+(settings.station*42+8)+'" aria-label="Частота FM"></div>'+
 '<button id="vknob" class="knob vol" data-a="volume" aria-label="Громкость"></button><button id="sknob" class="knob channel" data-a="nextStation" aria-label="Следующая станция"></button>'+
 '<div class="keys">'+presets+'</div><label class="volumeScale">Громкость <b id="volNow"></b><input type="range" id="radioVolume" min="0" max="100" value="'+settings.volume+'" aria-label="Громкость музыки"></label>'+
 '<div id="waveStation"></div>'
 prop('radio','radio',body)
 refreshRadio()
}
function setStation(n){
 const changed=n!==settings.station;fmPreview=null
 settings.station=n;settings.mute=false;settings.paused=false;radioError=false
 if(!settings.volume)settings.volume=45
 if(bg.error)bg.load()
 $('wave').value=8+42*n;$('radioVolume').value=settings.volume
 persist();mix();if(changed)sound('tune');refreshRadio()
}
function radioVolume(v){
 settings.volume=Math.max(0,Math.min(100,v))
 if(v){settings.paused=false;settings.mute=false;radioError=false}
 $('radioVolume').value=settings.volume
 mix();refreshRadio()
}
function switchPower(){
 if(settings.paused||settings.mute||!settings.volume||bg.paused||radioError||bg.error)setStation(settings.station)
 else {settings.paused=true;mix();refreshRadio();persist()}
 sound('key')
}
document.addEventListener('input',ev=>{
 if(ev.target.id==='wave'){
 const v=+ev.target.value,n=v<29?0:v<71?1:2
 if(n!==settings.station){setStation(n);ev.target.value=v}
 $('dialNeedle').style.left=v+'%'
 }
 if(ev.target.id==='radioVolume')radioVolume(+ev.target.value)
})
document.addEventListener('change',ev=>{
 if(ev.target.id==='wave'){ev.target.value=8+42*settings.station;refreshRadio()}
 if(ev.target.id==='radioVolume')persist()
})
document.addEventListener('pointerup',ev=>{if(ev.target.id==='wave')requestAnimationFrame(refreshRadio)})

function news(){openNews()}
function sealPage(r=null){
 let e=r?null:cur(),o=e?options(e)[selected]:null
 let text=r?r.bullet:o?delta(effect(o[1],e)):'Вернитесь к решениям и выберите приказ.'
 let action=r?'proceed':o?'approve':'back'
 let next=r?(S.ending?'Эпилог':S.showReport?'Завершить день':'Следующий гость'):o?'Поставить печать':'К столу'
 prop(r?'result':'sealPage','stamp','<article class="order"><div class="labelInk">Семья Маре &nbsp; · &nbsp; № '+(r?S.i:S.i+1)+'</div><h3>'+(r?r.name:e.name)+'</h3><div class="hand">'+(r?r.label:o?o[0]:'Приказ не выбран')+'</div><div class="impact">'+text+'</div>'+(r?'<div class="seal">УТВЕРЖДЕНО</div>':o?'<button class="press" data-a="approve">Место печати</button>':'')+'<button class="inkBtn orderAction" data-a="'+action+'">'+next+' ▸</button></article>'+(r?'':'<button class="stampZone" data-a="'+action+'" aria-label="Поставить печать"></button>'),'back','Отмена')
 if(r)modal.querySelector('.leave').remove()
}
function transition(fn){visitorTransition(fn)}
function toolAction(a,n){

 if(a==='begin'){S.begun=true;save();transition(render);return true}
 if(a==='proceed'){transition(render);return true}
 if(a==='next'){transition(()=>{S.showReport=false;save();render()});return true}
 if(a==='advance'){if(convo.step===-1){stopFX('dial');nextLine()}else if(convo.full)nextLine();else completeLine();return true}
 if(a==='hang'){endCall();return true}
 if(a==='news'){sound('key',.75);news();return true}
 if(a==='volume'){radioVolume(settings.volume>=100?0:Math.min(100,settings.volume+10));persist();sound('key');return true}
 if(a==='radioPower'){switchPower();return true}
 if(a==='nextStation'){setStation((settings.station+1)%3);return true}
 if(a==='approve'){if(pane==='sealPage'&&selected>=0)stamp();return true}
 if(a==='flip'){sound('key',.7);notebook(tab,n);return true}
 if(a==='back'&&['phone','book','radio','folder'].includes(pane))return false
 let tone={phone:'lift',radio:'tune'}[a]
 if(tone)sound(tone)
 else if(!['station','call','resume','new','forward','previous'].includes(a))sound('key',.75)
 return false
}
