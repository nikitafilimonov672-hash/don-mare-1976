const shapes={
 menu:'M3 5H21M3 12H17M3 19H21',
 folder:'M2 19V5H9L12 8H22V19ZM2 10H22',
 lamp:'M4 10Q4 4 12 4T20 10V12H4ZM12 12V20M7 20H17M17 12V16',
 radio:'M3 7H21V20H3ZM4 7L17 2M6 11H12M6 14H12M6 17H11M17 12A2 2 0 1 1 16.9 12',
 phone:'M5 4H9L11 9L8.5 10.5A11 11 0 0 0 13.5 15.5L15 13L20 15V19A2 2 0 0 1 18 21A16 16 0 0 1 3 6A2 2 0 0 1 5 4Z',
 up:'M6 12L12 6L18 12M12 6V20',
 arrow:'M4 12H20M14 6L20 12L14 18',
 prev:'M20 12H4M10 6L4 12L10 18',
 quiet:'M2 12Q12 -2 22 12Q12 26 2 12ZM9 12A3 3 0 1 1 15 12A3 3 0 1 1 9 12',
 ask:'M15 15L22 22M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10',
 shield:'M12 2L21 6V11Q21 17 12 22Q3 17 3 11V6ZM8 12L11 15L16 9',
 fire:'M12 2L4 15H11L9 22L20 9H13L15 2Z',
 skull:'M12 3A7 7 0 0 0 5 10C5 13 6.5 14.5 7 16V19H17V16C17.5 14.5 19 13 19 10A7 7 0 0 0 12 3ZM9 11A1 1 0 1 1 9.1 11M15 11A1 1 0 1 1 15.1 11M10 19V16M14 19V16',
 coins:'M2 6H22V18H2ZM9 12A3 3 0 1 1 15 12A3 3 0 1 1 9 12M5 12H6M18 12H19',
 voice:'M2 10V15H7L19 20V4L7 10ZM7 10V15M5 15L7 21H10L8 16M22 10V14',
 alert:'M12 3L22 21H2ZM12 9V14M12 17V18',
 peace:'M4 6H20M12 3V20M7 21H17M5 6L1 14H9ZM19 6L15 14H23ZM1 14Q5 19 9 14M15 14Q19 19 23 14',
 pen:'M3 21L5 14L17 2L22 7L10 19ZM5 14L10 19M14 5L19 10',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 play:'M7 4L20 12L7 20Z',
 pause:'M7 5V19M17 5V19',
 people:'M7 11A4 4 0 1 1 7.1 11M1 21V19Q1 14 7 14T13 19V21M15 4Q22 7 15 11M16 14Q22 14 22 20',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 gear:'M12 3V6M12 18V21M3 12H6M18 12H21M5 5L8 8M16 16L19 19M5 19L8 16M16 8L19 5M12 6A6 6 0 1 1 11.9 6M12 10A2 2 0 1 1 11.9 10',
 save:'M4 3H17L21 7V21H3V3ZM8 3V10H16V3M7 21V14H17V21',
 exit:'M11 3H4V21H11M9 12H22M17 7L22 12L17 17',
 plus:'M4 12H20M12 4V20',
 badge:'M12 2L15 7L21 8L17 13L18 20L12 17L6 20L7 13L3 8L9 7Z'
}
function ico(k){return '<svg class="etched" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(shapes[k]||shapes.arrow)+'"/></svg>'}
const glyphs={new:'plus',resume:'play',settings:'gear',load:'folder',save:'save',home:'exit',begin:'play',next:'arrow',book:'book',help:'book',back:'prev',honor:'coins',break:'alert',readIssue:'radio',phone:'phone'}
const actionsUI={aid:'shield',pay:'coins',peace:'peace',scare:'fire',kill:'skull',hit:'skull',favor:'people',kin:'people',iron:'fire',sell:'coins',take:'coins',lie:'quiet',quiet:'quiet',risk:'alert',proof:'folder',case:'shield',open:'voice',ask:'ask',buy:'coins',guard:'shield',invest:'coins',bribe:'coins',vow:'pen',union:'people',ally:'people',boss:'badge',city:'people',exit:'exit'}
const decisionStyle={aid:'Крыша',pay:'Откуп',peace:'Сходка',scare:'Прессинг',kill:'Расправа',hit:'Расстрел',favor:'Связи',kin:'Клан',iron:'Жёстко',sell:'Куш',take:'Дань',lie:'Блеф',quiet:'В тень',risk:'Ва-банк',proof:'Компромат',case:'Иммунитет',open:'В прессу',ask:'Разведка',buy:'Выкуп',guard:'Бойцы',invest:'В долю',bribe:'Откат',vow:'Слово Дона',union:'Профсоюз',ally:'Союз',city:'Городу',boss:'Трон Маре',exit:'Уйти в тень'}
const phoneOwners=['Тони','Лу','Роза','Винс']
let pageOwner=null,sceneNumber=-1,sheetPage=0,turnVersion=0,passage=null,curtainUntil=0
function goToPage(page){
 sheetPage=page;turnVersion++;sound('key',.75);render()
}
function answerCard(e,opt,n){
 const [l,k,src]=opt
 const off=reason(k,e),[m,r,f,h]=effect(k,e)
 const kind=off?'closed'
  :['kill','hit','scare','iron'].includes(k)?'blood'
  :['take','sell','buy','bribe','pay','invest'].includes(k)?'gold'
  :['proof','case','ask','lie','quiet'].includes(k)?'shadow'
  :['kin','guard','aid','vow','boss','favor'].includes(k)?'patron'
  :'pact'
 const fromPhone=src&&src.startsWith('phone:')?phoneOwners[+src.split(':')[1]]:''
 const price=m?'<span class="cashPill '+(m>0?'up':'down')+'">'+(m<0?'−':'+')+cash(m)+'</span>':''
 const stats=[
  [r,'Реп. ',r>0],
  [f,'Страх ',f>0],
  [h,'Розыск ',h<0]
 ].filter(x=>x[0]).map(([v,name,good])=>'<span class="statChip '+(good?'up':'down')+'">'+name+(v<0?'−':'+')+Math.abs(v)+'</span>').join('')
 const tag=off?(k==='proof'?'Нужен Тони':'Закрыто'):(fromPhone?'☎ '+fromPhone+' · ':'')+decisionStyle[k]
 return '<button class="decision '+kind+(fromPhone?' fromPhone':'')+'" data-a="pick:'+n+'">'
  +'<span class="decisionTop">'+ico(off?'lock':actionsUI[k])+'<span class="tagText">'+tag+'</span>'+price+'</span>'
  +'<b>'+l+'</b>'
  +'<span class="effects">'+(stats||'<span class="statChip neutral">Без шума</span>')+'</span>'
  +'</button>'
}
function guestScene(e,a,list){
 const pages=speechPages(e)
 if(pageOwner!==S||sceneNumber!==S.i){
  pageOwner=S;sceneNumber=S.i;sheetPage=selected>=0?pages.length:0;turnVersion++
 }
 if(sheetPage>=pages.length){
  const countClass='count'+Math.min(5,list.length)
  return '<section class="choiceTray"><div class="trayTitle"><button class="trayBack" data-a="previous">'+ico('prev')+'К словам</button><strong>Приказ Дона</strong><button class="trayPhone'+(S.calls?' liveCalls':'')+'" data-a="phone">'+ico('phone')+'Телефон · '+S.calls+'/2</button></div><div class="decisionGrid '+countClass+'">'+list.map((opt,n)=>answerCard(e,opt,n)).join('')+'</div></section>'
 }
 let caption=sheetPage===0?(e.job&&e.phase>0?'Итоги приказа':'Обстановка'):'Слово за Доном'
 let nav=pages.map((s,i)=>'<i class="'+(i===sheetPage?'lit':'')+'"></i>').join('')
 let name='<div class="speaker"><b>'+a[0]+'</b><span>'+a[1]+'</span></div>'
 let control='<div class="reading"><div class="steps">'+nav+'</div><small>'+caption+'</small><button class="forward" data-a="forward">'+(sheetPage===pages.length-1?'Приказать':'Дальше')+ico('arrow')+'</button></div>'
 return '<section class="storyStrip"><div class="bodyText">'+name+'<div class="talk" role="button" tabindex="0">'+pages[sheetPage]+'</div></div>'+control+(sheetPage>0?'<button aria-label="Назад" class="rewind" data-a="previous">'+ico('prev')+'</button>':'')+'</section>'
}
function readSpeech(){
 let node=ui.querySelector('.talk');if(!node)return
 let text=node.textContent
 const fit=()=>{let px=parseFloat(getComputedStyle(node).fontSize)
 while(node.scrollHeight>node.clientHeight+1&&px>gameStage.clientHeight*.034){px-=.4;node.style.fontSize=px+'px'}}
 fit()
 let active=passage&&passage.turn===turnVersion&&passage.s===S&&passage.n===S.i
 const allow=S.begun&&!S.showReport&&!active&&settings.motion
 if(!S.begun||S.showReport)return
 const p=passage={turn:turnVersion,s:S,n:S.i,node,text,done:!allow}
 const end=()=>{node.textContent=text;p.done=true;node.classList.remove('printing')}
 p.finish=end
 node.onclick=()=>{if(!p.done)end();else if(node.scrollHeight<=node.clientHeight+1)goToPage(sheetPage+1)}
 node.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' ')node.click()}
 if(!allow)return
 node.textContent='';node.classList.add('printing')
 const start=performance.now(),delays=[];let total=0,pos=0
 for(let char of text){delays.push(total);total+=/[.!?…]/.test(char)?92:char===','?55:19}
 function type(t){
 if(p!==passage||!node.isConnected)return
 while(pos<delays.length&&delays[pos]<=t-start)pos++
 if(pos===delays.length||!settings.motion){end();return}
 if(node.textContent.length<pos)node.textContent=text.slice(0,pos)
 requestAnimationFrame(type)}
 requestAnimationFrame(type)
}
function topBar(){
 return '<header class="ribbon"><button data-a="pause" aria-label="Меню">'+ico('menu')+'</button><button data-a="stats" class="dayTag">День '+day()+'<em>'+(S.i%2?'Ночь':'Вечер')+'</em></button><button class="funds" data-a="stats">'+bank+'<span><small>Касса</small>'+cash(S.cash)+'</span></button><button class="funds" data-a="stats">'+rep+'<span><small>Репутация</small>'+signed(S.rep)+'</span></button><button class="heat" data-a="stats">'+ico('badge')+'Розыск '+S.heat+'</button><button class="tuneLink" data-a="radio">'+ico('radio')+'Радио</button></header>'
}
function caseTag(e){return '<button class="caseTab" data-a="folder"><span>'+ico('folder')+(e.job?'Дело '+(e.job.id+1)+' · '+(e.phase+1)+'/7':'Глава '+(chapter()+1))+'</span><b>'+e.name+'</b></button>'}
function deskLink(){return '<button class="deskLink" data-a="desk">'+ico(desk?'prev':'lamp')+'<span>'+(desk?(sheetPage>=speechPages(cur()).length?'К решениям':'К гостю'):'К столу')+'</span></button>'}
function newsAction(a,n){
 if(a==='press'){sound('key',.8);openNews(0,'desk');return true}
 if(a==='issue'){sound('key',.7);openNews(n,newsOrigin);return true}
 if(a==='older'||a==='newer'){sound('key',.7);openNews(newsPos+(a==='older'?1:-1),newsOrigin);return true}
 if(a==='readIssue'){sound('key',.7);openNews(n,'report');return true}
 if(a==='leaveNews'){sound('key',.7);newsOrigin==='desk'?clear():newsOrigin==='report'?report():radio();return true}
 if(a==='forward'){if(passage&&!passage.done)passage.finish();else goToPage(sheetPage+1);return true}
 if(a==='previous'){goToPage(Math.max(0,sheetPage-1));return true}
 return false
}
function visitorTransition(fn){
 const now=performance.now()
 if(now<curtainUntil)return
 if(!settings.motion){fn();sound('openDoor');sound('closeDoor',.8,1,.68);return}
 const from=pane,leave=from==='result'
 if(leave)clear()
 const el=document.createElement('div')
 el.className='visitFade'
 $('stage').append(el)
 curtainUntil=now+800
 sound('openDoor')
 let changed=false
 function swap(){
 if(changed)return;changed=true
 try{fn()}catch(err){
  console.warn('Cannot update visitor',err.message);clear();title()
  flash('Автосохранение доступно через «Продолжить»')
 }finally{sound('closeDoor',.82,1,.22)}
 }
 // Independent cleanup, even if a renderer or a sound fails.
 function finish(){el.remove();curtainUntil=0;swap()}
 el.onanimationend=finish
 setTimeout(()=>{if(el.isConnected)finish()},1050)
 setTimeout(swap,345)
}
