// The demo starts one review before the milestone. Only the bean's growth is accelerated.
const gardenDemo=(()=>{
 const G=gardenNode, plot=G(122), day=86400000;
 const originals=[...plot.children];
 const svg=shapes=>'<svg aria-hidden="true" viewBox="0 0 200 200">'+shapes+'</svg>';
 const eyes='<g fill="white"><ellipse cx="93" cy="74" rx="8" ry="12"/><ellipse cx="113" cy="74" rx="8" ry="12"/></g><g fill="#304B91"><ellipse cx="96" cy="71" rx="4" ry="7"/><ellipse cx="116" cy="71" rx="4" ry="7"/></g>';
 const plants=[
 ['Редиска','<img src="task-radish.svg" alt="">'],
 ['Гусеница','<img src="task-caterpillar.svg?v=34" alt="">'],
 ['Боб','<img src="task-bean.svg" alt="">'],
 ['Гриб','<img src="task-mushroom.svg" alt="">'],
 ['Кактус','<img src="task-cactus.svg?v=54" alt="">'],
 ['Подсолнух','<img src="task-sunflower.svg?v=54" alt="">'],
 ['Цветок','<img src="task-flower.svg" alt="">']
 ];
 const seedArt=svg('<ellipse cx="100" cy="155" rx="83" ry="20" fill="#9BC94A"/><path d="M62 149C50 123 90 125 98 99C114 63 166 94 134 132Q107 157 62 149" fill="#103dda"/>');
 const sproutArt=svg('<ellipse cx="100" cy="172" rx="70" ry="13" fill="#9BC94A"/><path d="M97 127Q70 46 118 46" fill="none" stroke="#90bc17" stroke-width="12"/><path d="M92 80Q26 77 30 39Q79 28 92 80M94 61Q107 7 162 25Q158 67 94 61" fill="#b9df24"/><path d="M46 146C46 121 79 134 89 112C114 61 176 100 145 146C124 178 46 183 46 146" fill="#103dda"/><g transform="translate(22 39)">'+eyes+'</g>');
 const feedArt=svg('<path d="M49 15H151L141 48Q194 133 153 182H47Q6 142 59 48Z" fill="#DAFF97"/><path d="M55 46H145" stroke="#304B91" stroke-width="10" stroke-linecap="round"/><circle cx="100" cy="115" r="41" fill="#103dda"/><path d="M100 139V111Q72 115 73 91Q98 90 100 107Q109 85 130 91Q130 113 105 112V139Z" fill="#daff97"/>');
 const autoArt=svg('<path d="M101 9C83 44 31 94 31 124A69 69 0 0 0 169 124C169 94 114 43 101 9" fill="#103dda"/><circle cx="103" cy="122" r="45" fill="white"/><path d="M103 94V122L120 134" stroke="#304B91" stroke-width="10" stroke-linecap="round" fill="none"/>');

 G(310).style.fontSize=G(231).style.fontSize;
 G(372).innerHTML=feedArt;G(397).innerHTML=autoArt;
 for(const [n,t] of [[383,'Удобрение · 3 шт.'],[391,'30'],[406,'Автополив · 7 дней'],[414,'15']])G(n).textContent=t;
 const guideNode=n=>guide.querySelector('[data-l="'+n+'"]');
 const closeGuide=guideNode(203),enterGuide=guideNode(270);
 guideNode(271).textContent='Перейти в сад';
 enterGuide.setAttribute('aria-label','Перейти в сад');
 guide.setAttribute('aria-label','Зачем тебе Добрый сад?');
 const guideHead=document.createElement('header');
 guideHead.innerHTML='<h2>Зачем тебе Добрый сад?</h2>';
 closeGuide.removeAttribute('style');closeGuide.textContent='×';guideHead.append(closeGuide);
 enterGuide.removeAttribute('style');enterGuide.textContent='Перейти в сад';enterGuide.className='primary';
 const tutorial=document.createElement('section');tutorial.className='gardenSteps';
 tutorial.innerHTML=`
 <article><div class="stepArt" aria-hidden="true"></div>
 <h3>Проявляй себя</h3><p>Выполняй задания и получай XP.</p></article>
 <article><div class="stepArt" aria-hidden="true"></div>
 <h3>Собирай достижения</h3><p>Завершай задания и получай растения за корпоративные достижения.</p></article>
 <article><div class="stepArt" aria-hidden="true"></div>
 <h3>Выращивай свой сад</h3><p>Поливай, удобряй и собирай урожай Добриков. Обменивай их на товары в магазине.</p></article>`;
 const rule=document.createElement('p');rule.className='gardenRule';
 rule.textContent='';rule.hidden=true;
 guide.replaceChildren(guideHead,rule,tutorial,enterGuide);
 // Example profile: one previously earned task plant; achievement plants are synchronized separately.
 let originalResidents=[1];
 const rewards=[];
 let food=0,lastWater='',autoUntil=0,nextHarvest=0,dayOffset=0,waterCount=0,intro=false,pendingSeed=null,welcomeHarvest=false;
 const now=()=>Date.now()+dayOffset*day;
 const today=()=>new Date(now()).toDateString();
 const ripe=()=>now()>=nextHarvest;
 const cropValue=()=>3*(originalResidents.length+rewards.filter(p=>p.stage===3).length);
 const harvestValue=()=>cropValue()+(welcomeHarvest&&cropValue()>0?12:0);
 const playerBalance=()=>Number(demoState.dobrikBalance??1240);
 function credit(amount){
  demoState.dobrikBalance=playerBalance()+amount;
  cancelAnimationFrame(anim);paint(earned.length);
  dispatchEvent(new CustomEvent('gardenBalance',{detail:playerBalance()}))
 }
 function button(parent,text,fn,cls=''){
  const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=fn;parent.append(b);return b
 }
 function appear(node){
  if(node&&window.gsap&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   gsap.fromTo(node,{scale:.45,y:18,opacity:0},{scale:1,y:0,opacity:1,duration:.72,ease:'back.out(1.45)',clearProps:'transform,opacity'})
 }
 originals.slice(1).forEach(el=>el.style.display='none');
 const meadow=document.createElement('div');meadow.className='meadow';plot.append(meadow);
 const controls=G(205);G(206).hidden=true;G(209).hidden=true;
 const actions=document.createElement('div');actions.className='care';controls.append(actions);
 const water=button(actions,'',irrigate,'primary'),feed=button(actions,'',fertilize),collect=button(actions,'',harvest,'harvest');
 const hint=document.createElement('div');hint.className='gardenHint';hint.setAttribute('role','status');plot.append(hint);
 const rank=button(G(83),'',()=>G(277).click(),'gardenRank');
 G(83).prepend(rank);G(84).hidden=true;
 rank.setAttribute('aria-label','Рейтинг, IV квартал: 24 место из 320');
 rank.innerHTML='<span class="rankName">Рейтинг</span><span class="rankPeriod">IV квартал</span><strong>24</strong><span class="rankTotal">из 320</span><svg class="rankLink" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18L18 4M4 4H18V18"/></svg><svg class="rankSpark" viewBox="0 0 34 34"><path d="M17 0Q19 15 34 17Q19 19 17 34Q15 19 0 17Q15 15 17 0Z" fill="#DAFF97"/></svg>';
 function render(){
  meadow.replaceChildren();
  originalResidents.forEach((i,j)=>{
   const p=plants[i],b=button(meadow,'',()=>plantCard(p[0],p[1],3),'resident rewardResident resident-'+i+' adult');
   b.setAttribute('aria-label',p[0]+' · взрослое растение');b.innerHTML=p[1];
   animateResident(b,j);
  });
  rewards.forEach((p,j)=>{
   const b=button(meadow,'',()=>plantCard(p.name,p.art,p.stage),'resident rewardResident'+(p.stage===3?' resident-'+p.id+' adult':''));
   b.innerHTML=p.stage===1?seedArt:p.stage===2?sproutArt:p.art;
   b.setAttribute('aria-label',p.name+' · '+['','Семечко','Росток','Взрослое растение'][p.stage]);
   if(p.stage===3)animateResident(b,j+originalResidents.length);
  });
  meadow.style.setProperty('--resident-count',originalResidents.length+rewards.length);
  const auto=now()<autoUntil;
  water.disabled=lastWater===today()||auto;
  water.textContent=auto?'Автополив · '+Math.ceil((autoUntil-now())/day)+' дн.':water.disabled?'Полито сегодня':'Полить';
  feed.textContent=food?'Удобрить · '+food:'Удобрить';
  collect.textContent=ripe()?'Собрать урожай · +'+harvestValue():'Урожай через '+Math.ceil((nextHarvest-now())/day)+' дн.';
  collect.disabled=!ripe()||cropValue()===0;
  if(cropValue()===0)collect.textContent='Собрать урожай';
 }
 function animateResident(b,j){
  const shift=j%2?22:-22;
  const stride=14+(j%3)*5;
  b.style.setProperty('--home','0px 0px');b.style.setProperty('--visit',shift+'px -9px');b.style.setProperty('--pond',-shift+'px 4px');b.style.setProperty('--return',(j%2?-6:6)+'px -5px');
  b.style.setProperty('--lean',j%2?'-6deg':'6deg');
  b.style.setProperty('--walk-cycle',stride+'s');
  b.style.setProperty('--walk-delay',(-j*2.7-1)+'s');
 }
 function plantCard(name,art,stage){
  popup(name,'<div class="plantInfo">'+(stage===1?seedArt:stage===2?sproutArt:art)+'<h3>'+['','Семечко','Росток','Взрослое растение'][stage]+'</h3><p>'+ (stage===1?'Полей сад, чтобы появился росток.':stage===2?'Удобри растение, чтобы ускорить рост.':'Приносит 3 Добрика в неделю.')+'</p></div>');
  if(stage<3)button(content,stage===1?'Полить':'Удобрить',()=>{modal.close();stage===1?irrigate():fertilize()},'primary');
 }
 function hasPlant(id){return originalResidents.includes(id)||rewards.some(p=>p.id===id)}
 function grantAchievement(id,name,art){
  if(hasPlant(id))return;
  rewards.push({id,name,art,stage:3,waters:7});render();
 }
 function grant(id,name,art){
  if(hasPlant(id)||pendingSeed?.id===id)return;
  if(intro&&id===0){pendingSeed={id,name,art};return;}
  plant(id,name,art);
  if(id!==0){credit(5);hint.textContent='Новое растение: '+name+' · +5 Добриков';}
 }
 function plant(id,name,art){
  rewards.push({id,name,art,stage:1,waters:0});food++;
  // If the garden has already been watered today, the new seed immediately sprouts.
  if(lastWater===today()||now()<autoUntil){rewards.at(-1).stage=2;rewards.at(-1).waters=1;}
  render();appear(meadow.lastElementChild);
  dispatchEvent(new CustomEvent('introGardenAction',{detail:'plant'}));
  hint.textContent='Новое растение: '+name;
  setTimeout(()=>{if(hint.textContent==='Новое растение: '+name)hint.textContent=''},5000);
 }
 function irrigate(){
  if(lastWater===today()||now()<autoUntil)return;
  lastWater=today();waterCount++;rewards.forEach(p=>{if(p.stage===3)return;p.waters=(p.waters||0)+1;p.stage=p.waters>=7?3:2});
  render();dispatchEvent(new CustomEvent('introGardenAction',{detail:'water'}));if(waterCount>=7)completeQuest(15);else dispatchEvent(new CustomEvent('gardenTasksChanged'));
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   for(let i=0;i<24;i++){
    const drop=document.createElement('i');drop.className='rainDrop';drop.style.setProperty('--pos',8+i*3.5+'%');drop.style.animationDelay=(i%5)*.045+'s';plot.append(drop);setTimeout(()=>drop.remove(),950)
   }
  }
 }
 function fertilize(){
  const growing=rewards.filter(p=>p.stage===2);
  if(!growing.length||!food){
   popup('Удобрение','<p>'+(!growing.length?'Удобрение ускоряет рост ростков. Получи растение за задания и полей его.':'В магазине можно купить 3 удобрения за 30 Добриков.')+'</p>');
   button(content,!growing.length?'К заданиям':'В магазин',()=>{modal.close();if(!growing.length)G(217).scrollIntoView({block:'start'});else location.hash='shop'},'primary');return
  }
  if(intro){const p=growing.find(p=>p.id===0);if(p){food--;p.stage=3;render();completeQuest(16);dispatchEvent(new CustomEvent('introGardenAction',{detail:'fertilize'}));return}}
  popup('Какое растение удобрить?','<div class="flora"></div>');
  growing.forEach(p=>{
   const b=button(content.firstChild,'',()=>{
    if(!food||p.stage!==2)return;food--;p.stage=3;modal.close();render();completeQuest(16)
   });
   b.innerHTML=sproutArt+'<strong>'+p.name+'</strong><span>Использовать 1 удобрение</span>'
  })
 }
 function harvest(){
  if(!ripe()||cropValue()===0)return;
  const value=harvestValue(),bonus=welcomeHarvest;welcomeHarvest=false;nextHarvest=now()+7*day;credit(value);render();completeQuest(17);
  hint.textContent=bonus?'Первый урожай: +3 и +12 Добриков в подарок':'Урожай собран · +'+value+' Добриков';appear(G(113).parentElement);
  dispatchEvent(new CustomEvent('introGardenAction',{detail:'harvest'}));
  setTimeout(()=>{if(hint.textContent.startsWith('Урожай собран'))hint.textContent=''},5000)
 }
 function buy(i,cost){
  const active=i===1&&now()<autoUntil;
  popup(i?'Автополив · 7 дней':'Удобрение · 3 шт.','<p>'+(active?'Автополив уже включён до '+new Date(autoUntil).toLocaleDateString('ru-RU'):i?'Сад будет получать воду каждый день в течение недели.':'Подкормка ускоряет рост растения.')+'</p>');
  if(active)return;
  if(playerBalance()<cost){content.append('Недостаточно Добриков');return}
  button(content,'Купить за '+cost+' Добриков',()=>{
   if(playerBalance()<cost||i&&now()<autoUntil)return;
   credit(-cost);
   if(i){autoUntil=now()+7*day;lastWater=today();rewards.forEach(p=>{if(p.stage===1)p.stage=2});}else food+=3;
   render();modal.close();flashResult(i?'Автополив включён':'Удобрения получены')
  },'primary')
 }
 function visit(){dismiss();modal.close();demoState.directGarden=true;if(location.hash==='#garden')enterGarden();else location.hash='garden'}
 function review(){completeQuest(11)}
 function syncRank(){const n=gardenRankPosition();rank.classList.toggle('rankTriple',n>=100);rank.querySelector('strong').textContent=n;rank.setAttribute('aria-label','Рейтинг, IV квартал: '+n+' место из 320')}
 addEventListener('gardenTasksChanged',syncRank);syncRank();
 function advanceDay(){dayOffset++;render();}
 function beginIntro(){intro=true;pendingSeed=null;welcomeHarvest=true;originalResidents=[];rewards.length=0;food=0;lastWater='';autoUntil=0;nextHarvest=0;dayOffset=0;waterCount=0;hint.textContent='';demoState.dobrikBalance=0;render();credit(0)}
 function plantIntro(){if(!pendingSeed)return;const p=pendingSeed;pendingSeed=null;plant(p.id,p.name,p.art)}
 function finishIntro(){if(pendingSeed)plantIntro();intro=false;}
 function introStatus(){return {pending:!!pendingSeed,stage:rewards.find(p=>p.id===0)?.stage||0,harvested:!welcomeHarvest}}
 render();
 return {review,visit,buy,grant,grantAchievement,hasPlant,irrigate,fertilize,harvest,advanceDay,beginIntro,plantIntro,finishIntro,introStatus,waterProgress:()=>waterCount,canWater:()=>!water.disabled};
})();
