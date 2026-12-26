/* Shared, illustrative relationship graph. All names and statistics are demo data. */
const socialPeople=[['Иван И.','ИТ',400,210],['Анна П.','ИТ',220,85],['Олег М.','ИТ',180,305],['Мария Т.','HR',580,75],['Вера В.','HR',620,300],['Алексей С.','Производство',375,55],['Елена К.','Производство',415,360],['Павел Ю.','ИТ',110,190]];
const socialEdges=[[0,1,5],[0,2,3],[0,3,3],[0,4,2],[0,5,4],[0,6,2],[0,7,2],[1,2,2],[1,7,2],[3,4,4],[5,6,1],[2,6,1],[5,3,2]];
function socialGraph(mini=false,team=false){
 const people=team?socialPeople.map((p,i)=>[p[0],p[1],p[2],p[3]]):socialPeople;
 const colors={'ИТ':'#E1EBFF','HR':'#DAFF97','Производство':'#FFC27B'};
 let edges=socialEdges.filter(([a,b])=>team||a===0);
 return '<svg class="socialGraph" viewBox="0 0 800 425" role="img" aria-label="Демонстрационная карта связей с коллегами" xmlns="http://www.w3.org/2000/svg">'+edges.map(([a,b,w])=>'<line x1="'+people[a][2]+'" y1="'+people[a][3]+'" x2="'+people[b][2]+'" y2="'+people[b][3]+'" stroke="'+(a===0?'#99BE59':'#B3C5E7')+'" stroke-width="'+(2+w*1.1)+'" stroke-linecap="round"/>').join('')+people.map(([name,dep,x,y],i)=>'<g><circle cx="'+x+'" cy="'+y+'" r="'+(i===0?37:30)+'" fill="'+(i===0?'#103DDA':colors[dep])+'" stroke="white" stroke-width="4"/><text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" fill="'+(i===0?'white':'#304B91')+'" font-size="21" font-weight="600">'+(i===0?'ИИ':name.split(' ').map(s=>s[0]).join(''))+'</text>'+(!mini?'<text x="'+x+'" y="'+(y+53)+'" text-anchor="middle" fill="#304B91" font-size="19" font-weight="500">'+name+'</text>':'')+'</g>').join('')+'</svg>'
}
function openSocialMap(){if(location.hash==='#thanks')window.socialTab?.('map');else{window.socialTarget='map';location.hash='thanks'}}
function socialWidget(){return '<button class="socialWidget" type="button" onclick="openSocialMap()"><span class="socialWidgetTitle">Грибница связей <span aria-hidden="true">↗</span></span>'+socialGraph(true)+'<span class="socialWidgetFoot">Мои связи с коллегами</span></button>'}
function socialMapPanel(){
 const panel=document.createElement('section');panel.className='socialMapPanel';panel.id='socialMapPanel';panel.hidden=true;
 panel.innerHTML='<div class="mapTop"><div class="mapRole"><button type="button" aria-pressed="true" data-role="person">Мои связи</button><button type="button" aria-pressed="false" data-role="manager">Моя команда</button></div><label class="mapDemo">Демонстрация роли <select aria-label="Роль в прототипе"><option value="employee">Сотрудник</option><option value="manager">Руководитель</option></select></label></div><div class="mapMetrics"></div><div class="mapLayout"><article class="mapCanvas"><div class="mapCanvasHead"><h2>Мои связи</h2><span>IV квартал</span></div><div class="mapDrawing"></div><div class="mapLegend"><span><i style="background:#E1EBFF"></i>ИТ</span><span><i style="background:#DAFF97"></i>HR</span><span><i style="background:#FFC27B"></i>Производство</span></div></article><aside class="mapAside"></aside></div>';
 let role='employee',team=false;
 const select=panel.querySelector('select'),manager=panel.querySelector('[data-role=manager]');
 function render(){
  manager.hidden=role!=='manager';
  panel.querySelectorAll('[data-role]').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.role==='manager')===team)));
  panel.querySelector('.mapCanvasHead h2').textContent=team?'Связи подразделения':'Мои связи';
  panel.querySelector('.mapMetrics').innerHTML=(team?[['128','Отправлено'],['94','Получено'],['78%','Получили благодарность']]:[['7','Коллег'],['12','Отправлено'],['18','Получено']]).map(([n,t])=>'<article><strong>'+n+'</strong><span>'+t+'</span></article>').join('');
  panel.querySelector('.mapDrawing').innerHTML=socialGraph(false,team);
  panel.querySelector('.mapAside').innerHTML=team?'<h3>Моя команда</h3><span class="mapDept">ИТ · IV квартал</span><p>Благодарности по направлениям</p>'+[['ИТ',72],['HR',32],['Производство',24]].map(([n,v])=>'<div class="mapBar"><span>'+n+'</span><b>'+v+'</b><i style="--value:'+v+'%"></i></div>').join('')+'<p class="mapNote">Данные показывают признание, а не оценку эффективности сотрудников.</p>':'<h3>Чаще взаимодействую</h3>'+[['АП','Анна П.','5 благодарностей'],['АС','Алексей С.','4 благодарности'],['МТ','Мария Т.','3 благодарности']].map(([initial,name,desc])=>'<div class="mapPerson"><span class="mapAvatar">'+initial+'</span><div><strong>'+name+'</strong><small>'+desc+'</small></div></div>').join('')+'<p class="mapNote">Линии показывают обмен благодарностями. Чем толще линия, тем больше благодарностей.</p>';
 }
 select.onchange=()=>{role=select.value;team=role==='manager';render()};
 panel.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{team=b.dataset.role==='manager';render()});
 render();return panel
}
