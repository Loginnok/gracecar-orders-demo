(() => {
  'use strict';
  const KEY = 'gracecar-orders-demo-v1';
  const MAX_ORDERS = 250;
  const statusNames = { new: 'Новый', work: 'В работе', ready: 'Готов' };
  const icons = {
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    sparkles: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/><path d="m20 2 .7 1.3L22 4l-1.3.7L20 6l-.7-1.3L18 4l1.3-.7L20 2Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    inbox: '<path d="M4 4h16l2 12v4H2v-4L4 4Z"/><path d="M2 14h6l2 3h4l2-3h6"/>',
    tool: '<path d="m14 6 4 4 3-3a6 6 0 0 1-8 7L6 21l-3-3 7-7a6 6 0 0 1 7-8l-3 3Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    route: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h9a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h9"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    x: '<path d="m6 6 12 12M6 18 18 6"/>',
    car: '<path d="m5 8 2-4h10l2 4M3 9h18v9H3V9Zm2 9v3m14-3v3M2 8l3 1m17-1-3 1M7 13h.01M17 13h.01M8 17h8"/>'
  };
  const $ = (s) => document.querySelector(s);
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg>`;
  function mountIcons(root = document) { root.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = svg(el.dataset.icon); }); }
  mountIcons();
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const localDate = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const isoNow = () => new Date().toISOString();
  const dateLabel = (date) => new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
  const timeLabel = (date) => new Date(date).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  function seedOrders() {
    const records = [
      [106, 'Алексей · пример', 'Toyota', 'Camry', '2021', 'EVA 3D', 'Салон + багажник', 'Чёрный', 'Красный', 2, 'new', 'Уточнить крепления перед изготовлением.'],
      [105, 'Марина · пример', 'Kia', 'Sportage', '2022', 'Ворсовые', 'Салон', 'Графит', 'Чёрный', 1, 'work', 'Связаться перед выдачей.'],
      [104, 'Дмитрий · пример', 'Geely', 'Monjaro', '2024', 'EVA 3D', 'Салон', 'Чёрный', 'Серый', 1, 'work', 'Комплект для салона, без багажника.'],
      [103, 'Анна · пример', 'Volkswagen', 'Tiguan', '2020', 'Ворсовые', 'Салон + багажник', 'Бежевый', 'Бежевый', 0, 'ready', 'Все детали согласованы.'],
      [102, 'Сергей · пример', 'Hyundai', 'Solaris', '2019', 'EVA 3D', 'Салон', 'Чёрный', 'Синий', 3, 'new', 'Уточнить наличие материала.'],
      [101, 'Ольга · пример', 'Skoda', 'Octavia', '2021', 'EVA 3D', 'Багажник', 'Графит', 'Чёрный', 0, 'ready', 'Готов к выдаче.']
    ];
    return records.map(([number, customer, brand, model, year, material, kit, color, binding, days, status, note], index) => {
      const created = new Date(Date.now() - (index + 2) * 3600000).toISOString();
      const history = [{ status: 'new', at: created }];
      if (status !== 'new') history.push({ status: 'work', at: new Date(Date.now() - (index + 1) * 1800000).toISOString() });
      if (status === 'ready') history.push({ status: 'ready', at: new Date(Date.now() - 15 * 60000).toISOString() });
      return { id: `GC-${String(number).padStart(4, '0')}`, number, customer, brand, model, year, material, kit, color, binding, due: localDate(days), status, note, phone: '+7 (900) 000-00-00', created, history, sample: true };
    });
  }
  function validOrder(o) {
    return o && typeof o === 'object' && /^GC-\d{4,8}$/.test(o.id) && Number.isInteger(o.number) && o.number > 0 && o.number < 100000000 && typeof o.created === 'string' && !Number.isNaN(Date.parse(o.created)) && Object.hasOwn(statusNames, o.status) && /^\d{4}-\d{2}-\d{2}$/.test(o.due) && !Number.isNaN(Date.parse(o.due)) && ['customer', 'brand', 'model', 'year', 'material', 'kit', 'color', 'binding', 'note', 'phone'].every(k => typeof o[k] === 'string' && o[k].length <= 500) && Array.isArray(o.history) && o.history.length < 500 && o.history.every(h => h && Object.hasOwn(statusNames, h.status) && typeof h.at === 'string' && !Number.isNaN(Date.parse(h.at)));
  }
  let storageAvailable = true;
  let recoveredStorage = false;
  function loadOrders() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw === null) return seedOrders();
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || data.length > MAX_ORDERS || !data.every(validOrder) || new Set(data.map(o => o.id)).size !== data.length) throw new Error('Invalid demo data');
      return data;
    } catch { recoveredStorage = true; return seedOrders(); }
  }
  let orders = loadOrders();
  let currentFilter = 'all';
  let createdOrderId = null;
  let detailId = null;
  let toastTimer;
  function toast(message) { const el = $('#toast'); clearTimeout(toastTimer); el.textContent = message; el.hidden = false; toastTimer = setTimeout(() => { el.hidden = true; }, 4600); }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(orders)); storageAvailable = true; }
    catch { storageAvailable = false; toast('Браузер не разрешил сохранение. Заказы останутся до закрытия страницы.'); }
  }
  function badge(status) { return `<span class="badge ${status}"><i></i>${statusNames[status]}</span>`; }
  function filteredOrders() {
    const query = $('#search-orders').value.trim().toLocaleLowerCase('ru');
    return orders.filter(o => (currentFilter === 'all' || o.status === currentFilter) && (!query || `${o.id} ${o.customer} ${o.brand} ${o.model} ${o.year} ${o.material}`.toLocaleLowerCase('ru').includes(query))).sort((a, b) => b.number - a.number);
  }
  function renderOrders() {
    const counts = { all: orders.length, new: 0, work: 0, ready: 0 };
    orders.forEach(o => counts[o.status]++);
    ['new', 'work', 'ready'].forEach(s => { $(`#stat-${s}`).textContent = counts[s]; });
    Object.entries(counts).forEach(([s, value]) => { $(`#filter-count-${s}`).textContent = value; });
    $('#nav-count').textContent = counts.all;
    $('#total-count').textContent = counts.all;
    document.querySelectorAll('[data-filter]').forEach(el => { const selected = el.dataset.filter === currentFilter; el.classList.toggle('selected', selected); el.setAttribute('aria-pressed', String(selected)); });
    const latest = orders.filter(o => !o.sample).sort((a,b) => b.number - a.number)[0];
    const follow = $('#continue-order');
    follow.hidden = !latest;
    if (latest) {
      const instruction = latest.status === 'new' ? 'Заявка собрана. Следующий шаг — взять в работу.' : latest.status === 'work' ? 'Комплект в работе. После изготовления отметьте готовность.' : 'Комплект готов. Все детали и история — в карточке.';
      follow.innerHTML = `<span class="continue-icon">${svg(latest.status === 'ready' ? 'check' : 'route')}</span><div><span class="eyebrow">ВАШ ПОСЛЕДНИЙ ТЕСТОВЫЙ ЗАКАЗ</span><strong>${escape(latest.id)} · ${escape(latest.brand)} ${escape(latest.model)}</strong><p>${instruction}</p></div><button class="button secondary" data-follow="${latest.id}">Открыть заказ</button>`;
    }
    const visible = filteredOrders();
    const colorHex = { 'Чёрный': '#333638', 'Графит': '#747a7c', 'Бежевый': '#b8a88b' };
    $('#orders-body').innerHTML = visible.map(o => {
      const action = o.status === 'new' ? 'В работу' : o.status === 'work' ? 'Готов' : 'Открыть';
      return `<tr><td><button class="order-id" data-open="${o.id}" aria-label="Открыть заказ ${o.id}">${o.id}</button><span class="cell-secondary">${escape(o.customer)}</span></td><td><div class="car-cell"><span class="car-mini">${svg('car')}</span><div><div class="car-model">${escape(o.brand)} ${escape(o.model)}</div><div class="car-year">${escape(o.year)} год</div></div></div></td><td><span class="material-cell">${escape(o.material)}</span><span class="cell-secondary"><i class="tiny-swatch" style="--tiny:${colorHex[o.color] || '#333638'}"></i>${escape(o.color)} · ${escape(o.kit)}</span></td><td><span class="due-cell ${o.due < localDate() && o.status !== 'ready' ? 'overdue' : ''}">${dateLabel(o.due)}</span><span class="cell-secondary">${o.due === localDate() ? 'Сегодня' : o.due === localDate(1) ? 'Завтра' : o.status === 'new' ? 'На согласование' : 'Плановая дата'}</span></td><td>${badge(o.status)}</td><td><button class="row-action ${o.status === 'ready' ? 'ready-action' : ''}" data-${o.status === 'ready' ? 'open' : 'advance'}="${o.id}" aria-label="${action}: ${o.id}">${action}</button></td></tr>`;
    }).join('');
    $('.orders-table').hidden = !visible.length;
    $('#empty-state').hidden = !!visible.length;
    $('#empty-copy').textContent = orders.length ? 'Попробуйте другой запрос или выберите все статусы.' : 'Создайте тестовую заявку — она появится здесь.';
    $('#shown-count').textContent = `Показано ${visible.length} из ${orders.length}`;
  }
  function setFilter(status) { currentFilter = status; renderOrders(); }
  function setPage(page, focus = false) {
    const request = page === 'request';
    $('#orders-page').hidden = request;
    $('#request-page').hidden = !request;
    $('#breadcrumb-page').textContent = request ? 'Заявка клиента' : 'Заказы';
    document.querySelectorAll('[data-page]').forEach(link => { const active = link.dataset.page === page; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
    if (location.hash !== `#${page}`) history.replaceState(null, '', `#${page}`);
    if (focus) { window.scrollTo({ top: 0, behavior: 'instant' }); const h = request ? $('#request-heading') : $('#orders-heading'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function showForm() { $('#request-content').hidden = false; $('#success-state').hidden = true; setPage('request', true); }
  function updatePreview() {
    const f = $('#order-form');
    const data = new FormData(f);
    $('#preview-material').textContent = data.get('material');
    $('#preview-car').textContent = [data.get('brand') === 'Другая' ? '' : data.get('brand'), data.get('model'), data.get('year')].filter(Boolean).join(' · ') || 'Для вашего автомобиля';
    $('#preview-kit').textContent = data.get('kit');
    $('#preview-color').textContent = data.get('color');
    $('#preview-binding').textContent = data.get('binding');
    const colors = { 'Чёрный': '#272b2e', 'Графит': '#666c6e', 'Бежевый': '#a4977f' };
    const bindings = { 'Чёрный': '#43474a', 'Красный': '#ba5146', 'Серый': '#9ca7ad', 'Синий': '#5e85ae', 'Бежевый': '#b8a68b' };
    document.documentElement.style.setProperty('--mat', colors[data.get('color')] || '#272b2e');
    document.documentElement.style.setProperty('--binding', bindings[data.get('binding')] || '#43474a');
    $('#mat-pattern').style.opacity = data.get('material') === 'Ворсовые' ? '.22' : '1';
  }
  function updateStatus(id, next) {
    const order = orders.find(o => o.id === id);
    if (!order || !Object.hasOwn(statusNames, next) || next === order.status) return false;
    order.status = next;
    order.history.push({ status: next, at: isoNow() });
    persist(); renderOrders();
    toast(`${id} · ${statusNames[next]}`);
    return true;
  }
  function openOrder(id) {
    const o = orders.find(order => order.id === id);
    if (!o) return;
    detailId = id;
    $('#detail-title').textContent = o.id;
    const stages = ['new', 'work', 'ready'];
    const stage = stages.indexOf(o.status);
    const progress = `<ol class="order-progress" aria-label="Этапы заказа">${stages.map((s,i) => `<li class="${i <= stage ? 'reached' : ''}" ${i === stage ? 'aria-current="step"' : ''}><span>${i < stage ? svg('check') : i + 1}</span>${statusNames[s]}</li>`).join('')}</ol>`;
    const nextStatus = o.status === 'new' ? 'work' : o.status === 'work' ? 'ready' : null;
    const nextAction = nextStatus ? `<button class="button primary next-order-action" id="next-order-step">${svg(nextStatus === 'work' ? 'tool' : 'check')}${nextStatus === 'work' ? 'Взять в работу' : 'Отметить готовность'}</button>` : '<div class="order-ready-note">Комплект готов к выдаче. Можно связаться с клиентом.</div>';
    const fields = [['Клиент', o.customer], ['Телефон', o.phone], ['Материал / комплект', `${o.material} · ${o.kit}`], ['Цвет ковриков', o.color], ['Окантовка', o.binding], ['Желаемая дата', dateLabel(o.due)]];
    $('#order-detail').innerHTML = `<div class="detail-content">${progress}<div class="detail-car"><span class="car-mini">${svg('car')}</span><div><h3>${escape(o.brand)} ${escape(o.model)}</h3><p>${escape(o.year)} год · ${o.sample ? 'Демонстрационный пример' : 'Тестовая заявка'}</p></div></div><dl class="detail-grid">${fields.map(([name, value]) => `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>${o.note ? `<p class="detail-note">${escape(o.note)}</p>` : ''}${nextAction}<h3 class="history-title">История заказа</h3><ol class="history-list">${o.history.map(h => `<li><span>${statusNames[h.status]}</span><time datetime="${escape(h.at)}">${timeLabel(h.at)}</time></li>`).join('')}</ol><p class="detail-demo-note">Демо: изменение статуса не отправляет уведомления клиенту или в группу.</p></div><form class="detail-status" id="status-form"><label for="detail-status-select">Статус заказа</label><div class="detail-status-controls"><span class="select-wrap"><select id="detail-status-select" name="status">${Object.entries(statusNames).map(([v, label]) => `<option value="${v}" ${o.status === v ? 'selected' : ''}>${label}</option>`).join('')}</select></span><button class="button primary" type="submit">Сохранить статус</button></div></form>`;
    if (nextStatus) $('#next-order-step').addEventListener('click', () => { updateStatus(id, nextStatus); openOrder(id); });
    $('#status-form').addEventListener('submit', event => { event.preventDefault(); const next = $('#detail-status-select').value; if (updateStatus(id, next)) { openOrder(id); } else toast('Этот статус уже установлен.'); });
    const dialog = $('#order-dialog');
    if (!dialog.open) dialog.showModal();
  }
  document.querySelectorAll('[data-page]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); link.dataset.page === 'request' ? showForm() : setPage('orders', true); }));
  window.addEventListener('hashchange', () => setPage(location.hash === '#request' ? 'request' : 'orders'));
  $('#continue-order').addEventListener('click', event => { const button = event.target.closest('[data-follow]'); if (button) openOrder(button.dataset.follow); });
  $('#new-order').addEventListener('click', showForm);
  $('#show-client-form').addEventListener('click', showForm);
  $('#back-to-orders').addEventListener('click', () => setPage('orders', true));
  document.querySelectorAll('[data-status-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.statusFilter)));
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
  $('#search-orders').addEventListener('input', renderOrders);
  $('#clear-filters').addEventListener('click', () => { $('#search-orders').value = ''; setFilter('all'); });
  $('#orders-body').addEventListener('click', event => {
    const open = event.target.closest('[data-open]');
    if (open) { openOrder(open.dataset.open); return; }
    const advance = event.target.closest('[data-advance]');
    if (advance) {
      const o = orders.find(order => order.id === advance.dataset.advance);
      if (!o) return;
      updateStatus(o.id, o.status === 'new' ? 'work' : 'ready');
    }
  });
  $('#order-form').addEventListener('input', updatePreview);
  $('#order-form').addEventListener('change', updatePreview);
  $('#order-form').addEventListener('submit', event => {
    event.preventDefault();
    const error = $('#form-error'); error.hidden = true;
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const fail = message => { error.textContent = message; error.hidden = false; error.scrollIntoView({ block: 'center' }); };
    const trimmed = value => String(value || '').trim();
    if (!trimmed(data.customer) || !trimmed(data.model) || !trimmed(data.brand)) { fail('Укажите имя, марку и модель автомобиля.'); return; }
    const phone = trimmed(data.phone); const digits = phone.replace(/\D/g, '');
    if (!/^[+\d\s()\-]+$/.test(phone) || !/^[78]\d{10}$/.test(digits)) { fail('Укажите российский номер из 11 цифр, например +7 (900) 000-00-00. Для демо подойдёт этот тестовый номер.'); $('#customer-phone').focus(); return; }
    if (!Number.isInteger(Number(data.year)) || Number(data.year) < 1980 || Number(data.year) > new Date().getFullYear() + 1) { fail('Проверьте год выпуска автомобиля.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.due) || data.due < localDate()) { fail('Выберите сегодняшнюю или будущую дату готовности.'); return; }
    if (orders.length >= MAX_ORDERS) { fail('В демо достигнут лимит в 250 заказов. Можно скачать таблицу и вернуть начальные примеры.'); return; }
    const number = Math.max(100, ...orders.map(o => o.number)) + 1;
    const created = isoNow();
    const order = { id: `GC-${String(number).padStart(4, '0')}`, number, customer: trimmed(data.customer), phone, brand: trimmed(data.brand), model: trimmed(data.model), year: String(Number(data.year)), due: data.due, material: data.material, kit: data.kit, color: data.color, binding: data.binding, note: trimmed(data.note), created, status: 'new', history: [{ status: 'new', at: created }], sample: false };
    orders.unshift(order); persist(); renderOrders(); createdOrderId = order.id;
    $('#request-content').hidden = true; $('#success-state').hidden = false;
    $('#success-copy').textContent = `Заказ ${order.id} уже в таблице со статусом «Новый».`;
    $('#success-summary').innerHTML = `${svg('car')}<div><strong>${escape(order.brand)} ${escape(order.model)} · ${escape(order.year)}</strong><span>${escape(order.material)} · ${escape(order.kit)} · ${escape(order.color)}</span></div>`;
    const h = $('#success-state h2'); h.tabIndex = -1; h.focus(); window.scrollTo({ top: 0, behavior: 'instant' });
    event.currentTarget.reset(); $('#order-due').value = localDate(2); updatePreview();
  });
  $('#view-created-order').addEventListener('click', () => { $('#search-orders').value = ''; setFilter('all'); setPage('orders', true); openOrder(createdOrderId); });
  $('#create-another').addEventListener('click', showForm);
  $('#close-order').addEventListener('click', () => $('#order-dialog').close());
  $('#order-dialog').addEventListener('click', event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.currentTarget.close(); } });
  $('#tour-button').addEventListener('click', () => $('#guide-dialog').showModal());
  $('#close-guide').addEventListener('click', () => $('#guide-dialog').close());
  $('#start-guide').addEventListener('click', () => { $('#guide-dialog').close(); showForm(); });
  $('#reset-demo').addEventListener('click', () => $('#reset-dialog').showModal());
  $('#cancel-reset').addEventListener('click', () => $('#reset-dialog').close());
  $('#confirm-reset').addEventListener('click', () => { orders = seedOrders(); persist(); $('#search-orders').value = ''; setFilter('all'); $('#reset-dialog').close(); $('#order-form').reset(); $('#order-due').value = localDate(2); $('#request-content').hidden = false; $('#success-state').hidden = true; $('#form-error').hidden = true; updatePreview(); setPage('orders', true); toast('Шесть демонстрационных заказов восстановлены.'); });
  function csvCell(value) { let text = String(value ?? ''); if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; return `"${text.replace(/"/g, '""')}"`; }
  $('#export-csv').addEventListener('click', () => {
    const header = ['Заказ', 'Клиент', 'Телефон', 'Марка', 'Модель', 'Год', 'Материал', 'Комплект', 'Цвет', 'Окантовка', 'Желаемая дата', 'Статус', 'Комментарий'];
    const rows = [...orders].sort((a, b) => b.number - a.number).map(o => [o.id, o.customer, o.phone, o.brand, o.model, o.year, o.material, o.kit, o.color, o.binding, o.due, statusNames[o.status], o.note]);
    const blob = new Blob(['\uFEFF' + [header, ...rows].map(row => row.map(csvCell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `gracecar-orders-${localDate()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Таблица заказов скачана.');
  });
  window.addEventListener('storage', event => { if (event.key === KEY) { orders = loadOrders(); renderOrders(); if ($('#order-dialog').open) { const exists = orders.some(o => o.id === detailId); exists ? openOrder(detailId) : $('#order-dialog').close(); } } });
  $('#order-due').min = localDate(); $('#order-due').value = localDate(2); $('#car-year').max = new Date().getFullYear() + 1;
  renderOrders(); updatePreview(); setPage(location.hash === '#request' ? 'request' : 'orders'); persist();
  if (recoveredStorage && storageAvailable) toast('Повреждённые или недоступные демоданные заменены начальными примерами.');
})();
