const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=require('path').resolve(__dirname,'..')+'/';
const source=fs.readFileSync(root+'onboarding.js','utf8');
const questsSource=fs.readFileSync(root+'rewards.js','utf8');
const groups=fs.readFileSync(root+'garden-tasks.js','utf8').match(/name:'Редиска'.*?ids:\[([^\]]+)\]/)[1].split(',').map(Number);
const completeSource=questsSource.slice(questsSource.indexOf('function completeQuest('),questsSource.indexOf('function saveLayout('));
const catalogSource=fs.readFileSync(root+'catalog.js','utf8');
const toggleSource=catalogSource.slice(catalogSource.indexOf('function toggleFav('),catalogSource.indexOf('query.oninput='));
function run(w,h){
 let events={},docEvents={},q=[],timerId=0,timers=new Map(),clock=0,stamp=0,hash='#home',popups=[],done=false,scrollCalls=[],inlineInsertions=0;
 const classList={add(){},remove(){},toggle(){}};
 class El{
  constructor(name=''){this.name=name;this.hidden=false;this.dataset={};this.style={removeProperty(k){delete this[k]},setProperty(k,v){this[k]=v}};this.classList=classList;this.children=[];this.attrs={};this.textContent='';this.value='';this.parentElement=null;this.listeners={};this.open=false}
  querySelector(sel){return lookup(this.name+' '+sel)}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
  emit(type){for(const fn of this.listeners[type]||[])fn({target:this})}
  append(...els){for(const e of els){if(e instanceof El){e.parentElement=this;this.children.push(e)}}}
  after(e){e.parentElement=this.parentElement}
  before(e){inlineInsertions++;e.parentElement=this.parentElement}
  setAttribute(k,v){this.attrs[k]=v}
  getAttribute(k){return this.attrs[k]??null}
  closest(sel){if(sel===this.name)return this;if(this.name==='favorite'&&sel==='.saveStar')return this;return sel==='.lookup'?lookup('lookup'):null}
  close(){this.open=false}
  scrollIntoView(opts){scrollCalls.push({name:this.name,opts})}
  get offsetWidth(){return Math.min(w-24,Number.parseFloat(this.style.width)||((this.className||'').includes('tourHasDiagram')?520:326))}
  get offsetHeight(){return this.name==='aside'?Math.min(Number.parseFloat(this.style.maxHeight)||450,190):44}
  get scrollHeight(){return this.offsetHeight}
  get clientHeight(){return this.offsetHeight}
  getBoundingClientRect(){const isNav=this.name.startsWith('nav');let left=isNav?Math.max(4,w-135):Math.min(80,w-100),top=isNav?8:150,width=isNav?120:Math.min(w-24,240),height=isNav?42:60;return {left,top,width,height,right:left+width,bottom:top+height}}
 }
 let map=new Map();
 function lookup(sel){if(!map.has(sel)){let e=new El(sel);e.parentElement=body;map.set(sel,e)}return map.get(sel)}
 const body=new El('body'),nav=Array.from({length:5},(_,i)=>new El('nav'+i));
 nav.forEach(e=>e.parentElement=body);
 const query=lookup('query'),ranking=lookup('#ranking');ranking.hidden=true;
 const modal=lookup('modal'),guide=lookup('guide');let hasResults=false;let star=lookup('favorite');star.attrs['aria-pressed']='false';
 const document={body,createElement:n=>new El(n),querySelector(sel){if(sel==='dialog[open]')return null;if(sel.includes('#matches .saveStar'))return hasResults?star:null;return lookup(sel)},querySelectorAll:()=>[lookup('main')],addEventListener(t,fn){(docEvents[t]??=[]).push(fn)}};
 function emit(t,detail){for(const fn of [...(events[t]||[])])fn({detail})}
 function click(name){let target=lookup(name);target.closest=s=>s===name?target:null;for(const fn of docEvents.click||[])fn({target});flush()}
 function flush(){let count=0;while(q.length&&count++<1000){const f=q.shift();clock+=20;f(clock)}assert(count<1000,'animation loop')}
 function timeout(fn,ms){let id=++timerId;timers.set(id,fn);if(ms<=300){q.push(()=>{if(timers.has(id)){timers.delete(id);fn()}})}return id}
 let st={pending:false,stage:0,harvested:false},balance=0;
 const earned=[],demoState={},state={fav:[3]},services=['a','b','c','Замена картриджа'];const ctx={
  window:null,document,nav,guide,modal,location:{get hash(){return hash},set hash(v){const next='#'+v.replace(/^#/,'');if(next===hash)return;hash=next;ranking.hidden=next!=='#thanks';if(next==='#requests')ctx.completeQuest(0);if(next==='#garden')ctx.completeQuest(6);emit('hashchange')}},
  gardenNode:n=>lookup('G'+n),$:(id)=>lookup(id),earned,quests:Array.from({length:24},()=>['task','done']),demoState,state,services,
  gardenDemo:{beginIntro(){st={pending:false,stage:0,harvested:false};balance=0},introStatus:()=>({...st}),finishIntro(){done=true}},
  startIntroProgress(){earned.splice(0);demoState.quests='[]';emit('gardenTasksChanged','reset')},
  draw(){},renderCatalog(){star.attrs['aria-pressed']=String(state.fav.includes(3))},updateStars(){},flashResult(...v){popups.push(v)},updateBell(){},paint(){},anim:0,
  addEventListener(t,fn){(events[t]??=[]).push(fn)},dispatchEvent(e){emit(e.type,e.detail)},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts.detail}},
  MutationObserver:class{observe(){}},getComputedStyle(){return {borderTopLeftRadius:'12px',borderTopRightRadius:'12px',borderBottomLeftRadius:'12px',borderBottomRightRadius:'12px'}},
  requestAnimationFrame(fn){q.push(fn);return ++stamp},cancelAnimationFrame(){},setTimeout:timeout,clearTimeout:i=>timers.delete(i),performance:{now:()=>clock},innerWidth:w,innerHeight:h,
  sessionStorage:{setItem(){},getItem(){return null}},scrollTo(){},scrollBy(opts){scrollCalls.push({name:'window',opts})}
 };ctx.window=ctx;
 vm.createContext(ctx);vm.runInContext(completeSource+'\n'+toggleSource,ctx);
 // Model the reward grant listener's exact all-five-IDs condition.
 ctx.addEventListener('gardenTasksChanged',()=>{if(groups.every(id=>earned.includes(id))&&!st.stage&&!st.pending)st.pending=true});
 vm.runInContext(source,ctx);flush();
 const title=()=>lookup('aside h2').textContent, button=()=>lookup('aside .tourNext'), next=()=>{assert.equal(typeof button().onclick,'function',title());button().onclick();flush()},expect=t=>{
  assert.equal(title(),t);
  const tip=body.children.find(el=>el.id==='radishTour'),ring=body.children.find(el=>el.id==='tourSpotlight');
  assert(!tip.hidden,'tip visible: '+t);
  if(!ring.hidden){
   const b={x:parseFloat(tip.style.left),y:parseFloat(tip.style.top),w:tip.offsetWidth,h:tip.offsetHeight};
   const a={x:parseFloat(ring.style.left),y:parseFloat(ring.style.top),w:parseFloat(ring.style.width),h:parseFloat(ring.style.height)};
   assert(b.x+b.w<=a.x||b.x>=a.x+a.w||b.y+b.h<=a.y||b.y>=a.y+a.h,'tip overlaps target: '+t);
  }
  assert.equal(tip.parentElement,body);
 };
 expect('Привет! Я Редиска');next();expect('Твой ИИ-помощник');next();expect('Всё важное под рукой');next();expect('Поиск понимает смысл');
 assert.equal(lookup('aside p').textContent,'Введи «краска» в поиске.');query.value='краска';hasResults=true;query.emit('input');flush();expect('Сохрани нужное');
 ctx.radishTour.pause();ctx.radishTour.start();flush();expect('Сохрани нужное');
 ctx.toggleFav(3);flush();expect('Твои заявки');assert.equal(hash,'#catalog');assert.equal(lookup('aside .tourNotice span').textContent,'Теперь замена картриджа доступна на главной.');assert.equal(popups.length,0);
 ctx.location.hash='requests';flush();expect('Следи за заявками');next();expect('Активность приносит награды!');assert.deepEqual([...earned].sort(),[...groups].sort());assert(st.pending);
 const scrollsBeforePlant=scrollCalls.length;st.pending=false;st.stage=1;emit('introGardenAction','plant');emit('gardenTasksChanged');flush();expect('Полей меня!');assert(scrollCalls.slice(scrollsBeforePlant).some(c=>c.name==='window'&&c.opts.top<0),'plant scrolls up');assert.equal(lookup('aside p').textContent,'Поливай растения каждый день — это бесплатно!');
 st.stage=2;emit('introGardenAction','water');flush();expect('Ускорим рост?');
 st.stage=3;ctx.completeQuest(16);emit('introGardenAction','fertilize');flush();expect('Первый урожай!');
 st.harvested=true;balance=15;ctx.completeQuest(17);emit('introGardenAction','harvest');flush();expect('Твоя активность заметна');assert.equal(lookup('aside .tourNotice strong').textContent,'+15 Добриков');
 ctx.location.hash='thanks';flush();expect('Найди себя');click('#ranking [data-l="117"]');expect('Замечай вклад других');next();expect('Твои первые Добрики!');
 click('#garden [data-l="106"]');expect('Награждай себя');next();expect('Теперь у тебя свой сад!');assert(lookup('aside .tourDiagram').innerHTML.includes('tourFinalCoins'));assert(lookup('aside .tourDiagram').innerHTML.includes('M13 2Q14 12 24 13'));assert.equal(inlineInsertions,0,'no onboarding inserts into the content flow');assert(body.children.some(el=>el.name==='aside'&&el.parentElement===body),'fixed tip stays at body');next();
 assert(done);assert.equal(hash,'#garden');assert.equal(balance,15);assert.equal(popups.at(-1)[0],'Знакомство завершено! Продолжай выполнять задания и развивать сад.');
 // Non-tour favorite continues using the normal notification.
 ctx.toggleFav(3);assert.equal(popups.at(-1)[0],'Удалено из избранного');
 console.log('PASS mocked flow',w,h,'5 required tasks, actual favorite hook, pause/resume, rank + optional thanks, final; economics events simulated');
}
run(1440,900);run(390,844);
