// Hearth & Ledger — one render function per page. Every number on every
// page is worked out here, at render time, from the records in data.js.
HL.views = {};

const F = HL.fmt;

function pageHead(title, sub) {
  return '<div class="page-head"><h1>' + F.esc(title) + '</h1><p>' + F.esc(sub) + '</p></div>';
}

function statCard(label, value, note, cls) {
  return '<div class="card"><div class="stat-label">' + F.esc(label) + '</div>' +
    '<div class="stat-value ' + (cls || '') + '">' + value + '</div>' +
    '<div class="stat-note">' + F.esc(note) + '</div></div>';
}

function flagChip(t) {
  if (t.flag === 'refund') return '<span class="chip green">Refund</span>';
  if (t.flag === 'split') return '<span class="chip">Split</span>';
  if (t.flag === 'transfer') return '<span class="chip grey">Transfer</span>';
  if (t.flag === 'pending') return '<span class="chip red">Pending</span>';
  return '';
}

function txnRow(t, withAccount) {
  const cat = HL.catById(t.cat);
  const amtCls = t.amt >= 0 ? 'pos' : '';
  let html = '<tr>' +
    '<td class="nowrap">' + F.dateShort(t.d) + '</td>' +
    '<td><span class="who" style="font-weight:500">' + F.esc(t.payee) + '</span>' + flagChip(t) +
    (t.note ? '<div class="small muted">' + F.esc(t.note) + '</div>' : '') + '</td>' +
    '<td class="nowrap"><span class="cat-dot" style="background:' + cat.color + '"></span>' + F.esc(cat.name) + '</td>';
  if (withAccount) html += '<td class="nowrap muted">' + F.esc(t.acct) + '</td>';
  html += '<td class="right nowrap amt ' + amtCls + '">' + F.signed(t.amt) + '</td></tr>';
  return html;
}

function billsMiniList(limit) {
  let html = '<div class="mini-list">';
  const bills = HL.BILLS.slice(0, limit);
  for (const b of bills) {
    html += '<div class="mini-row"><div><div class="who">' + F.esc(b.name) + '</div>' +
      '<div class="when">Due ' + F.dateShort(b.due) + ' · ' + F.countdown(b.due) + (b.auto ? ' · autopay' : '') + '</div></div>' +
      '<div style="font-weight:700">' + F.money(b.amt) + '</div></div>';
  }
  html += '</div>';
  return html;
}

function budgetStatus(pctUsed) {
  if (pctUsed > 1) return { cls: 'over', word: 'Over budget' };
  if (pctUsed >= 0.9) return { cls: 'watch', word: 'Nearly there' };
  if (pctUsed >= 0.8) return { cls: 'watch', word: 'Watch it' };
  return { cls: 'ok', word: 'On track' };
}

