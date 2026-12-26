/* Rediska guides real portal actions. No simulated clicks, autofill, or modal overlay. */
(()=>{
 const G=gardenNode, qs=s=>document.querySelector(s), hash=()=>location.hash||'#home';
 const ring=document.createElement('div');ring.id='tourSpotlight';ring.hidden=true;ring.setAttribute('aria-hidden','true');
 const mascot=document.createElement('div');mascot.id='tourMascot';mascot.hidden=true;mascot.setAttribute('aria-hidden','true');mascot.innerHTML='<img src="task-radish.svg" alt="">';
 const tip=document.createElement('aside');tip.id='radishTour';tip.hidden=true;tip.setAttribute('role','region');tip.setAttribute('aria-labelledby','tourTitle');tip.setAttribute('aria-live','polite');
 tip.innerHTML='<div class="tourTop"><span id="tourCount"></span><button type="button" class="tourClose" aria-label="Отложить знакомство">×</button></div><h2 id="tourTitle"></h2><p id="tourText"></p><div class="tourActions"><button type="button" class="tourNext primary"></button></div>';
 const resumeBtn=document.createElement('button');resumeBtn.id='tourResume';resumeBtn.type='button';resumeBtn.hidden=true;resumeBtn.innerHTML='<img src="task-radish.svg" alt=""> Продолжить знакомство';
 document.body.append(mascot,ring,tip,resumeBtn);
 const title=tip.querySelector('h2'),body=tip.querySelector('p'),next=tip.querySelector('.tourNext'),count=tip.querySelector('#tourCount'),actions=tip.querySelector('.tourActions');
 let settleFrame=0;
 let step='welcome',active=false,started=false,finished=false,target=null,routeTick=0,searchTimer=0,layoutFrame=0,widgetsSeen=false,filterSeen=false,rankSeen=false,shopSeen=false,freshWelcome=false;
 const stageNum={welcome:1,aiHome:1,ai:1,catalogNav:2,search:2,favorite:3,homeNav:4,widgets:4,requestsNav:5,requestsFilter:5,gardenNav:6,reward:6,water:7,feed:7,harvest:7,rank:8,rankDetails:8,rankReturn:8,wallet:9,shop:9};
 const menuSteps=new Set(['catalogNav','homeNav','requestsNav','gardenNav','aiHome','rankReturn']);
 const favoriteTarget=()=>qs('#matches .saveStar[aria-pressed="false"]')||qs('#matches .saveStar');
 const careSteps=new Set(['water','feed','harvest']);
 const allHome=()=>hash()==='#home', inGarden=()=>['#garden','#shop'].includes(hash());
 const steps={
  welcome:{target:()=>qs('#ask .bob'),title:'Привет! Я Редиска',text:'Покажу, как пользоваться порталом.',button:'Начать знакомство',action:()=>start(freshWelcome)},
  aiHome:{target:()=>nav[0],title:'Начнём с главной',text:'Нажми «Главная» в меню — познакомимся с помощником.'},
  ai:{target:()=>qs('#ask'),title:'Твой ИИ-помощник',text:'Расскажи о проблеме своими словами. Помощник подскажет решение или поможет оформить заявку.',button:'Далее',action:()=>{completeQuest(3);go('catalogNav')}},
  catalogNav:{target:()=>nav[1],title:'Открой каталог',text:'В каталоге собраны все услуги портала. Нажми «Каталог» в верхнем меню.'},
  search:{target:()=>qs('#query')?.closest('.lookup'),title:'Поиск понимает смысл',text:'Не обязательно знать название услуги. Попробуй сам: напиши «закончилась краска» в поиске. Появятся подходящие услуги.'},
  favorite:{target:favoriteTarget,title:'Сохрани услугу',text:'Нажми на звёздочку рядом с услугой — она появится в виджете «Избранное» на главной. Больше не придётся искать её заново!'},
  homeNav:{target:()=>nav[0],title:'Посмотри результат',text:'Вернись на главную через меню. Проверим, где появилась сохранённая услуга.'},
  widgets:{target:()=>qs('#grid'),title:'Всё нужное на главной',text:'Избранное — здесь уже твоя сохранённая услуга. Мои заявки — отслеживай статусы прямо здесь. Частые заявки — повторяй их в один клик. Виджеты можно настроить под себя.',button:'Далее',action:()=>{widgetsSeen=true;go('requestsNav')}},
  requestsNav:{target:()=>nav[2],title:'Твои заявки',text:'Открой «Мои заявки» в меню — здесь удобно отслеживать заявки.'},
  requestsFilter:{target:()=>qs('#requests [data-l="78"]'),title:'Найди заявки по статусу',text:'Нажми на фильтр «В работе». Так можно быстро найти нужные заявки, не просматривая весь список.'},
  gardenNav:{target:()=>nav[4],title:'Пора в Добрый сад!',text:'Ты освоил основные функции. Открой «Добрый сад» в верхнем меню и получи первое растение.'},
  reward:{target:()=>qs('#garden .taskPreview[data-task-group="0"]'),title:'Выполняй задания',text:'За каждое задание получаешь 50 XP, за завершение блока — растение. Первый блок уже выполнен! Нажми на карточку, чтобы получить Редиску и удобрение.'},
  water:{target:()=>qs('#garden .care .primary'),title:'Полей семечко',text:'Нажми «Полить» — семечко превратится в росток. Возвращайся в сад каждый день и заботься о растениях.'},
  feed:{target:()=>qs('#garden .care button:nth-child(2)'),title:'Ускорь рост',text:'Нажми «Удобрить», чтобы Редиска сразу выросла. Без удобрения растения растут от регулярного полива.'},
  harvest:{target:()=>qs('#garden .care .harvest'),title:'Первый урожай!',text:'Взрослые растения каждую неделю дают Добрики. Нажми «Собрать урожай» — за первый получишь ещё 12 Добриков в подарок.'},
  rank:{target:()=>qs('#garden .gardenRank'),title:'Твой вклад заметен',text:'XP помогают подниматься в рейтинге и делать свою активность заметнее для коллег и руководителей. Здесь можно посмотреть своё место.',button:'Далее',action:()=>{rankSeen=true;go('wallet')}},
  rankDetails:{target:()=>qs('#ranking [data-l="117"]'),title:'Найди себя в рейтинге',text:'Нажми «Найти себя», чтобы посмотреть свою позицию.'},
  rankReturn:{target:()=>nav[4],title:'Вернись в сад',text:'Теперь ты знаешь своё место. Вернись в «Добрый сад» — посмотрим, куда потратить урожай.'},
  wallet:{target:()=>G(106),title:'Твои Добрики',text:'Ты собрал 15 Добриков: 3 за урожай и 12 в подарок. Нажми на баланс, чтобы посмотреть магазин.'},
  shop:{target:()=>G(396),title:'Выбирай награды',text:'Добрики можно обменять на товары для сада или копить на мерч.',button:'Завершить знакомство',action:finish}
 };
 function visible(el){return !!el&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0&&!el.closest('[hidden]')}
 function hide(){ring.hidden=true;mascot.hidden=true;tip.hidden=true}
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function outlineRadius(el,r,pad){
  const c=getComputedStyle(el),corners=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'];
  const n=(v,dimension)=>Math.max(3,(parseFloat(v)||0)*(v.includes('%')?dimension/100:1)+pad)+'px';
  const pairs=corners.map(key=>{const [x,y=x]=c[key].split(/\s+/);return [n(x,r.width),n(y,r.height)]});
  return pairs.map(p=>p[0]).join(' ')+' / '+pairs.map(p=>p[1]).join(' ');
 }
 // The guide never covers the highlighted element. Large learning areas receive
 // an in-flow comment instead of a floating overlay.
 let inlineAnchor=null;
 function resetTip(){
  if(inlineAnchor){document.body.append(tip);inlineAnchor=null}
  tip.classList.remove('tourInline','heroTalk');
  tip.style.removeProperty('width');tip.style.removeProperty('max-height');
  tip.style.removeProperty('left');tip.style.removeProperty('top');
 }
 function placeInline(anchor,scroll=false){
  if(!anchor||!anchor.parentElement)return false;
  if(inlineAnchor!==anchor){
   resetTip();inlineAnchor=anchor;anchor.before(tip);tip.classList.add('tourInline');
  }
  tip.hidden=false;mascot.hidden=true;
  if(scroll)tip.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
  return true;
 }
 function fallbackAnchor(){
  if(step==='welcome'||step==='ai')return qs('#ask');
  if(step==='widgets')return qs('#grid');
  if(step==='search')return qs('#catalogPage .find');
  if(step==='favorite')return qs('#matches');
  if(careSteps.has(step))return G(122);
  if(step==='reward')return qs('#gardenCollection');
  if(step==='shop')return G(332);
  if(step==='wallet'||step==='rank')return G(82);
  // The navigation and absolute-positioned requests/ranking controls cannot
  // have a new child inserted beside them. Keep the comment in normal flow.
  return qs('header')?.nextElementSibling;
 }
 const rectOverlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
 function position(){
  if(!active||document.querySelector('dialog[open]')){hide();return}
  // A search or garden refresh replaces DOM nodes; always resolve the live target.
  target=steps[step]?.target();
  if(!visible(target)){hide();return}
  const r=target.getBoundingClientRect(),pad=5,w=innerWidth,h=innerHeight,margin=12,gap=15;
  if(r.bottom<4||r.top>h-4||r.right<4||r.left>w-4){ring.hidden=true;mascot.hidden=true;return}
  const l=Math.max(3,r.left-pad),t=Math.max(3,r.top-pad),rr=Math.min(w-3,r.right+pad),bb=Math.min(h-3,r.bottom+pad);
  const avoid={x:l,y:t,width:rr-l,height:bb-t};
  ring.hidden=step==='welcome';
  Object.assign(ring.style,{left:l+'px',top:t+'px',width:Math.max(0,rr-l)+'px',height:Math.max(0,bb-t)+'px',borderRadius:outlineRadius(target,r,pad)});
  if(inlineAnchor){tip.hidden=false;mascot.hidden=true;return}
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
  const order=step==='welcome'?['left','bottom','right','top']:menuSteps.has(step)?['bottom','right','left','top']:wide?['bottom','top','right','left']:['right','left','bottom','top'];
  spaces.sort((x,y)=>order.indexOf(x.side)-order.indexOf(y.side));
  const naturalW=tip.offsetWidth,naturalH=tip.offsetHeight;
  const candidates=[];
  for(const space of spaces){
   if(space.width<Math.min(naturalW,210)||space.height<Math.min(naturalH,114))continue;
   const tw=Math.min(naturalW,space.width);
   tip.style.width=tw+'px';tip.style.maxHeight=space.height+'px';
   const th=tip.offsetHeight;
   const x=space.side==='right'?space.x:space.side==='left'?space.x+space.width-tw:clamp(a.x+(a.width-tw)/2,space.x,space.x+space.width-tw);
   const y=space.side==='bottom'?space.y:space.side==='top'?space.y+space.height-th:clamp(a.y+(a.height-th)/2,space.y,space.y+space.height-th);
   if(rectOverlap({x,y,width:tw,height:th},a))continue;
   const clipped=Math.max(0,tip.scrollHeight-tip.clientHeight);
   candidates.push({x,y,tw,th,maxH:space.height,score:clipped*12+(naturalW-tw)*3+order.indexOf(space.side)*10});
  }
  candidates.sort((a,b)=>a.score-b.score);
  const place=candidates[0];
  if(!place){
   // No usable free rectangle: move the actual comment into page flow.
   if(placeInline(fallbackAnchor(),true)){schedule(false);return}
   tip.hidden=true;mascot.hidden=true;return;
  }
  tip.style.width=place.tw+'px';tip.style.maxHeight=place.maxH+'px';
  tip.style.left=place.x+'px';tip.style.top=place.y+'px';
  mascot.hidden=step==='welcome';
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
  const token=++routeTick;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(token===routeTick&&active)render(scroll)}));
 }
 function render(scroll){
  const cfg=steps[step];if(!cfg)return;target=cfg.target();
  if(menuSteps.has(step)&&scroll)window.scrollTo({top:0,behavior:'instant'});
  if(document.querySelector('dialog[open]')){hide();return}
  if(!visible(target)){hide();return}
  const changing=title.textContent!==cfg.title;
  if(changing)resetTip();
  title.textContent=cfg.title;body.textContent=cfg.text;
  actions.hidden=!cfg.button;next.textContent=cfg.button||'';next.onclick=cfg.action||null;
  count.textContent='Редиска · '+stageNum[step]+' из 9';
  if(step==='favorite'&&target.getAttribute('aria-pressed')==='true'){
   body.textContent='Эта услуга уже в избранном. Попробуй другой запрос, например «закончилась краска», или найди услугу без заполненной звёздочки.';
  }
  // Keep the entire garden plot and its care controls clear, and keep the
  // dashboard guide in its own row rather than on top of the widgets.
  if(step==='widgets'||careSteps.has(step)){
   placeInline(step==='widgets'?qs('#grid'):G(122),scroll&&changing);
   position();
  }else if(scroll){
   const r=target.getBoundingClientRect();
   if(['water','feed','harvest'].includes(step)&&innerWidth>=1000&&G(82).getBoundingClientRect().height<innerHeight-24)G(82).scrollIntoView({block:'center',behavior:'instant'});
   else if(step==='welcome'||step==='ai'){if(r.top<15||r.bottom>innerHeight-80)qs('.hero').scrollIntoView({block:'start',behavior:'instant'})}
   else if(step==='widgets'||step==='shop'||step==='reward'||r.top<75||r.bottom>innerHeight-80)target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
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
  if(!earned.includes(2)||!earned.includes(1)){
   return go(hash()==='#catalog'?($('query').value.trim()&&qs('#matches .saveStar')?'favorite':'search'):'catalogNav');
  }
  if(!widgetsSeen)return go(allHome()?'widgets':'homeNav');
  if(!filterSeen)return go(hash()==='#requests'?'requestsFilter':'requestsNav');
  if(!earned.includes(6))return go(inGarden()?'reward':'gardenNav');
  const st=gardenDemo.introStatus();
  if(!inGarden())return go(rankSeen?'rankReturn':'gardenNav');
  if(st.pending)return go('reward');
  if(st.stage===1)return go('water');
  if(st.stage===2)return go('feed');
  if(st.stage===3&&!st.harvested)return go('harvest');
  if(st.harvested)return go(shopSeen?'shop':rankSeen?'wallet':'rank');
  go('reward');
 }
 function showWelcome(){
  freshWelcome=true;active=true;resumeBtn.hidden=true;step='welcome';
  if(!allHome())location.hash='home';
  schedule(true);
 }
 function start(fresh=false){
  freshWelcome=false;
  guide.close();modal.close();
  if(started&&!finished&&fresh!==true){active=true;resumeBtn.hidden=true;reconcile();return}
  started=true;finished=false;active=true;resumeBtn.hidden=true;widgetsSeen=filterSeen=rankSeen=shopSeen=false;
  gardenDemo.beginIntro();startIntroProgress();state.fav=state.fav.filter(i=>i!==3);draw();
  if(hash()!=='#home'){step='ai';location.hash='home';schedule(true)}else go('ai');
 }
 function pause(){
  active=false;routeTick++;cancelAnimationFrame(settleFrame);hide();resetTip();resumeBtn.hidden=!started||finished;
  if(step==='welcome'){try{sessionStorage.setItem('radishWelcomeDismissed','1')}catch{}}
 }
 function finish(){
  finished=true;gardenDemo.finishIntro();pause();
  try{sessionStorage.setItem('radishWelcomeDismissed','1')}catch{}
  flashResult('Знакомство завершено! Продолжай выполнять задания и развивать сад.');
 }
 function searchDone(){
  if(!active||!['search','favorite'].includes(step))return;
  if(!$('query').value.trim()||!qs('#matches .saveStar')){if(step==='favorite')go('search');return}
  completeQuest(2);go(earned.includes(1)?'homeNav':'favorite');
 }
 $('query').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(searchDone,750)});
 $('goSearch').addEventListener('click',()=>setTimeout(searchDone,0));
 $('matches').addEventListener('click',e=>{if(active&&['search','favorite'].includes(step)&&e.target.closest('.saveStar'))setTimeout(()=>{if(!active)return;if(earned.includes(1)&&$('query').value.trim()){completeQuest(2);go('homeNav')}else searchDone()},0)});
 document.addEventListener('click',e=>{
  if(!active)return;
  if(step==='requestsFilter'&&e.target.closest('#requests [data-l="78"]')){filterSeen=true;setTimeout(()=>go('gardenNav'),0)}
  if(step==='wallet'&&e.target.closest('#garden [data-l="106"]')){shopSeen=true;setTimeout(()=>go('shop'),0)}
  if(step==='rankDetails'&&e.target.closest('#ranking [data-l="117"]')){rankSeen=true;setTimeout(()=>go('rankReturn'),0)}
 });
 addEventListener('hashchange',()=>{
  if(hash()==='#onboarding'){showWelcome();return}
  if(!active)return;
  const h=hash();
  if((step==='ai'||step==='catalogNav')&&h==='#catalog'){completeQuest(3);go('search');return}
  if(step==='aiHome'&&h==='#home'){go('ai');return}
  if(step==='homeNav'&&h==='#home'){go('widgets');return}
  if((step==='widgets'||step==='requestsNav')&&h==='#requests'){widgetsSeen=true;go('requestsFilter');return}
  if(step==='gardenNav'&&h==='#garden'){reconcile();return}
  if(step==='rank'&&h==='#thanks'){go('rankDetails');return}
  if((step==='rankDetails'||step==='rankReturn')&&h==='#garden'){rankSeen=true;go('wallet');return}
  if(step==='wallet'&&h==='#shop'){shopSeen=true;go('shop');return}
  if(step==='shop'&&h==='#garden'){schedule(true);return}
  // Free exploration remains available. Give a clear way to resume the tour.
  requestAnimationFrame(()=>{if(active&&!visible(steps[step].target())){pause()}else schedule(true)});
 });
 addEventListener('introGardenAction',e=>{
  if(!active)return;
  if(e.detail==='plant'&&step==='reward')go('water');
  if(e.detail==='water'&&step==='water')go('feed');
  if(e.detail==='fertilize'&&step==='feed')go('harvest');
  if(e.detail==='harvest'&&step==='harvest')go('rank');
 });
 addEventListener('gardenTasksChanged',()=>{if(active)schedule(false)});
 const observer=new MutationObserver(()=>{if(active){if(document.querySelector('dialog[open]'))hide();else schedule(false)}});
 document.querySelectorAll('dialog').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['open']}));
 function onLayout(){cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(position)}
 addEventListener('scroll',onLayout,{passive:true,capture:true});addEventListener('resize',onLayout);
 tip.querySelector('.tourClose').onclick=pause;resumeBtn.onclick=start;
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();pause()}});
 const entry=document.createElement('button');entry.className='introEntry';entry.type='button';entry.textContent='Пройти знакомство с порталом';entry.onclick=start;guide.append(entry);
 window.radishTour={start,pause};
 if(hash()==='#onboarding')showWelcome();
 else if(allHome()){let dismissed=false;try{dismissed=sessionStorage.getItem('radishWelcomeDismissed')==='1'}catch{}if(!dismissed){active=true;step='welcome';schedule(true)}}
})();
