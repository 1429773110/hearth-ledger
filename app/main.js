// Hearth & Ledger — the router. Hash routes pick a page from views.js, the
// month picker picks the month every page describes, and once a page is on
// screen we say so (window.__shotReady) for the screenshot tooling.
const HL_STATE = {
  month: '2026-11',
  route: 'dashboard',
  txFilter: { cat: 'all', q: '' },
};

const HL_ROUTES = {
  '': 'dashboard',
  '/': 'dashboard',
  '/transactions': 'transactions',
  '/budgets': 'budgets',
  '/bills': 'bills',
  '/goals': 'goals',
  '/accounts': 'accounts',
  '/reports': 'reports',
  '/calculators': 'calculators',
};

function hlRouteFromHash() {
  const raw = window.location.hash.replace(/^#/, '');
  return HL_ROUTES[raw] || 'dashboard';
}

function hlRender(keepFocus) {
  const route = hlRouteFromHash();
  HL_STATE.route = route;
  const view = document.getElementById('view');
  const render = HL.views[route] || HL.views.dashboard;
  view.innerHTML = render(HL_STATE);

  const activeSearch = document.activeElement && document.activeElement.id === 'txSearch';
  if (route === 'transactions' && HL.views.bindTransactions) {
    HL.views.bindTransactions(HL_STATE, hlRender);
    if (keepFocus) {
      const s = document.getElementById('txSearch');
      if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
    }
  }
  if (route === 'calculators' && HL.views.bindCalculators) HL.views.bindCalculators();

  const links = document.querySelectorAll('[data-route]');
  for (const a of links) a.classList.toggle('active', a.getAttribute('data-route') === route);

  if (!keepFocus || !activeSearch) window.scrollTo(0, 0);
  window.__shotReady = true;
}

function hlFillMonthPickers() {
  const options = HL.MONTHS.map((m) =>
    '<option value="' + m.id + '"' + (m.id === HL_STATE.month ? ' selected' : '') + '>' + m.label + '</option>').join('');
  for (const id of ['monthPicker', 'monthPickerMobile']) {
    const sel = document.getElementById(id);
    if (sel) {
      sel.innerHTML = options;
      sel.addEventListener('change', () => {
        HL_STATE.month = sel.value;
        const other = document.getElementById(id === 'monthPicker' ? 'monthPickerMobile' : 'monthPicker');
        if (other) other.value = sel.value;
        hlRender(false);
      });
    }
  }
}

function hlInit() {
  hlFillMonthPickers();
  const nw = document.getElementById('sideNetWorth');
  if (nw) nw.textContent = HL.fmt.money(HL.netWorth());
  window.addEventListener('hashchange', () => hlRender(false));
  hlRender(false);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', hlInit);
} else {
  hlInit();
}
