// HomeLedger views: one render function per page, each building its DOM
// from the sample data in data.js plus the household's own edits.
// All figures come from these helpers so every page agrees with every other.

var HLState = {
  month: '2026-11',
  txCategory: 'all',
  txSearch: '',
  txSortKey: 'date',
  txSortDir: -1,
  trendMode: 'line'
};

// ---- edits (in-memory + localStorage; shot mode ignores them) ----
var HL_STORAGE_KEY = 'homeledger-v1';

function hlLoadEdits() {
  try {
    var raw = localStorage.getItem(HL_STORAGE_KEY);
    if (!raw) return { planned: {}, addedTx: [], goalContrib: {}, customGoals: [] };
    var parsed = JSON.parse(raw);
    return {
      planned: parsed.planned || {},
      addedTx: parsed.addedTx || [],
      goalContrib: parsed.goalContrib || {},
      customGoals: parsed.customGoals || []
    };
  } catch (e) {
    return { planned: {}, addedTx: [], goalContrib: {}, customGoals: [] };
  }
}

var HLEdits = hlLoadEdits();

function hlSaveEdits() {
  try { localStorage.setItem(HL_STORAGE_KEY, JSON.stringify(HLEdits)); } catch (e) { /* private mode */ }
}

function hlResetEdits() {
  HLEdits = { planned: {}, addedTx: [], goalContrib: {}, customGoals: [] };
  try { localStorage.removeItem(HL_STORAGE_KEY); } catch (e) { /* ignore */ }
}

// ---- effective data: sample + the household's edits ----
function hlPlan(cat) {
  var v = HLEdits.planned[cat];
  return v === undefined ? HOMELEDGER_DATA.plan[cat] : v;
}

function hlPlanTotal() {
  var t = 0;
  HOMELEDGER_DATA.categories.forEach(function (c) { t += hlPlan(c.id); });
  return t;
}

function hlActual(month, cat) {
  var base = HOMELEDGER_DATA.actuals[month][cat] || 0;
  var extra = 0;
  HLEdits.addedTx.forEach(function (tx) {
    if (tx.month === month && tx.category === cat) extra += tx.amount;
  });
  return base + extra;
}

function hlSpentTotal(month) {
  var t = 0;
  HOMELEDGER_DATA.categories.forEach(function (c) { t += hlActual(month, c.id); });
  return t;
}

function hlTransactions(month) {
  var base = HOMELEDGER_DATA.transactions[month] || [];
  var added = HLEdits.addedTx.filter(function (tx) { return tx.month === month; });
  return base.concat(added);
}

function hlGoals() {
  var list = HOMELEDGER_DATA.goals.map(function (g) {
    return {
      id: g.id, name: g.name, target: g.target,
      saved: g.saved + (HLEdits.goalContrib[g.id] || 0), note: g.note, custom: false
    };
  });
  HLEdits.customGoals.forEach(function (g) {
    list.push({
      id: g.id, name: g.name, target: g.target,
      saved: HLEdits.goalContrib[g.id] || 0, note: 'A goal the household added.', custom: true
    });
  });
  return list;
}

function hlMonthLabel(month) {
  var m = HOMELEDGER_DATA.months.find(function (x) { return x.id === month; });
  return m ? m.label : month;
}

function hlCategory(catId) {
  var c = HOMELEDGER_DATA.categories.find(function (x) { return x.id === catId; });
  return c || { id: catId, label: catId, color: '#718096' };
}

