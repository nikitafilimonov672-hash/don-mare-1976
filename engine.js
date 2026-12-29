let S=null,slot=-1
function fresh(){return {revised:true,i:0,cash:4500,rep:8,heat:10,fear:3,clue:0,logCount:0,alliances:0,territory:0,kills:0,
 good:0,broken:0,links:Array(24).fill(0),flags:{},logs:[],paths:{},dead:[],main:{},due:[],notes:[],news:[],payments:[],
 marked:{},order:null,plans:[],calls:2,read:false,checked:false,pending:null,showReport:false,ending:null,storyLog:[]}}
const actions={
 aid:'Помощь от семьи дошла до адресата. В квартале запомнили, кто их прикрыл.',
 pay:'Деньги пересчитали на месте. Долг закрыт без лишнего шума.',
 peace:'Стороны ударили по рукам. Слово Дона удержало район от крови.',
 scare:'Парни прошлись по ним жёстко. Они сломались, но кто-то успел стукнуть копам.',
 kill:'Приказ исполнен. К рассвету в порту нашли труп, а в управлении подняли тревогу.',
 hit:'Люди Винса отработали чисто и быстро. Вопрос снят навсегда, район притих в ужасе.',
 favor:'Связи Розы сработали как часы. Всё уладили тихо, и ваше имя выросло в цене.',
 kin:'Вопрос закрыли внутри семьи. Клан встал за вами стеной.',
 iron:'Ваши бойцы навели порядок силой. На улице теперь шарахаются от одной фамилии Маре.',
 sell:'Посредник занёс долю через чёрный ход. Деньги в кассе, но осадок в районе остался.',
 take:'Сборщики выгребли кассу под ноль. На улицах злятся, зато сейф потяжелел.',
 lie:'Ваша версия легла в протокол. Пока прокатило, но копы будут копать дальше.',
 quiet:'Вы не стали светиться. Волна прошла мимо кабинета, но часть людей осталась без крыши.',
 risk:'Вы пошли ва-банк. Улица оценила смелость, а федералы записали это на ваш счёт.',
 proof:'Компромат лёг на стол. Противник побледнел и сдал назад без единого выстрела.',
 case:'Федеральный прокурор принял сделку. Семья Маре получила железное прикрытие.',
 open:'Утром об этом кричали все газеты. Враги взвыли, а полиция снова навострила уши.',
 ask:'Разведка сработала на отлично. В вашей папке появилась свежая убойная зацепка.',
 buy:'Оригинал лежит в вашем сейфе. Теперь эта бумага работает только на семью Маре.',
 guard:'Ваши бойцы со стволами встали на пост. Ни одна крыса туда больше не сунется.',
 invest:'Деньги ушли в дело. Через четыре дня доля вернётся в кассу с процентами.',
 bribe:'Пухлый конверт ушёл в нужные руки. Делу дали задний ход, копы отвернулись.',
 vow:'Слово Дона записано. Через три дня люди придут проверить, чего оно стоит.',
 union:'Профсоюз докеров ударил по рукам с семьёй. Причалы работают на вас.',
 ally:'Союз закреплён. Теперь этот район платит вам уважением и чистым доходом.',
 city:'Ключи от порта передали городу. Новая эпоха началась без вашей печати.',
 boss:'Герб Маре снова висит над главными воротами. Весь Порт-Леоне ваш.',
 exit:'Счета семьи закрыты. Дон уходит в тень, пока ещё может уйти живым.'
}
function reason(k,e){
 if(k==='proof'&&!S.checked)return 'Позвоните Тони (24-16) через стол, чтобы достать компромат и открыть этот приказ.'
 if(k==='case'&&S.clue<12)return 'Нужно 12 улик (сейчас '+S.clue+'). Звоните Тони, чтобы копить компромат.'
 if(k==='union'&&S.rep<10&&S.links[5]<1)return 'Нужна репутация 10+ или уважение докеров'
 if(k==='ally'&&S.rep<0)return 'Нужна репутация не ниже 0'
 if(S.cash+effect(k,e)[0]<0)return 'Не хватает денег в кассе'
 return ''
}
function effect(k,e){
 let [m,r,f,h]=economics[k]
 if(k==='scare'&&S.fear>=45){m+=2;h-=2}
 if(k==='pay'&&S.rep>=40)m++
 if(k==='bribe'&&S.rep<0)m-=2
 if(k==='bribe'&&S.plans.includes('law')){m+=2;h-=2}
 if(k==='sell'&&S.rep<-30)m-=2
 if(k==='guard'&&S.links[e.who]>=3)m=0
 if(k==='proof'&&S.checked)r++
 if(k==='kill'&&S.plans.includes('hit')){m+=3;h-=4}
 if(S.plans.includes('street')&&m<0)m++
 if(e.i===11&&((k==='quiet'&&S.main[3]==='risk')||(k==='risk'&&S.main[3]==='quiet'))){h+=14;r-=7}
 if(e.i===9&&S.main[2]==='vow'){r+=k==='pay'?7:-9}
 if(e.i===27&&S.main[23]==='vow'){r+=k==='sell'?-10:6}
 if(e.i===52&&S.main[51]==='vow')r+=k==='take'?-7:4
 if(e.job&&e.phase===6)r+=Math.sign(caseScore(S.paths[e.job.id]||[]))*2
 if(S.plans.includes('law'))h-=5
 if(S.plans.includes('street'))r+=3
 return [m*100,Math.max(-100,Math.min(100,S.rep+r))-S.rep,round(S.fear+f)-S.fear,round(S.heat+h)-S.heat]
}
function options(e){
 let list=e.options.map(o=>o.slice())
 if(e.job&&e.phase!==6&&[4,12,13,14,9,11].includes(e.who)&&!list.some(o=>o[1]==='bribe'))list.push(['Сунуть конверт','bribe'])
 if(e.i===11&&S.main[10]==='scare')list=list.filter(o=>o[1]!=='proof')
 if(e.i!==63){
  if(S.plans.includes(0)&&!list.some(o=>o[1]==='proof'))list.push(['Прижать компроматом','proof','phone:0'])
  if(S.plans.includes(1)&&!list.some(o=>o[1]==='bribe'))list.push(['Замять через Лу','bribe','phone:1'])
  if(S.plans.includes(2)&&!list.some(o=>o[1]==='favor'))list.push(['Решить через Розу','favor','phone:2'])
  if(S.plans.includes(3)&&!list.some(o=>o[1]==='kill'||o[1]==='hit')){
   const hits=['Приказать расстрелять','Убрать на выходе из порта','Закатать в бетон ночью','Спустить в залив с камнем']
   list.push([hits[(S.i+e.who)%hits.length],'hit','phone:3'])
  }
 }
 if(!list.some(o=>!reason(o[1],e)))list.push(['Отложить вопрос','quiet'])
 return list
}
function call(k,e){
 let cost=[100,250,150,0][k]
 if(!S.calls||S.plans.includes(k)||S.cash<cost)return
 S.calls--;S.cash-=cost;S.plans.push(k)
 if(k===0){S.checked=true;S.clue++}
 if(k===1)S.plans.push('law')
 if(k===2)S.plans.push('street')
 if(k===3){S.plans.push('hit');S.cash+=300;S.rep=Math.max(-100,S.rep-2);S.heat=round(S.heat+3)}
}
function eventLog(t){S.news.unshift({d:day(),t});S.news.length=Math.min(S.news.length,65)}
function confirmDecision(e,n){
 let o=options(e)[n];if(!o||reason(o[1],e))return false
 let [label,k]=o,[m,r,f,h]=effect(k,e),idx=S.i
 S.cash+=m;S.rep+=r;S.heat+=h;S.fear+=f
 let bullet=actions[k]
 S.links[e.who]=Math.max(-6,Math.min(6,S.links[e.who]+(r>=2?1:r<0?-1:0)))
 if(k==='kill'||k==='hit'){S.kills++;if(k==='kill'&&named[e.i]!==undefined)S.dead.push(named[e.i])}
 if(k==='ask'||k==='buy'||k==='proof')S.clue++
 if(k==='vow'&&e.job)S.due.push({d:day()+3,name:e.name,who:e.who})
 if(k==='invest')S.payments.push({d:day()+4,name:e.name})
 if(e.job){
  const j=e.job
  if(!S.paths[j.id])S.paths[j.id]=[]
  let track=S.paths[j.id];track.push(k)
  if(track.length===7){
   let score=caseScore(track)
   if(score>=5&&!track.includes('kill')&&!track.includes('hit')){S.alliances++;bullet+=' Район стал союзником семьи.'}
   else if(score<=-4||track.includes('kill')||track.includes('hit')){S.territory++;bullet+=' Бойцы Маре взяли квартал под жёсткий контроль.'}
   else bullet+=' Спор закрыли без явного победителя.'
  }
 }else{
  S.main[e.i]=k
  if(e.i===11&&h>=10)bullet='Уорд поймала вас на вранье и обвела противоречие красным. Копы взяли дом в кольцо.'
  if(e.i===9&&S.main[2]==='vow'||e.i===27&&S.main[23]==='vow'||e.i===52&&S.main[51]==='vow'){
   if((e.i===9&&k!=='pay')||(e.i===27&&k==='sell')||(e.i===52&&k==='take')){S.broken++;bullet+=' По всему порту шепчутся, что Дон не держит слово.'}
   else{S.good++;bullet+=' Слово Дона сдержано — уважение на улицах выросло.'}
  }
 }
 let rec={idx,who:e.who,k,label,name:e.name,d:day(),r,m,heatChange:h,fearChange:f,bullet,detail:e.text}
 S.logs.push(rec)
 if(e.i!==undefined)S.storyLog.push(rec)
 eventLog(e.name+' · '+label+'. '+bullet)
 S.i++;S.revised=true;S.read=false;S.checked=false;S.plans=[]
 if(S.i===schedule.length){S.ending=finale(k);return true}
 if(S.i%2===0){
  S.calls=2;S.fear=round(S.fear-2);S.heat=round(S.heat-3)
  let income=130+Math.min(90,S.alliances*6+S.territory*8)+(S.rep>=30?40:S.rep<0?-50:0)
  S.cash+=income
  let extra=[]
  S.payments=S.payments.filter(v=>{if(v.d>day())return true;let cash=S.heat>=70?300:1100;S.cash+=cash;extra.push(v.name+' · доход $'+cash);return false})
  if(S.heat>=85){let fine=Math.min(900,S.cash);S.cash-=fine;S.heat=48;extra.push('Полицейский рейд по точкам. Изъято $'+fine+'.')}
  if(S.rep<-45&&day()%5===0){let fee=Math.min(400,S.cash);S.cash-=fee;extra.push('Бойкот торговцев. Потери $'+fee+'.')}
  if(S.fear>=70&&day()%4===0){S.cash+=500;S.heat=round(S.heat+6);extra.push('Внеплановая дань со страха +$500. Розыск вырос.')}
  if(day()%8===1){S.rep=Math.trunc(S.rep*.88);extra.push('Прошла неделя. Старые слухи поутихли.')}
  S.report={income,extra};S.showReport=true
  extra.forEach(eventLog)
 }
 return true
}
function settle(i,paid){
 let v=S.due[i];if(!v||v.d>day()||paid&&S.cash<400)return
 S.due.splice(i,1)
 if(paid){S.cash-=400;S.good++}else S.broken++
 S.rep=Math.max(-100,Math.min(100,S.rep+(paid?6:-9)))
 eventLog(v.name+(paid?' · Вы сдержали слово Дона.':' · Вы кинули людей с обещанием.'))
}
function finale(k){
 if(S.main[60]!=='case'&&S.heat>=65)return ['Стальные браслеты','Вы не успеваете дойти до машины. На ступенях щёлкают затворы камер, а затем холодные наручники. Утром газеты впервые печатают фамилию Маре без слова «Дон».']
 if(S.rep<-30&&S.fear<45)return ['Пустой кабинет','Телефон надрывается до самого рассвета, но никто из ваших капо не поднимает трубку. Ключ от этого кабинета уже лежит в чужом кармане.']
 if(k==='exit')return S.kills>6?['Билет в один конец','В купе ночного поезда каждый попутчик кажется вам киллером. Вы ушли с деньгами, но кровь за спиной не смывается ни одним билетом.']:['Выход из игры','Вы с Верой смотрите в окно ночного поезда на уходящие огни Порт-Леоне. Впервые за годы на вашем столе нет чужих долгов и чужих жизней.']
 if(k==='city')return S.rep>=25&&S.alliances>=8?['Вольная гавань','На рассвете ворота порта открываются без вооружённой охраны. Над причалом вешают табличку с именами рабочих — и впервые за десятилетия вас встречают без страха.']:['Бумажная свобода','Город забрал ключи от порта, а через неделю продал их чужим акулам. По утрам у вашей двери снова стоят люди — просить защиты у старого Дона.']
 return S.fear>40||S.territory>S.alliances?['Железный Дон','Над ночным Порт-Леоне горит имя Маре. На банкете все встают, когда вы входите в зал — и никто не смеет сесть первым, пока вы не кивнёте.']:['Империя Маре','За длинным столом сидят капо, капитаны и боссы доков. Каждый имеет голос, каждый знает своё место — но последняя печать навсегда в ваших руках.']
}
