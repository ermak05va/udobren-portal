const $ = (id) => document.getElementById(id),
  modal = $("modal"),
  content = $("content");
// Shared across hash routes, recreated on every full page load.
const demoState = Object.create(null);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let services = [
  "Заказ автомобиля",
  "Заказ воды",
  "Доступ к рабочему столу",
  "Замена картриджа",
  "Подключение принтера",
  "Ремонт принтера или МФУ",
  "Настройка сканирования",
  "Заказ расходных материалов",
  "Другая заявка",
];
let labels = [
  "Автомобиль",
  "Вода",
  "Доступы",
  "Картридж",
  "Принтер",
  "Ремонт",
  "Сканер",
  "Материалы",
  "Другое",
];
let icons = [
  "M3 11l2-6h14l2 6v8h-3v-2H6v2H3zM3 11h18M6 14h2m8 0h2",
  "M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0C19 10 14 6 12 2ZM8 15q0 3 3 3",
  "M14 13a6 6 0 1 0-3-3L2 19v3h4v-3h3v-2h2zM17 7h.1",
  "M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z",
  "M4 12h16M12 4v16",
];
let state = {
  fav: [1, 2],
  tickets: [
    [2, 0],
    [0, 1],
    [3, 2],
  ],
  hidden: [],
};
function popup(t, h) {
  modal.classList.remove("custom");
  $("title").textContent = t;
  content.innerHTML = h;
  if (!modal.open) modal.showModal();
}
modal.onclick = (e) => {
  if (e.target === modal && e.offsetX < 0) modal.close();
};
function later(b) {
  popup(
    b.textContent,
    "<p>Этот раздел появится на следующем этапе прототипа.</p>",
  );
}
function ticket([i, s, d], j) {
  return (
    "<div class=row><strong>" +
    services[i] +
    '</strong><span class=status style="background:' +
    ["#103dda", "#ffc27b", "#daff97"][s] +
    ";color:" +
    (s ? "#304b91" : "white") +
    '">' +
    ["В работе", "Согласование", "Готово"][s] +
    "</span></div>"
  );
}
function historyList() {
  modal.close();location.hash="requests";
}
function tile(i) {
  return (
    '<button onclick="' +
    (i < 0 ? "catalog()" : "order(" + i + ")") +
    '"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.55" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    icons[i < 0 ? 4 : Math.min(3, i)] +
    '"/></svg>' +
    (labels[i] || "Добавить") +
    "</button>"
  );
}
let headings = ["Мои заявки", "Избранное", "Частые заявки", "Фото", "Заметки"];
if (!state.layout) {
  state.layout = [0, 1, 2, 3, 4];
  state.hidden.push(3, 4);
}
function draw() {
  let actions = ["historyList()", "catalog(true)", "catalog()"],
    links = ["Все →", "", "↗"];
  let cards = [
    state.tickets.slice(0, 3).map(ticket).join(""),
    "<div class=tiles>" + [...state.fav, -1].map(tile).join("") + "</div>",
    [1, 0, 3]
      .map(
        (i) =>
          "<div class=row><strong>" +
          services[i] +
          '</strong><button onclick="order(' +
          i +
          ')" aria-label="Повторить"><svg width="30" height="30" viewBox="0 0 24 24"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 9" fill="none" stroke="#304B91" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>',
      )
      .join(""),
  ];
  cards.push(
    '<label><input type=file accept="image/*" id=photoFile><img id=photo alt=""></label>',
    '<textarea aria-label="Заметки" id=notes></textarea>',
  );
  $("grid").innerHTML = state.layout
    .filter((i) => !state.hidden.includes(i))
    .map(
      (i) =>
        '<article class="widget-' +
        i +
        '"><div class=head><h2>' +
        headings[i] +
        "</h2>" +
        (i === 0
          ? '<button class=mini onclick="historyList()">Все →</button>'
          : "") +
        "</div>" +
        cards[i] +
        "</article>",
    )
    .join("");
  let grid = $("grid");
  window.linkTickets?.();
  grid.style.gridTemplateColumns =
    grid.children.length === 3 &&
    state.hidden.includes(3) &&
    state.hidden.includes(4)
      ? state.layout
          .filter((i) => i < 3)
          .map((i) => [532, 346, 442][i] + "fr")
          .join(" ")
      : "repeat(auto-fit,minmax(min(100%,420px),1fr))";
  if ($("notes")) {
    $("notes").value = demoState.notes || "";
    $("notes").oninput = () => (demoState.notes = $("notes").value);
  }
  if ($("photo")) {
    if (demoState.photo) $("photo").src = demoState.photo;
    $("photoFile").onchange = () => {
      let file = $("photoFile").files[0];
      if (!file) return;
      let reader = new FileReader();
      reader.onload = () => {
        $("photo").src = reader.result;
        try {
          demoState.photo = reader.result;
        } catch {
          alert("Фото слишком большое для сохранения");
        }
      };
      reader.readAsDataURL(file);
    };
  }
}
let draft, drag;
function settings() {
  draft = structuredClone(state);
  popup("Настроить главную", "");
  modal.classList.add("custom");
  renderSettings();
}
function moveWidget(from, to) {
  let a = draft.layout;
  a.splice(to, 0, a.splice(from, 1)[0]);
  renderSettings();
}
function renderSettings() {
  content.innerHTML =
    "<p>Выбери виджеты и перетащи их в нужном порядке.</p>" +
    draft.layout
      .map((i, j) => {
        let on = !draft.hidden.includes(i);
        return (
          `<section draggable="true" ondragstart="drag=${j}" ondragover="event.preventDefault()" ondrop="event.preventDefault();moveWidget(drag,${j})">
<div class="switchrow"><button class="grip" aria-label="Переместить стрелками вверх и вниз" onkeydown="if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();let n=Math.max(0,Math.min(4,${j}+(event.key==='ArrowUp'?-1:1)));moveWidget(${j},n);document.querySelectorAll('.grip')[n].focus()}"><svg width="18" height="24" fill="#617691">${[4, 12, 20].map((y) => [5, 13].map((x) => '<circle cx="' + x + '" cy="' + y + '" r="1.8"/>').join("")).join("")}</svg></button>${headings[i]}
<button class="switch" role=switch aria-label="${headings[i]}" aria-checked="${on}" onclick="flip(${i})"></button></div>` +
          (i === 1 && on
            ? '<div class="saved">' +
              draft.fav
                .map(
                  (k) =>
                    `<div><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"><path d="${icons[Math.min(3, k)]}"/></svg>${labels[k]}<button aria-label="Убрать ${labels[k]}" onclick="draft.fav=draft.fav.filter(v=>v!==${k});renderSettings()">×</button></div>`,
                )
                .join("") +
              '<button onclick="pickService()">＋ Добавить услугу</button></div>'
            : "") +
          "</section>"
        );
      })
      .join("") +
    '<footer><button onclick="modal.close()">Отмена</button><button class=primary onclick="saveLayout()">Сохранить</button></footer>';
}
function flip(i) {
  draft.hidden = draft.hidden.includes(i)
    ? draft.hidden.filter((x) => x !== i)
    : [...draft.hidden, i];
  renderSettings();
}
function pickService() {
  content.innerHTML =
    services
      .map((s, i) =>
        draft.fav.includes(i)
          ? ""
          : '<div class=row><button onclick="draft.fav.push(' +
            i +
            ');renderSettings()">' +
            s +
            "</button></div>",
      )
      .join("") + '<button onclick="renderSettings()">Назад</button>';
}
function createTicket(i, description, details) {
  state.tickets.unshift([i, 0, description, details, new Date().toLocaleDateString("ru-RU")]);
  draw();
  $("q").value = "";
  return 25450040 + state.tickets.length - 3;
}
function order(i, d = "") {
  popup(
    services[i],
    '<label>Описание<input id=desc></label><label>Уточните детали или место работы<input id=details placeholder="Например, кабинет 204"></label><button class=primary id=submit>Отправить заявку</button>',
  );
  if (!page.hidden && i < tags.length) {
    const favorite = document.createElement('button');
    favorite.className = 'serviceFavorite';
    function refreshFavorite() {
      const saved = state.fav.includes(i);
      favorite.setAttribute('aria-pressed', saved);
      favorite.innerHTML = star(saved, 24) + (saved ? 'В избранном' : 'Добавить в избранное');
    }
    refreshFavorite();
    favorite.onclick = () => { toggleFav(i); refreshFavorite(); };
    content.prepend(favorite);
  }
  $("desc").value = d || services[i];
  $("submit").onclick = () => {
    createTicket(i, $("desc").value, $("details").value);
    popup(
      "Заявка отправлена",
      '<p>Статус можно проверить в разделе «Мои заявки».</p><button class=primary onclick="historyList()">Мои заявки</button>',
    );
  };
}
draw();
