/* One carousel and one reusable task dialog; the original Paper character SVGs
   are reused as-is, with only JSX attributes normalized for the browser. */
(()=>{
 const G=gardenNode;
 const groups=[
  // The new tour awards these same five quests for AI, search, a saved service, opening requests and entering the garden; no filter or home revisit.
  {title:'Освой портал',detail:'Знакомство с порталом',name:'Редиска',art:'task-radish.svg',ids:[3,2,1,0,6]},
  {title:'Улучшение портала',name:'Гусеница',art:'task-caterpillar.svg?v=34',ids:[11,12,14]},
  {title:'Забота о саде',name:'Боб',art:'task-bean.svg',ids:[15,16,17]},
  {title:'Грибница связей',name:'Гриб',art:'task-mushroom.svg',goal:10,key:'thanks',condition:'Получить 10 благодарностей от коллег',progress:p=>p.thanks+' из 10 благодарностей',description:'Каждая благодарность — знак реальной помощи и поддержки коллег.'},
  {title:'Стойкость',name:'Кактус',art:'task-cactus.svg?v=54',goal:5,key:'years',condition:'Проработать в компании 5 лет',progress:p=>p.years+' из 5 лет',description:'Кактус символизирует опыт, постоянство и преданность своему делу.'},
  {title:'Признание заслуг',name:'Подсолнух',art:'task-sunflower.svg?v=54',goal:1,key:'award',condition:'Получить корпоративную награду за профессиональные достижения',progress:p=>p.award?'Награда получена':'Награда ещё не получена',description:'Подсолнух отмечает вклад сотрудника, признанный компанией.'},
  {title:'Наставничество',name:'Цветок',art:'task-flower.svg',goal:1,key:'mentor',condition:'Завершить программу наставничества в компании',progress:p=>p.mentor?'Достижение получено':'Программа ещё не завершена',description:'Цветок символизирует заботу о профессиональном росте коллег.'}
 ];
 const groupsDone=new Set();
 const profile=()=>demoState.introMode?{thanks:0,years:0,award:0,mentor:0}:{thanks:6,years:5,award:1,mentor:1,...demoState.achievementProfile};
 const doneCount=g=>g.ids?(gardenDemo.hasPlant(groups.indexOf(g))?g.ids.length:g.ids.filter(id=>earned.includes(id)).length):Math.min(g.goal,Number(profile()[g.key])||0);
 const total=g=>g.ids?g.ids.length:g.goal;
 const isDone=g=>doneCount(g)>=total(g);
 const illustration=g=>'<img alt="" src="'+g.art+'">';
 const chevron=(direction='right')=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(direction==='left'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>';
 const meter=g=>'<div class="taskMeter" role="progressbar" aria-label="'+(g.ids?'Выполнено заданий':'Прогресс достижения')+'" aria-valuenow="'+doneCount(g)+'" aria-valuemin="0" aria-valuemax="'+total(g)+'">'+Array.from({length:total(g)},(_,i)=>'<span class="'+(i<doneCount(g)?'filled':'')+'"></span>').join('')+'</div>';
 const check=done=>'<svg class="taskMark" viewBox="0 0 26 26" width="26" height="26" aria-hidden="true">'+(done?'<circle cx="13" cy="13" r="11" fill="#DAFF97"/><path d="m8 13 3.5 3.8 6.5-7.1" fill="none" stroke="#304B91" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="13" cy="13" r="10.5" stroke="#304B91" stroke-width="1.7" fill="none"/>')+'</svg>';
 const title=G(217),header=title.parentElement,old=G(221);
 title.textContent='Коллекция растений';old.hidden=true;
 G(72).hidden=true;G(85).hidden=true;
 const tabs=document.createElement('div');tabs.className='collectionTabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Тип награды');
 tabs.innerHTML='<button role="tab" type="button" aria-controls="gardenCollection" data-kind="tasks">Задания</button><button role="tab" type="button" aria-controls="gardenCollection" data-kind="achievements">Достижения</button>';
 const tools=document.createElement('div');tools.className='collectionControls';tools.append(tabs);
 const arrows=document.createElement('div');arrows.className='taskArrows';
 arrows.innerHTML='<button type="button" aria-label="Предыдущие персонажи">'+chevron('left')+'</button><button type="button" aria-label="Следующие персонажи">'+chevron()+'</button>';
 tools.append(arrows);header.append(tools);
 const list=document.createElement('div');list.id='gardenCollection';list.className='taskCarousel';list.tabIndex=0;list.setAttribute('role','tabpanel');old.after(list);
 let active=0,opener=null,kind='tasks';
 const dlg=document.createElement('dialog');dlg.id='taskDialog';dlg.setAttribute('aria-labelledby','taskDialogTitle');document.body.append(dlg);
 function setKind(next){kind=next;list.scrollLeft=0;renderCards()}
 tabs.querySelectorAll('button').forEach(b=>{b.onclick=()=>setKind(b.dataset.kind);b.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setKind(kind==='tasks'?'achievements':'tasks');tabs.querySelector('[aria-selected="true"]').focus()}}});
 function renderCards(){
  const focused=document.activeElement?.dataset?.taskGroup;
  const scroll=list.scrollLeft;
  tabs.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.kind===kind));b.tabIndex=b.dataset.kind===kind?0:-1});
  list.setAttribute('aria-label',kind==='tasks'?'Блоки заданий':'Корпоративные достижения');
  const owned=groups.filter((g,i)=>gardenDemo.hasPlant(i)).length;title.innerHTML='Коллекция растений <span class="collectionCount">'+owned+' из '+groups.length+'</span>';title.setAttribute('aria-label','Коллекция растений: '+owned+' из '+groups.length+' получено');
  list.innerHTML=groups.map((g,i)=>{
   if((kind==='tasks')!==!!g.ids)return '';
   const done=isDone(g),status=done?(i===0&&gardenDemo.introStatus().pending?'Можно посадить':'Получено'):g.ids?doneCount(g)+' из '+g.ids.length+' заданий':g.progress(profile());
   return '<button type="button" data-task-group="'+i+'" class="taskPreview'+(!g.ids&&!done?' achievementLocked':'')+'" aria-label="'+g.title+', '+status+', '+g.name+'"><span class="taskPreviewArt">'+illustration(g)+'<span class="previewCharacterName">'+g.name+'</span></span><strong>'+g.title+'</strong>'+meter(g)+'<span class="taskPreviewFoot"><span>'+status+'</span>'+(done?check(true):chevron())+'</span></button>';
  }).join('');
  list.querySelectorAll('button').forEach(b=>b.onclick=()=>open(Number(b.dataset.taskGroup),b));
  list.scrollLeft=scroll;if(focused!==undefined)list.querySelector('[data-task-group="'+focused+'"]')?.focus({preventScroll:true});
  if(!G(66).closest('[hidden]'))updateArrows();
 }
 function updateArrows(){
  const max=list.scrollWidth-list.clientWidth;
  arrows.children[0].disabled=list.scrollLeft<=2;
  arrows.children[1].disabled=list.scrollLeft>=max-2;
 }
 arrows.children[0].onclick=()=>list.scrollBy({left:-316,behavior:'smooth'});
 arrows.children[1].onclick=()=>list.scrollBy({left:316,behavior:'smooth'});
 list.addEventListener('scroll',updateArrows,{passive:true});
 new ResizeObserver(updateArrows).observe(list);
 function open(i,from){
  if(i<0||i>=groups.length)return;
  const next=groups[i].ids?'tasks':'achievements';if(next!==kind)setKind(next);
  active=i;if(from)opener=from;
  renderDialog();if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
  dlg.querySelector('.taskClose').focus({preventScroll:true});
 }
 function renderDialog(){
  const g=groups[active],done=doneCount(g),allDone=isDone(g);
  const completed=id=>gardenDemo.hasPlant(active)||earned.includes(id);
  const order=g.ids?[...g.ids].sort((a,b)=>Number(completed(a))-Number(completed(b))):[];
  const first=g.ids?0:3,last=g.ids?2:groups.length-1;
  dlg.innerHTML='<button class="taskClose" aria-label="Закрыть" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="taskDialogLayout'+(!g.ids?' achievementLayout':'')+'"><aside class="taskCharacter"><div class="taskCharacterArt">'+illustration(g)+'</div><strong>'+g.name+'</strong><div class="taskPager"><button type="button" aria-label="Предыдущий персонаж" '+(active===first?'disabled':'')+'>'+chevron('left')+'</button><button type="button" aria-label="Следующий персонаж" '+(active===last?'disabled':'')+'>'+chevron()+'</button></div></aside><section class="taskDetails"><h2 id="taskDialogTitle">'+(g.detail||g.title)+'</h2>'+meter(g)+(g.ids?'<div class="taskXP">+50 XP за задание</div><div class="taskRows"></div>'+(active!==0?'<p class="taskBonus">+5 Добриков за завершение блока</p>':'')+(allDone?'<p class="taskUnlocked">Растение получено!</p>':''):'<div class="achievementStatus'+(allDone?' obtained':'')+'">'+(allDone?check(true)+'Получено':g.progress(profile()))+'</div><h3 class="achievementCondition">'+g.condition+'</h3><p class="achievementDescription">'+g.description+'</p><div class="achievementReward"><strong>3 Добрика в неделю</strong><span>'+ (allDone?'Растение уже растёт в твоём саду.':'Взрослое растение автоматически появится в саду после получения достижения.') +'</span></div>')+'</section></div>';
  dlg.querySelector('.taskClose').onclick=()=>dlg.close();
  const pager=dlg.querySelector('.taskPager');pager.children[0].onclick=()=>open(active-1);pager.children[1].onclick=()=>open(active+1);
  if(!g.ids)return;
  if(active===0&&allDone&&gardenDemo.introStatus().pending){const claim=document.createElement('button');claim.type='button';claim.className='introPlant';claim.textContent='Посадить Редиску';claim.onclick=()=>{dlg.close();gardenDemo.plantIntro()};const msg=dlg.querySelector('.taskUnlocked');msg.textContent='Редиска и 1 удобрение в подарок!';msg.after(claim)}
  if(active===0&&!allDone){const start=document.createElement('button');start.type='button';start.className='introEntry';start.textContent='Пройти знакомство';start.onclick=()=>{dlg.close();window.radishTour?.start()};dlg.querySelector('.taskDetails').append(start)}
  const rows=dlg.querySelector('.taskRows');let wasDone=false;
  for(const id of order){
   const completed=gardenDemo.hasPlant(active)||earned.includes(id);
   const suffix=completed?'':id===15?' · '+gardenDemo.waterProgress()+'/7':'';
   if(completed&&!wasDone){wasDone=true;if(done<g.ids.length){const line=document.createElement('hr');rows.append(line)}}
   const el=document.createElement(completed?'div':'button');el.className='taskRow'+(completed?' complete':'');
   el.innerHTML=check(completed)+'<span>'+quests[id][0]+suffix+'</span>';
   if(completed)el.setAttribute('aria-label',quests[id][0]+' — выполнено');else{el.type='button';el.onclick=()=>run(id)}
   rows.append(el);
  }
 }
 function closeAnd(fn){dlg.close();fn()}
 function run(id){
  if(earned.includes(id))return;
  if(id===16||id===17){closeAnd(()=>gardenDemo[{16:'fertilize',17:'harvest'}[id]]());return}
  if(id===6){closeAnd(()=>completeQuest(6));return}
  if(quests[id][2]){closeAnd(quests[id][2]);return}
  const row=dlg.querySelector('.taskRows');row.replaceChildren();
  const pane=document.createElement('div');pane.className='taskSurvey';row.append(pane);
  const action=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;pane.append(b);return b};
  function prompt(heading,question,note=''){pane.innerHTML='<h3>'+heading+'</h3><p>'+question+'</p>'+(note?'<p class="taskDemoNote">'+note+'</p>':'')}
  if(id===15){
   prompt('Полей растение 7 раз','Прогресс: '+gardenDemo.waterProgress()+' из 7 поливов. Поливать можно один раз в день.','В демо можно перейти к следующему игровому дню.');
   if(gardenDemo.canWater())action('Полить',()=>closeAnd(gardenDemo.irrigate));
   else action('Следующий день (демо)',()=>{gardenDemo.advanceDay();run(id)});
  }else{
   const prompts={
    12:['Опрос о портале','Насколько удобно пользоваться порталом?',['Удобно','Нужно улучшить']],
    14:['Предложение по улучшению','Что можно улучшить?',['Навигацию','Поиск','Уведомления']]
   };
   if(!prompts[id]){renderDialog();return}
   const [heading,question,options]=prompts[id];
   prompt(heading,question,'Демонстрационное действие — данные не отправляются.');
   for(const option of options)action(option,()=>{completeQuest(id);renderDialog()});
  }
  const back=document.createElement('button');back.type='button';back.textContent='К заданиям';back.onclick=renderDialog;row.append(back);
 }
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 dlg.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});else list.querySelector('[data-task-group="'+active+'"]')?.focus({preventScroll:true})});
 dlg.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)&&!e.altKey&&!e.ctrlKey){const n=active+(e.key==='ArrowRight'?1:-1);if(n>=(active<3?0:3)&&n<=(active<3?2:groups.length-1)){e.preventDefault();open(n)}}});
 function sync(e){
  if(e?.detail==='reset'){groupsDone.clear();kind='tasks';list.scrollLeft=0;}
  for(const [i,g] of groups.entries()){
   if(!isDone(g)||groupsDone.has(i))continue;
   groupsDone.add(i);
   if(g.ids)gardenDemo.grant(i,g.name,illustration(g));
   else gardenDemo.grantAchievement(i,g.name,illustration(g));
  }
  renderCards();if(dlg.open)renderDialog();
 }
 // Illustrative HR profile, not a live HR integration. New onboarding starts from zero.
 addEventListener('achievementProfileChanged',e=>{demoState.achievementProfile={...demoState.achievementProfile,...e.detail};sync()});
 addEventListener('gardenTasksChanged',sync);
 addEventListener('hashchange',()=>{if(location.hash==='#garden'||location.hash==='#shop')requestAnimationFrame(updateArrows)});
 window.gardenTaskUI={open};
 sync();
 if(location.hash==='#shop')completeQuest(7);
 if(location.hash==='#requests')completeQuest(0);
})();
