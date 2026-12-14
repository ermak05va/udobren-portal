(()=>{
const at=(id,i)=>$(id).querySelector('[data-l="'+i+'"]'),C=i=>at('chat',i),R=i=>at('requests',i),T=i=>at('thanks',i),G=i=>at('garden',i);
function click(el,fn,label){
 el.setAttribute('role','button');el.tabIndex=0;
 if(label)el.setAttribute('aria-label',label);
 el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}
}
function info(title,msg){popup(title,'<p></p>');content.firstChild.textContent=msg}
function tabs(get,ids,line,fn){
 ids.forEach((v,i)=>click(get(v),()=>{
  ids.forEach(x=>get(x).style.color=x===v?'#103dda':'#304b91');
  get(line).style.left=get(v).style.left;get(line).style.width=get(v).offsetWidth+'px';fn(i)
 }))
}
let issue=3;
const field=document.createElement('input');
field.placeholder=field.ariaLabel='Напишите сообщение';C(147).replaceChildren(field);
click(C(108),home,'Закрыть чат');
const attachment=document.createElement('input');
attachment.type='file';attachment.hidden=true;C(143).append(attachment);
const clip=C(143).querySelector('svg');
click(clip,()=>attachment.click(),'Прикрепить файл');
attachment.onchange=()=>{field.placeholder=attachment.files[0]?.name||'Напишите сообщение'};
function draftTicket(){order(issue,C(115).textContent);$('details').value=[field.value.trim(),attachment.files[0]?.name].filter(Boolean).join(' · ')}
click(C(136),draftTicket);
const thread=document.createElement('div');
thread.className='demoThread';thread.hidden=true;thread.setAttribute('role','log');thread.setAttribute('aria-label','Переписка с помощником');C(90).append(thread);
let stage='',description='',pendingButton,replyTimer;
function say(text,me=false){
 const el=document.createElement('div');el.className=me?'myLine':'botLine';el.textContent=text;
 thread.append(el);thread.scrollTop=thread.scrollHeight;return el
}
function demoMode(on){
 clearTimeout(replyTimer);stage=on?'question':'';thread.hidden=!on;thread.replaceChildren();
 [114,119,156].forEach(n=>C(n).hidden=on);
 field.placeholder='Напишите сообщение';
 C(150).setAttribute('aria-label',on?'Отправить сообщение':'Продолжить оформление');
}
function respond(text,then){
 const line=say('…');stage='typing';
 clearTimeout(replyTimer);replyTimer=setTimeout(()=>{
  line.textContent=text;then(line);thread.scrollTop=thread.scrollHeight;
 },420)
}
function confirmDemo(){
 if(stage!=='confirm')return;
 stage='done';pendingButton.remove();field.value='';
 const number=createTicket(issue,description,issue===3?'Проверить картридж и при необходимости заменить.':'Повторная печать не помогла.');
 const line=say('Заявка № '+number+' отправлена. Статус — «В работе».');
 const open=document.createElement('button');open.textContent='Мои заявки ↗';open.onclick=historyList;line.append(open);
 thread.scrollTop=thread.scrollHeight;field.placeholder='Напишите о другой проблеме';completeQuest(3)
}
function options(line,...choices){
 const group=document.createElement('div');group.className='chatChoices';
 for(const choice of choices){
  const button=document.createElement('button');button.textContent=choice;
  button.onclick=()=>takeMessage(choice);group.append(button)
 }
 line.append(group)
}
function troubleshooting(){
 respond('Проверьте, есть ли бумага в лотке и выбран ли нужный принтер в окне печати. Попробуйте напечатать одну страницу ещё раз.',line=>{
  stage='instruction';options(line,'Помогло','Не помогло')
 })
}
function offerTicket(){
 respond('Я подготовил заявку. Проверьте описание и нажмите «Подтвердить», чтобы отправить её в поддержку.',line=>{
  stage='confirm';
  const card=document.createElement('div');card.className='demoDraft';
  const title=document.createElement('strong');title.textContent=services[issue];
  const body=document.createElement('span');body.textContent=description;
  pendingButton=document.createElement('button');pendingButton.className='primary';pendingButton.textContent='Подтвердить';pendingButton.onclick=confirmDemo;
  card.append(title,body,pendingButton);line.append(card);field.placeholder='Подтвердите или отмените заявку'
 })
}
function takeMessage(text){
 const plain=text.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
 if(stage==='typing')return;
 if(stage==='done'){field.value='';$('q').value=text;$('ask').requestSubmit();return}
 field.value='';thread.querySelectorAll('.chatChoices').forEach(el=>el.remove());say(text,true);
 if(stage==='clarify'){
  description+=' · '+text;troubleshooting();return
 }
 if(stage==='instruction'){
  if(/^(помогло|все работает|заработал|да$|получилось)/.test(plain)){
   stage='done';say('Отлично! Тогда заявку создавать не будем.');completeQuest(3);return
  }
  offerTicket();return
 }
 if(stage==='confirm'){
  if(/^(да|ага|ок|хорошо|верно|подтверждаю|отправляй|отправить|давай|согласен|согласна|все верно)( |$)/.test(plain)&&!/(не |нет|отмен)/.test(plain))return confirmDemo();
  if(/^(нет|отмен|не отправ|стоп)/.test(plain)){pendingButton.remove();stage='done';say('Хорошо, заявку не отправляю.');return}
  if(!/принтер|печат|шум|картридж/.test(plain)){say('Отправить заявку? Напишите «да» или «нет».');return}
  pendingButton.remove()
 }
 if(!/принтер|печат|шум|картридж|тонер|краск/.test(plain)){
  respond('Что случилось?',()=>{stage='describe'});return
 }
 description=text;issue=/картридж|тонер|краск/.test(plain)?3:5;
 if(issue===3){offerTicket();return}
 if(/шум|гудит/.test(plain)){troubleshooting();return}
 respond('Что происходит, когда вы отправляете документ на печать?',line=>{
  stage='clarify';options(line,'Принтер шумит','Нет реакции')
 })
}
function send(){
 const text=field.value.trim();
 if(text){if(stage)takeMessage(text);else draftTicket()}
 field.focus()
}

field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send()}};
click(C(150),send,'Продолжить оформление');
$('ask').onsubmit=e=>{
 e.preventDefault();let d=$('q').value.trim();if(!d)return;
 const demo=/помог|помощ|спаси|привет|^а{2,}|шум|принтер|печат|картридж|тонер|краск/i.test(d);
 demoMode(demo);
 if(demo){
  dismiss();field.value='';attachment.value='';$('q').value='';location.hash='chat';
  takeMessage(d);requestAnimationFrame(()=>{field.focus({preventScroll:true});field.scrollIntoView({block:'nearest'})});return
 }
 issue=/картридж|тонер|краск/i.test(d)?3:/принтер|печат/i.test(d)?5:/авто|машин/i.test(d)?0:/вод[ауые]|кулер/i.test(d)?1:/доступ/i.test(d)?2:8;
 attachment.value='';attachment.onchange();completeQuest(3);C(115).textContent=d;field.value='';
 C(120).textContent=issue===3?'Оформим заявку на замену картриджа':issue===5?'Сначала проверим принтер':'Помогу оформить заявку';
 C(123).textContent=issue===5?'Проверьте бумагу и выбранный принтер.':issue===3?'Где стоит принтер и какая у него модель?':'Какие детали добавить к обращению?';
 C(126).textContent=issue===5?'Если это не помогло, укажите модель и кабинет.':issue===3?'Название модели обычно указано на корпусе.':'Проверьте описание перед отправкой.';
 C(130).textContent=services[issue];C(133).textContent=[3,5].includes(issue)?'Моё рабочее место / Принтеры и МФУ':'Каталог услуг';
 location.hash='chat';requestAnimationFrame(()=>{
 let h=Math.max(74,C(115).offsetHeight+48);C(114).style.height=h+'px';C(114).style.top=224-h+'px'
 })
};
let rows=[];
const base=[107,129,151,173,195].map((x,i)=>[R(x),[1,3,4,2,4][i]]);
function filter(i){
 let count=0;rows.forEach(([el,s])=>{el.hidden=!!i&&s!==i;if(!el.hidden)el.style.top=69+105*count+++'px'});
}
tabs(R,[75,78,81,84,87,90],93,filter);
function requests(){
 R(94).querySelectorAll('.created').forEach(el=>el.remove());
 const added=state.tickets.slice(0,-3);
 rows=added.map(([i,s,d,details,date],j)=>{
 const el=R(107).cloneNode(true);el.className='created';
 const set=(n,t)=>el.querySelector('[data-l="'+n+'"]').textContent=t;
 set(109,services[i]);set(112,'№ '+(25450040+added.length-j));set(115,date||'—');
 R(94).insertBefore(el,base[0][0]);click(el,()=>ticketDetails(services[i],'№ '+(25450040+added.length-j),date||'—','В работе',[d,details].filter(Boolean).join(' · ')));return [el,1]
 }).concat(base);
 R(75).textContent='Все '+rows.length;R(78).textContent='В работе '+(added.length+1);R(75).click()
}
const ratings=new Map();
function ticketDetails(title,number,date,status,details=''){
 const finished=status==='Готово';
 const history=['Заявка подана',status];
 popup(title,'<p class="ticketMeta"></p><p class="ticketDesc"></p><h3>История статусов</h3><ol class="timeline"></ol><div id="review"></div>');
 content.querySelector('.ticketMeta').textContent=number+' · '+date;
 content.querySelector('.ticketDesc').textContent=details;
 for(const step of history){
  const item=document.createElement('li');item.textContent=step;content.querySelector('.timeline').append(item)
 }
 const review=$('review');
 if(finished){
  if(ratings.has(number))review.textContent='Ваша оценка — '+ratings.get(number)+' из 5';
  else{
   review.innerHTML='<h3>Как выполнили заявку?</h3><div class="scores"></div>';
   for(let score=1;score<=5;score++){
    const b=document.createElement('button');b.textContent=score;b.setAttribute('aria-label','Оценить на '+score+' из 5');
    b.onclick=()=>{
     if(ratings.has(number))return;
     ratings.set(number,score);demoState.ratingXP=(demoState.ratingXP||0)+30;
     demoState.dobrikBalance=Number(demoState.dobrikBalance??1240)+6;
     review.innerHTML='<p>Спасибо за оценку! '+score+' из 5 · +30 XP · +6 Добриков</p><button class="primary">В Добрый сад ↗</button>';
     review.querySelector('button').onclick=goGarden;
     if(!earned.includes(0))completeQuest(0);else dismiss()
    };
    review.querySelector('.scores').append(b)
   }
  }
 }
 if(!finished||ratings.has(number))completeQuest(0);
 else modal.addEventListener('close',()=>{if(!ratings.has(number)&&location.hash==='#requests')completeQuest(0)},{once:true})
}
base.forEach(([el])=>click(el,()=>ticketDetails(...[...el.children].slice(1,5).map(x=>x.textContent.trim()))));
click(R(69),()=>catalog());
const feed=[108,152,200].map(T);
const notes=JSON.parse(demoState.notesPortal||'[]');

