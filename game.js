
const initialState = {
  day: 1,
  cash: 10000,
  rep: 10,
  staff: 1,
  staffRoles: { developer: 0, analyst: 0, manager: 0 },
  office: 1,
  activeContracts: [],
  completed: [],
  hired: [],
  branches: [],
  log: ['Компания IMPERIYA TECHNOLOGIES основана.']
};

let state;

try {
  const saved = JSON.parse(localStorage.getItem('imperiya-save') || '{}');
  state = { ...initialState, ...saved };
} catch {
  state = { ...initialState };
}

if (!Array.isArray(state.branches)) state.branches = [];
if (!Array.isArray(state.activeContracts)) state.activeContracts = [];
if (!Array.isArray(state.completed)) state.completed = [];
if (!Array.isArray(state.log)) state.log = [];
if (!state.staffRoles || typeof state.staffRoles !== 'object' ||
    ((state.staffRoles.developer || 0) +
     (state.staffRoles.analyst || 0) +
     (state.staffRoles.manager || 0) === 0 && state.staff > 1)) {
  state.staffRoles = {
    developer: Math.max(0, (state.staff || 1) - 1),
    analyst: 0,
    manager: 0
  };
}
state.staffRoles.developer = Math.max(0, Number(state.staffRoles.developer) || 0);
state.staffRoles.analyst = Math.max(0, Number(state.staffRoles.analyst) || 0);
state.staffRoles.manager = Math.max(0, Number(state.staffRoles.manager) || 0);
state.staff = 1 + state.staffRoles.developer +
  state.staffRoles.analyst + state.staffRoles.manager;

const $ = id => document.getElementById(id);
const euro = n => '€' + Math.round(n).toLocaleString('ru-RU');

const contracts = [
  {
    id: 'digital',
    name: 'Digital Systems',
    desc: 'Разработка системы управления для малого бизнеса.',
    pay: 4500, cost: 2000, days: 5, rep: 5
  },
  {
    id: 'commerce',
    name: 'E-Commerce Platform',
    desc: 'Создание интернет-магазина для регионального продавца.',
    pay: 6200, cost: 2900, days: 7, rep: 7
  },
  {
    id: 'analytics',
    name: 'Business Analytics',
    desc: 'Панель аналитики продаж и клиентского спроса.',
    pay: 3300, cost: 1200, days: 3, rep: 4
  }
];

const cities = [
  { id: 'rotterdam', name: 'Роттердам', country: 'Нидерланды', cost: 3000, income: 450, expense: 150 },
  { id: 'berlin', name: 'Берлин', country: 'Германия', cost: 5000, income: 700, expense: 250 },
  { id: 'paris', name: 'Париж', country: 'Франция', cost: 7000, income: 950, expense: 350 },
  { id: 'london', name: 'Лондон', country: 'Великобритания', cost: 9000, income: 1200, expense: 450 }
];

function exportSave() {
  const backup = {
    app: 'IMPERIYA',
    version: 1,
    exportedAt: new Date().toISOString(),
    state: state
  };
  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'IMPERIYA-save-' +
    new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function importSaveFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;

  try {
    const backup = JSON.parse(await file.text());
    const imported = backup && backup.state ? backup.state : backup;

    if (!imported || typeof imported !== 'object' ||
        !Number.isFinite(Number(imported.day)) ||
        !Number.isFinite(Number(imported.cash)) ||
        !Array.isArray(imported.activeContracts) ||
        !Array.isArray(imported.branches)) {
      throw new Error('Файл не похож на сохранение ИМПЕРИЯ.');
    }

    if (!confirm('Восстановить это сохранение? Текущий прогресс на этом устройстве будет заменён.')) {
      input.value = '';
      return;
    }

    state = { ...initialState, ...imported };
    if (!state.staffRoles || typeof state.staffRoles !== 'object') {
      state.staffRoles = {
        developer: Math.max(0, (state.staff || 1) - 1),
        analyst: 0,
        manager: 0
      };
    }
    state.staffRoles.developer = Math.max(0, Number(state.staffRoles.developer) || 0);
    state.staffRoles.analyst = Math.max(0, Number(state.staffRoles.analyst) || 0);
    state.staffRoles.manager = Math.max(0, Number(state.staffRoles.manager) || 0);
    state.staff = 1 + state.staffRoles.developer +
      state.staffRoles.analyst + state.staffRoles.manager;

    save();
    alert('Сохранение ИМПЕРИЯ успешно восстановлено.');
  } catch (error) {
    alert(error.message || 'Не удалось прочитать файл сохранения.');
  }

  input.value = '';
}

