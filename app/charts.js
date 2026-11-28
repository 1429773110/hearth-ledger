// Hearth & Ledger — charts drawn as inline SVG from the records in data.js.
// No library, no canvas: each function returns an SVG string sized to its box.
HL.charts = {};

function svgOpen(w, h) {
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-hidden="true">';
}

// Grouped vertical bars: one group per label, one bar per series.
// opts: { labels, series: [{name, color, values}], height, money }
HL.charts.bars = function (opts) {
  const W = 640;
  const H = opts.height || 240;
  const padL = 8, padR = 8, padT = 22, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  let max = 0;
  for (const s of opts.series) for (const v of s.values) if (v > max) max = v;
  if (max <= 0) max = 1;
  const groups = opts.labels.length;
  const groupW = plotW / groups;
  const barW = Math.min(30, (groupW - 18) / opts.series.length);
  let out = svgOpen(W, H);
  // light gridlines at quarters
  for (let i = 1; i <= 3; i++) {
    const y = padT + plotH - (plotH * i) / 4;
    out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#EDE5D5" stroke-width="1"/>';
  }
  out += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#D9CFBB" stroke-width="1.5"/>';
  for (let g = 0; g < groups; g++) {
    const groupX = padL + g * groupW;
    const totalBarsW = barW * opts.series.length + 4 * (opts.series.length - 1);
    let x = groupX + (groupW - totalBarsW) / 2;
    for (let s = 0; s < opts.series.length; s++) {
      const v = opts.series[s].values[g];
      const h = Math.max(2, (v / max) * plotH);
      const y = padT + plotH - h;
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW + '" height="' + h.toFixed(1) + '" rx="3.5" fill="' + opts.series[s].color + '"><title>' + HL.fmt.esc(opts.series[s].name) + ' · ' + HL.fmt.esc(opts.labels[g]) + ': ' + HL.fmt.money(v) + '</title></rect>';
      if (opts.valuesOnTop) {
        out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="10.5" fill="#5C6B63" font-weight="600">' + HL.fmt.money0(v) + '</text>';
      }
      x += barW + 4;
    }
    out += '<text x="' + (groupX + groupW / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle" font-size="11.5" fill="#5C6B63">' + HL.fmt.esc(opts.labels[g]) + '</text>';
  }
  out += '</svg>';
  return out;
}

// A donut of parts that sum to a whole, with an optional two-line centre.
// parts: [{label, color, value}]
HL.charts.donut = function (parts, opts) {
  const size = (opts && opts.size) || 210;
  const stroke = (opts && opts.stroke) || 30;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let total = 0;
  for (const p of parts) total += p.value;
  if (total <= 0) total = 1;
  let offset = 0;
  let out = svgOpen(size, size);
  out += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#EFE8D9" stroke-width="' + stroke + '"/>';
  for (const p of parts) {
    const frac = p.value / total;
    if (frac <= 0) continue;
    const dash = Math.max(0, frac * c - 2);
    out += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="' + stroke + '" stroke-dasharray="' + dash.toFixed(1) + ' ' + (c - dash).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"><title>' + HL.fmt.esc(p.label) + ': ' + HL.fmt.money(p.value) + '</title></circle>';
    offset += frac * c;
  }
  if (opts && opts.centerTop) {
    out += '<text x="' + size / 2 + '" y="' + (size / 2 - 3) + '" text-anchor="middle" font-size="19" font-weight="700" fill="#22302A">' + HL.fmt.esc(opts.centerTop) + '</text>';
    out += '<text x="' + size / 2 + '" y="' + (size / 2 + 17) + '" text-anchor="middle" font-size="11.5" fill="#5C6B63">' + HL.fmt.esc(opts.centerSub || '') + '</text>';
  }
  out += '</svg>';
  return out;
}

// A small line chart for a short series of values (savings rate, balances).
// opts: { values, color, height, labels }
HL.charts.spark = function (opts) {
  const W = 640;
  const H = opts.height || 120;
  const padL = 8, padR = 8, padT = 14, padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  let min = Math.min.apply(null, opts.values);
  let max = Math.max.apply(null, opts.values);
  if (min > 0) min = 0;
  if (max === min) max = min + 1;
  const n = opts.values.length;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = padL + (n === 1 ? plotW / 2 : (plotW * i) / (n - 1));
    const y = padT + plotH - ((opts.values[i] - min) / (max - min)) * plotH;
    pts.push([x, y]);
  }
  let out = svgOpen(W, H);
  out += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#D9CFBB" stroke-width="1.5"/>';
  let d = '';
  for (let i = 0; i < pts.length; i++) d += (i === 0 ? 'M' : 'L') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ' ';
  out += '<path d="' + d + '" fill="none" stroke="' + opts.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  for (let i = 0; i < pts.length; i++) {
    out += '<circle cx="' + pts[i][0].toFixed(1) + '" cy="' + pts[i][1].toFixed(1) + '" r="3.5" fill="' + opts.color + '"><title>' + HL.fmt.esc((opts.labels && opts.labels[i]) || '') + '</title></circle>';
    if (opts.labels) {
      out += '<text x="' + pts[i][0].toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11.5" fill="#5C6B63">' + HL.fmt.esc(opts.labels[i]) + '</text>';
    }
  }
  out += '</svg>';
  return out;
};
