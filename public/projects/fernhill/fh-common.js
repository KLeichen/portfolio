// Shared helpers for the Fernhill pages: language, segment labels and colours, formatting, tooltip, tiny SVG kit.
(function (root) {
  const qs = new URLSearchParams(location.search);
  const lang = qs.get('lang') === 'en' ? 'en' : 'es';
  document.documentElement.lang = lang;
  const KEYS = ['spring', 'projects', 'trade', 'houseplant', 'bargain', 'newfall', 'holiday'];
  const SEG = {
    en: { spring: 'Spring Gardeners', projects: 'Backyard Projects', trade: 'Trade Pros', houseplant: 'Houseplant People', bargain: 'Bargain Hunters', newfall: 'New This Fall', holiday: 'Holiday Traditions', gone: 'Gone' },
    es: { spring: 'Jardineros de primavera', projects: 'Proyectos de patio', trade: 'Profesionales', houseplant: 'Fans de plantas de interior', bargain: 'Cazadores de ofertas', newfall: 'Nuevos de otoño', holiday: 'Tradición navideña', gone: 'Perdidos' },
  };
  const LATIN = { spring: 'Hortulanus vernalis', projects: 'Constructor hortorum', trade: 'Mercator mulchii', houseplant: 'Domus viridis', bargain: 'Venator pretii', newfall: 'Novus autumnalis', holiday: 'Abies festiva' };
  const FAM = {
    en: { outdoor_plants: 'Outdoor plants & seeds', trees: 'Trees & shrubs', landscape: 'Bulk & hardscape', soil: 'Soil & mulch', care: 'Tools & fertilizer', houseplants: 'Houseplants', pots: 'Pots', holiday: 'Holiday', gifts: 'Gifts & decor', birds: 'Birds' },
    es: { outdoor_plants: 'Plantas de exterior y semillas', trees: 'Árboles y arbustos', landscape: 'Áridos y paisajismo', soil: 'Tierra y mulch', care: 'Herramientas y fertilizante', houseplants: 'Plantas de interior', pots: 'Macetas', holiday: 'Navidad', gifts: 'Regalos y deco', birds: 'Aves' },
  };
  const MONTHS = { en: 'JFMAMJJASOND'.split(''), es: 'EFMAMJJASOND'.split('') };
  const MONTHS_LONG = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] };
  const color = (k) => getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim() || '#888';
  const loc = lang === 'es' ? 'es-AR' : 'en-US';
  const nf = (x, d = 0) => (x == null || isNaN(x) ? '–' : Number(x).toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d }));
  const pct = (x, d = 0) => (x == null || isNaN(x) ? '–' : nf(x * 100, d) + '%');
  const usd = (x, d = 0) => (x == null || isNaN(x) ? '–' : (x < 0 ? '−' : '') + 'US$' + nf(Math.abs(x), d));
  const usdk = (x) => (Math.abs(x) >= 1e6 ? usd(x / 1e6, 1) + 'M' : Math.abs(x) >= 1e4 ? usd(x / 1e3, 0) + 'k' : usd(x));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (o) => (typeof o === 'string' ? o : o[lang]);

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
  function s(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, attrs = {}, html) {
    const e = document.createElement(tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  const scale = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
  async function data() { return (await fetch('fh_data.json')).json(); }
  root.FH = { lang, KEYS, SEG, LATIN, FAM, MONTHS, MONTHS_LONG, color, nf, pct, usd, usdk, esc, T, tip, bindTip, s, h, scale, data };
})(window);
