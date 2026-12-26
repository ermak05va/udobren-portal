const quests=[
 ['Изучи раздел «Мои заявки»','Ты изучил свои заявки',historyList],
 ['Добавь услугу в избранное','Услуга в избранном',()=>catalog()],
 ['Найди услугу в каталоге','Ты нашёл услугу в каталоге',()=>catalog()],
 ['Познакомься с ИИ-помощником','Ты познакомился с ИИ-помощником',()=>{home();$('q').focus()}],
 null,null,
 ['Посети «Добрый сад»','Ты посетил Добрый сад',()=>{location.hash='garden'}],
 null,
 null,
 null,null,
 ['Оцени выполненную заявку','Оценка учтена',historyList],
 ['Пройди опрос о портале','Опрос пройден'],
 null,
 ['Поделись предложением по улучшению в опросе','Предложение учтено'],
 ['Полей растение 7 раз','Растение полито 7 раз'],
 ['Удобри растение','Растение удобрено'],
 ['Собери первый урожай','Урожай собран'],
 null,
 null,
 null,
 null,
 null,
 null,
 null
];
const earned=JSON.parse(demoState.quests||'[2,3,11,12,14]').filter(i=>quests[i]),bell=document.querySelector('.user svg'),toast=$('reward'),guide=$('guide');
const gardenNode=n=>$('garden').querySelector('[data-l="'+n+'"]');
let hideReward,anim;
if(!demoState.quests){demoState.quests=JSON.stringify(earned);demoState.readRewards=earned.length;demoState.seenRewards=earned.length;}
function activate(node,label,fn){
 node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',label);
 node.onclick=fn;node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}}
}
function updateBell(){
 const unread=earned.length-Number(demoState.readRewards||0)+(demoState.seedUnread?1:0);
 bell.querySelector('circle').style.display=unread?'':'none';
 bell.setAttribute('aria-label','Уведомления, новых: '+unread)
}
function dismiss(){clearTimeout(hideReward);toast.hidden=true}
function showReward(i){
 dismiss();toast.dataset.quest=i;
 const seed=i==='seed';
 $('rewardTitle').textContent=seed?'Новое достижение · Точка роста':quests[i][1];
 $('rewardDetail').textContent=seed?'10 отзывов · Семечко Боба':'+50 XP';
 $('rewardLink').textContent=seed?'Посадить в саду ↗':'Перейти в сад ↗';
 (modal.open?modal:document.body).append(toast);
 placeNotice();toast.hidden=false;if(i!=='seed')hideReward=setTimeout(dismiss,9000)
}
modal.addEventListener('close',()=>{
 if(toast.parentElement===modal){document.body.append(toast);if(!toast.hidden)showReward(toast.dataset.quest)}
});
toast.onmouseenter=toast.onfocusin=()=>clearTimeout(hideReward);
toast.onmouseleave=toast.onfocusout=()=>{if(toast.dataset.quest!=='seed')hideReward=setTimeout(dismiss,9000)};
$('dismiss').onclick=dismiss;
function questXP(count=earned.length){return demoState.introMode?Math.max(0,Math.round(count*50)):Math.round(640+Math.max(0,count-5)*50)}
function gardenRankPosition(){return demoState.introMode?Math.max(1,320-Math.floor(earned.length*14)):Math.max(1,24-Math.floor(Math.max(0,earned.length-5)/4))}
function startIntroProgress(){demoState.introMode=true;earned.splice(0);demoState.quests='[]';demoState.readRewards=0;demoState.seenRewards=0;cancelAnimationFrame(anim);updateBell();paint(0);dispatchEvent(new CustomEvent('gardenTasksChanged',{detail:'reset'}))}
function completeQuest(i){
 if(!quests[i]||earned.includes(i))return false;
 earned.push(i);demoState.quests=JSON.stringify(earned);
 cancelAnimationFrame(anim);updateBell();paint(earned.length);
 dispatchEvent(new CustomEvent('gardenTasksChanged',{detail:i}));
 return true;
}
function saveLayout(){
 const added=draft.fav.some(i=>!state.fav.includes(i));
 const changed=JSON.stringify(draft)!==JSON.stringify(state);
 state=draft;draw();modal.close();
 if(changed)completeQuest(4);if(added)completeQuest(1)
}
$('matches').addEventListener('click',e=>{
 if(e.target.closest('.openService')&&location.hash==='#catalog'&&!earned.includes(2)){modal.addEventListener('close',()=>completeQuest(2),{once:true})}
});
function goGarden(){
 dismiss();modal.close();if(location.hash==='#garden')enterGarden();else location.hash='garden'
}
$('visitGarden').onclick=()=>gardenDemo.visit(toast.dataset.quest==='seed');
activate(bell,'Уведомления',()=>{
 dismiss();demoState.seedUnread=false;demoState.readRewards=earned.length;updateBell();
 popup('Уведомления',earned.length?[...earned].reverse().map(i=>'<button class="quest notice">'+quests[i][1]+'<small>+50 XP</small></button>').join(''):'<p>Пока нет уведомлений</p>');
 content.querySelectorAll('.notice').forEach(el=>el.onclick=()=>gardenDemo.visit(false));
 if(demoState.hasSeed){
  if(!earned.length)content.replaceChildren();
  const entry=document.createElement('button');entry.className='quest notice';entry.textContent='Точка роста · Семечко Боба и первое удобрение ↗';entry.onclick=()=>gardenDemo.visit(true);content.prepend(entry)
 }
});
updateBell();
function questList(){if(window.gardenTaskUI)window.gardenTaskUI.open(0);}
function guideOpen(){
 if(!guide.open)guide.showModal()
}
[203,270].forEach((n,i)=>activate(guide.querySelector('[data-l="'+n+'"]'),i?'Всё понятно':'Закрыть',()=>guide.close()));
function paint(count){
 const xp=questXP(count),money=Number(demoState.dobrikBalance??1240);
 gardenNode(100).textContent=xp+' XP';
 [113,340].forEach(n=>gardenNode(n).textContent=money.toLocaleString('ru-RU')+' Добриков')
}
function celebrate(){
 const from=Number(demoState.seenRewards||0),to=earned.length;
 demoState.readRewards=to;updateBell();demoState.seenRewards=to;
 dispatchEvent(new CustomEvent('gardenBalance',{detail:Number(demoState.dobrikBalance??1240)}));
 cancelAnimationFrame(anim);
 if(from>=to||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return paint(to);
 const start=performance.now();
 function frame(now){
  const progress=Math.min(1,(now-start)/850);
  paint(from+(to-from)*(1-(1-progress)**3));
  if(progress<1)anim=requestAnimationFrame(frame)
 }
 anim=requestAnimationFrame(frame)
}
guide.addEventListener('close',()=>{if(location.hash==='#garden')celebrate()});
function enterGarden(){
 if(location.hash!=='#garden'){if(guide.open)guide.close();return}
 dismiss();paint(Number(demoState.seenRewards||0));
 demoState.directGarden=false;celebrate();completeQuest(6)
}
nav[4].onclick=goGarden;addEventListener('hashchange',enterGarden);enterGarden()
function linkTickets(){
 document.querySelectorAll('.widget-0 .row').forEach((row,i)=>{
  activate(row,'Проверить статус — '+row.querySelector('strong').textContent,()=>{
   const open=()=>document.querySelectorAll('#requests [data-l="94"] > [role=button]')[i]?.click();
   addEventListener('hashchange',open,{once:true});historyList()
  })
 })
}
linkTickets();
function placeNotice(){
 const r=bell.getBoundingClientRect(),width=Math.min(415,innerWidth*.94);
 const x=Math.max(8,Math.min(innerWidth-width-12,r.left+r.width/2-width+50));
 toast.style.setProperty('--noticeX',x+'px');
 toast.style.setProperty('--noticeY',Math.max(14,r.bottom+14)+'px')
}
addEventListener('resize',placeNotice);
addEventListener('scroll',()=>{if(!toast.hidden)placeNotice()},{passive:true});
function replayFavorite(){
 if(location.hash!=='#retry-favorite')return;
 dismiss();
 history.replaceState(null,'','#catalog');route()
}
addEventListener('hashchange',()=>{if(!toast.hidden&&!(toast.dataset.quest==='0'&&location.hash==='#requests'))dismiss();replayFavorite()});replayFavorite();
