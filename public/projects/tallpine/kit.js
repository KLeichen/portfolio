// Tallpine shared kit: language, number formats, tooltip, tiny SVG charts, and the pricing simulation.
(function (root) {
  const qs = new URLSearchParams(location.search);
  const lang = qs.get('lang') === 'en' ? 'en' : 'es';
  document.documentElement.lang = lang;
  const t = (es, en) => (lang === 'en' ? en : es);
  const loc = lang === 'es' ? 'es-AR' : 'en-US';
  const nf = (x, d = 0) => (x == null || isNaN(x) ? '–' : Number(x).toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d }));
  const pct = (x, d = 0) => (x == null || isNaN(x) ? '–' : nf(x * 100, d) + '%');
  const spct = (x, d = 1) => (x == null || isNaN(x) ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + nf(Math.abs(x * 100), d) + '%');
  const usd = (x, d = 0) => (x == null || isNaN(x) ? '–' : (x < 0 ? '−' : '') + 'US$' + nf(Math.abs(x), d));
  const susd = (x) => (x == null || isNaN(x) ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '±') + 'US$' + nf(Math.abs(x)));
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue('--' + v).trim();
  const GROUP_COLOR = { small: 'small', medium: 'medium', large: 'large' };
  const GROUP_NAME = { small: t('chicas', 'small'), medium: t('medianas', 'medium'), large: t('grandes', 'large') };
  const MONTHS = lang === 'es' ? ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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
  function bindTip(el, fn) { el.addEventListener('pointermove', (ev) => tip(fn(ev), ev)); el.addEventListener('pointerleave', () => tip(null)); }

  // ---- SVG helpers
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function scale(d0, d1, r0, r1) { const f = (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0); f.inv = (p) => d0 + ((p - r0) / (r1 - r0)) * (d1 - d0); return f; }
  function ticks(a, b, n = 5) {
    const span = b - a, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), r = step0 / mag;
    const step = (r >= 5 ? 10 : r >= 2 ? 5 : r >= 1 ? 2 : 1) * mag; const out = [];
    for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(10)); return out;
  }
  /** Frame: returns {svg, g, x, y, W, H}. opts: w,h,m{l,r,t,b}, x:[a,b], y:[a,b], xt, yt (tick fmts), xticks, yticks */
  function frame(host, o) {
    host.innerHTML = '';
    const w = o.w || host.clientWidth || 600, h = o.h || 260, m = Object.assign({ l: 48, r: 14, t: 12, b: 28 }, o.m || {});
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', role: 'img' }, host); svg.style.display = 'block'; svg.style.overflow = 'visible';
    const W = w - m.l - m.r, H = h - m.t - m.b; const g = el('g', { transform: `translate(${m.l},${m.t})` }, svg);
    const x = o.xband ? null : scale(o.x[0], o.x[1], 0, W), y = scale(o.y[0], o.y[1], H, 0);
    const yt = o.yticks || ticks(o.y[0], o.y[1], o.yn || 5);
    for (const v of yt) { el('line', { x1: 0, x2: W, y1: y(v), y2: y(v), class: 'gl' }, g); const tx = el('text', { x: -6, y: y(v) + 3.5, 'text-anchor': 'end' }, g); tx.textContent = (o.yt || nf)(v); }
    if (x) { const xt = o.xticks || ticks(o.x[0], o.x[1], o.xn || 6); for (const v of xt) { const tx = el('text', { x: x(v), y: H + 17, 'text-anchor': 'middle' }, g); tx.textContent = (o.xt || nf)(v); } }
    el('line', { x1: 0, x2: W, y1: H, y2: H, stroke: css('rule') }, g);
    if (o.ylabel) { const tx = el('text', { x: -m.l + 4, y: -2, 'text-anchor': 'start' }, g); tx.textContent = o.ylabel; tx.setAttribute('font-size', '10.5'); }
    return { svg, g, x, y, W, H, m, w, h };
  }
  function line(g, pts, attrs) { const d = pts.filter((p) => p[1] != null).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(''); return el('path', Object.assign({ d, fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round' }, attrs), g); }
  /** Hover crosshair over an x-indexed chart. fn(i) -> html; xs: pixel x for each index */
  function hoverX(F, xs, fn) {
    const guide = el('line', { y1: 0, y2: F.H, stroke: css('ink'), 'stroke-dasharray': '3 3', opacity: 0 }, F.g);
    const hit = el('rect', { x: 0, y: 0, width: F.W, height: F.H, fill: 'transparent' }, F.g);
    hit.addEventListener('pointermove', (ev) => {
      const pt = F.svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const p = pt.matrixTransform(F.g.getScreenCTM().inverse());
      let bi = 0, bd = 1e9; xs.forEach((xx, i) => { const d = Math.abs(xx - p.x); if (d < bd) { bd = d; bi = i; } });
      guide.setAttribute('x1', xs[bi]); guide.setAttribute('x2', xs[bi]); guide.setAttribute('opacity', .5); tip(fn(bi), ev);
    });
    hit.addEventListener('pointerleave', () => { guide.setAttribute('opacity', 0); tip(null); });
  }

  // ---- pricing simulation (same as plan_model.simulate in Python)
  const MOVE_IN_COST = 85;
  function simulate(D, plan, epsKey, months = 36, cap = 0.95) {
    const eps = D.eps[epsKey]; const tot = Array.from({ length: months }, () => ({ occ: 0, units: 0, rev: 0, con: 0, mi: 0, lost: 0 }));
    const bySize = {}; D.sizes.forEach((z) => (bySize[z] = Array.from({ length: months }, () => ({ occ: 0, units: 0, con: 0 }))));
    const byCell = [];
    for (const c of D.cells) {
      const d = plan[c.z] || 0, e = eps[D.size_group[c.z]], hz = D.haz[c.z];
      let Oo = c.o, On = 0; const pn = c.p * (1 + d); const cell = { f: c.f, z: c.z, occ: [] };
      for (let k = 0; k < months; k++) {
        const m = (12 + k) % 12 + 1, h = hz[m - 1];
        Oo *= 1 - h; On *= 1 - h;
        const demand = c.lam[m - 1] * Math.pow(1 + d, e); const room = Math.max(cap * c.u - Oo - On, 0); const A = Math.min(demand, room);
        On += A; const rev = Oo * c.rent + On * pn, con = rev - MOVE_IN_COST * A;
        const T = tot[k]; T.occ += Oo + On; T.units += c.u; T.rev += rev; T.con += con; T.mi += A; T.lost += demand - A;
        const S = bySize[c.z][k]; S.occ += Oo + On; S.units += c.u; S.con += con; cell.occ.push((Oo + On) / c.u);
      }
      byCell.push(cell);
    }
    return { tot, bySize, byCell };
  }
  function compare(D, plan, epsKey) {
    const b0 = simulate(D, {}, epsKey), b1 = simulate(D, plan, epsKey);
    const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    const dCon = b1.tot.map((v, i) => v.con - b0.tot[i].con), dRev = b1.tot.map((v, i) => v.rev - b0.tot[i].rev);
    const occ0 = b0.tot.map((v) => v.occ / v.units), occ1 = b1.tot.map((v) => v.occ / v.units);
    const trailing = occ1.map((_, i) => (i >= 11 ? mean(occ1.slice(i - 11, i + 1)) : null));
    const size = {}; for (const z of D.sizes) {
      const s1 = b1.bySize[z], s0 = b0.bySize[z];
      size[z] = { y1: mean(s1.slice(0, 12).map((v, i) => v.con - s0[i].con)), full: mean(s1.slice(24).map((v, i) => v.con - s0[24 + i].con)),
        occFull: s1.slice(24).reduce((a, v) => a + v.occ, 0) / s1.slice(24).reduce((a, v) => a + v.units, 0),
        occPeak: Math.max(...s1.slice(24).map((v) => v.occ / v.units)) };
    }
    return { b0, b1, dCon, dRev, occ0, occ1, trailing, y1: mean(dCon.slice(0, 12)), full: mean(dCon.slice(24)),
      minTrailing: Math.min(...trailing.slice(11)), winterLow0: Math.min(...occ0.slice(24)), winterLow1: Math.min(...occ1.slice(24)), size };
  }
  /** Rent increase: extra rent per month vs no increase (tenant-only curves), and extra move-outs per 100 letters within 90 days. */
  function increase(D, x) {
    const i0 = Math.floor(x), f = x - i0;
    const curve = (sg) => { const c = D.inc_curves[sg].tenant; return (c[i0] + (c[Math.min(25, i0 + 1)] - c[i0]) * f) / 100; };
    let gain = 0; for (const sg of ['small', 'medium', 'large']) gain += (D.inc_mix[sg] || 0) * curve(sg);
    const ex = D.extra_moveouts['90'], pts = [[0, 0], [6, ex.B[0]], [10, ex.C[0]], [14, ex.D[0]], [18, ex.E[0]]];
    // straight line through the five groups (least squares through the origin) for a smooth per-100 estimate
    const slope = pts.reduce((s, p) => s + p[0] * p[1], 0) / pts.reduce((s, p) => s + p[0] * p[0], 0);
    return { perMonth: D.letters_per_year * D.avg_old_rent * gain, extraOut: slope * x };
  }
  async function load(path = 'tp_data.json') { const r = await fetch(path); return r.json(); }

  root.TP = { lang, t, nf, pct, spct, usd, susd, css, tip, bindTip, el, scale, ticks, frame, line, hoverX, simulate, compare, increase, load, GROUP_NAME, GROUP_COLOR, MONTHS };
})(window);
