const ticketPhotos=new Map();
function flashResult(message,label,action){
 const box=$('feedback');
 clearTimeout(timer);
 (modal.open?modal:document.body).append(box);
 box.textContent=message;
 if(action){
  const btn=document.createElement('button');btn.textContent=label;
  btn.onclick=()=>{box.hidden=true;action()};box.append(' ',btn)
 }
 box.hidden=false;
 timer=setTimeout(()=>box.hidden=true,action?4500:2200)
}
modal.addEventListener('close',()=>{if(modal.contains($('feedback')))$('feedback').hidden=true});
window.addEventListener('hashchange',()=>{$('feedback').hidden=true});
function updateStars(){
 document.querySelectorAll('.serviceFavorite[data-service]').forEach(btn=>{
  const saved=state.fav.includes(+btn.dataset.service);
  btn.setAttribute('aria-pressed',saved);
  btn.innerHTML=star(saved,20)+(saved?'В избранном':'В избранное')
 })
}
function makeStar(i){
 const btn=document.createElement('button');btn.type='button';btn.className='serviceFavorite';
 btn.dataset.service=i;btn.onclick=()=>toggleFav(i);return btn
}
const requestTypes=[
 ['Заказать автомобиль',['В одну сторону','Туда и обратно','Другое'],['Нужна машина в одну сторону.','Нужна машина с обратной поездкой.','']],
 ['Заказать воду',['1 бутыль','2 бутыли','3 бутыли','Другое'],['Привезите одну бутыль воды.','Привезите две бутыли воды.','Привезите три бутыли воды.','']],
 ['Доступ к рабочему столу',['Выдать доступ','Восстановить доступ','Другое'],['Нужен доступ к удалённому рабочему столу.','Не удаётся войти в удалённый рабочий стол.','']],
 ['Заменить картридж',['Закончился тонер','Полосы при печати','Другое'],['Закончился тонер, нужна замена картриджа.','При печати появляются полосы.','']],
 ['Подключить принтер',['Первое подключение','Повторное подключение','Другое'],['Подключите принтер к моему компьютеру.','Нужно заново подключить принтер к компьютеру.','']],
 ['Ремонт принтера или МФУ',['Не печатает','Шумит','Зажевало бумагу','Другое'],['Принтер не печатает.','Принтер шумит при печати.','В принтере застряла бумага.','']],
 ['Настроить сканирование',['На компьютер','На почту','Другое'],['Настройте сканирование на компьютер.','Настройте отправку сканов на рабочую почту.','']],
 ['Заказать расходные материалы',['Бумага','Картридж','Другое'],['Нужна бумага для принтера.','Нужен запасной картридж.','']],
 ['Другая заявка',[],['']]
];
function printerForm(i,description='',inline=false){
 const [heading,reasons,defaults]=requestTypes[i];
 const printer=i>=3&&i<=7;
 const form=document.createElement('div');form.className='printForm';
 form.innerHTML=`<div class="serviceTop"><button type="button" class="leaveForm">${inline?'Отменить':!page.hidden?'← Каталог услуг':'← На главную'}</button></div>
 <div class="serviceHeading"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h2"/></svg><strong>${heading}</strong></div>
 <div class="reasons" role="group" aria-label="Что случилось"></div>
 <div class="printFields"><label><span>Где <small>Из профиля</small></span><input class="place" placeholder="Город, кабинет" autocomplete="off"></label>
 <label><span>Принтер <small>Из профиля</small></span><select><option value="">Не знаю модель</option><option>Уточню модель в описании</option><option>Указать модель</option></select></label></div>
 <input class="model" hidden aria-label="Модель принтера" placeholder="Введите модель принтера">
 <label>Опишите своими словами<textarea rows="2" required placeholder="Что произошло?"></textarea></label>
 <div class="printActions"><button class="primary sendPrint">Отправить заявку →</button><button class="attachPhoto"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 11 11 20a6 6 0 0 1-8-9l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8"/></svg>Приложить фото</button><input type="file" accept="image/*" hidden></div>`;
 const q=s=>form.querySelector(s),body=q('textarea'),select=q('select'),photo=q('[type=file]'),attach=q('.attachPhoto'),model=q('.model'),send=q('.sendPrint');
 if(i<tags.length)q('.serviceTop').append(makeStar(i));
 if(!printer){
  q('.serviceHeading path').setAttribute('d',[
   'M3 11l3-7h12l3 7v8H3zM3 11h18M6 15h2m8 0h2M5 19v2m14-2v2',
   'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0C19 11 14 6 12 2ZM8 15q0 3 3 3',
   'M2 4h20v13H2zM12 17v4M7 21h10'
  ][i]||'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5')
 }
 if(!reasons.length)q('.reasons').hidden=true;
 q('.reasons').setAttribute('aria-label','Вариант услуги');
 if(!inline){body.id='desc';q('.place').id='details';send.id='submit';q('.leaveForm').onclick=()=>modal.close()}
 let current=0;
 if(description&&reasons.length){
  if(i===3&&/полос/i.test(description)||i===5&&/шум/i.test(description))current=1;
  else if(!/тонер|краск|не печат|картридж/i.test(description))current=reasons.length-1
 }
 body.value=description||defaults[current];
 body.oninput=()=>{send.disabled=!body.value.trim()||(!model.hidden&&!model.value.trim())};
 model.oninput=body.oninput;
 select.onchange=()=>{model.hidden=select.selectedIndex!==2;if(!model.hidden)model.focus();body.oninput()};
 reasons.forEach((name,n)=>{
  const chip=document.createElement('button');chip.textContent=name;chip.setAttribute('aria-pressed',n===current);
  chip.onclick=()=>{
   if(!body.value.trim()||body.value===defaults[current])body.value=defaults[n];
   current=n;for(const b of chip.parentElement.children)b.setAttribute('aria-pressed',b===chip);
   body.oninput();if(!body.value)body.focus()
  };q('.reasons').append(chip)
 });
 const place=q('.place');
 const room=description.match(/(?:кабинет(?:е|а)?|каб[.]?)\s*№?\s*(\d+[а-яa-z]?)/i);
 place.value=room?[employee.city,employee.office,'кабинет '+room[1]].filter(Boolean).join(' · '):employeePlace();
 const badges=form.querySelectorAll('.printFields small');
 const defaultPrinter=printer?employee.printer:"";
 if(defaultPrinter){
  const option=document.createElement('option');option.value=option.textContent=defaultPrinter;
  select.append(option);select.value=defaultPrinter
 }
 function markDefaults(){
  badges[0].hidden=!place.value||place.value!==employeePlace();
  badges[1].hidden=!defaultPrinter||select.value!==defaultPrinter
 }
 markDefaults();place.oninput=markDefaults;select.addEventListener('change',markDefaults);
 const extra=[];
 function addField(parent,label,name,placeholder,value='',type='text'){
  const wrap=document.createElement('label'),input=document.createElement('input');
  input.type=type;input.className=name;input.value=value;input.placeholder=placeholder;
  wrap.append(label,input);parent.append(wrap);extra.push([label,input]);return input
 }
 const fields=q('.printFields');
 if(!printer){
  select.closest('label').remove();model.remove();
  if(i===0){
   fields.querySelector('span').firstChild.textContent='Откуда ';
   addField(fields,'Куда','destination','Адрес или название объекта');
   addField(fields,'Дата и время подачи','rideTime','','','datetime-local');
   const count=addField(fields,'Пассажиры','passengers','','1','number');count.min='1'
  }else if(i===1){
   fields.querySelector('span').firstChild.textContent='Куда доставить ';
   addField(fields,'Контактный телефон','contact','Номер для связи',employee.phone,'tel')
  }else addField(fields,i===2?'Компьютер':'Контакт для связи','contact',i===2?'Имя или номер компьютера':'Телефон или почта',i===2?employee.computer:employee.phone||employee.email)
 }
 if(i===4&&employee.computer)addField(fields,'Компьютер','computer','Имя компьютера',employee.computer);
 body.oninput();
 const original=attach.innerHTML;
 attach.onclick=()=>{if(photo.files.length){photo.value='';attach.innerHTML=original}else photo.click()};
 photo.onchange=()=>{if(photo.files.length)attach.textContent=photo.files[0].name+' ×'};
 form.read=()=>[body.value.trim(),[!reasons.length||current===reasons.length-1||body.value.toLowerCase().includes(reasons[current].toLowerCase())?'':reasons[current],q('.place').value.trim(),model.hidden?(select.selectedIndex===1?'':select.value):model.value.trim(),...extra.map(([label,input])=>input.value.trim()?label+': '+(input.type==='datetime-local'?input.value.replace('T',' '):input.value.trim()):'')].filter(Boolean).join(' · ')];
 form.submitTicket=()=>{
  body.oninput();if(send.disabled||form.sent)return;
  for(const [,input] of extra)if(!input.reportValidity())return;
  form.sent=true;const number=createTicket(i,...form.read());
  if(photo.files.length)ticketPhotos.set(number,photo.files[0]);
  return number
 };
 return form
}