function save() {
  localStorage.setItem('imperiya-save', JSON.stringify(state));
  render();
}

function note(message) {
  state.log.unshift(`День ${state.day}: ${message}`);
  state.log = state.log.slice(0, 8);
}


function dailyBranchIncome() {
  return state.branches.reduce(
    (sum, branch) => sum + branch.income + (branch.staff || 0) * 200,
    0
  );
}


function dailyExpenses() {
  const roleCosts = state.staffRoles.developer * 350 +
    state.staffRoles.analyst * 300 +
    state.staffRoles.manager * 450;

  return roleCosts + state.office * 100 +
    state.branches.reduce(
  (sum, branch) => sum + branch.expense + (branch.staff || 0) * 100,
  0
)
}

function render() {
  $('day').textContent = state.day;
  $('cash').textContent = euro(state.cash);
  $('rep').textContent = state.rep;
  $('staff').textContent = state.staff;

  const contractIncome = state.activeContracts.reduce(
    (sum, contract) => sum + contract.pay / contract.days, 0
  );

  $('income').textContent = euro(contractIncome + dailyBranchIncome());

  $('log').innerHTML = state.log
    .map(message => `<li>${message}</li>`)
    .join('');

  renderTab(window.tab || 'projects');
}

function renderTab(tab) {
  window.tab = tab;

  document.querySelectorAll('.action').forEach(button => {
    button.classList.toggle(
      'active',
      button.id === ({
        projects: 'projectsBtn',
        staff: 'staffBtn',
        office: 'officeBtn'
      }[tab])
    );
  });

  const el = $('content');

  if (tab === 'projects') {
    const available = contracts.filter(contract =>
      !state.activeContracts.some(active => active.id === contract.id) &&
      !state.completed.includes(contract.id)
    );

    el.innerHTML =
      `<div class="section-head">
        <h2>Доступные контракты</h2>
        <span class="muted">${available.length} ПРЕДЛОЖЕНИЯ</span>
      </div>` +
      (available.map(contract => `
        <div class="contract">
          <div class="contract-top">
            <div>
              <h3>${contract.name}</h3>
              <p>${contract.desc}</p>
            </div>
            <span class="tag">ТЕХНОЛОГИИ</span>
          </div>
          <div class="contract-meta">
            <span>Выплата <b>${euro(contract.pay)}</b></span>
            <span>Расходы <b>${euro(contract.cost)}</b></span>
            <span>Срок <b>${contract.days} дн.</b></span>
          </div>
          <button class="primary" onclick="accept('${contract.id}')"
            ${state.cash < contract.cost ? 'disabled' : ''}>
            Принять контракт
          </button>
        </div>
      `).join('') || '<p class="muted">Новых предложений пока нет.</p>') +
      `<h2 style="margin:20px 0 8px">Активные проекты</h2>` +
      (state.activeContracts.map(contract => `
        <div class="rowline">
          <div>
            <strong>${contract.name}</strong>
            <small>Осталось дней: ${Math.max(0, Math.ceil(contract.left))} · Выплата ${euro(contract.pay)}</small>
          </div>
          <span class="tag">В РАБОТЕ</span>
        </div>
      `).join('') || '<p class="muted">Пока нет активных проектов.</p>');
  }

  if (tab === 'staff') {
    const roles = [
      { id: 'developer', name: 'Разработчик', desc: 'Ускоряет выполнение контрактов', cost: 1500, salary: 350, power: 5 },
      { id: 'analyst', name: 'Бизнес-аналитик', desc: 'Повышает эффективность проектов', cost: 1800, salary: 300, power: 4 },
      { id: 'manager', name: 'Менеджер проектов', desc: 'Улучшает организацию работы', cost: 2500, salary: 450, power: 3 }
    ];
    const productivity = roles.reduce((sum, role) =>
      sum + state.staffRoles[role.id] * role.power, 0);
    el.innerHTML = `
      <div class="rowline">
        <div>
          <strong>Основатель</strong>
          <small>Управление компанией · Без зарплаты</small>
        </div>
        <span class="tag">ОСНОВАТЕЛЬ</span>
      </div>
      <div class="office-box">
        <h3>Команда центрального офиса</h3>
        <p>Сотрудников: ${state.staff - 1}/9 · Производительность: +${productivity}%</p>
        <p class="muted">Чем сильнее команда, тем быстрее выполняются контракты.</p>
        ${roles.map(role => `
          <div class="rowline">
            <div>
              <strong>${role.name} · ${state.staffRoles[role.id]}</strong>
              <small>${role.desc} · Зарплата ${euro(role.salary)}/день</small>
            </div>
            <span class="price">${euro(role.cost)}</span>
          </div>
          <button class="primary" onclick="hireRole('${role.id}')"
            ${state.staff >= 10 || state.cash < role.cost ? 'disabled' : ''}>
            Нанять · ${euro(role.cost)}
          </button>
        `).join('')}
      </div>
      <p class="muted">Максимум 9 сотрудников плюс основатель.</p>
    `;
  }

  if (tab === 'office') {
    el.innerHTML = `
<h2>Инвестиции в IMPERIYA</h2>
<p class="muted">Пополнение капитала компании</p>
<button class="primary" onclick="invest(10000)">+ €10 000</button>
<button class="primary" onclick="invest(50000)">+ €50 000</button>
<button class="primary" onclick="invest(100000)">+ €100 000</button>

      <div class="office-box">
        <h3>${state.office === 1 ? 'Небольшой офис' : 'Современный офис'}</h3>
        <p>Штаб-квартира компании в Амстердаме.</p>
        <div class="rowline">
          <div>
            <strong>Уровень офиса</strong>
            <small>Содержание: ${euro(state.office * 100)} / день</small>
          </div>
          <span class="price">${state.office}/2</span>
        </div>
        <button class="primary" onclick="upgrade()"
          ${state.office === 2 || state.cash < 4000 ? 'disabled' : ''}>
          Улучшить офис · €4 000
        </button>
      </div>

      <h2 style="margin:22px 0 8px">Международные филиалы</h2>
      <p class="muted">Открывай представительства IMPERIYA в других странах.</p>

      ${cities.map(city => {
        const owned = state.branches.some(branch => branch.id === city.id);
        return `
          <div class="contract">
            <div class="contract-top">
              <div>
                <h3>${city.name}</h3>
                <p>${city.country}</p>
              </div>
              <span class="tag">${owned ? 'ОТКРЫТ' : 'ДОСТУПЕН'}</span>
            </div>
            <div class="contract-meta">
              <span>Покупка <b>${euro(city.cost)}</b></span>
              <span>Доход <b>${euro(city.income)}/день</b></span>
              <span>Расходы <b>${euro(city.expense)}/день</b></span>
            </div>
            ${owned
  ? `<p>Сотрудники: ${(state.branches.find(branch => branch.id === city.id).staff || 0)}/10</p>
     <button class="primary"
       onclick="hireBranchStaff('${city.id}')"
       ${(state.branches.find(branch => branch.id === city.id).staff || 0) >= 10 || state.cash < 500 ? 'disabled' : ''}>
       Нанять сотрудника · €500
     </button>`
  : `<button class="primary" onclick="buyBranch('${city.id}')"
      ${state.cash < city.cost ? 'disabled' : ''}>
      Открыть филиал
    </button>`
}
              
              
                  
      
        
            }
          </div>
        `;
      }).join('')}
      

      <div class="rowline">
        <div>
          <strong>Доход филиалов</strong>
          <small>За один игровой день</small>
        </div>
        <span class="price">${euro(dailyBranchIncome())}</span>
      </div>   
      <h2 style="margin:22px 0 8px">Финансы компании</h2>

      <div class="rowline">
        <strong>Текущий баланс</strong>
        <span class="price">${euro(state.cash)}</span>
      </div>

      <div class="rowline">
        <strong>Доход контрактов и филиалов</strong>
        <span class="price">${euro(
          state.activeContracts.reduce(
            (sum, contract) => sum + contract.pay / contract.days, 0
          ) + dailyBranchIncome()
        )}</span>
      </div>

      <div class="rowline">
        <strong>Расходы компании</strong>
        <span class="price">${euro(dailyExpenses())}</span>
      </div>

      <div class="rowline">
        <strong>Чистая прибыль за день</strong>
        <span class="price">${euro(
          state.activeContracts.reduce(
            (sum, contract) => sum + contract.pay / contract.days, 0
          ) + dailyBranchIncome() - dailyExpenses()
        )}</span>
      </div>
            <div class="office-box">
        <h3>Резервная копия игры</h3>
        <p class="muted">Сохрани прогресс компании в файл и восстанови его при необходимости.</p>
        <button class="primary" onclick="exportSave()">Скачать резервную копию</button>
        <button class="primary" onclick="document.getElementById('saveFileInput').click()">Восстановить сохранение</button>
        <input id="saveFileInput" type="file" accept=".json,application/json"
          style="display:none" onchange="importSaveFile(this)">
        <p class="muted">Файл содержит баланс, сотрудников, филиалы, контракты и финансовую историю.</p>
      </div>

      <h2 style="margin:22px 0 8px">История финансов</h2>
           <div class="office-box">
  <h3>Развитие компании · 10 дней</h3>
  <canvas id="financeChart"
    style="width:100%;height:220px;display:block;">
  </canvas>
  <p class="muted">Баланс компании и чистая прибыль</p>
</div> 

      ${(state.financeHistory || []).slice(-10).reverse().map(item => `
                <div class="rowline">
          <strong>День ${item.day}</strong>
          <small>Баланс: ${euro(item.balance ?? 0)}</small>
          <span class="price">
            Доход: ${euro(item.income)} ·
            Расходы: ${euro(item.expenses)} ·
            Прибыль: ${euro(item.profit)}
          </span>
        </div>
      `).join('')}
  
    `;      
    drawFinanceChart();
  }
}
function drawFinanceChart() {
  const canvas = document.getElementById('financeChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const history = state.financeHistory || [];
  const daily = {};

  history.forEach(item => {
    daily[item.day] = item;
  });

  const data = Object.values(daily)
    .slice(-10);

  const width = canvas.clientWidth;
  const height = 220;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);

  ctx.clearRect(0, 0, width, height);

  if (data.length < 2) {
    ctx.fillStyle = '#888';
    ctx.font = '14px Arial';
    ctx.fillText('Нужно минимум 2 игровых дня', 10, 40);
    return;
  }

  const values = data.flatMap(item => [
    item.balance || 0,
    item.profit || 0
  ]);

  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values);
  const range = max - min;

  const x = i => 35 + i * (width - 50) / (data.length - 1);
  const y = value => height - 25 -
    ((value - min) / range) * (height - 50);

  function drawLine(key, color) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;

    data.forEach((item, i) => {
      const px = x(i);
      const py = y(item[key] || 0);

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });

    ctx.stroke();
  }

  drawLine('balance', '#36a2eb');
  drawLine('profit', '#2ecc71');

  ctx.fillStyle = '#888';
  ctx.font = '11px Arial';

  data.forEach((item, i) => {
    ctx.fillText('Д' + item.day, x(i) - 8, height - 5);
  });
}
function accept(id) {
  const contract = contracts.find(item => item.id === id);
  if (!contract || state.cash < contract.cost) return;

  state.cash -= contract.cost;
  state.activeContracts.push({ ...contract, left: contract.days });
  note(`Принят контракт «${contract.name}». Расходы: ${euro(contract.cost)}.`);
  save();
}
function hireBranchStaff(id) {
  const branch = state.branches.find(b => b.id === id);

  if (!branch) return;

  if ((branch.staff || 0) >= 10) {
    alert('Максимум 10 сотрудников!');
    return;
  }

  if (state.cash < 500) {
    alert('Недостаточно денег!');
    return;
  }

  state.cash -= 500;
  branch.staff = (branch.staff || 0) + 1;

  note('В филиал нанят сотрудник. Зарплата €100 в день.');
  save();
  render();
}
function hireRole(roleId) {
  const roles = {
    developer: { name: 'Разработчик', cost: 1500, salary: 350 },
    analyst: { name: 'Бизнес-аналитик', cost: 1800, salary: 300 },
    manager: { name: 'Менеджер проектов', cost: 2500, salary: 450 }
  };
  const role = roles[roleId];
  if (!role || state.staff >= 10 || state.cash < role.cost) return;

  state.cash -= role.cost;
  state.staffRoles[roleId]++;
  state.staff++;
  note(`Нанят сотрудник: ${role.name}. Зарплата ${euro(role.salary)} в день.`);
  save();
}

