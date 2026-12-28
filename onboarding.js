/* Rediska guides real portal actions. No simulated clicks, autofill, or modal overlay. */
(()=>{
 const G=gardenNode, qs=s=>document.querySelector(s), hash=()=>location.hash||'#home';
 const ring=document.createElement('div');ring.id='tourSpotlight';ring.hidden=true;ring.setAttribute('aria-hidden','true');
 const mascot=document.createElement('div');mascot.id='tourMascot';mascot.hidden=true;mascot.setAttribute('aria-hidden','true');mascot.innerHTML='<img src="task-radish.svg" alt="">';
 const tip=document.createElement('aside');tip.id='radishTour';tip.hidden=true;tip.setAttribute('role','region');tip.setAttribute('aria-labelledby','tourTitle');tip.setAttribute('aria-live','polite');
 tip.innerHTML='<div class="tourTop"><span id="tourCount"></span><button type="button" class="tourClose" aria-label="Отложить знакомство">×</button></div><div class="tourNotice" role="status" hidden><strong>Услуга сохранена!</strong><span></span></div><h2 id="tourTitle"></h2><div class="tourDiagram" hidden></div><p id="tourText"></p><div class="tourActions"><button type="button" class="tourNext primary"></button></div>';
 const resumeBtn=document.createElement('button');resumeBtn.id='tourResume';resumeBtn.type='button';resumeBtn.hidden=true;resumeBtn.innerHTML='<img src="task-radish.svg" alt=""> Продолжить знакомство';
 document.body.append(mascot,ring,tip,resumeBtn);
 const title=tip.querySelector('h2'),body=tip.querySelector('p'),next=tip.querySelector('.tourNext'),count=tip.querySelector('#tourCount'),actions=tip.querySelector('.tourActions'),diagram=tip.querySelector('.tourDiagram'),notice=tip.querySelector('.tourNotice');
 let settleFrame=0,pendingScroll=false;
 let step='welcome',active=false,started=false,finished=false,target=null,routeTick=0,searchTimer=0,layoutFrame=0,widgetsSeen=false,requestsSeen=false,rankSeen=false,thanksSeen=false,shopSeen=false,finalPending=false,freshWelcome=false,noticeTimer=0;
 const stageNum={welcome:1,aiHome:2,ai:2,widgets:2,catalogNav:3,search:3,favorite:3,requestsNav:4,requests:4,gardenNav:5,reward:5,water:6,feed:6,harvest:6,rank:7,rankTab:7,rankDetails:7,recognition:7,rankReturn:7,wallet:8,shop:8,final:9};
 const menuSteps=new Set(['catalogNav','requestsNav','gardenNav','aiHome','rankReturn']);
 const favoriteTarget=()=>qs('#matches .saveStar[aria-pressed="false"]')||qs('#matches .saveStar');
 const careSteps=new Set(['water','feed','harvest']);
 const allHome=()=>hash()==='#home', inGarden=()=>['#garden','#shop'].includes(hash());
 const rankingVisible=()=>hash()==='#thanks'&&!qs('#ranking').hidden;
 const glyphs={
  tasks:'<path d="M7 6h13M7 12h13M7 18h13M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
  plant:'<path d="M12 21v-8M12 14C6 14 3 10 3 5c6 0 9 3 9 8M12 12c0-5 3-8 9-9 0 6-3 9-9 9"/>',
  coins:'<ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v5c0 4 12 4 12 0V6M3 11v5c0 4 12 4 12 0v-5M17 10c6 0 7 6 1 7"/>',
  gift:'<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13M12 8C5 8 4 2 8 3c3 0 4 5 4 5s1-5 4-5c4-1 3 5-4 5"/>'
 };
 const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[name]+'</svg>';
 // Original currency emblem, identical to the SVG in the garden balance (data-l=107).
 const dobrikIcon='<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="13" fill="#B5E830"/><path d="M13 2Q14 12 24 13Q14 14 13 24Q12 14 2 13Q12 12 13 2" fill="#304b91"/></svg>';
 const finalNode=(name,label,cls='')=>'<div class="tourFinalNode '+cls+'">'+(name==='coins'?dobrikIcon:icon(name))+'<span>'+label+'</span></div>';
 const finalArrow='<span class="tourFinalArrow" aria-hidden="true">↓</span>';
 const diagrams={
  welcome:'<div class="tourFlow" aria-label="Задания, растения, Добрики, награды">'+[['tasks','Задания'],['plant','Растения'],['coins','Добрики'],['gift','Награды']].map(([i,t])=>'<div class="tourFlowItem"><div>'+icon(i)+'</div><span>'+t+'</span></div>').join('<span class="tourFlowArrow" aria-hidden="true">→</span>')+'</div>',
  reward:'<div class="tourTree" aria-label="За каждое задание 50 XP, рост в рейтинге; за целый блок — растение, пополнение сада"><div class="tourTreeRoot">Выполняй задания</div><div class="tourBranch" aria-hidden="true"></div><div class="tourBranches"><div><div class="tourReward"><strong>+50 XP</strong><span>За каждое задание</span></div><span class="tourDown" aria-hidden="true">↓</span><strong>Рост в рейтинге ↑</strong></div><div><div class="tourReward"><strong>Растение</strong><span>За целый блок</span></div><span class="tourDown" aria-hidden="true">↓</span><strong>Пополнение сада</strong></div></div></div>',
  final:'<div class="tourFinalFlow" aria-label="Выполняй задания, выращивай растения, получай Добрики. Покупай мерч или улучшай сад.">'+finalNode('tasks','Выполняй задания')+finalArrow+finalNode('plant','Выращивай растения')+finalArrow+finalNode('coins','Получай Добрики','tourFinalCoins')+'<div class="tourFinalBranch" aria-hidden="true"><span></span></div><div class="tourFinalChoices">'+finalNode('gift','Покупай мерч')+finalNode('plant','Улучшай сад')+'</div></div>'
 };
 const steps={
  welcome:{target:()=>qs('#ask .bob'),title:'Привет! Я Редиска',text:'Покажу, как пользоваться порталом, выращивать растения и получать награды.',diagram:'welcome',button:'Начать знакомство',action:()=>start(freshWelcome),later:true},
  aiHome:{target:()=>nav[0],title:'Начнём с главной',text:'Нажми «Главная» в меню.'},
  ai:{target:()=>qs('#ask'),title:'Твой ИИ-помощник',text:'Опиши проблему своими словами — помощник подскажет решение.',button:'Далее',action:()=>{completeQuest(3);go('widgets')}},
  widgets:{target:()=>qs('.tools button'),title:'Всё важное под рукой',text:'Настраивай виджеты главной под себя!',button:'В каталог',action:()=>{widgetsSeen=true;location.hash='catalog'}},
  catalogNav:{target:()=>nav[1],title:'Открой каталог',text:'Найди нужную услугу.'},
  search:{target:()=>qs('#query')?.closest('.lookup'),title:'Поиск понимает смысл',text:'Введи «краска» в поиске.'},
  favorite:{target:favoriteTarget,title:'Сохрани нужное',text:'Нажми на звёздочку, чтобы добавить услугу в избранное.'},
  requestsNav:{target:()=>nav[2],title:'Твои заявки',text:'Открой «Мои заявки».'},
  requests:{target:()=>qs('#requests [data-l="107"]'),title:'Следи за заявками',text:'Здесь можешь отслеживать статус своих заявок.',button:'В Добрый сад',action:()=>{requestsSeen=true;completeQuest(0);location.hash='garden'}},
  gardenNav:{target:()=>nav[4],title:'Пора в Добрый сад!',text:'Забери первое растение.'},
  reward:{target:()=>qs('#garden .taskPreview[data-task-group="0"]'),title:'Активность приносит награды!',text:'Первый блок уже выполнен. Забери Редиску!',diagram:'reward'},
  water:{target:()=>qs('#garden .care .primary'),title:'Полей меня!',text:'Поливай растения каждый день — это бесплатно!'},
  feed:{target:()=>qs('#garden .care button:nth-child(2)'),title:'Ускорим рост?',text:'Удобрение поможет мне сразу вырасти.'},
  harvest:{target:()=>qs('#garden .care .harvest'),title:'Первый урожай!',text:'Взрослые растения приносят Добрики каждую неделю.'},
  rank:{target:()=>qs('#garden .gardenRank'),title:'Твоя активность заметна',text:'Посмотри своё место среди коллег.'},
  rankTab:{target:()=>qs('.socialTabs [data-tab="rank"]'),title:'Твоя активность заметна',text:'Открой рейтинг.'},
  rankDetails:{target:()=>qs('#ranking [data-l="117"]'),title:'Найди себя',text:''},
  recognition:{target:()=>qs('#thanks [data-l="70"]'),title:'Замечай вклад других',text:'Помог коллега? Поблагодари его!',button:'Вернуться в сад',action:()=>{thanksSeen=true;location.hash='garden'}},
  rankReturn:{target:()=>nav[4],title:'Вернись в сад',text:'Посмотрим, куда потратить Добрики.'},
  wallet:{target:()=>G(106),title:'Твои первые Добрики!',text:'Загляни в магазин.'},
  shop:{target:()=>G(396),title:'Награждай себя',text:'Улучшай сад или копи Добрики на мерч.',button:'Завершить знакомство',action:()=>{finalPending=true;go('final')}},
  final:{target:()=>G(332),title:'Теперь у тебя свой сад!',text:'',diagram:'final',button:'В мой сад',action:finish}
 };
 const later=document.createElement('button');later.className='tourLater';later.type='button';later.textContent='Позже';later.onclick=pause;actions.after(later);later.hidden=true;
 function showNotice(label,detail){
  clearTimeout(noticeTimer);notice.querySelector('strong').textContent=label;notice.querySelector('span').textContent=detail;notice.hidden=false;
  noticeTimer=setTimeout(()=>{notice.hidden=true;schedule(false)},3300);
 }
 function hideNotice(){clearTimeout(noticeTimer);notice.hidden=true}
 function visible(el){return !!el&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0&&!el.closest('[hidden]')}
 function hide(){ring.hidden=true;mascot.hidden=true;tip.hidden=true}
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function outlineRadius(el,r,pad){
  const c=getComputedStyle(el),corners=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'];
  const n=(v,dimension)=>Math.max(3,(parseFloat(v)||0)*(v.includes('%')?dimension/100:1)+pad)+'px';
  const pairs=corners.map(key=>{const [x,y=x]=c[key].split(/\s+/);return [n(x,r.width),n(y,r.height)]});
  return pairs.map(p=>p[0]).join(' ')+' / '+pairs.map(p=>p[1]).join(' ');
 }
 // The guide is always a fixed child of body; it never changes page geometry.
 function resetTip(){
  tip.style.removeProperty('width');tip.style.removeProperty('max-height');
  tip.style.removeProperty('left');tip.style.removeProperty('top');
 }
 // The planted seed and the care buttons occupy the same vertical region.
 // Center the whole region when it fits; on a short screen keep the action
 // in view with as much of the illustration above it as possible.
 function scrollToCare(){
  const plot=G(122),controls=G(205);
  const a=plot.getBoundingClientRect(),b=controls.getBoundingClientRect();
  const top=Math.min(a.top,b.top),bottom=Math.max(a.bottom,b.bottom),height=bottom-top;
  const offset=height<=innerHeight-32?(top+bottom-innerHeight)/2:bottom-innerHeight+24;
  if(Math.abs(offset)>2)window.scrollBy({top:offset,behavior:'instant'});
 }
 const rectOverlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
 function position(){
  if(!active||document.querySelector('dialog[open]')){hide();return}
  // Final summary has no interactive element to highlight. It is a floating
  // result card in the viewport, independent of the page's scroll and height.
  if(step==='final'){
   ring.hidden=true;mascot.hidden=true;tip.hidden=false;
   tip.style.width='';tip.style.maxHeight=Math.max(0,innerHeight-24)+'px';
   tip.style.left=Math.max(12,(innerWidth-tip.offsetWidth)/2)+'px';
   tip.style.top=Math.max(12,(innerHeight-tip.offsetHeight)/2)+'px';
   return;
  }
  // A search or garden refresh replaces DOM nodes; always resolve the live target.
  target=steps[step]?.target();
  if(!visible(target)){hide();return}
  const r=target.getBoundingClientRect(),pad=5,w=innerWidth,h=innerHeight,margin=12,gap=15;
  if(r.bottom<4||r.top>h-4||r.right<4||r.left>w-4){ring.hidden=true;mascot.hidden=true;return}
  const l=Math.max(3,r.left-pad),t=Math.max(3,r.top-pad),rr=Math.min(w-3,r.right+pad),bb=Math.min(h-3,r.bottom+pad);
  const avoid={x:l,y:t,width:rr-l,height:bb-t};
  ring.hidden=step==='welcome'||step==='final';
  Object.assign(ring.style,{left:l+'px',top:t+'px',width:Math.max(0,rr-l)+'px',height:Math.max(0,bb-t)+'px',borderRadius:outlineRadius(target,r,pad)});
  tip.hidden=false;tip.style.width='';tip.style.maxHeight='';
  const protect=step==='welcome'?qs('#ask').getBoundingClientRect():r;
  const a={x:Math.max(margin,protect.left-pad),y:Math.max(margin,protect.top-pad),width:Math.min(w-margin,protect.right+pad)-Math.max(margin,protect.left-pad),height:Math.min(h-margin,protect.bottom+pad)-Math.max(margin,protect.top-pad)};
  const right=a.x+a.width,bottom=a.y+a.height;
  const spaces=[
   {side:'right',x:right+gap,y:margin,width:w-margin-right-gap,height:h-2*margin},
   {side:'left',x:margin,y:margin,width:a.x-gap-margin,height:h-2*margin},
   {side:'bottom',x:margin,y:bottom+gap,width:w-2*margin,height:h-margin-bottom-gap},
   {side:'top',x:margin,y:margin,width:w-2*margin,height:a.y-gap-margin}
  ];
  const wide=a.width>w*.48;
  const plot=careSteps.has(step)?G(122).getBoundingClientRect():null;
  const plotRect=plot?{x:plot.left,y:plot.top,width:plot.width,height:plot.height}:null;
  const order=step==='welcome'?['left','bottom','right','top']:menuSteps.has(step)?['bottom','right','left','top']:wide?['bottom','top','right','left']:['right','left','bottom','top'];
  spaces.sort((x,y)=>order.indexOf(x.side)-order.indexOf(y.side));
  const naturalW=tip.offsetWidth,naturalH=tip.offsetHeight;
  const candidates=[];
  for(const space of spaces){
   if(space.width<Math.min(naturalW,steps[step].diagram?280:190)||space.height<Math.min(naturalH,104))continue;
   const tw=Math.min(naturalW,space.width);
   tip.style.width=tw+'px';tip.style.maxHeight=space.height+'px';
   const th=tip.offsetHeight;
   const x=space.side==='right'?space.x:space.side==='left'?space.x+space.width-tw:clamp(a.x+(a.width-tw)/2,space.x,space.x+space.width-tw);
   const y=space.side==='bottom'?space.y:space.side==='top'?space.y+space.height-th:clamp(a.y+(a.height-th)/2,space.y,space.y+space.height-th);
   if(rectOverlap({x,y,width:tw,height:th},a))continue;
   const clipped=Math.max(0,tip.scrollHeight-tip.clientHeight);
   const overlapArea=plotRect?Math.max(0,Math.min(x+tw,plotRect.x+plotRect.width)-Math.max(x,plotRect.x))*Math.max(0,Math.min(y+th,plotRect.y+plotRect.height)-Math.max(y,plotRect.y)):0;
   candidates.push({x,y,tw,th,maxH:space.height,score:clipped*12+(naturalW-tw)*3+order.indexOf(space.side)*10+overlapArea/180});
  }
  candidates.sort((a,b)=>a.score-b.score);
  const place=candidates[0];
  if(!place){
   // Very short windows: use the largest remaining edge rectangle, with
   // internal scrolling if necessary. Never insert a card into app layout.
   const space=spaces.filter(s=>s.width>=150&&s.height>=56)
    .sort((a,b)=>b.width*b.height-a.width*a.height)[0];
   if(!space){tip.hidden=true;mascot.hidden=true;return}
   tip.style.width=Math.min(naturalW,space.width)+'px';tip.style.maxHeight=space.height+'px';
   tip.style.left=space.x+'px';tip.style.top=space.y+'px';mascot.hidden=true;return;
  }
  tip.style.width=place.tw+'px';tip.style.maxHeight=place.maxH+'px';
  tip.style.left=place.x+'px';tip.style.top=place.y+'px';
  mascot.hidden=step==='welcome'||step==='final';
  if(mascot.hidden)return;
  mascot.classList.remove('menuPeek','under');
  const mw=mascot.offsetWidth||76,mh=mascot.offsetHeight||68;
  const bubble={x:place.x,y:place.y,width:place.tw,height:place.th};
  const xs=[(l+rr-mw)/2,l,rr-mw].map(x=>clamp(x,4,w-mw-4));
  const figures=[false,true].flatMap(under=>xs.map(x=>({x,y:under?bb:t-mh,width:mw,height:mh,under})));
  const figure=figures.find(f=>f.y>=4&&f.y+mh<=h-4&&!rectOverlap(f,bubble)&&!rectOverlap(f,avoid));
  if(figure){mascot.classList.toggle('under',figure.under);mascot.style.left=figure.x+'px';mascot.style.top=figure.y+'px'}
  else mascot.hidden=true;
 }
 function schedule(scroll=false){
  pendingScroll=pendingScroll||scroll;
  const token=++routeTick;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(token===routeTick&&active){const shouldScroll=pendingScroll;pendingScroll=false;render(shouldScroll)}}));
 }
 function render(scroll){
  const cfg=steps[step];if(!cfg)return;target=cfg.target();
  if(menuSteps.has(step)&&scroll)window.scrollTo({top:0,behavior:'instant'});
  if(document.querySelector('dialog[open]')){hide();return}
  if(!visible(target)){hide();return}
  const changing=title.textContent!==cfg.title;
  if(changing)resetTip();
  title.textContent=cfg.title;body.textContent=cfg.text;body.hidden=!cfg.text;
  if(diagram.dataset.kind!==(cfg.diagram||'')){diagram.dataset.kind=cfg.diagram||'';diagram.innerHTML=cfg.diagram?diagrams[cfg.diagram]:'';}
  diagram.hidden=!cfg.diagram;tip.classList.toggle('tourHasDiagram',!!cfg.diagram);later.hidden=!cfg.later;
  actions.hidden=!cfg.button;next.textContent=cfg.button||'';next.onclick=cfg.action||null;
  count.textContent='Редиска · '+stageNum[step]+' из 9';
  if(step==='favorite'&&target.getAttribute('aria-pressed')==='true'){
   body.textContent='Эта услуга уже в избранном. Попробуй другой запрос, например «краска», или найди услугу без заполненной звёздочки.';
  }
  if(scroll){
   const r=target.getBoundingClientRect();
   if(careSteps.has(step))scrollToCare();
   else if(step!=='final'&&!menuSteps.has(step)&&
     (['widgets','requests','shop','reward'].includes(step)||r.top<75||r.bottom>innerHeight-80))
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  }
  tip.hidden=false;position();
  if(changing){
   mascot.classList.remove('peek');requestAnimationFrame(()=>mascot.classList.add('peek'));
   cancelAnimationFrame(settleFrame);
   const deadline=performance.now()+1000,forStep=step;
   const settle=()=>{if(!active||step!==forStep)return;position();if(performance.now()<deadline)settleFrame=requestAnimationFrame(settle)};
   settleFrame=requestAnimationFrame(settle);
  }
 }
 function go(s){step=s;schedule(true)}
 function reconcile(){
  if(!earned.includes(3))return go(allHome()?'ai':'aiHome');
  if(!widgetsSeen)return go(allHome()?'widgets':'aiHome');
  if(!earned.includes(2)||!earned.includes(1)){
   return go(hash()==='#catalog'?(earned.includes(2)&&$('query').value.trim()&&qs('#matches .saveStar')?'favorite':'search'):'catalogNav');
  }
  if(!requestsSeen)return go(hash()==='#requests'?'requests':'requestsNav');
  if(!inGarden()&&hash()!=='#thanks')return go(earned.includes(6)?'rankReturn':'gardenNav');
  if(!earned.includes(6))return go(inGarden()?'reward':'gardenNav');
  const st=gardenDemo.introStatus();
  if(!st.harvested){
   if(!inGarden())return go('gardenNav');
   if(st.pending||!st.stage)return go('reward');
   if(st.stage===1)return go('water');
   if(st.stage===2)return go('feed');
   return go('harvest');
  }
  if(!rankSeen)return go(hash()==='#thanks'?(rankingVisible()?'rankDetails':'rankTab'):'rank');
  if(!thanksSeen)return go(hash()==='#thanks'?'recognition':'rankReturn');
  if(!inGarden())return go('rankReturn');
  if(finalPending)return go('final');
  return go(shopSeen?'shop':'wallet');
 }
 function showWelcome(){
  freshWelcome=true;active=true;resumeBtn.hidden=true;step='welcome';
  if(!allHome())location.hash='home';
  schedule(true);
 }
 function start(fresh=false){
  freshWelcome=false;guide.close();modal.close();
  if(started&&!finished&&fresh!==true){active=true;resumeBtn.hidden=true;reconcile();return}
  started=true;finished=false;active=true;resumeBtn.hidden=true;widgetsSeen=requestsSeen=rankSeen=thanksSeen=shopSeen=finalPending=false;hideNotice();
  gardenDemo.beginIntro();startIntroProgress();state.fav=state.fav.filter(i=>i!==3);draw();
  if(hash()!=='#home'){step='ai';location.hash='home';schedule(true)}else go('ai');
 }
 function pause(){
  active=false;pendingScroll=false;routeTick++;cancelAnimationFrame(settleFrame);hide();resetTip();hideNotice();resumeBtn.hidden=!started||finished;
  if(step==='welcome'){try{sessionStorage.setItem('radishWelcomeDismissed','1')}catch{}}
 }
 function finish(){
  finished=true;gardenDemo.finishIntro();pause();
  try{sessionStorage.setItem('radishWelcomeDismissed','1')}catch{}
  const done=()=>{G(82)?.scrollIntoView({block:'start',behavior:'instant'});flashResult('Знакомство завершено! Продолжай выполнять задания и развивать сад.')};
  if(hash()!=='#garden'){addEventListener('hashchange',()=>requestAnimationFrame(done),{once:true});location.hash='garden'}else requestAnimationFrame(done);
 }
 function searchDone(){
  if(!active||!['search','favorite'].includes(step))return;
  if(!$('query').value.trim()||!qs('#matches .saveStar')){if(step==='favorite')go('search');return}
  completeQuest(2);go('favorite');
 }
 $('query').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(searchDone,300)});
 $('goSearch').addEventListener('click',()=>setTimeout(searchDone,0));
 // The catalog calls this only after the real favorite action has updated the home widget.
 function onFavoriteSaved(service){
  if(!active||!['search','favorite'].includes(step)||hash()!=='#catalog'||!$('query').value.trim())return false;
  completeQuest(2);completeQuest(1);
  showNotice('Услуга сохранена!',service==='Замена картриджа'?'Теперь замена картриджа доступна на главной.':'Услуга «'+service+'» теперь доступна на главной.');
  go('requestsNav');return true;
 }
 document.addEventListener('click',e=>{
  if(!active)return;
  if(step==='wallet'&&e.target.closest('#garden [data-l="106"]')){shopSeen=true;setTimeout(()=>go('shop'),0)}
  if(step==='rankTab'&&e.target.closest('.socialTabs [data-tab="rank"]')){setTimeout(()=>go('rankDetails'),0)}
  if(step==='rankDetails'&&e.target.closest('#ranking [data-l="117"]')){rankSeen=true;setTimeout(()=>go('recognition'),0)}
 });
 addEventListener('hashchange',()=>{
  if(hash()==='#onboarding'){showWelcome();return}
  if(!active)return;
  const h=hash();
  if(step==='welcome'&&h==='#home'){schedule(true);return}
  if(step==='aiHome'&&h==='#home'){go(earned.includes(3)?'widgets':'ai');return}
  if(['widgets','catalogNav','ai'].includes(step)&&h==='#catalog'){completeQuest(3);widgetsSeen=true;go('search');return}
  if(step==='requestsNav'&&h==='#requests'){completeQuest(0);go('requests');return}
  if((step==='requests'||step==='gardenNav')&&h==='#garden'){requestsSeen=true;completeQuest(0);reconcile();return}
  if(step==='rank'&&h==='#thanks'){go(rankingVisible()?'rankDetails':'rankTab');return}
  if((step==='recognition'||step==='rankReturn')&&h==='#garden'){thanksSeen=rankSeen;reconcile();return}
  if(step==='wallet'&&h==='#shop'){shopSeen=true;go('shop');return}
  if(step==='shop'&&h==='#garden'){schedule(true);return}
  // Free exploration remains available. Resume the last incomplete learning action.
  requestAnimationFrame(()=>{if(active&&!visible(steps[step].target())){pause()}else schedule(true)});
 });
 addEventListener('introGardenAction',e=>{
  if(!active)return;
  if(e.detail==='plant'&&step==='reward')go('water');
  if(e.detail==='water'&&step==='water')go('feed');
  if(e.detail==='fertilize'&&step==='feed')go('harvest');
  if(e.detail==='harvest'&&step==='harvest'){
   showNotice('+15 Добриков','3 за урожай + 12 в подарок');go('rank');
  }
 });
 addEventListener('gardenTasksChanged',()=>{if(active)schedule(false)});
 const observer=new MutationObserver(()=>{if(active){if(document.querySelector('dialog[open]'))hide();else schedule(false)}});
 observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 function onLayout(){cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(position)}
 addEventListener('scroll',onLayout,{passive:true,capture:true});addEventListener('resize',onLayout);
 tip.querySelector('.tourClose').onclick=pause;resumeBtn.onclick=start;
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();pause()}});
 const entry=document.createElement('button');entry.className='introEntry';entry.type='button';entry.textContent='Пройти знакомство с порталом';entry.onclick=start;guide.append(entry);
 window.radishTour={start,pause,onFavoriteSaved};
 if(hash()==='#onboarding')showWelcome();
 else if(allHome()){let dismissed=false;try{dismissed=sessionStorage.getItem('radishWelcomeDismissed')==='1'}catch{}if(!dismissed){active=true;step='welcome';schedule(true)}}
})();
