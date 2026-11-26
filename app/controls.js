// HomeLedger controls: every control on the site, wired by delegation.
// One listener per event type on the document, so controls work on every
// page as soon as it renders. Each action updates the data and re-renders
// the page (or the part that changed), then saves the edit locally.

function hlRerender() {
  hlRender();
}

document.addEventListener('change', function (ev) {
  var t = ev.target;
  if (!t || !t.matches) return;
  // Month selector (dashboard, transactions, budget, reports).
  if (t.classList.contains('month-select')) {
    HLState.month = t.value;
    hlRerender();
    return;
  }
  // Planned-amount editing on the budget page: update totals live.
  if (t.classList.contains('plan-input')) {
    var cat = t.getAttribute('data-category');
    var v = parseFloat(t.value);
    if (!isNaN(v) && v >= 0) {
      HLEdits.planned[cat] = Math.round(v * 100) / 100;
      hlSaveEdits();
      hlRerender();
    }
  }
});

document.addEventListener('input', function (ev) {
  var t = ev.target;
  if (!t || !t.matches) return;
  // Live search on the transactions page.
  if (t.id === 'tx-search') {
    HLState.txSearch = t.value;
    var pos = t.selectionStart;
    hlRerender();
    var again = document.getElementById('tx-search');
    if (again) {
      again.focus();
      try { again.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
    }
  }
  // Planned-amount editing, live as the number changes.
  if (t.classList.contains('plan-input')) {
    var cat = t.getAttribute('data-category');
    var v = parseFloat(t.value);
    if (!isNaN(v) && v >= 0) {
      HLEdits.planned[cat] = Math.round(v * 100) / 100;
      hlSaveEdits();
      var income = HOMELEDGER_DATA.income.total;
      var planned = hlPlanTotal();
      var spent = hlSpentTotal(HLState.month);
      var set = function (id, text) {
        var node = document.getElementById(id);
        if (node) node.textContent = text;
      };
      set('budget-planned', hlMoney(planned));
      set('budget-spent', hlMoney(spent));
      set('budget-surplus', hlMoney(income - planned));
      var note = document.getElementById('budget-note');
      if (note) {
        note.textContent = 'Planned ' + hlMoney(planned) + ' of ' + hlMoney(income) +
          ' income — ' + hlMoney(income - planned) + ' set aside as surplus.';
      }
    }
  }
});

document.addEventListener('click', function (ev) {
  var t = ev.target;
  if (!t || !t.closest) return;
  var btn = t.closest('[data-action]');
  if (!btn) return;
  var action = btn.getAttribute('data-action');
  // Category filter chips on the transactions page.
  if (action === 'tx-filter') {
    HLState.txCategory = btn.getAttribute('data-category');
    hlRerender();
    return;
  }
  // Sortable transaction columns: click toggles asc/desc.
  if (action === 'tx-sort') {
    var key = btn.getAttribute('data-key');
    if (HLState.txSortKey === key) HLState.txSortDir = -HLState.txSortDir;
    else { HLState.txSortKey = key; HLState.txSortDir = key === 'date' ? -1 : 1; }
    hlRerender();
    return;
  }
  // Savings goal contribution buttons.
  if (action === 'goal-add') {
    var goalId = btn.getAttribute('data-goal');
    var amount = parseFloat(btn.getAttribute('data-amount')) || 0;
    HLEdits.goalContrib[goalId] = (HLEdits.goalContrib[goalId] || 0) + amount;
    hlSaveEdits();
    hlRerender();
    return;
  }
  // Trend chart type toggle on the reports page.
  if (action === 'trend-toggle') {
    HLState.trendMode = btn.getAttribute('data-mode');
    hlRerender();
    return;
  }
});

document.addEventListener('submit', function (ev) {
  var form = ev.target;
  if (!form || !form.id) return;
  ev.preventDefault();
  // Add-transaction form.
  if (form.id === 'tx-form') {
    var date = form.elements['date'].value || '2026-11-16';
    var merchant = (form.elements['merchant'].value || '').trim();
    var category = form.elements['category'].value;
    var amount = parseFloat(form.elements['amount'].value);
    if (!merchant || isNaN(amount) || amount <= 0) return;
    HLEdits.addedTx.push({
      month: HLState.month, date: date, merchant: merchant,
      category: category, amount: Math.round(amount * 100) / 100
    });
    hlSaveEdits();
    HLState.txCategory = 'all';
    HLState.txSearch = '';
    hlRerender();
    return;
  }
  // Add-goal form.
  if (form.id === 'goal-form') {
    var name = (form.elements['name'].value || '').trim();
    var target = parseFloat(form.elements['target'].value);
    if (!name || isNaN(target) || target <= 0) return;
    var id = 'custom-' + Date.now().toString(36);
    HLEdits.customGoals.push({ id: id, name: name, target: Math.round(target * 100) / 100 });
    hlSaveEdits();
    hlRerender();
  }
});