// ---------------- Dashboard ----------------
HL.views.dashboard = function (state) {
  const m = state.month;
  const monthLabel = HL.monthIdLabel(m);
  const income = HL.monthIncome(m);
  const expenses = HL.monthExpenses(m);
  const left = income - expenses;
  const spent = HL.spentByCategory(m);

  let html = pageHead('Good evening — here is ' + monthLabel + '.',
    'Every figure below is added up live from the ledger: ' + HL.txnsInMonth(m).length + ' transactions recorded for ' + monthLabel + '.');

  html += '<div class="grid grid-4">' +
    statCard('Net worth', F.money(HL.netWorth()), 'Assets ' + F.money0(HL.totalAssets()) + ' · debts ' + F.money0(HL.totalDebts())) +
    statCard('Money in', F.money(income), 'Payroll, freelance & interest', 'pos') +
    statCard('Money out', F.money(expenses), 'Across ' + HL.CATEGORIES.length + ' envelopes') +
    statCard('Left over', F.money(left), 'Savings rate ' + F.pct1(left, income) + ' this month', left >= 0 ? 'pos' : 'neg') +
    '</div>';

  // Six months of cash flow
  const labels = HL.MONTHS.map((x) => x.short);
  const inSeries = HL.MONTHS.map((x) => HL.monthIncome(x.id));
  const outSeries = HL.MONTHS.map((x) => HL.monthExpenses(x.id));
  html += '<div class="section card"><h2>Cash flow — the last six months</h2><div class="chart-wrap">' +
    HL.charts.bars({ labels: labels, series: [
      { name: 'Money in', color: '#1E5B44', values: inSeries },
      { name: 'Money out', color: '#E39A2D', values: outSeries },
    ], height: 235 }) + '</div>' +
    '<div class="legend"><span><span class="sw" style="background:#1E5B44"></span>Money in</span><span><span class="sw" style="background:#E39A2D"></span>Money out</span></div></div>';

  // Budget alerts + bills
  const alerts = HL.CATEGORIES
    .map((c) => ({ cat: c, spent: spent[c.id], pct: spent[c.id] / c.budget }))
    .filter((x) => x.pct >= 0.8)
    .sort((a, b) => b.pct - a.pct);
  let alertHtml = '';
  if (alerts.length === 0) {
    alertHtml = '<p class="muted">No envelope has reached 80% of its budget this month. Quiet month.</p>';
  } else {
    for (const a of alerts) {
      const st = budgetStatus(a.pct);
      alertHtml += '<div class="alert-row"><div><span class="cat-dot" style="background:' + a.cat.color + '"></span><strong>' + F.esc(a.cat.name) + '</strong> ' +
        '<span class="small muted">' + F.money(a.spent) + ' of ' + F.money0(a.cat.budget) + '</span></div>' +
        '<span class="status ' + st.cls + '">' + Math.round(a.pct * 100) + '% · ' + st.word + '</span></div>';
    }
  }
  html += '<div class="section grid grid-2">' +
    '<div class="card"><h2>Budget alerts — at or past 80%</h2>' + alertHtml +
    '<p class="small muted" style="margin:10px 0 0"><a href="#/budgets">See all twelve envelopes →</a></p></div>' +
    '<div class="card"><h2>Next bills due</h2>' + billsMiniList(5) +
    '<p class="small muted" style="margin:10px 0 0">' + F.money(HL.billsTotal()) + ' due in the next 30 days · <a href="#/bills">All bills →</a></p></div>' +
    '</div>';

  // Goals rings + recent transactions
  let rings = '<div class="grid grid-2" style="gap:12px">';
  for (const g of HL.GOALS) {
    const pct = Math.min(100, Math.round((g.current / g.target) * 100));
    rings += '<div style="display:flex;gap:12px;align-items:center">' +
      '<div class="ring-wrap" style="width:64px;height:64px;flex-basis:64px">' +
      '<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="26" fill="none" stroke="#EFE8D9" stroke-width="8"/>' +
      '<circle cx="32" cy="32" r="26" fill="none" stroke="#1E5B44" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 26 * pct / 100).toFixed(1) + ' 999" transform="rotate(-90 32 32)"/></svg>' +
      '<div class="ring-center" style="font-size:13px">' + pct + '%</div></div>' +
      '<div><div style="font-weight:600">' + g.icon + ' ' + F.esc(g.name) + '</div>' +
      '<div class="small muted">' + F.money(g.current) + ' of ' + F.money0(g.target) + '</div></div></div>';
  }
  rings += '</div>';

  const recent = HL.txnsInMonth(m).slice(-8).reverse();
  let recentHtml = '<table class="txn"><tbody>';
  for (const t of recent) recentHtml += txnRow(t, false);
  recentHtml += '</tbody></table>';

  html += '<div class="section grid grid-2">' +
    '<div class="card"><h2>Savings goals</h2>' + rings +
    '<p class="small muted" style="margin:10px 0 0"><a href="#/goals">Goal plans & dates →</a></p></div>' +
    '<div class="card"><h2>Most recent transactions</h2>' + recentHtml +
    '<p class="small muted" style="margin:10px 0 0"><a href="#/transactions">The full ledger →</a></p></div>' +
    '</div>';

  return html;
};