function hire() {
  hireRole('developer');
}

function upgrade() {
  if (state.office > 1 || state.cash < 4000) return;

  state.cash -= 4000;
  state.office = 2;
  state.rep = Math.min(100, state.rep + 3);
  note('Офис улучшен. Репутация выросла на 3 пункта.');
  save();
}

function buyBranch(id) {
  const city = cities.find(item => item.id === id);
  if (!city || state.cash < city.cost) return;
  if (state.branches.some(branch => branch.id === id)) return;

  state.cash -= city.cost;
  state.branches.push({ ...city });
  state.rep = Math.min(100, state.rep + 2);

  note(`Открыт филиал в городе ${city.name}.`);
  save();
}


function invest(amount) {
  const allowed = [10000, 50000, 100000];

  if (!allowed.includes(amount)) return;

  state.cash += amount;
  note(`Инвестиции в компанию: ${euro(amount)}.`);
  save();
}
function nextDay() {
  state.day++;

  const expenses = dailyExpenses();
  const branchIncome = dailyBranchIncome();

  state.cash += branchIncome - expenses;
    if (!state.financeHistory) state.financeHistory = [];

  state.financeHistory.push({
    day: state.day,
    income: branchIncome,
    expenses: expenses,
    profit: branchIncome - expenses,
balance: state.cash
  });

  const finished = [];

  const productivity = state.staffRoles.developer * 5 +
    state.staffRoles.analyst * 4 +
    state.staffRoles.manager * 3;
  const workRate = 1 + productivity / 100;

  state.activeContracts.forEach(contract => {
    contract.left -= workRate;
    if (contract.left <= 0) finished.push(contract);
  });

  state.activeContracts = state.activeContracts.filter(
    contract => contract.left > 0
  );

  finished.forEach(contract => {
    state.cash += contract.pay;
      if (!state.financeHistory) state.financeHistory = [];
      state.financeHistory.push({
        day: state.day,
        income: contract.pay,
        expenses: 0,
        profit: contract.pay,
balance: state.cash
      });
    state.rep = Math.min(100, state.rep + contract.rep);
    state.completed.push(contract.id);
    note(`Контракт «${contract.name}» завершён. Получено ${euro(contract.pay)}.`);
  });

  note(
    `Доход филиалов: ${euro(branchIncome)}. Ежедневные расходы: ${euro(expenses)}.`
  );

  if (state.cash < 0) {
    note('Внимание: отрицательный баланс. Следи за расходами компании.');
  }

  save();
}

$('projectsBtn').onclick = () => renderTab('projects');
$('staffBtn').onclick = () => renderTab('staff');
$('officeBtn').onclick = () => renderTab('office');
$('nextDay').onclick = nextDay;

render();
