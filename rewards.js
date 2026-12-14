const quests=[
 ['Проверить статус заявки','Вы проверили статус заявки',historyList],
 ['Добавить услугу в избранное','Услуга в избранном',()=>catalog()],
 ['Найти услугу в каталоге','Вы нашли услугу в каталоге',()=>catalog()],
 ['Обратиться к ИИ-помощнику','Вы спросили помощника',()=>{home();$('q').focus()}],
 ['Настроить главную страницу','Вы настроили главную',()=>{home();settings()}]
];
const earned=JSON.parse(demoState.quests||'[]'),bell=document.querySelector('.user svg'),toast=$('reward'),guide=$('guide');
const gardenNode=n=>$('garden').querySelector('[data-l="'+n+'"]');
let hideReward,anim;
function activate(node,label,fn){
 node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',label);
 node.onclick=fn;node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}}
}
function updateBell(){
 const unread=earned.length-Number(demoState.readRewards||0);
 bell.querySelector('circle').style.display=unread?'':'none';
 bell.setAttribute('aria-label','Уведомления, новых: '+unread)
}
function dismiss(){clearTimeout(hideReward);toast.hidden=true}
function showReward(i){
 dismiss();toast.dataset.quest=i;$('rewardTitle').textContent=quests[i][1];
 (modal.open?modal:document.body).append(toast);
 placeNotice();toast.hidden=false;if(i>1)hideReward=setTimeout(dismiss,9000)
}
modal.addEventListener('close',()=>{
 if(toast.parentElement===modal){document.body.append(toast);if(!toast.hidden)showReward(earned.at(-1))}
});
toast.onmouseenter=toast.onfocusin=()=>clearTimeout(hideReward);
toast.onmouseleave=toast.onfocusout=()=>{if(Number(toast.dataset.quest)>1)hideReward=setTimeout(dismiss,9000)};
$('dismiss').onclick=dismiss;
function completeQuest(i){
 if((i===0||i===1)&&earned.includes(i)){
  earned.splice(earned.indexOf(i),1);earned.push(i);demoState.quests=JSON.stringify(earned);
  for(const key of ['readRewards','seenRewards'])demoState[key]=Math.min(Number(demoState[key]||0),earned.length-1);
  updateBell();showReward(i);return}
 if(earned.includes(i))return;
 earned.push(i);demoState.quests=JSON.stringify(earned);
 updateBell();showReward(i)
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
$('visitGarden').onclick=goGarden;
activate(bell,'Уведомления',()=>{
 dismiss();demoState.readRewards=earned.length;updateBell();
 popup('Уведомления',earned.length?[...earned].reverse().map(i=>'<button class="quest notice">'+quests[i][1]+'<small>+100 XP · +20 Добриков →</small></button>').join(''):'<p>Пока нет уведомлений</p>');
 content.querySelectorAll('.notice').forEach(el=>el.onclick=goGarden)
});
updateBell();
function questList(){
 const completed=earned;
 popup('Знакомство с порталом','<p>Выполнено '+completed.length+' из 5 · За каждое задание +100 XP и +20 Добриков</p>'+quests.map(([label],i)=>'<button class="quest" '+(completed.includes(i)?'disabled':'')+'>'+label+'<small>'+(completed.includes(i)?'Готово':'Перейти ↗')+'</small></button>').join(''));
 content.querySelectorAll('.quest').forEach((el,i)=>el.onclick=()=>{modal.close();quests[i][2]()})
}
function guideOpen(){
 if(!guide.open)guide.showModal()
}
[203,270].forEach((n,i)=>activate(guide.querySelector('[data-l="'+n+'"]'),i?'Всё понятно':'Закрыть',()=>guide.close()));
function paint(count){
 const xp=Math.round(640+count*100+(demoState.ratingXP||0)),money=Number(demoState.dobrikBalance??1240)+Math.round(count*20);
 gardenNode(100).textContent=xp+' XP';
 gardenNode(104).style.width=Math.min(98,66+count*10)+'px';
 [113,340].forEach(n=>gardenNode(n).textContent=money.toLocaleString('ru-RU')+' Добриков')
}
function celebrate(){
 const from=Number(demoState.seenRewards||0),to=earned.length;
 demoState.readRewards=to;updateBell();demoState.seenRewards=to;
 dispatchEvent(new CustomEvent('gardenBalance',{detail:Number(demoState.dobrikBalance??1240)+20*to}));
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
 guideOpen()
}
nav[4].onclick=goGarden;addEventListener('hashchange',enterGarden);enterGarden()
function fitGuide(){
 guide.firstElementChild.style.zoom=innerWidth<=700?1:Math.min(1,innerWidth*.94/1056)
}
fitGuide();addEventListener('resize',fitGuide);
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
