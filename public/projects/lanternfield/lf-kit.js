// Lanternfield shared helpers: language, genre colours, tooltip, tiny SVG charts.
const LF = (() => {
  const params = new URLSearchParams(location.search);
  let lang = params.get('lang') === 'en' ? 'en' : 'es';
  const GENRE_ES = {"Literary Fiction":"Ficción literaria","Mystery & Thriller":"Misterio y suspenso","Romance":"Romance",
    "Science Fiction":"Ciencia ficción","Fantasy":"Fantasía","Historical Fiction":"Ficción histórica","History":"Historia",
    "Science & Nature":"Ciencia y naturaleza","Biography & Memoir":"Biografías y memorias","Food & Cooking":"Cocina",
    "Children's":"Infantil","Young Adult":"Juvenil","Self-Help & Wellness":"Autoayuda y bienestar","Poetry & Essays":"Poesía y ensayo",
    "Travel & Outdoors":"Viajes y aire libre"};
  const GENRE_COL = {"Literary Fiction":"#7a5c8e","Mystery & Thriller":"#2f4858","Romance":"#c4607a","Science Fiction":"#3f7cac",
    "Fantasy":"#5b8c5a","Historical Fiction":"#a0703c","History":"#7b6651","Science & Nature":"#3a8f84","Biography & Memoir":"#b5835a",
    "Food & Cooking":"#d0873a","Children's":"#e2b13c","Young Adult":"#8f5fbf","Self-Help & Wellness":"#6d9bc3","Poetry & Essays":"#9b4d5e",
    "Travel & Outdoors":"#58804a"};
  const genre = g => lang === 'es' ? (GENRE_ES[g] || g) : g;
  const fmt = (x, d = 0) => Number(x).toLocaleString(lang === 'es' ? 'es-AR' : 'en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
  const money = x => (lang === 'es' ? 'US$' : '$') + fmt(Math.round(x));
  const t = (es, en) => lang === 'es' ? es : en;
  let tipEl;
  function tip(html, ev) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    if (!html) { tipEl.style.display = 'none'; return; }
    tipEl.innerHTML = html; tipEl.style.display = 'block';
    const r = tipEl.getBoundingClientRect();
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 14;
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }
  function hover(el, html) {
    el.addEventListener('mousemove', e => tip(typeof html === 'function' ? html() : html, e));
    el.addEventListener('mouseleave', () => tip(null));
  }
  const NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // horizontal bar chart: rows [{label, value, color, tip}]
  function hbars(host, rows, {max, unit = '', w = 520, rowH = 30, labelW = 210, dec = 0} = {}) {
    host.innerHTML = '';
    const h = rows.length * rowH + 8;
    const s = svg('svg', {viewBox: `0 0 ${w} ${h}`, width: '100%'}, host);
    const m = max || Math.max(...rows.map(r => r.value)) * 1.12;
    rows.forEach((r, i) => {
      const y = i * rowH + 4;
      const g = svg('g', {}, s);
      svg('text', {x: labelW - 8, y: y + rowH / 2 + 4, 'text-anchor': 'end', 'font-size': 12.5, fill: '#2a2420', 'font-weight': r.bold ? 700 : 400}, g).textContent = r.label;
      svg('rect', {x: labelW, y: y + 5, width: w - labelW - 50, height: rowH - 10, rx: 4, fill: '#f3ead9'}, g);
      const bw = Math.max(2, (w - labelW - 50) * r.value / m);
      svg('rect', {x: labelW, y: y + 5, width: bw, height: rowH - 10, rx: 4, fill: r.color || '#e39a2d'}, g);
      svg('text', {x: labelW + bw + 6, y: y + rowH / 2 + 4, 'font-size': 12, 'font-family': 'IBM Plex Mono', fill: '#2a2420'}, g).textContent = fmt(r.value, dec) + unit;
      if (r.tip) hover(g, r.tip);
    });
  }
  return {get lang() { return lang; }, t, genre, GENRE_COL, fmt, money, tip, hover, svg, hbars,
    setLang(l) { lang = l; const u = new URL(location); u.searchParams.set('lang', l); history.replaceState(null, '', u); }};
})();
