// Shared helpers for the Kestrel pages: language, number format, tooltip, tiny SVG kit, data loading.
(function (root) {
  const qs = new URLSearchParams(location.search);
  const lang = qs.get('lang') === 'en' ? 'en' : 'es';
  const L = (o) => (o && typeof o === 'object' && 'es' in o ? o[lang] : o);
  const nf = (x, d = 0) => (x == null || isNaN(x) ? '–' : Number(x).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
  const money = (x) => (x < 0 ? '−' : '') + 'US$' + nf(Math.abs(x));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DEFECTS = ['crack', 'short_shot', 'flash', 'sink', 'color_streak'];
  const DEF = {
    es: { crack: 'Fisuras', short_shot: 'Piezas incompletas', flash: 'Rebaba', sink: 'Rechupes', color_streak: 'Vetas de color' },
    en: { crack: 'Cracks', short_shot: 'Short shots', flash: 'Flash', sink: 'Sink marks', color_streak: 'Colour streaks' },
  };
  const MONTHS = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const fmtD = (dt, withYear) => { const d = typeof dt === 'string' ? parseD(dt) : dt; const m = MONTHS[lang][d.getUTCMonth()]; return lang === 'es' ? `${d.getUTCDate()} ${m}${withYear ? ' ' + d.getUTCFullYear() : ''}` : `${d.getUTCDate()} ${m}${withYear ? ' ' + d.getUTCFullYear() : ''}`; };
  const addDays = (dt, n) => new Date(dt.getTime() + n * 864e5);
  const iso = (dt) => dt.toISOString().slice(0, 10);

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
  function bindTip(el, fn) {
    el.addEventListener('pointermove', (ev) => tip(fn(ev), ev));
    el.addEventListener('pointerleave', () => tip(null));
  }
  const NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, attrs = {}) { const t = svg('text', Object.assign({ x, y, 'font-size': 11 }, attrs), parent); t.textContent = s; return t; }
  const scale = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  const color = (v) => getComputedStyle(document.documentElement).getPropertyValue('--' + v).trim();

  // weekly aggregation of the daily counts (weeks start Monday)
  function weekly(D, press, defect) {
    const d0 = parseD(D.days0), day = D.daily[press];
    const off = (d0.getUTCDay() + 6) % 7; const out = [];
    for (let i = 0; i < D.ndays; i++) {
      const wi = Math.floor((i + off) / 7);
      if (!out[wi]) out[wi] = { start: addDays(d0, wi * 7 - off), n: 0, x: 0, dew: [], pv: [], mold: {} };
      const w = out[wi];
      w.n += day.sample_size[i]; w.x += day[defect][i];
      if (day.dewpoint[i] != null) w.dew.push(day.dewpoint[i]);
      if (day.pv[i] != null) w.pv.push(day.pv[i]);
      if (day.mold[i]) w.mold[day.mold[i]] = (w.mold[day.mold[i]] || 0) + 1;
    }
    const p0 = D.p0[defect];
    return out.filter((w) => w && w.n > 0).map((w) => {
      const sd = Math.sqrt(p0 * (1 - p0) / w.n);
      const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
      return { start: w.start, n: w.n, x: w.x, p: w.x / w.n, ucl: p0 + 3 * sd, u2: p0 + 2 * sd, cl: p0, dew: avg(w.dew), pv: avg(w.pv),
        mold: Object.entries(w.mold).sort((a, b) => b[1] - a[1]).map((e) => e[0]).join(' / ') };
    });
  }
  function signals(W) {
    let streak = 0;
    return W.map((w, i) => {
      streak = w.p > w.cl ? streak + 1 : 0;
      const two = W.slice(Math.max(0, i - 3), i + 1).filter((v) => v.p > v.u2).length;
      return w.p > w.ucl || (streak >= 4 && two >= 2);
    });
  }
  async function load() { const r = await fetch('kestrel.json'); return r.json(); }

  root.KQ = { lang, L, nf, money, esc, DEFECTS, DEF, MONTHS, parseD, fmtD, addDays, iso, tip, bindTip, svg, txt, scale, color, weekly, signals, load };
})(window);
