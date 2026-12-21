// Shared helpers for the Alder Valley pages: language, number formats, tooltip, a tiny SVG kit and the hiring model.
(function (root) {
  const qs = new URLSearchParams(location.search);
  const AV = { lang: qs.get('lang') === 'en' ? 'en' : 'es' };
  const UNITS = ['ICU', 'STEP', 'MS4', 'MS5', 'PEDS'];
  const UNIT = {
    es: { ICU: 'UTI', STEP: '3N', MS4: 'Clínica 4', MS5: 'Clínica 5', PEDS: 'Pediatría' },
    en: { ICU: 'ICU', STEP: '3N', MS4: 'Med-surg 4', MS5: 'Med-surg 5', PEDS: 'Pediatrics' },
  };
  const MONTHS = {
    es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  };
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue('--' + v).trim();
  const loc = () => (AV.lang === 'es' ? 'es-AR' : 'en-US');
  const nf = (x, d = 0) => (x == null || isNaN(x) ? '–' : Number(x).toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d }));
  const usd = (x, d = 0) => (x < 0 ? '−' : '') + 'US$' + nf(Math.abs(x), d);
  const usdk = (x) => (x < 0 ? '−' : '') + 'US$' + nf(Math.abs(x) / 1000, 0) + 'k';
  const usdm = (x, d = 2) => (x < 0 ? '−' : '') + 'US$' + nf(Math.abs(x) / 1e6, d) + 'M';
  const pct = (x, d = 1) => nf(x, d) + '%';
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const unit = (u) => UNIT[AV.lang][u] || u;
  const month = (ym, long) => { const [y, m] = ym.split('-'); return MONTHS[AV.lang][+m - 1] + (long ? ' ' + y : " '" + y.slice(2)); };
  const day = (iso) => { const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' }); };

  // ---- tooltip
  let tipEl;
  function tip(html, ev) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    if (!html) { tipEl.classList.remove('on'); return; }
    tipEl.innerHTML = html; tipEl.classList.add('on');
    const pad = 14, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let x = ev.clientX + pad, y = ev.clientY + pad;
    if (x + w > innerWidth - 8) x = ev.clientX - w - pad;
    if (y + h > innerHeight - 8) y = ev.clientY - h - pad;
    tipEl.style.left = Math.max(8, x) + 'px'; tipEl.style.top = Math.max(8, y) + 'px';
  }
  const row = (a, b) => `<div class="r"><span>${a}</span><span>${b}</span></div>`;

  // ---- SVG kit
  const NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function svg(host, w, h) {
    host.innerHTML = '';
    const el = s('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', role: 'img' }, host);
    el.style.display = 'block';
    return el;
  }
  const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  function nice(max) { const p = Math.pow(10, Math.floor(Math.log10(max || 1))); const n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function yAxis(g, y, x0, x1, max, steps, fmt) {
    const ax = s('g', { class: 'axis' }, g);
    for (let i = 0; i <= steps; i++) {
      const v = (max / steps) * i, yy = y(v);
      s('line', { x1: x0, x2: x1, y1: yy, y2: yy, stroke: i ? css('grid') : css('rule') }, ax);
      const t = s('text', { x: x0 - 6, y: yy + 3.5, 'text-anchor': 'end' }, ax); t.textContent = fmt(v);
    }
  }

  // ---- hiring model (mirrors notebook 06): new shifts replace agency, then short shifts, then 3N hands float back, then overtime.
  function hirePlan(D, hires) {
    const SH_PER_HIRE_WK = 0.9 * 2.91;
    const out = {}; let released = 0;
    for (const u of UNITS) {
      const p = D.plan[u], e = D.econ[u];
      let left = (hires[u] || 0) * SH_PER_HIRE_WK;
      const r = { hires: hires[u] || 0 };
      r.agency = Math.min(left, p.agency); left -= r.agency;
      r.short = Math.min(left, p.short); left -= r.short;
      r.floatBack = u === 'STEP' ? Math.min(left, Math.max(0, p.float - 9)) : 0; left -= r.floatBack;
      r.ot = Math.min(left, p.overtime); left -= r.ot;
      r.unused = left; released += r.floatBack;
      r.payroll = r.hires * e.hire_annual_cost; r.oneTime = r.hires * e.one_time_per_hire;
      out[u] = r;
    }
    // float handed back covers other units' remaining agency, then their short shifts (not peds)
    const order = UNITS.filter((u) => u !== 'PEDS').sort((a, b) => (D.plan[b].agency - out[b].agency) - (D.plan[a].agency - out[a].agency));
    for (const u of UNITS) { out[u].agencyByFloat = 0; out[u].shortByFloat = 0; }
    for (const u of order) { const t = Math.min(released, D.plan[u].agency - out[u].agency); out[u].agencyByFloat = t; released -= t; }
    for (const u of order) { const t = Math.min(released, D.plan[u].short - out[u].short); out[u].shortByFloat = t; released -= t; }
    out.floatWasted = released;
    let tot = { hires: 0, agencyUsd: 0, otUsd: 0, payroll: 0, oneTime: 0, shortShifts: 0, agencyShifts: 0 };
    for (const u of UNITS) {
      const r = out[u], e = D.econ[u];
      tot.hires += r.hires; tot.payroll += r.payroll; tot.oneTime += r.oneTime;
      tot.agencyUsd += 52 * (r.agency + r.agencyByFloat) * e.agency_cost_per_shift;
      tot.otUsd += 52 * r.ot * e.ot_cost_per_shift;
      tot.shortShifts += 52 * (r.short + r.shortByFloat); tot.agencyShifts += 52 * (r.agency + r.agencyByFloat);
    }
    tot.net = tot.agencyUsd + tot.otUsd - tot.payroll;
    tot.payback = tot.net > 0 ? tot.oneTime / (tot.net / 12) : null;
    out.total = tot;
    return out;
  }
  // cash curve of one hire: months since approval, given the share of its shifts that replace agency (rest replace overtime)
  function cashCurve(D, u, agencyShare, fill, months = 30) {
    const e = D.econ[u], shiftsMo = 0.9 * 2.91 * 52 / 12, pay = e.hire_annual_cost / 12;
    const saving = shiftsMo * (agencyShare * e.agency_cost_per_shift + (1 - agencyShare) * e.ot_cost_per_shift);
    const pts = []; let c = 0;
    for (let t = 0; t <= months + 1e-9; t += 0.25) {
      if (t > 0) {
        if (t <= fill) { /* recruiting */ } else if (t <= fill + 1.5) c -= (pay + 12000 / 1.5) * 0.25; else c += (saving - pay) * 0.25;
      }
      pts.push([t, c]);
    }
    const be = pts.find(([t, v]) => t > fill + 1.5 && v >= 0);
    return { pts, be: be ? be[0] : null, monthly: saving - pay };
  }

  Object.assign(AV, { UNITS, UNIT, css, nf, usd, usdk, usdm, pct, esc, unit, month, day, tip, row, s, svg, lin, nice, yAxis, hirePlan, cashCurve });
  root.AV = AV;
})(window);