// Demo profile. Only explicitly saved defaults are used for subsequent tickets.
const employee={name:'Иван И.',city:'Пермь',office:'',room:'305',printer:'HP LaserJet Pro M404dn',computer:'',department:'',email:'',phone:''};
const ticketContacts=new Map();
function employeePlace(){
 return [employee.city,employee.office,employee.room&&'кабинет '+employee.room].filter(Boolean).join(' · ')
}
function employeeDetails(i){
 return [employeePlace(),[4,6,7].includes(i)?employee.printer:i===2?employee.computer:''].filter(Boolean).join(' · ')
}
function profileEditor(){
 popup('Мой профиль','<form class="employeeForm"><strong>Иван И.</strong><p>Данные подставляются в новые заявки. Их можно изменить перед отправкой.</p></form>');
 const form=content.firstChild;
 const labels={city:'Город',office:'Здание или офис',room:'Кабинет',department:'Подразделение',printer:'Основной принтер',computer:'Рабочий компьютер',email:'Рабочая почта',phone:'Телефон'};
 for(const [key,text] of Object.entries(labels)){
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent=text;input.name=key;input.value=employee[key];input.placeholder='Не указано';
  input.type=key==='email'?'email':key==='phone'?'tel':'text';input.maxLength=100;
  label.append(input);form.append(label)
 }
 const save=document.createElement('button');save.className='primary';save.textContent='Сохранить';form.append(save);
 form.onsubmit=e=>{
  e.preventDefault();
  for(const key of Object.keys(labels))employee[key]=form.elements.namedItem(key).value.trim();
  modal.close();flashResult('Профиль обновлён')
 }
}
const avatar=document.querySelector('.user .me');
avatar.tabIndex=0;avatar.setAttribute('role','button');avatar.setAttribute('aria-label','Мой профиль');
avatar.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();profileEditor()}};
for(const el of document.querySelectorAll('.user .me,.user span,.user svg:last-child')){
 el.style.cursor='pointer';el.onclick=profileEditor
}