// ---- formatting ----
function hlMoney(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function hlMoneyCents(n) {
  return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function hlEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function hlDateLabel(iso) {
  var parts = iso.split('-');
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[parseInt(parts[1], 10) - 1] + ' ' + parseInt(parts[2], 10);
}

function hlMonthSelect() {
  var opts = HOMELEDGER_DATA.months.map(function (m) {
    return '<option value="' + m.id + '"' + (m.id === HLState.month ? ' selected' : '') + '>' + m.label + '</option>';
  }).join('');
  return '<label class="month-picker">Month <select class="month-select" data-action="month-change" aria-label="Choose month">' + opts + '</select></label>';
}

function hlBackLink() {
  return '<p class="back-link"><a href="#/">&larr; Back to dashboard</a></p>';
}

// ---- Dashboard ----
function renderDashboard(el) {
  var month = HLState.month;
  var income = HOMELEDGER_DATA.income.total;
  var spent = hlSpentTotal(month);
  var planned = hlPlanTotal();
  var remaining = planned - spent;
  var surplus = income - planned;
  var midMonth = month === '2026-11';
  var barRows = HOMELEDGER_DATA.categories.map(function (c) {
    return { label: c.label, value: hlActual(month, c.id), color: c.color };
  });
  var health = HOMELEDGER_DATA.categories.map(function (c) {
    var p = hlPlan(c.id), a = hlActual(month, c.id);
    var over = a - p;
    return {
      label: c.label,
      text: over > 0 ? 'Over by ' + hlMoney(over) : 'On track — ' + hlMoney(p - a) + ' left',
      over: over > 0
    };
  });
  var latest = hlTransactions(month).slice().sort(function (a, b) {
    return b.date.localeCompare(a.date);
  }).slice(0, 5);
  var goals = hlGoals();
  var html = ''
    + '<div class="page-head"><div><h1>' + hlMonthLabel(month) + ' budget at a glance</h1>'
    + '<p class="lede">The Rivera household — two incomes, one plan, every dollar accounted for.</p></div>'
    + hlMonthSelect() + '</div>'
    + '<section class="cards">'
    + '<div class="card"><span class="card-label">Take-home pay · ' + hlMonthLabel(month) + '</span><span class="card-value">' + hlMoney(income) + '</span><span class="card-note">Maya $2,900 + Daniel $1,950</span></div>'
    + '<div class="card"><span class="card-label">Spent so far · ' + hlMonthLabel(month) + '</span><span class="card-value">' + hlMoney(spent) + '</span><span class="card-note">' + (midMonth ? 'Mid-month, to 15 November' : 'Full month, final') + '</span></div>'
    + '<div class="card"><span class="card-label">Left in the plan</span><span class="card-value">' + hlMoney(remaining) + '</span><span class="card-note">of ' + hlMoney(planned) + ' planned</span></div>'
    + '<div class="card accent"><span class="card-label">Planned surplus</span><span class="card-value">' + hlMoney(surplus) + '</span><span class="card-note">Income minus plan — goes to savings</span></div>'
    + '</section>'
    + '<section class="panel"><h2>Spending by category</h2>'
    + '<canvas id="chart-spending" class="chart-bar" height="330" role="img" aria-label="Bar chart of spending by category"></canvas></section>'
    + '<div class="two-col">'
    + '<section class="panel"><h2>Budget health</h2><ul class="health-list">'
    + health.map(function (h) {
      return '<li class="' + (h.over ? 'over' : 'ok') + '"><span>' + h.label + '</span><strong>' + h.text + '</strong></li>';
    }).join('')
    + '</ul></section>'
    + '<section class="panel"><h2>Latest transactions</h2><ul class="tx-list">'
    + latest.map(function (tx) {
      return '<li><span class="tx-date">' + hlDateLabel(tx.date) + '</span><span class="tx-merchant">' + hlEsc(tx.merchant) + '</span><span class="tx-cat">' + hlCategory(tx.category).label + '</span><strong>' + hlMoneyCents(tx.amount) + '</strong></li>';
    }).join('')
    + '</ul><p><a href="#/transactions">See all transactions &rarr;</a></p></section>'
    + '</div>'
    + '<section class="panel"><h2>Savings goals</h2><div class="goal-strip">'
    + goals.map(function (g) {
      var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="goal-mini"><div class="goal-mini-head"><span>' + hlEsc(g.name) + '</span><strong>' + pct + '%</strong></div>'
        + '<div class="progress"><div class="progress-fill" style="width:' + pct + '%"></div></div>'
        + '<span class="goal-mini-amount">' + hlMoney(g.saved) + ' of ' + hlMoney(g.target) + '</span></div>';
    }).join('')
    + '</div><p><a href="#/goals">Manage savings goals &rarr;</a></p></section>';
  el.innerHTML = html;
  var canvas = document.getElementById('chart-spending');
  if (canvas) chartBar(canvas, barRows);
}

// ---- Transactions ----
function hlFilteredTransactions() {
  var list = hlTransactions(HLState.month).slice();
  if (HLState.txCategory !== 'all') {
    list = list.filter(function (tx) { return tx.category === HLState.txCategory; });
  }
  var q = HLState.txSearch.trim().toLowerCase();
  if (q) {
    list = list.filter(function (tx) {
      return tx.merchant.toLowerCase().indexOf(q) !== -1 ||
        hlCategory(tx.category).label.toLowerCase().indexOf(q) !== -1;
    });
  }
  var key = HLState.txSortKey, dir = HLState.txSortDir;
  list.sort(function (a, b) {
    var av = key === 'amount' ? a.amount : (key === 'merchant' ? a.merchant : a.date);
    var bv = key === 'amount' ? b.amount : (key === 'merchant' ? b.merchant : b.date);
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return list;
}

function renderTransactions(el) {
  var month = HLState.month;
  var list = hlFilteredTransactions();
  var full = hlTransactions(month);
  var total = full.reduce(function (s, tx) { return s + tx.amount; }, 0);
  var chips = [{ id: 'all', label: 'All' }].concat(HOMELEDGER_DATA.categories).map(function (c) {
    return '<button type="button" class="chip' + (HLState.txCategory === c.id ? ' active' : '') + '" data-action="tx-filter" data-category="' + c.id + '">' + c.label + '</button>';
  }).join('');
  function sortArrow(key) {
    if (HLState.txSortKey !== key) return '';
    return HLState.txSortDir === 1 ? ' ▲' : ' ▼';
  }
  var rows = list.map(function (tx) {
    return '<tr><td>' + hlDateLabel(tx.date) + '</td><td>' + hlEsc(tx.merchant) + '</td><td>' + hlCategory(tx.category).label + '</td><td class="num">' + hlMoneyCents(tx.amount) + '</td></tr>';
  }).join('');
  var catOptions = HOMELEDGER_DATA.categories.map(function (c) {
    return '<option value="' + c.id + '">' + c.label + '</option>';
  }).join('');
  var partial = month !== '2026-11'
    ? '<p class="note">September and October show the month&rsquo;s largest transactions. November shows every transaction.</p>' : '';
  var html = hlBackLink()
    + '<div class="page-head"><div><h1>Transactions</h1>'
    + '<p class="lede">Every dollar the Rivera household spent in ' + hlMonthLabel(month) + ' — ' + full.length + ' transactions, ' + hlMoneyCents(total) + ' in total.</p></div>'
    + hlMonthSelect() + '</div>'
    + partial
    + '<section class="panel"><div class="tx-tools"><div class="chips">' + chips + '</div>'
    + '<input type="search" id="tx-search" class="search" placeholder="Search merchant or category…" value="' + hlEsc(HLState.txSearch) + '" aria-label="Search transactions"></div>'
    + '<div class="table-wrap"><table class="tx-table"><thead><tr>'
    + '<th><button type="button" class="sort-btn" data-action="tx-sort" data-key="date">Date' + sortArrow('date') + '</button></th>'
    + '<th><button type="button" class="sort-btn" data-action="tx-sort" data-key="merchant">Merchant' + sortArrow('merchant') + '</button></th>'
    + '<th>Category</th>'
    + '<th class="num"><button type="button" class="sort-btn" data-action="tx-sort" data-key="amount">Amount' + sortArrow('amount') + '</button></th>'
    + '</tr></thead><tbody>' + (rows || '<tr><td colspan="4">No transactions match.</td></tr>') + '</tbody></table></div>'
    + '<p class="note">' + list.length + ' shown of ' + full.length + ' transactions.</p></section>'
    + '<section class="panel"><h2>Add a transaction</h2>'
    + '<form id="tx-form" class="form-grid"><label>Date <input type="date" name="date" value="2026-11-16" required></label>'
    + '<label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart groceries" required></label>'
    + '<label>Category <select name="category">' + catOptions + '</select></label>'
    + '<label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>'
    + '<button type="submit" class="btn">Add transaction</button></form>'
    + '<p class="note">It appears in the table at once and updates the month totals, the dashboard and the charts.</p></section>';
  el.innerHTML = html;
}

// ---- Budget planner ----
function renderBudget(el) {
  var month = HLState.month;
  var income = HOMELEDGER_DATA.income.total;
  var rows = HOMELEDGER_DATA.categories.map(function (c) {
    var p = hlPlan(c.id), a = hlActual(month, c.id);
    return { label: c.label, planned: p, actual: a };
  });
  var plannedTotal = hlPlanTotal();
  var spentTotal = hlSpentTotal(month);
  var tableRows = HOMELEDGER_DATA.categories.map(function (c) {
    var p = hlPlan(c.id), a = hlActual(month, c.id);
    var left = p - a;
    return '<tr><td>' + c.label + '</td>'
      + '<td><input type="number" class="plan-input" data-category="' + c.id + '" value="' + p + '" min="0" step="1" aria-label="Planned amount for ' + c.label + '"></td>'
      + '<td class="num">' + hlMoney(a) + '</td>'
      + '<td class="num ' + (left < 0 ? 'over-text' : '') + '">' + hlMoney(left) + '</td></tr>';
  }).join('');
  var html = hlBackLink()
    + '<div class="page-head"><div><h1>Monthly budget planner</h1>'
    + '<p class="lede">Set the plan for ' + hlMonthLabel(month) + ', then watch the plan against what the household actually spent. Edit any planned amount — the totals and the surplus update live.</p></div>'
    + hlMonthSelect() + '</div>'
    + '<section class="panel"><div class="totals-strip">'
    + '<div><span class="card-label">Take-home pay</span><strong id="budget-income">' + hlMoney(income) + '</strong></div>'
    + '<div><span class="card-label">Total planned</span><strong id="budget-planned">' + hlMoney(plannedTotal) + '</strong></div>'
    + '<div><span class="card-label">Spent so far</span><strong id="budget-spent">' + hlMoney(spentTotal) + '</strong></div>'
    + '<div><span class="card-label">Planned surplus</span><strong id="budget-surplus">' + hlMoney(income - plannedTotal) + '</strong></div>'
    + '</div>'
    + '<p class="note" id="budget-note">Planned ' + hlMoney(plannedTotal) + ' of ' + hlMoney(income) + ' income — ' + hlMoney(income - plannedTotal) + ' set aside as surplus.</p>'
    + '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Remaining</th></tr></thead><tbody>'
    + tableRows + '</tbody></table></div></section>'
    + '<section class="panel"><h2>Planned vs spent</h2>'
    + '<canvas id="chart-paired" class="chart-bar" height="380" role="img" aria-label="Planned versus spent by category"></canvas></section>';
  el.innerHTML = html;
  var canvas = document.getElementById('chart-paired');
  if (canvas) chartPairedBar(canvas, rows);
}

// ---- Savings goals ----
function renderGoals(el) {
  var goals = hlGoals();
  var totalSaved = goals.reduce(function (s, g) { return s + g.saved; }, 0);
  var totalTarget = goals.reduce(function (s, g) { return s + g.target; }, 0);
  var cards = goals.map(function (g) {
    var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    var left = Math.max(0, g.target - g.saved);
    return '<article class="goal-card"><h3>' + hlEsc(g.name) + '</h3>'
      + '<p class="goal-note">' + hlEsc(g.note) + '</p>'
      + '<div class="progress big"><div class="progress-fill" style="width:' + pct + '%"></div></div>'
      + '<p class="goal-amounts"><strong>' + hlMoney(g.saved) + '</strong> saved of ' + hlMoney(g.target) + ' target · ' + pct + '% · ' + hlMoney(left) + ' to go</p>'
      + '<div class="goal-actions"><button type="button" class="btn small" data-action="goal-add" data-goal="' + g.id + '" data-amount="50">Add $50</button>'
      + '<button type="button" class="btn small" data-action="goal-add" data-goal="' + g.id + '" data-amount="100">Add $100</button></div></article>';
  }).join('');
  var html = hlBackLink()
    + '<div class="page-head"><div><h1>Savings goals</h1>'
    + '<p class="lede">Three goals the Rivera household is working toward — ' + hlMoney(totalSaved) + ' saved of ' + hlMoney(totalTarget) + ' in total. Tap a button to add money and watch the bar move.</p></div></div>'
    + '<section class="goal-grid">' + cards + '</section>'
    + '<section class="panel"><h2>Add a custom goal</h2>'
    + '<form id="goal-form" class="form-grid"><label>Goal name <input type="text" name="name" placeholder="e.g. New bikes for the kids" required></label>'
    + '<label>Target amount (USD) <input type="number" name="target" min="1" step="1" placeholder="500" required></label>'
    + '<button type="submit" class="btn">Add goal</button></form>'
    + '<p class="note">The new goal appears above with its own progress bar and Add buttons.</p></section>';
  el.innerHTML = html;
}

// ---- Reports ----
function renderReports(el) {
  var month = HLState.month;
  var trendPoints = HOMELEDGER_DATA.months.map(function (m) {
    return { label: m.short + ' ’26', value: hlSpentTotal(m.id) };
  });
  var donutRows = HOMELEDGER_DATA.categories.map(function (c) {
    return { label: c.label, value: hlActual(month, c.id), color: c.color };
  });
  var ranked = donutRows.slice().sort(function (a, b) { return b.value - a.value; }).slice(0, 5);
  var planned = hlPlanTotal();
  var spent = hlSpentTotal(month);
  var html = hlBackLink()
    + '<div class="page-head"><div><h1>Reports</h1>'
    + '<p class="lede">How the Rivera household&rsquo;s spending moved across September, October and ' + hlMonthLabel(month) + '.</p></div>'
    + hlMonthSelect() + '</div>'
    + '<section class="panel"><div class="panel-head"><h2>Monthly spending trend</h2>'
    + '<div class="toggle" role="group" aria-label="Chart type">'
    + '<button type="button" class="toggle-btn' + (HLState.trendMode === 'line' ? ' active' : '') + '" data-action="trend-toggle" data-mode="line">Line</button>'
    + '<button type="button" class="toggle-btn' + (HLState.trendMode === 'bar' ? ' active' : '') + '" data-action="trend-toggle" data-mode="bar">Bars</button>'
    + '</div></div>'
    + '<canvas id="chart-trend" class="chart-trend" height="300" role="img" aria-label="Monthly spending trend"></canvas>'
    + '<p class="insight">' + hlEsc(HOMELEDGER_DATA.insights[month]) + '</p></section>'
    + '<div class="two-col">'
    + '<section class="panel"><h2>Where ' + hlMonthLabel(month) + ' went</h2>'
    + '<canvas id="chart-donut" class="chart-donut" height="300" role="img" aria-label="Spending by category donut chart"></canvas></section>'
    + '<section class="panel"><h2>Biggest categories · ' + hlMonthLabel(month) + '</h2><ol class="ranked">'
    + ranked.map(function (r, i) {
      return '<li><span class="rank-num">' + (i + 1) + '</span><span>' + r.label + '</span><strong>' + hlMoney(r.value) + '</strong></li>';
    }).join('')
    + '</ol><p class="note">Total spent ' + hlMoney(spent) + ' of ' + hlMoney(planned) + ' planned (' + Math.round((spent / planned) * 100) + '% of the plan).</p></section>'
    + '</div>';
  el.innerHTML = html;
  var trend = document.getElementById('chart-trend');
  if (trend) chartTrend(trend, trendPoints, HLState.trendMode);
  var donut = document.getElementById('chart-donut');
  if (donut) chartDonut(donut, donutRows);
}

// ---- About ----
function renderAbout(el) {
  var html = hlBackLink()
    + '<div class="page-head"><div><h1>About &amp; sample data</h1>'
    + '<p class="lede">What HomeLedger is, and how to try every tool on it.</p></div></div>'
    + '<section class="panel about"><h2>What this site is</h2>'
    + '<p>HomeLedger is a household budget planner for one family&rsquo;s money: what comes in, what goes out, what is set aside, and what the household is saving for. It is built for people managing a household budget — a parent checking whether groceries are on track, a couple planning next month, anyone who wants the numbers in one calm place.</p>'
    + '<h2>The sample household</h2>'
    + '<p>Every figure on this site belongs to a fictional sample household, the Rivera family — Maya and Daniel, two incomes totalling $4,850 a month, and their two children. The figures are coherent across the pages: the same November plan, the same transactions and the same savings goals appear on the dashboard, in the planner and in the reports, so you can follow a dollar from the plan to the table to the chart.</p>'
    + '<p>November is shown mid-month (spending to 15 November); September and October are complete months. The sample lets you try everything: change the month, add a transaction, edit a planned amount, put money toward a goal, or add a goal of your own.</p>'
    + '<h2>How each page works</h2>'
    + '<ul><li><strong>Dashboard</strong> — the month at a glance: income, spending, what is left, the plan&rsquo;s surplus, spending by category, budget health and the latest transactions.</li>'
    + '<li><strong>Transactions</strong> — the full list for the month, with category filters, search, sortable columns and a form that adds a transaction for real.</li>'
    + '<li><strong>Budget planner</strong> — the monthly plan by category. Edit any planned amount and the totals, the surplus and the chart update at once.</li>'
    + '<li><strong>Savings goals</strong> — one card per goal with a progress bar. The Add $50 and Add $100 buttons move the saved amount for real, and you can add a goal of your own.</li>'
    + '<li><strong>Reports</strong> — the three-month spending trend (switch it between a line and bars), the month&rsquo;s spending as a donut, the biggest categories, and a plain-language insight for the month.</li></ul>'
    + '<h2>Your data stays in your browser</h2>'
    + '<p>Nothing you type leaves this page. Edits are kept in the browser&rsquo;s own storage so a reload keeps them, and reloading the sample restores the Rivera figures. The site makes no network requests at all — no trackers, no accounts, no wallet, no password.</p>'
    + '<p><a href="#/">Back to the dashboard &rarr;</a></p></section>';
  el.innerHTML = html;
}

var HLViews = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  budget: renderBudget,
  goals: renderGoals,
  reports: renderReports,
  about: renderAbout
};