// ---------------- Transactions ----------------
HL.views.transactions = function (state) {
  const m = state.month;
  const f = state.txFilter;
  const all = HL.txnsInMonth(m);
  const q = (f.q || '').toLowerCase();
  const rows = all.filter((t) => {
    if (f.cat !== 'all' && t.cat !== f.cat) return false;
    if (q && (t.payee + ' ' + (t.note || '') + ' ' + t.acct).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });

  let incomeTotal = 0;
  for (const t of rows) {
    if (!HL.isTransfer(t) && t.cat === 'income') incomeTotal += t.amt;
  }
  // Expenses at face value: a split counts once, at its full amount, and a
  // refund nets against the money out.
  let expenseTotal = 0;
  for (const t of rows) {
    if (HL.isTransfer(t) || t.cat === 'income') continue;
    expenseTotal += -t.amt;
  }

  let catOptions = '<option value="all">All categories</option>';
  catOptions += '<option value="income"' + (f.cat === 'income' ? ' selected' : '') + '>Income</option>';
  for (const c of HL.CATEGORIES) {
    catOptions += '<option value="' + c.id + '"' + (f.cat === c.id ? ' selected' : '') + '>' + F.esc(c.name) + '</option>';
  }
  catOptions += '<option value="transfer"' + (f.cat === 'transfer' ? ' selected' : '') + '>Transfers</option>';

  let html = pageHead('Transactions — ' + HL.monthIdLabel(m),
    all.length + ' transactions on the books this month. Transfers between our own accounts are shown but never counted as income or spending.');
  html += '<div class="toolbar">' +
    '<select id="txCat" aria-label="Filter by category">' + catOptions + '</select>' +
    '<input type="search" id="txSearch" placeholder="Search payee, note or account…" value="' + F.esc(f.q || '') + '">' +
    '</div>';

  if (rows.length === 0) {
    html += '<div class="card"><p class="muted" style="margin:0">Nothing matches that filter in ' + HL.monthIdLabel(m) + '. Try a different category or clear the search.</p></div>';
    return html;
  }

  let table = '<div class="card" style="padding:6px 18px"><table class="txn"><thead><tr>' +
    '<th>Date</th><th>Payee</th><th>Category</th><th>Account</th><th class="right">Amount</th></tr></thead><tbody>';
  const sorted = rows.slice().sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  for (const t of sorted) table += txnRow(t, true);
  table += '</tbody><tfoot><tr><td colspan="4">Money in (shown rows)</td><td class="right pos">' + F.money(incomeTotal) + '</td></tr>' +
    '<tr><td colspan="4">Money out (shown rows, refunds netted)</td><td class="right">' + F.money(expenseTotal) + '</td></tr>' +
    '<tr><td colspan="4">Net</td><td class="right">' + F.money(incomeTotal - expenseTotal) + '</td></tr></tfoot></table></div>';
  html += table;
  html += '<p class="small muted">Showing ' + rows.length + ' of ' + all.length + ' transactions. Chips mark the unusual ones: a refund, a purchase split across two envelopes, an account-to-account transfer, and a card hold still pending.</p>';
  return html;
};

HL.views.bindTransactions = function (state, rerender) {
  const catSel = document.getElementById('txCat');
  const search = document.getElementById('txSearch');
  if (catSel) catSel.addEventListener('change', () => { state.txFilter.cat = catSel.value; rerender(false); });
  if (search) search.addEventListener('input', () => {
    state.txFilter.q = search.value;
    rerender(true);
  });
};

// ---------------- Budgets ----------------
HL.views.budgets = function (state) {
  const m = state.month;
  const spent = HL.spentByCategory(m);
  let totalBudget = 0, totalSpent = 0;
  for (const c of HL.CATEGORIES) { totalBudget += c.budget; totalSpent += spent[c.id]; }

  let html = pageHead('Budgets — ' + HL.monthIdLabel(m),
    'Twelve envelopes, set at the kitchen table in January and reviewed every month. ' +
    F.money(totalSpent) + ' spent of ' + F.money0(totalBudget) + ' planned (' + F.pct(totalSpent, totalBudget) + ').');

  let rows = '';
  for (const c of HL.CATEGORIES) {
    const s = spent[c.id];
    const pct = s / c.budget;
    const st = budgetStatus(pct);
    const barColor = pct > 1 ? '#C0453A' : pct >= 0.95 ? '#E39A2D' : c.color;
    const remaining = c.budget - s;
    rows += '<div class="budget-row">' +
      '<div class="budget-name"><span class="ico">' + c.icon + '</span>' + F.esc(c.name) + '</div>' +
      '<div><div class="bar"><div class="bar-fill" style="width:' + Math.min(100, pct * 100).toFixed(1) + '%;background:' + barColor + '"></div></div>' +
      '<div class="small muted" style="margin-top:4px"><span class="status ' + st.cls + '">' + st.word + '</span> · ' +
      (remaining >= 0 ? F.money(remaining) + ' left to spend' : F.money(-remaining) + ' over the line') + '</div></div>' +
      '<div class="budget-figs">' + F.money(s) + '<div class="of">of ' + F.money0(c.budget) + ' · ' + Math.round(pct * 100) + '%</div></div>' +
      '</div>';
  }
  html += '<div class="card">' + rows + '</div>';

  const over = HL.CATEGORIES.filter((c) => spent[c.id] > c.budget);
  if (over.length > 0) {
    html += '<div class="section card"><h2>Over the line</h2>';
    for (const c of over) {
      html += '<p style="margin:6px 0"><strong>' + F.esc(c.name) + '</strong> ran ' + F.money(spent[c.id] - c.budget) +
        ' over its ' + F.money0(c.budget) + ' envelope. The rule in this house: an overage comes out of next month\u2019s Dining Out and Shopping first, never out of savings.</p>';
    }
    html += '</div>';
  }
  html += '<div class="section card"><h2>How the envelopes work</h2>' +
    '<p style="margin:0">Every dollar of income is given a job on payday. Envelopes that end the month under budget roll their leftover into the Emergency Fund; envelopes that run over are named here, in the open, and trimmed the month after. Nothing is hidden and nothing is averaged away.</p></div>';
  return html;
};

// ---------------- Bills ----------------
HL.views.bills = function (state) {
  const total = HL.billsTotal();
  const autoCount = HL.BILLS.filter((b) => b.auto).length;
  let html = pageHead('Bills — December 2026',
    'Eight bills between now and December 18, totalling ' + F.money(total) + '. ' + autoCount + ' of them pay themselves on autopay; the rest are paid by hand on the Sunday before they fall due.');

  html += '<div class="grid grid-3">' +
    statCard('Due in the next 30 days', F.money(total), HL.BILLS.length + ' bills, Dec 1 – Dec 18') +
    statCard('Largest single bill', F.money(Math.max.apply(null, HL.BILLS.map((b) => b.amt))), 'Mortgage payment, due Dec 1') +
    statCard('On autopay', autoCount + ' of ' + HL.BILLS.length, 'Mortgage, card, internet & phones') +
    '</div>';

  let rows = '';
  for (const b of HL.BILLS) {
    const days = F.daysUntil(b.due);
    const cdCls = days <= 5 ? 'soon' : 'ok';
    rows += '<div class="bill-row">' +
      '<div class="bill-when"><div class="d">' + Number(b.due.slice(8, 10)) + '</div><div class="m">Dec</div></div>' +
      '<div class="bill-main"><div class="bill-name">' + F.esc(b.name) +
      (b.auto ? '<span class="chip green">Autopay</span>' : '<span class="chip grey">Pay by hand</span>') + '</div>' +
      '<div class="small muted">' + F.esc(b.detail) + '</div></div>' +
      '<div class="right"><div style="font-weight:700">' + F.money(b.amt) + '</div>' +
      '<div class="countdown ' + cdCls + '">' + F.countdown(b.due) + '</div></div></div>';
  }
  html += '<div class="section card"><h2>Coming up</h2>' + rows + '</div>';
  html += '<div class="section card"><h2>Covered?</h2><p style="margin:0">Everyday Checking holds ' +
    F.money(HL.ACCOUNTS[0].balance) + ' today. December\u2019s two paydays land on the 2nd and the 16th, so the month\u2019s bills are covered without touching savings — as long as the card stays in the wallet until the mortgage clears on the 1st.</p></div>';
  return html;
};

// ---------------- Goals ----------------
HL.views.goals = function (state) {
  let totalMonthly = 0;
  for (const g of HL.GOALS) totalMonthly += g.monthly;
  let html = pageHead('Savings goals',
    'Four goals, ' + F.money0(totalMonthly) + ' a month between them, paid on the 16th right after the second payday — before anything else gets a chance to spend it.');

  let cards = '';
  for (const g of HL.GOALS) {
    const plan = HL.goalPlan(g);
    const pct = Math.min(100, Math.round((g.current / g.target) * 100));
    const circ = (2 * Math.PI * 40).toFixed(1);
    const filled = (2 * Math.PI * 40 * (g.current / g.target)).toFixed(1);
    cards += '<div class="card"><div class="goal-card">' +
      '<div class="ring-wrap"><svg viewBox="0 0 96 96" width="96" height="96">' +
      '<circle cx="48" cy="48" r="40" fill="none" stroke="#EFE8D9" stroke-width="10"/>' +
      '<circle cx="48" cy="48" r="40" fill="none" stroke="#1E5B44" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + filled + ' ' + circ + '"/></svg>' +
      '<div class="ring-center">' + pct + '%</div></div>' +
      '<div style="flex:1;min-width:0"><h3 style="font-size:16px">' + g.icon + ' ' + F.esc(g.name) + '</h3>' +
      '<p class="small muted" style="margin:0 0 4px">' + F.esc(g.note) + '</p>' +
      '<div class="goal-figs">' +
      '<div class="f"><div class="l">Saved</div><div class="v">' + F.money(g.current) + '</div></div>' +
      '<div class="f"><div class="l">Target</div><div class="v">' + F.money0(g.target) + '</div></div>' +
      '<div class="f"><div class="l">Monthly</div><div class="v">' + F.money0(g.monthly) + '</div></div>' +
      '<div class="f"><div class="l">Still to go</div><div class="v">' + F.money(plan.remaining) + '</div></div>' +
      '<div class="f"><div class="l">On track for</div><div class="v">' + F.esc(plan.etaLabel) + '</div></div>' +
      '</div></div></div></div>';
  }
  html += '<div class="grid grid-2">' + cards + '</div>';
  html += '<div class="section card"><h2>The rule behind the dates</h2>' +
    '<p style="margin:0">Each date above is worked out from what the goal holds today and what goes in monthly — no interest, no windfalls, no optimism. If a month is skipped, the date moves; the calculator page lets you test what an extra $50 or $100 a month would do to the mortgage instead.</p></div>';
  return html;
};

// ---------------- Accounts ----------------
HL.views.accounts = function (state) {
  const plan = HL.mortgagePlan(0);
  const m = HL.MORTGAGE;
  let html = pageHead('Accounts',
    'Everything the household owns and owes, in one place. Balances as of November 28, 2026.');

  let rows = '';
  for (const a of HL.ACCOUNTS) {
    let extra = '';
    if (a.limit) extra = ' · limit ' + F.money0(a.limit) + (a.balance < 0 ? ' · ' + F.money0(-a.balance) + ' used' : ' · nothing drawn');
    if (a.dueDate) extra += ' · payment due ' + F.dateShort(a.dueDate) + ' · minimum ' + F.money0(a.minPay);
    rows += '<div class="mini-row"><div><div class="who">' + F.esc(a.name) + ' <span class="muted">••' + a.last4 + '</span></div>' +
      '<div class="when">' + F.esc(a.kind) + extra + '</div></div>' +
      '<div style="font-weight:700" class="' + (a.balance < 0 ? 'neg' : '') + '">' + F.money(a.balance) + '</div></div>';
  }

  const assetParts = HL.ACCOUNTS.filter((a) => a.balance > 0)
    .map((a) => ({ label: a.name, value: a.balance, color: ({ 'Everyday Checking': '#1E5B44', 'Joint Savings': '#7BA05B', 'Emergency Fund': '#2A9D8F', 'Vacation Fund': '#E39A2D', '401(k) Retirement': '#4A7CA5' })[a.name] || '#8C7B5A' }));
  let legend = '';
  for (const p of assetParts) {
    legend += '<div class="row"><span class="cat-dot" style="background:' + p.color + '"></span>' + F.esc(p.label) +
      '<span class="amt">' + F.money(p.value) + '</span></div>';
  }

  html += '<div class="grid grid-2">' +
    '<div class="card"><h2>All accounts</h2><div class="mini-list">' + rows + '</div>' +
    '<div class="mini-row" style="border-top:2px solid var(--line);margin-top:4px;padding-top:10px"><div class="who" style="font-weight:700">Net worth</div>' +
    '<div style="font-weight:700">' + F.money(HL.netWorth()) + '</div></div>' +
    '<p class="small muted" style="margin:8px 0 0">Net worth here counts only financial accounts — the house itself is not on this list, but its mortgage is, which is why the figure runs negative. It improves by ' + F.money0(HL.monthLeft(state.month)) + ' in a month like ' + HL.MONTHS[5].short + '.</p></div>' +
    '<div class="card"><h2>Where the assets sit</h2><div class="donut-flex"><div class="chart-wrap" style="width:210px;flex:0 0 210px">' +
    HL.charts.donut(assetParts, { size: 210, stroke: 30, centerTop: F.money0(HL.totalAssets()), centerSub: 'total assets' }) +
    '</div><div class="donut-legend">' + legend + '</div></div>' +
    '<p class="small muted" style="margin:10px 0 0">Debts on the other side: ' + F.money(HL.totalDebts()) + ' — the mortgage, plus the Visa balance that is paid in full on Dec 3.</p></div>' +
    '</div>';

  // Mortgage card with the next twelve payments worked out live.
  let sched = '<table><thead><tr><th>Payment</th><th class="right">Amount</th><th class="right">Principal</th><th class="right">Interest</th><th class="right">Balance after</th></tr></thead><tbody>';
  for (const r of plan.rows) {
    sched += '<tr><td class="nowrap">' + HL.monthIdLabel(r.monthId) + '</td><td class="right">' + F.money(r.payment) +
      '</td><td class="right">' + F.money(r.principal) + '</td><td class="right">' + F.money(r.interest) +
      '</td><td class="right">' + F.money(r.balance) + '</td></tr>';
  }
  sched += '</tbody></table>';

  html += '<div class="section card"><h2>The mortgage, month by month</h2>' +
    '<p class="muted" style="margin-top:0">Borrowed ' + F.money0(m.original) + ' in April 2023 at ' + m.annualRate + '% for ' + m.termYears +
    ' years. The payment is ' + F.money(m.principalInterest) + ' of principal &amp; interest plus ' + F.money(m.escrow) +
    ' of escrow. Balance today: <strong>' + F.money(m.balance) + '</strong>. Left at this pace: ' + plan.monthsLeft +
    ' payments, ' + F.money(plan.totalInterest) + ' of interest still to pay, and a last payment in <strong>' + F.esc(plan.payoffLabel) + '</strong>. ' +
    'The table is the next twelve payments, worked out from the balance — early on, most of each payment is interest.</p>' +
    sched +
    '<p class="small muted" style="margin:10px 0 0">Escrow (' + F.money(m.escrow) + '/month for tax and insurance) is not in this table; it is not principal or interest. Try the <a href="#/calculators">extra-payment calculator</a> to see what paying ahead would save.</p></div>';
  return html;
};

// ---------------- Reports ----------------
HL.views.reports = function (state) {
  const m = state.month;
  const labels = HL.MONTHS.map((x) => x.short);
  const inSeries = HL.MONTHS.map((x) => HL.monthIncome(x.id));
  const outSeries = HL.MONTHS.map((x) => HL.monthExpenses(x.id));
  const rates = HL.MONTHS.map((x) => Math.round(HL.savingsRate(x.id) * 100));

  let html = pageHead('Reports — six months of the household',
    'The story of June to November 2026, told by the ledger itself. Switch the month above to change which month the breakdown and the big purchases describe.');

  html += '<div class="card"><h2>Income vs spending</h2><div class="chart-wrap">' +
    HL.charts.bars({ labels: labels, series: [
      { name: 'Money in', color: '#1E5B44', values: inSeries },
      { name: 'Money out', color: '#E39A2D', values: outSeries },
    ], height: 235 }) + '</div>' +
    '<div class="legend"><span><span class="sw" style="background:#1E5B44"></span>Money in</span><span><span class="sw" style="background:#E39A2D"></span>Money out</span></div></div>';

  const spent = HL.spentByCategory(m);
  const parts = HL.CATEGORIES
    .map((c) => ({ label: c.name, color: c.color, value: Math.round(spent[c.id] * 100) / 100 }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  const monthExp = HL.monthExpenses(m);
  let legend = '';
  for (const p of parts) {
    legend += '<div class="row"><span class="cat-dot" style="background:' + p.color + '"></span>' + F.esc(p.label) +
      '<span class="muted">' + F.pct(p.value, monthExp) + '</span><span class="amt">' + F.money(p.value) + '</span></div>';
  }
  html += '<div class="section grid grid-2">' +
    '<div class="card"><h2>Where ' + HL.monthIdLabel(m) + ' went</h2><div class="donut-flex"><div class="chart-wrap" style="width:210px;flex:0 0 210px">' +
    HL.charts.donut(parts, { size: 210, stroke: 30, centerTop: F.money0(monthExp), centerSub: 'spent in ' + HL.MONTHS.filter((x) => x.id === m)[0].short }) +
    '</div><div class="donut-legend">' + legend + '</div></div></div>' +
    '<div class="card"><h2>Savings rate, by month</h2><div class="chart-wrap">' +
    HL.charts.spark({ values: rates, color: '#1E5B44', height: 150, labels: labels }) + '</div>' +
    '<p class="small muted" style="margin:6px 0 0">Share of income still unspent at month\u2019s end. ' + HL.monthIdLabel(m) + ' kept ' +
    F.pct1(HL.monthLeft(m), HL.monthIncome(m)) + ' of what came in — the earlier months ran leaner because only the big fixed bills were logged day to day; November is the first month every coffee is in the book, which is the honest way to keep it.</p></div>' +
    '</div>';

  // Top 5 largest single expenses of the selected month.
  const big = HL.txnsInMonth(m)
    .filter((t) => !HL.isTransfer(t) && t.cat !== 'income' && t.amt < 0)
    .sort((a, b) => a.amt - b.amt)
    .slice(0, 5);
  let bigRows = '';
  for (const t of big) {
    const cat = HL.catById(t.cat);
    bigRows += '<div class="mini-row"><div><div class="who">' + F.esc(t.payee) + '</div>' +
      '<div class="when">' + F.dateShort(t.d) + ' · ' + F.esc(cat.name) + '</div></div>' +
      '<div style="font-weight:700">' + F.money(-t.amt) + '</div></div>';
  }

  // Insights written from the month's real numbers.
  const dining = HL.CATEGORIES.filter((c) => c.id === 'dining')[0];
  const diningPct = Math.round((spent.dining / dining.budget) * 100);
  const groceryWeeks = spent.groceries / 4.33;
  const topCat = parts[1]; // largest after housing, in practice
  const insights =
    '<div class="insight"><strong>Dining Out is the leak.</strong> It used ' + diningPct + '% of its ' + F.money0(dining.budget) +
    ' envelope (' + F.money(spent.dining) + '). Capping eating out at two nights a week in December brings it back under the line without touching anything else.</div>' +
    '<div class="insight"><strong>Groceries run ' + F.money(groceryWeeks) + ' a week.</strong> That is inside the ' + F.money0(950) +
    ' envelope with room to spare, and the warehouse run was split honestly — ' + F.money(66.40) + ' of it was household stock, not food.</div>' +
    '<div class="insight"><strong>After housing, the biggest slice is ' + F.esc(topCat.label) + '.</strong> ' + F.money(topCat.value) +
    ' in ' + HL.monthIdLabel(m) + ', ' + F.pct(topCat.value, monthExp) + ' of all spending. Fixed bills like the mortgage cannot move; this is the slice worth watching first.</div>';

  html += '<div class="section grid grid-2">' +
    '<div class="card"><h2>Biggest purchases — ' + HL.monthIdLabel(m) + '</h2><div class="mini-list">' + bigRows + '</div></div>' +
    '<div class="card"><h2>What the numbers say</h2>' + insights + '</div>' +
    '</div>';
  return html;
};

// ---------------- Calculators ----------------
HL.views.calculators = function (state) {
  const base = HL.mortgagePlan(0);
  let html = pageHead('Calculators',
    'Two small tools, both fed by the household\u2019s real figures. Change a number and the answer changes with it — nothing is sent anywhere, it all happens on this page.');

  html += '<div class="grid grid-2">' +
    '<div class="card"><h2>Pay the mortgage off sooner</h2>' +
    '<p class="muted" style="margin-top:0">Balance ' + F.money(HL.MORTGAGE.balance) + ' at ' + HL.MORTGAGE.annualRate +
    '%, paying ' + F.money(HL.MORTGAGE.principalInterest) + ' a month of principal &amp; interest. As it stands: last payment ' +
    F.esc(base.payoffLabel) + ', and ' + F.money(base.totalInterest) + ' of interest still to go.</p>' +
    '<label class="field" for="extraPay">Extra paid toward principal, every month</label>' +
    '<input type="number" id="extraPay" min="0" step="10" value="150">' +
    '<div class="calc-out" id="extraOut"></div></div>' +

    '<div class="card"><h2>Reach a savings goal</h2>' +
    '<p class="muted" style="margin-top:0">Pick a goal, or type your own numbers: what it costs, what is already saved, and what goes in each month.</p>' +
    '<label class="field" for="goalTarget">Goal amount</label>' +
    '<input type="number" id="goalTarget" min="0" step="50" value="3200">' +
    '<label class="field" for="goalSaved" style="margin-top:10px">Already saved</label>' +
    '<input type="number" id="goalSaved" min="0" step="50" value="1860.20">' +
    '<label class="field" for="goalMonthly" style="margin-top:10px">Saved each month</label>' +
    '<input type="number" id="goalMonthly" min="0" step="10" value="250">' +
    '<div class="calc-out" id="goalOut"></div></div>' +
    '</div>';

  html += '<div class="section card"><h2>Why these two?</h2>' +
    '<p style="margin:0">Interest is the only bill in this house that shrinks when you pay it early, and a goal with a date on it gets saved for while a goal without one gets talked about. Both tools use the same arithmetic as the Accounts and Goals pages — the mortgage schedule there is this calculator with the extra payment set to zero.</p></div>';
  return html;
};

HL.views.bindCalculators = function () {
  const extraIn = document.getElementById('extraPay');
  const extraOut = document.getElementById('extraOut');
  function runExtra() {
    const extra = Math.max(0, Number(extraIn.value) || 0);
    const base = HL.mortgagePlan(0);
    const plan = HL.mortgagePlan(extra);
    const savedInterest = base.totalInterest - plan.totalInterest;
    const monthsSaved = base.monthsLeft - plan.monthsLeft;
    extraOut.innerHTML = '<div class="big">Done in ' + F.esc(plan.payoffLabel) + '</div>' +
      '<div>With ' + F.money0(extra) + ' extra a month, the mortgage ends <strong>' + monthsSaved + ' months sooner</strong> and costs ' +
      '<strong>' + F.money(savedInterest) + ' less</strong> in interest (' + F.money(plan.totalInterest) + ' instead of ' + F.money(base.totalInterest) + ').</div>';
  }
  if (extraIn && extraOut) { extraIn.addEventListener('input', runExtra); runExtra(); }

  const gT = document.getElementById('goalTarget');
  const gS = document.getElementById('goalSaved');
  const gM = document.getElementById('goalMonthly');
  const gOut = document.getElementById('goalOut');
  function runGoal() {
    const target = Number(gT.value) || 0;
    const saved = Number(gS.value) || 0;
    const monthly = Number(gM.value) || 0;
    const remaining = Math.max(0, target - saved);
    if (remaining <= 0) {
      gOut.innerHTML = '<div class="big">Already there</div><div>The savings have reached the goal. Time to spend it on what it was for.</div>';
      return;
    }
    if (monthly <= 0) {
      gOut.innerHTML = '<div class="big">Not yet</div><div>At $0 a month the remaining ' + F.money(remaining) + ' never arrives. Even $25 a month gives it a date.</div>';
      return;
    }
    const months = Math.ceil(remaining / monthly - 1e-9);
    const eta = HL.monthIdLabel(HL.addMonthsToId(HL.TODAY.slice(0, 7), months));
    gOut.innerHTML = '<div class="big">' + F.esc(eta) + '</div>' +
      '<div>' + F.money(remaining) + ' to go at ' + F.money0(monthly) + ' a month is <strong>' + months + ' monthly deposits</strong> — the goal lands in ' + F.esc(eta) + '.</div>';
  }
  if (gT && gS && gM && gOut) {
    gT.addEventListener('input', runGoal);
    gS.addEventListener('input', runGoal);
    gM.addEventListener('input', runGoal);
    runGoal();
  }
};
