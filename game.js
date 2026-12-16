
const initialState = {
  day: 1,
  cash: 10000,
  rep: 10,
  staff: 1,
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
  return (state.staff - 1) * 350 +
    state.office * 100 +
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
            <small>Осталось дней: ${contract.left} · Выплата ${euro(contract.pay)}</small>
          </div>
          <span class="tag">В РАБОТЕ</span>
        </div>
      `).join('') || '<p class="muted">Пока нет активных проектов.</p>');
  }

  if (tab === 'staff') {
    el.innerHTML = `
      <div class="rowline">
        <div>
          <strong>Основатель</strong>
          <small>Управление компанией · Зарплата не начисляется</small>
        </div>
        <span class="tag">ОСНОВАТЕЛЬ</span>
      </div>
      <div class="rowline">
        <div>
          <strong>Младший разработчик</strong>
          <small>Зарплата €350 за день.</small>
        </div>
        <span class="price">€1 500</span>
      </div>
      <button class="primary" onclick="hire()"
        ${state.staff >= 10 || state.cash < 1500 ? 'disabled' : ''}>
        Нанять сотрудника · €1 500
      </button>
      <p class="muted">Максимум 10 сотрудников в центральном офисе.</p>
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
function hire() {
  if (state.staff >= 10 || state.cash < 1500) return;

  state.cash -= 1500;
  state.staff++;
  note(`Нанят младший разработчик. Всего сотрудников: ${state.staff}. Зарплата €350 в день.`);
  save();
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

  state.activeContracts.forEach(contract => {
    contract.left--;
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
