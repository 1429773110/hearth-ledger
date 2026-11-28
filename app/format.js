// Hearth & Ledger — turning raw numbers and dates into readable text.
HL.fmt = {};

HL.fmt.money = function (n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const fixed = abs.toFixed(2);
  const parts = fixed.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return sign + '$' + parts.join('.');
};

HL.fmt.money0 = function (n) {
  const sign = n < 0 ? '-' : '';
  const rounded = Math.round(Math.abs(n));
  return sign + '$' + String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// Amounts in the ledger read as +$2,430.00 in and −$52.30 out.
HL.fmt.signed = function (n) {
  if (n > 0) return '+' + HL.fmt.money(n);
  return HL.fmt.money(n);
};

HL.fmt.pct = function (part, whole) {
  if (!whole) return '0%';
  return Math.round((part / whole) * 100) + '%';
};

HL.fmt.pct1 = function (part, whole) {
  if (!whole) return '0.0%';
  return ((part / whole) * 100).toFixed(1) + '%';
};

HL.fmt.dateShort = function (dateStr) {
  const m = Number(dateStr.slice(5, 7));
  const d = Number(dateStr.slice(8, 10));
  return HL.MONTH_SHORT[m - 1] + ' ' + d;
};

HL.fmt.dateFull = function (dateStr) {
  return HL.fmt.dateShort(dateStr) + ', ' + dateStr.slice(0, 4);
};

// Whole days from HL.TODAY to a 'YYYY-MM-DD' date (negative once it passes).
HL.fmt.daysUntil = function (dateStr) {
  const a = Date.UTC(Number(HL.TODAY.slice(0, 4)), Number(HL.TODAY.slice(5, 7)) - 1, Number(HL.TODAY.slice(8, 10)));
  const b = Date.UTC(Number(dateStr.slice(0, 4)), Number(dateStr.slice(5, 7)) - 1, Number(dateStr.slice(8, 10)));
  return Math.round((b - a) / 86400000);
};

HL.fmt.countdown = function (dateStr) {
  const days = HL.fmt.daysUntil(dateStr);
  if (days < 0) return 'overdue';
  if (days === 0) return 'due today';
  if (days === 1) return 'tomorrow';
  return 'in ' + days + ' days';
};

// Escape text before it goes into a page.
HL.fmt.esc = function (s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};
