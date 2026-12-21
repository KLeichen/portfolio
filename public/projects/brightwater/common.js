// Shared helpers for the Brightwater pages: language, number formats, tooltip and small SVG chart pieces.
const BW = (() => {
  const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'es';
  document.documentElement.lang = lang;
  const T = (es, en) => (lang === 'en' ? en : es);
  const loc = lang === 'en' ? 'en-US' : 'es-AR';
  const nf = (d = 0) => new Intl.NumberFormat(loc, { maximumFractionDigits: d, minimumFractionDigits: d });
  const num = (v, d = 0) => nf(d).format(v);
  const money = (v, d = 0) => (v < 0 ? '−' : '') + 'US$' + nf(d).format(Math.abs(v));
  const k = (v, d = 1) => (Math.abs(v) < 0.5 ? 'US$0' : (v < 0 ? '−' : '') + 'US$' + nf(d).format(Math.abs(v) / 1000) + 'k');
  const sk = (v, d = 1) => (v > 0 ? '+' : '') + k(v, d).replace(/^US\$/, 'US$');
  const signedK = (v, d = 1) => { if (Math.abs(v) < 1000 && d === 0) d = 1; return (v >= 0 ? '+' : '−') + 'US$' + nf(d).format(Math.abs(v) / 1000) + 'k'; };
  const pct = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(d).format(Math.abs(v)) + '%';
  const MES = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] }[lang];
  const mlabel = (ym, long) => { const [y, m] = ym.split('-'); return MES[+m - 1] + (long ? ' ' + y : " '" + y.slice(2)); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // tooltip
  let tipEl;
  const tip = (html, ev) => {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    if (!html) { tipEl.classList.remove('on'); return; }
    tipEl.innerHTML = html; tipEl.classList.add('on');
    const r = tipEl.getBoundingClientRect(); let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 14;
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  };
  const row = (label, value, color) => `<div class="r"><span>${color ? `<i class="sw" style="background:${color}"></i>` : ''}${label}</span><span>${value}</span></div>`;

  // linear scale + nice ticks
  const scale = (d0, d1, r0, r1) => { const f = (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0); f.inv = (p) => d0 + ((p - r0) / (r1 - r0)) * (d1 - d0); return f; };
  const ticks = (lo, hi, n = 5) => {
    const step0 = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(step0)), e = step0 / mag;
    const step = (e >= 5 ? 10 : e >= 2 ? 5 : e >= 1 ? 2 : 1) * mag, out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  };
  const extent = (arr) => { const a = arr.filter((v) => v != null && isFinite(v)); return [Math.min(...a), Math.max(...a)]; };
  const pathOf = (pts) => { let d = '', pen = false; for (const p of pts) { if (p == null) { pen = false; continue; } d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); pen = true; } return d; };
  const svgEl = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" width="100%" preserveAspectRatio="xMidYMid meet" role="img">${inner}</svg>`;

  const load = () => fetch('data.json').then((r) => r.json());
  const siteName = (D, id) => (D.sites.find((s) => s.site_id === id) || {}).name || id;
  const groupLabel = (g) => ({ 'No club': T('Sin club', 'No club'), 'Wave 1 (May)': T('Ola 1 (mayo)', 'Wave 1 (May)'), 'Wave 2 (Aug)': T('Ola 2 (agosto)', 'Wave 2 (Aug)') }[g] || g);
  const groupColor = (g) => ({ 'No club': 'var(--nc)', 'Wave 1 (May)': 'var(--club)', 'Wave 2 (Aug)': 'var(--w2)' }[g]);
  const exclReason = (r) => {
    if (!r) return '';
    const map = [
      ['Ray Rd', T('Obras en Ray Rd (jun 2025 – abr 2026)', 'Ray Rd works (Jun 2025 – Apr 2026)')],
      ['tunnel rebuild', T('Cerrado por obra del túnel', 'Closed for tunnel rebuild')],
      ['Splash Express Gilbert', T('Abrió Splash Express al lado (jun 2026)', 'Splash Express opened next door (Jun 2026)')],
      ['Splash Express Glendale', T('Abrió Splash Express al lado (jun 2026)', 'Splash Express opened next door (Jun 2026)')],
      ['Club (15 Aug)', T('Club y Splash Express casi a la vez: no se pueden separar', 'Club and Splash Express almost at once: can’t be separated')],
      ['Wave 2 launch', T('Mes de lanzamiento a medias (15 ago)', 'Half launch month (15 Aug)')],
    ];
    for (const [key, txt] of map) if (r.includes(key)) return txt;
    return r;
  };
  return { lang, T, num, money, k, sk, signedK, pct, mlabel, esc, tip, row, scale, ticks, extent, pathOf, svgEl, load, siteName, groupLabel, groupColor, exclReason, MES };
})();