let nextTab=76;
const F=i=>at('compose',i),L=i=>at('ranking',i),P=i=>at('pending',i);
function ranking(){
 if(location.hash==='#thanks'){T(85).click();findMe()}
 else {nextTab=85;location.hash='thanks'}
}
function showFeed(i){
 $('ranking').hidden=i!==3;$('pending').hidden=i!==2;
 [107,269,289].forEach(n=>T(n).hidden=i>=2);
 if(i===3){search.value='';filterRank();return}
 if(i===2){renderPending();return}
 feed.forEach((el,j)=>{el.hidden=i===1&&j!==0;el.style.top=8+j*196+'px'});
 T(107).scrollTop=0
}
tabs(T,[76,79,82,85],91,showFeed);
function thank(){location.hash='compose'}
function control(el,id,label,value,options){
 const input=document.createElement(options?'select':id==='why'?'textarea':'input');
 input.autocomplete="off";input.id=id;input.setAttribute('aria-label',label);
 if(options)for(const option of options)input.add(new Option(option,option));
 input.value=value;el.replaceChildren(input);return input
}
const who=control(F(77),'who','Кому','Мария Т.',['Мария Т.','Анна П.','Олег М.','Алексей С.','Елена К.','Вера В.','Павел Ю.']);
const reason=control(F(89),'reason','За что','Помощь в проекте',['Помощь в проекте','Поддержка коллег','Улучшение процесса']);
const why=control(F(101),'why','Описание вклада',F(101).textContent+' '+F(104).textContent);
F(104).hidden=true;why.maxLength=155;why.required=true;
who.onchange=()=>{F(125).textContent='Иван → '+who.value.split(' ')[0];why.value='';why.focus()};
click(F(67),()=>location.hash='thanks');
const cards=[152,179,207,255],original=F(128).innerHTML;
let selected=0;
function selectCard(i){
 selected=i;
 cards.forEach((n,j)=>F(n).setAttribute('aria-pressed',j===i));
 F(118).hidden=i===3;
 if(i<3){
 F(118).style.background=['#daff97','#ffc27b','#dfccff'][i];
 F(128).innerHTML=i?F(cards[i]).querySelector('svg').outerHTML:original;
 }
}
cards.forEach((n,i)=>click(F(n),()=>selectCard(i),i===3?'Без открытки':'Открытка '+(i+1)));selectCard(0);
click(F(108),()=>{
 if(!why.value.trim()){why.value='';why.reportValidity();return}
 notes.unshift([who.value,why.value.trim(),reason.value,selected]);
 demoState.notesPortal=JSON.stringify(notes);nextTab=82;location.hash='thanks'
});
const template=P(110).cloneNode(true);
function renderPending(){
 $('pending').querySelectorAll('.extra').forEach(el=>el.remove());
 const list=notes.length?notes:[['Мария Т.',P(122).textContent,'Помощь в проекте',0]];
 list.forEach(([name,msg,reason,card],i)=>{
 const node=i?template.cloneNode(true):P(110);
 if(i){node.className='extra';node.style.top=482+i*284+'px';$('pending').append(node)}
 const set=(n,t)=>node.querySelector('[data-l="'+n+'"]').textContent=t;
 set(112,name.split(' ').map(t=>t[0]).join(''));set(116,name);set(119,reason||'Благодарность');set(122,msg);
 if(!i){P(129).hidden=card===3;P(129).style.background=['#daff97','#ffc27b','#dfccff'][card??0];P(130).innerHTML=card===1||card===2?F(cards[card]).querySelector('svg').outerHTML:F(152).querySelector('svg').outerHTML}
 });
}
const search=control(L(97),'rankSearch','Найти сотрудника','');search.placeholder='Найти сотрудника';
const leaders=[132,154,176,198,220].map(L),mine=L(132).cloneNode(true);
mine.querySelector('[data-l="134"]').textContent='24';mine.querySelector('[data-l="138"]').textContent='ИИ';mine.querySelector('[data-l="142"]').textContent='Иван И.';mine.querySelector('[data-l="145"]').textContent='640';mine.style.background='#daff97';L(122).append(mine);
function filterRank(){
 const q=search.value.toLowerCase().trim();let count=0;
 [...leaders,mine].forEach((el,i)=>{
 const name=el.querySelector('[data-l="'+(i===5?142:142+i*22)+'"]').textContent;
 el.hidden=q?!name.toLowerCase().includes(q):i===5;
 if(!el.hidden)el.style.top=66+79*count+++'px'
 });
 L(242).textContent=q?(count?'Найдено: '+count:'Сотрудник не найден'):'1–5 из 320';
}
function findMe(){search.value='Иван И.';filterRank()}
search.oninput=filterRank;click(L(117),findMe);
L(245).hidden=true;
click(T(70),thank);click(T(312),thank);click(T(269),ranking);
let balance=Number(demoState.dobrikBalance??1240)+20*JSON.parse(demoState.quests||'[]').length,group=0,available=false;
const products=[371,396,419,449],prices=[150,300,1500,500];
function shop(){
 [113,340].forEach(n=>G(n).textContent=balance.toLocaleString('ru-RU')+' Добриков');
 products.forEach((n,i)=>{G(n).hidden=!!group&&group!==(i<2?1:2)||available&&prices[i]>balance});
 G(444).textContent='Не хватает '+(1500-balance);
 [346,351,356].forEach((n,i)=>{G(n).style.background=i===group?'#103dda':'white';G(n+1).style.color=i===group?'white':'#304b91'});
 G(362).style.background=available?'#103dda':'#617691';G(363).style.marginLeft=available?'auto':'0'
}
[346,351,356].forEach((n,i)=>click(G(n),()=>{group=i;shop()}));
click(G(361),()=>{available=!available;shop()});
products.forEach((n,i)=>click(G(n),()=>{
 if(i===3){location.hash='mug';return}
 let price=prices[i],name=G([383,406,433,463][i]).textContent;
 if(price>balance){
  popup(name,'<p>Не хватает '+(price-balance)+' Добриков</p><button class="primary" id="affordable">Показать доступные товары</button>');
  $('affordable').onclick=()=>{modal.close();group=0;available=true;shop();G(332).scrollIntoView({block:'start'})};return
 }
 popup(name,'<p>'+price+' Добриков</p><button class="primary" id="buy">Подтвердить обмен</button>');
 $('buy').onclick=()=>{balance-=price;demoState.dobrikBalance=balance-20*JSON.parse(demoState.quests||"[]").length;shop();info(name,'Демообмен выполнен. Осталось '+balance+' Добриков.')}
}));
click(G(76),()=>guideOpen());
addEventListener('gardenBalance',e=>{balance=e.detail;shop()});
click(G(209),()=>{G(351).click();G(332).scrollIntoView()});
click(G(113).parentElement,()=>G(332).scrollIntoView());
click(G(223),()=>questList());
click(G(250),()=>location.hash='requests');click(G(277),ranking);click(G(302),()=>location.hash='thanks');shop();
const mugPrice=prices[3];
const formatCoins=value=>value.toLocaleString('ru-RU')+' Добриков';
const backToShop=()=>location.hash='shop';
click(at('mug',66),backToShop);
click(at('checkout',67),backToShop);
function syncPrice(){
 balance=Number(demoState.dobrikBalance??1240)+20*JSON.parse(demoState.quests||'[]').length;
 const after=balance-mugPrice;
 const label=after>=0?formatCoins(after):'Не хватает '+formatCoins(-after);
 at('mug',103).textContent=at('checkout',107).textContent=label;
 return after>=0
}
function enough(){
 if(syncPrice())return true;
 info('Недостаточно Добриков','Для заказа кружки не хватает '+formatCoins(mugPrice-balance)+'.');
 return false
}
click(at('mug',106),()=>{if(enough())location.hash='checkout'});
let submitted=false;
click(at('checkout',111),()=>{
 if(submitted||location.hash!=='#checkout'||!enough())return;
 submitted=true;
 demoState.dobrikBalance=Number(demoState.dobrikBalance??1240)-mugPrice;
 syncPrice();shop();
 location.replace('#shop');
 popup('Заказ принят','<p>Кружка с редиской · 1 шт.<br>Получатель — Иван И.<br>Получение в офисе.</p><p>Списано 500 Добриков. Осталось '+formatCoins(balance)+'.</p><button id="orderDone" class="primary">Вернуться в магазин</button>');
 $('orderDone').onclick=()=>modal.close()
});
function resize(){document.querySelectorAll('.frame').forEach(el=>el.style.zoom=el.parentElement.clientWidth/1440)}
function view(){
 let id=location.hash.slice(1),index=['home','catalog','requests','thanks','garden'].indexOf(id);
 const store=id==='shop';
 if(store){id='garden';index=4;group=0;available=false;syncPrice();shop()}
 if(id==='mug'||id==='checkout'){index=4;syncPrice();submitted=false}
 document.querySelectorAll('.frame').forEach(el=>el.hidden=el.id!==id);
 if((store||id==='mug'||id==='checkout')&&typeof dismiss==='function')dismiss();
 if(store)requestAnimationFrame(()=>G(332).scrollIntoView({block:'start'}));
 document.querySelector('.hero').hidden=id==='chat';if(id==='compose'){index=3}
 if(index>=2)mainPage.hidden=true;
 nav.forEach((el,j)=>el.classList.toggle('primary',j===(id==='favorites'?1:Math.max(index,0))));
 document.title='уДОБРен • '+[...nav].find(el=>el.classList.contains('primary')).textContent;
 resize();if(index===2)requests();if(id==='thanks'){T(nextTab).click();nextTab=76}
}
addEventListener('resize',resize);addEventListener('hashchange',view);view()
})();
