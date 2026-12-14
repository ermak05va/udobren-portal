const page=$('catalogPage'),mainPage=document.querySelector('main'),nav=document.querySelectorAll('.links button'),query=$('query');
const cats=['Моё рабочее место','Доступы','Учётные записи','Кадровый сервис','Финансы','Ещё'];
const topics=['Рабочее место','Телефония','Интернет','Принтеры и МФУ','Программы','Электронная почта','Сетевые папки'];
const byTopic=[[2],[],[],[3,4,5,6,7],[],[],[]];
const tags=['авто машина автомобиль транспорт такси','вода бутыль кулер','пароль доступ рабочее место удаленный вход','краска тонер картридж принтер мфу','установка принтер мфу','не печатает поломка принтер мфу','сканер сканирование принтер мфу','бумага расходники принтер мфу'];
let category=0,topic=3,favoritesOnly=false,timer;
const icon=(d,size=24,on=false)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const star=(on,size=26)=>icon('M12 2.5L15 8.5L21.6 9.4L16.8 14.1L18 20.7L12 17.6L6 20.7L7.2 14.1L2.4 9.4L9 8.5Z',size,on),arrow=icon('M9 5L16 12L9 19',23);
function home(){location.hash='home';route()}
function catalog(only=false){let hash=only?'#favorites':'#catalog';if(location.hash===hash)route();else location.hash=hash}
function route(){
let active=['#catalog','#favorites'].includes(location.hash);
page.hidden=!active;mainPage.hidden=active;
nav[0].classList.toggle('primary',!active);nav[1].classList.toggle('primary',active);
favoritesOnly=location.hash==='#favorites';query.value='';category=0;topic=3;
$('feedback').hidden=true;if(active)renderCatalog();window.scrollTo(0,0)
}
function choose(c,t=3){category=c;topic=t;query.value='';favoritesOnly=false;history.replaceState(null,'','#catalog');renderCatalog()}
function renderCatalog(){
let q=query.value.trim().toLowerCase().replaceAll('ё','е');
$('savedOnly').innerHTML=star(favoritesOnly,28)+'Избранное';
$('savedOnly').setAttribute('aria-pressed',favoritesOnly);
$('categories').innerHTML=cats.map((c,i)=>'<button aria-pressed="'+(!favoritesOnly&&!q&&category===i)+'" onclick="choose('+i+')">'+c+(i===5?icon('M6 9L12 15L18 9',22):'')+'</button>').join('');
$('subjects').innerHTML=topics.map((t,i)=>'<button aria-pressed="'+(topic===i)+'" onclick="choose(0,'+i+')">'+t+(topic===i?arrow:'')+'</button>').join('');
$('subjects').hidden=!!q||favoritesOnly||category!==0;
let list=favoritesOnly?state.fav:q?tags.map((_,i)=>i):category===0?byTopic[topic]:category===1?[2]:category===5?[0,1]:[];
if(q){let terms=q.split(/[^а-яa-z0-9]+/).filter(t=>t.length>2&&!['мне','нужен','нужна','надо','хочу','для','как','нужно'].includes(t));if(!terms.length)terms=[q];
list=list.map(i=>[i,terms.filter(t=>(services[i]+' '+tags[i]).toLowerCase().includes(t.slice(0,5))).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
$('groupName').textContent=q?'Результаты поиска':favoritesOnly?'Избранное':category?cats[category]:topics[topic];
$('amount').textContent=list.length+' '+(list.length===1?'услуга':list.length>1&&list.length<5?'услуги':'услуг');
$('matches').innerHTML=list.map(i=>'<div class="service"><button class="saveStar" aria-label="Избранное — '+services[i]+'" aria-pressed="'+state.fav.includes(i)+'" onclick="toggleFav('+i+')">'+star(state.fav.includes(i))+'</button><button class="openService" onclick="order('+i+')">'+services[i]+arrow+'</button></div>').join('')||
(favoritesOnly?'<p>В избранном пока нет подходящих услуг.</p><button onclick="catalog()">Все услуги</button>':'<p>Подходящих услуг пока нет.</p><button class="primary" onclick="order(8,query.value||$(\'groupName\').textContent)">Описать задачу</button>')
}
function toggleFav(i){
let old=state.fav,was=old.includes(i);state.fav=was?old.filter(v=>v!==i):[...old,i];draw();renderCatalog();
if(!was)completeQuest(1);else dismiss();let box=$('feedback');box.hidden=false;box.innerHTML=(was?'Удалено из избранного':'Добавлено в избранное')+' <button>Отменить</button>';box.querySelector('button').onclick=()=>{state.fav=old;draw();renderCatalog();box.hidden=true};clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,4500)
}
query.oninput=renderCatalog;
$('goSearch').onclick=()=>{renderCatalog();query.focus()};
query.onkeydown=e=>{if(e.key==='Enter')$('goSearch').click()};
$('askAI').onclick=()=>{if(query.value.trim()){$('q').value=query.value;$('ask').requestSubmit()}else{home();$('q').focus()}};
window.addEventListener('hashchange',route);route();
