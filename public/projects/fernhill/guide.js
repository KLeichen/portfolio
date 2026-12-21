// Fernhill customer field guide: segments map, rule sorter, inactive list and catalog planner.
(async function () {
  const { lang, KEYS, SEG, LATIN, FAM, MONTHS, MONTHS_LONG, color, nf, pct, usd, usdk, esc, T, bindTip, s, h, scale } = FH;
  const D = await FH.data();
  const bySeg = Object.fromEntries(D.segments.map((g) => [g.key, g]));
  const L = {
    tagline: { en: 'a field guide to our loyalty members', es: 'guía de campo de los socios del club' },
    tabs: { en: ['Field guide', 'Sort a member', 'The “inactive” list', 'Catalog planner'], es: ['Guía de campo', 'Clasificar un socio', 'La lista de “inactivos”', 'Planificador del catálogo'] },
    foot: { en: 'Simulated client scenario: Fernhill Garden & Home and its data are fictional. Data to 15 Nov 2026.', es: 'Escenario simulado: Fernhill Garden & Home y sus datos son ficticios. Datos al 15 nov 2026.' },
  };
  document.getElementById('tagline').textContent = T(L.tagline);
  document.getElementById('foot').textContent = T(L.foot);
  const tabs = document.getElementById('tabs');
  const panes = ['p-guide', 'p-sort', 'p-inactive', 'p-plan'];
  T(L.tabs).forEach((name, i) => {
    const b = h('button', {}, esc(name));
    if (i === 0) b.classList.add('on');
    b.addEventListener('click', () => {
      tabs.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on');
      panes.forEach((p, j) => document.getElementById(p).classList.toggle('on', j === i));
    });
    tabs.appendChild(b);
  });

  // ------------------------------------------------------------------ field guide
  const BLURB = {
    spring: { en: 'The core of the business. Perennials, annuals, soil and fertilizer from March to June, back for a fall top-up.', es: 'El corazón del negocio. Perennes, anuales, tierra y fertilizante de marzo a junio, y vuelven en otoño.' },
    projects: { en: 'Arrive in April with a plan for the whole backyard: edging stone, fabric, bulk compost, trees. Two big visits, then quiet.', es: 'Llegan en abril con un plan para todo el patio: borduras, malla, compost a granel, árboles. Dos compras grandes y después nada.' },
    trade: { en: 'Landscapers and contractors. Bulk mulch and rock by the yard, before 9 am, on account. 4% of members, 37% of sales.', es: 'Paisajistas y contratistas. Mulch y piedra a granel, antes de las 9, en cuenta corriente. 4% de los socios, 37% de las ventas.' },
    houseplant: { en: 'Calathea, ZZ, hoya and pots. Small baskets every month of the year. The youngest group.', es: 'Calathea, zamioculca, hoya y macetas. Compras chicas todos los meses del año. El grupo más joven.' },
    bargain: { en: 'Here all year, but 59% of what they buy is on sale or clearance. They open every sale email.', es: 'Vienen todo el año, pero el 59% de lo que compran está en oferta o liquidación. Abren cada mail de ofertas.' },
    newfall: { en: 'Mostly signed up in the last year and only seen in one fall so far. Welcome them, re-check after spring.', es: 'Casi todos se asociaron en el último año y solo los vimos un otoño. Darles la bienvenida y revisar después de la primavera.' },
    holiday: { en: 'Fraser fir, wreath and amaryllis, once a year in late November or December. Silent the rest of the year.', es: 'Abeto Fraser, corona y amarilis, una vez al año entre fines de noviembre y diciembre. El resto del año, silencio.' },
  };
  const G = {
    lead: { en: 'Every dot is a member, placed by <b>what</b> they buy, <b>when</b> and <b>how often</b> (a 2-D view of the 17 inputs the clustering used). Hover a dot, or pick a group.', es: 'Cada punto es un socio, ubicado según <b>qué</b> compra, <b>cuándo</b> y <b>con qué frecuencia</b> (una vista en 2-D de las 17 variables del clustering). Pasá el mouse o elegí un grupo.' },
    members: { en: 'current members', es: 'socios actuales' }, sales: { en: 'of sales (12 mo)', es: 'de las ventas (12 m)' },
    spend: { en: 'median spend / yr', es: 'gasto mediano / año' }, basket: { en: 'median basket', es: 'ticket mediano' },
    visits: { en: 'visits / yr', es: 'visitas / año' }, disc: { en: 'bought on sale', es: 'comprado en oferta' },
    when: { en: 'When they buy (share of spend by month)', es: 'Cuándo compran (gasto por mes)' },
    hours: { en: 'Time of day of their visits', es: 'Hora de sus visitas' },
    what: { en: 'What they buy', es: 'Qué compran' }, top: { en: 'Best sellers to this group (2 years)', es: 'Lo más vendido a este grupo (2 años)' },
    dotTip: { en: (v, b) => `${v} visits · ${usd(b)} basket`, es: (v, b) => `${v} visitas · ticket ${usd(b)}` },
    indoor: { en: 'houseplants & pots', es: 'interior y macetas' }, springS: { en: 'spent in Mar–Jun', es: 'gastado mar–jun' },
  };
  const pg = document.getElementById('p-guide');
  pg.innerHTML = `<p class="lead">${T(G.lead)}</p><div class="fg"><div class="card map"><svg id="map" viewBox="0 0 520 420"></svg><div class="legend" id="legend"></div></div><div class="card spec" id="spec"></div></div>`;
  const svg = document.getElementById('map');
  const xs = D.dots.map((d) => d[1]), ys = D.dots.map((d) => d[2]);
  const qx = (a) => a.slice().sort((p, q) => p - q);
  const sx = qx(xs), sy = qx(ys);
  const lo = (a) => a[Math.floor(a.length * 0.01)], hi = (a) => a[Math.floor(a.length * 0.99)];
  const X = scale(lo(sx) - 0.4, hi(sx) + 0.4, 14, 506), Y = scale(lo(sy) - 0.4, hi(sy) + 0.4, 406, 14);
  s('rect', { x: 0, y: 0, width: 520, height: 420, fill: 'transparent' }, svg);
  for (let i = 1; i < 6; i++) s('line', { x1: i * 520 / 6, x2: i * 520 / 6, y1: 0, y2: 420, stroke: 'var(--grid)', 'stroke-dasharray': '2 4' }, svg);
  for (let i = 1; i < 5; i++) s('line', { y1: i * 84, y2: i * 84, x1: 0, x2: 520, stroke: 'var(--grid)', 'stroke-dasharray': '2 4' }, svg);
  const dotG = s('g', {}, svg);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const circles = D.dots.map((d) => s('circle', { cx: clamp(X(d[1]), 6, 514), cy: clamp(Y(d[2]), 6, 414), r: 3.3, fill: color(d[0]), 'fill-opacity': 0.72, 'data-k': d[0] }, dotG));
  let current = 'spring';
  bindTip(svg, (ev) => {
    const t = ev.target; if (t.tagName !== 'circle') return null;
    const d = D.dots[circles.indexOf(t)];
    return `<b><span class="sw" style="background:${color(d[0])}"></span>${esc(SEG[lang][d[0]])}</b><br>${G.dotTip[lang](d[3], d[4])}<br><span class="m">${pct(d[5])} ${T(G.indoor)} · ${pct(d[6])} ${T(G.springS)}</span>`;
  });
  svg.addEventListener('click', (ev) => { if (ev.target.tagName === 'circle') pick(ev.target.dataset.k); });
  const legend = document.getElementById('legend');
  KEYS.forEach((k) => {
    const c = h('button', { class: 'chip', 'data-k': k }, `<span class="sw" style="background:${color(k)}"></span>${esc(SEG[lang][k])}`);
    c.addEventListener('click', () => pick(k)); legend.appendChild(c);
  });
  const spec = document.getElementById('spec');
  function pick(k) {
    current = k;
    legend.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.k === k));
    circles.forEach((c) => { const on = c.dataset.k === k; c.setAttribute('fill-opacity', on ? 0.9 : 0.12); c.setAttribute('r', on ? 3.8 : 2.8); });
    circles.filter((c) => c.dataset.k === k).forEach((c) => dotG.appendChild(c));
    const g = bySeg[k], col = color(k);
    const mmax = Math.max(...g.months), hmax = Math.max(...g.hours);
    const fams = Object.entries(g.mix).filter(([, v]) => v > 0.004);
    const famCol = { outdoor_plants: '#5e9a3a', trees: '#2f6b3a', landscape: '#b5683b', soil: '#8a6b4a', care: '#a3a04a', houseplants: '#2e8c86', pots: '#7fb7b0', holiday: '#b3363f', gifts: '#d29a2e', birds: '#5c8fb0' };
    spec.innerHTML = `<span class="plate">${KEYS.indexOf(k) + 1} / 7</span><div class="latin">${LATIN[k]}</div><h2 style="color:${col}">${esc(SEG[lang][k])}</h2><p class="blurb">${T(BLURB[k])}</p>
      <div class="stats">
        <div class="stat"><b>${nf(g.members)}</b><span>${T(G.members)}</span></div>
        <div class="stat"><b>${pct(g.shareSales)}</b><span>${T(G.sales)}</span></div>
        <div class="stat"><b>${usd(g.medianSpend)}</b><span>${T(G.spend)}</span></div>
        <div class="stat"><b>${usd(g.basket)}</b><span>${T(G.basket)}</span></div>
        <div class="stat"><b>${nf(g.medianVisits)}</b><span>${T(G.visits)}</span></div>
        <div class="stat"><b>${pct(g.discounted)}</b><span>${T(G.disc)}</span></div>
      </div>
      <div class="sub">${T(G.when)}</div>
      <div class="months" id="mbars">${g.months.map((v, i) => `<div class="bar" data-i="${i}" style="height:${Math.max(3, (v / mmax) * 100)}%;background:${col}"></div>`).join('')}</div>
      <div class="mlab">${MONTHS[lang].map((m) => `<span>${m}</span>`).join('')}</div>
      <div class="sub">${T(G.what)}</div>
      <div class="mix" id="mix">${fams.map(([f, v]) => `<div data-f="${f}" style="width:${v * 100}%;background:${famCol[f]}"></div>`).join('')}</div>
      <div class="sub">${T(G.top)}</div>
      <ul class="tops">${g.top.slice(0, 4).map((t) => `<li><span>${esc(t.p)}</span><span>${usdk(t.v)}</span></li>`).join('')}</ul>`;
    bindTip(document.getElementById('mbars'), (ev) => { const i = ev.target.dataset.i; return i == null ? null : `<b>${MONTHS_LONG[lang][i]}</b> · ${pct(g.months[i], 1)}`; });
    bindTip(document.getElementById('mix'), (ev) => { const f = ev.target.dataset.f; return f ? `<b>${esc(FAM[lang][f])}</b> · ${pct(g.mix[f])}` : null; });
  }
  pick('spring');

  // ------------------------------------------------------------------ sorter
  const S = {
    lead: { en: 'The segments come from a clustering model, but staff need rules they can follow. These seven rules agree with the model for <b>' + pct(D.rules.agree) + '</b> of members. Move the sliders (shares of the member’s spend over 2 years) or try a preset.', es: 'Los segmentos salen de un modelo de clustering, pero el equipo necesita reglas que pueda seguir. Estas siete reglas coinciden con el modelo en el <b>' + pct(D.rules.agree) + '</b> de los socios. Mové los controles (partes del gasto del socio en 2 años) o probá un ejemplo.' },
    sl: {
      t15: { en: 'Lines at the 15% trade price', es: 'Líneas con precio profesional (15%)' },
      hol: { en: 'Spend in Nov–Dec', es: 'Gasto en nov–dic' }, fall: { en: 'Spend in Sep–Oct', es: 'Gasto en sep–oct' },
      house: { en: 'Houseplants + pots', es: 'Plantas de interior + macetas' }, proj: { en: 'Bulk, hardscape + trees', es: 'Áridos, paisajismo + árboles' },
      spr: { en: 'Spend in Mar–Jun', es: 'Gasto en mar–jun' },
    },
    presets: {
      en: { land: 'Landscaper', tree: 'Christmas-tree family', mon: 'Monstera fan', patio: 'April patio build', reg: 'Weekend gardener', sale: 'Clearance regular' },
      es: { land: 'Paisajista', tree: 'Familia del arbolito', mon: 'Fan de la monstera', patio: 'Patio nuevo en abril', reg: 'Jardinero de fin de semana', sale: 'Habitué de liquidaciones' },
    },
    rules: [
      { k: 'trade', en: '15% trade price on 3 of 4 lines (or pays on account)', es: 'Precio profesional en 3 de cada 4 líneas (o paga en cuenta)', f: (v) => v.t15 >= 75 },
      { k: 'holiday', en: '70%+ of spend in Nov–Dec', es: '70%+ del gasto en nov–dic', f: (v) => v.hol >= 70 },
      { k: 'newfall', en: '55%+ of spend in Sep–Oct', es: '55%+ del gasto en sep–oct', f: (v) => v.fall >= 55 },
      { k: 'houseplant', en: 'Half or more on houseplants + pots', es: 'La mitad o más en interior + macetas', f: (v) => v.house >= 50 },
      { k: 'projects', en: 'Over half on bulk, hardscape, trees, and 40%+ in Mar–Jun', es: 'Más de la mitad en áridos, paisajismo, árboles, y 40%+ en mar–jun', f: (v) => v.proj >= 55 && v.spr >= 40 },
      { k: 'spring', en: '40%+ in Mar–Jun and under 15% indoor', es: '40%+ en mar–jun y menos de 15% de interior', f: (v) => v.spr >= 40 && v.house < 15 },
      { k: 'bargain', en: 'Everyone else (all year, indoors and out)', es: 'El resto (todo el año, interior y exterior)', f: () => true },
    ],
    email: {
      spring: { en: 'Planting guides every 2 weeks Feb–Jun and Sep–Oct. Gets the spring catalog.', es: 'Guías de plantación cada 2 semanas feb–jun y sep–oct. Recibe el catálogo.' },
      projects: { en: 'Project planning emails Feb–May. Gets the spring catalog if likely to visit.', es: 'Mails de planificación de proyectos feb–may. Recibe el catálogo si es probable que venga.' },
      trade: { en: 'Monthly trade price sheet from the trade desk, not newsletters.', es: 'Lista de precios mensual del sector profesional, no newsletters.' },
      houseplant: { en: 'Houseplant care and new tropicals every 3–4 weeks.', es: 'Cuidado de plantas de interior y novedades cada 3–4 semanas.' },
      bargain: { en: 'Sales and clearance first. No full-price catalog.', es: 'Ofertas y liquidaciones primero. Sin catálogo a precio lleno.' },
      newfall: { en: 'Three-email welcome now, then planting content in spring.', es: 'Bienvenida de tres mails ahora, después contenido de plantación en primavera.' },
      holiday: { en: 'Three emails in Nov–Dec (trees, wreaths, gifts), one in April.', es: 'Tres mails en nov–dic (árboles, coronas, regalos) y uno en abril.' },
    },
  };
  const PRE = { land: { t15: 95, hol: 2, fall: 22, house: 0, proj: 80, spr: 50 }, tree: { t15: 0, hol: 96, fall: 0, house: 2, proj: 0, spr: 2 },
    mon: { t15: 0, hol: 12, fall: 15, house: 78, proj: 0, spr: 30 }, patio: { t15: 0, hol: 0, fall: 5, house: 0, proj: 72, spr: 90 },
    reg: { t15: 3, hol: 5, fall: 18, house: 4, proj: 22, spr: 62 }, sale: { t15: 0, hol: 12, fall: 18, house: 18, proj: 20, spr: 28 } };
  const ps = document.getElementById('p-sort');
  ps.innerHTML = `<p class="lead">${T(S.lead)}</p><div class="sorter"><div class="card sliders"><div class="presets" id="presets"></div><div id="sls"></div></div><div class="card rules"><div id="rl"></div><div class="result" id="res"></div></div></div>`;
  const vals = { ...PRE.reg };
  const presets = document.getElementById('presets');
  Object.entries(S.presets[lang]).forEach(([k, name]) => {
    const b = h('button', { class: 'chip' }, esc(name));
    b.addEventListener('click', () => { Object.assign(vals, PRE[k]); presets.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); b.classList.add('on'); syncSliders(); evalRules(); });
    presets.appendChild(b);
  });
  const sls = document.getElementById('sls');
  Object.entries(S.sl).forEach(([k, lab]) => {
    const w = h('div', { class: 'sl' }, `<label><span>${T(lab)}</span><b id="v-${k}"></b></label><input type="range" min="0" max="100" step="1" id="r-${k}">`);
    sls.appendChild(w);
    w.querySelector('input').addEventListener('input', (e) => { vals[k] = +e.target.value; presets.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); syncSliders(); evalRules(); });
  });
  function syncSliders() { Object.keys(S.sl).forEach((k) => { document.getElementById('r-' + k).value = vals[k]; document.getElementById('v-' + k).textContent = vals[k] + '%'; }); }
  const rl = document.getElementById('rl');
  S.rules.forEach((r, i) => rl.appendChild(h('div', { class: 'rule', id: 'rule' + i }, `<span class="n">${i + 1}</span><span>${esc(r[lang])}</span><span class="to"><span class="sw" style="background:${color(r.k)}"></span>${esc(SEG[lang][r.k])}</span>`)));
  function evalRules() {
    const hit = S.rules.findIndex((r) => r.f(vals));
    S.rules.forEach((r, i) => {
      const e = document.getElementById('rule' + i);
      e.classList.toggle('hit', i === hit); e.classList.toggle('pass', i < hit);
      e.style.setProperty('--hitc', color(r.k));
    });
    const k = S.rules[hit].k;
    document.getElementById('res').innerHTML = `<div class="dot" style="background:${color(k)}"></div><div><div class="kick">${lang === 'es' ? 'resultado' : 'result'} · ${LATIN[k]}</div><h3>${esc(SEG[lang][k])}</h3><p>${T(S.email[k])}</p></div>`;
  }
  syncSliders(); evalRules();

  // ------------------------------------------------------------------ inactive list
  const I = {
    lead: { en: 'The POS calls a member “inactive” after 6 months without a purchase: <b>1,465 people</b> once old lost cards are merged. A model trained on what happened to last year’s “inactive” list (AUC 0.85) sorts them. Each square is a member; hover for details.', es: 'El sistema de caja llama “inactivo” a un socio tras 6 meses sin comprar: <b>1.465 personas</b> una vez unidas las tarjetas perdidas. Un modelo entrenado con lo que pasó con la lista del año pasado (AUC 0,85) los separa. Cada cuadrado es un socio; pasá el mouse.' },
    st: { 'between seasons': { en: 'Between seasons', es: 'Entre temporadas' }, 'could go either way': { en: 'Could go either way', es: 'Puede volver o no' }, gone: { en: 'Gone', es: 'Perdidos' } },
    stSub: { 'between seasons': { en: '9 in 10 like them came back', es: '9 de cada 10 volvieron' }, 'could go either way': { en: '~4 in 10 came back', es: '~4 de cada 10 volvieron' }, gone: { en: '~1.5 in 10 came back', es: '~1,5 de cada 10 volvieron' } },
    tip: { en: (m, p, sp) => `${nf(m, 1)} months since last visit<br>${pct(p)} chance of coming back<br><span class="m">spent ${usd(sp)} before</span>`, es: (m, p, sp) => `${nf(m, 1)} meses desde la última visita<br>${pct(p)} de chance de volver<br><span class="m">gastó ${usd(sp)} antes</span>` },
    coupon: { en: 'A win-back coupon: who gets it?', es: 'Un cupón para recuperarlos: ¿a quién?' },
    opts: [
      { k: 'all', en: 'Everyone on the list (Gus’s plan)', es: 'A toda la lista (el plan de Gus)', f: () => true },
      { k: 'notbs', en: 'Gone + could go either way', es: 'Perdidos + pueden volver o no', f: (d) => d[1] !== 'between seasons' },
      { k: 'spring', en: 'Only the lost Spring Gardeners', es: 'Solo los jardineros de primavera perdidos', f: (d) => d[1] === 'gone' && d[0] === 'spring' },
    ],
    value: { en: 'Coupon value', es: 'Valor del cupón' },
    sent: { en: 'coupons sent', es: 'cupones enviados' },
    anyway: { en: 'to people expected back anyway', es: 'a gente que igual iba a volver' },
    wasted: { en: 'discount given away if they all redeem', es: 'descuento regalado si todos lo usan' },
    filter: { en: 'Show:', es: 'Mostrar:' }, all: { en: 'All', es: 'Todos' },
  };
  const pi = document.getElementById('p-inactive');
  pi.innerHTML = `<p class="lead">${T(I.lead)}</p><div class="inact"><div class="card waffle"><div class="legend" id="ifil" style="margin:0 0 12px"></div><div class="cols" id="icols"></div></div><div class="card coupon"><div class="kick">${T(I.coupon)}</div><div class="opt" id="iopt"></div><div class="sl"><label><span>${T(I.value)}</span><b id="cv"></b></label><input type="range" id="cval" min="5" max="30" step="1" value="15"></div><div id="iout"></div></div></div>`;
  const STAT = ['between seasons', 'could go either way', 'gone'];
  const order = { spring: 0, projects: 1, bargain: 2, newfall: 3, houseplant: 4, holiday: 5, trade: 6 };
  const icols = document.getElementById('icols');
  const cellEls = [];
  STAT.forEach((st) => {
    const rows = D.inactive.filter((d) => d[1] === st).sort((a, b) => order[a[0]] - order[b[0]] || b[2] - a[2]);
    const col = h('div', { class: 'col' }, `<h4>${T(I.st[st])}</h4><div class="cnt">${nf(rows.length)} · ${T(I.stSub[st])}</div>`);
    const cells = h('div', { class: 'cells' });
    rows.forEach((d) => { const c = h('div', { class: 'cell' }); c.style.background = color(d[0]); c._d = d; cells.appendChild(c); cellEls.push(c); });
    col.appendChild(cells); icols.appendChild(col);
  });
  bindTip(icols, (ev) => { const d = ev.target._d; return d ? `<b><span class="sw" style="background:${color(d[0])}"></span>${esc(SEG[lang][d[0]])}</b><br>${I.tip[lang](d[3], d[2], d[4])}` : null; });
  const ifil = document.getElementById('ifil');
  const present = KEYS.filter((k) => D.inactive.some((d) => d[0] === k));
  ['all', ...present].forEach((k) => {
    const c = h('button', { class: 'chip' + (k === 'all' ? ' on' : '') }, k === 'all' ? T(I.all) : `<span class="sw" style="background:${color(k)}"></span>${esc(SEG[lang][k])}`);
    c.addEventListener('click', () => { ifil.querySelectorAll('.chip').forEach((x) => x.classList.remove('on')); c.classList.add('on'); cellEls.forEach((e) => e.classList.toggle('dim', k !== 'all' && e._d[0] !== k)); });
    ifil.appendChild(c);
  });
  const iopt = document.getElementById('iopt');
  let optK = 'all';
  I.opts.forEach((o) => { const b = h('button', { class: o.k === 'all' ? 'on' : '' }, esc(o[lang])); b.addEventListener('click', () => { optK = o.k; iopt.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); coupon(); }); iopt.appendChild(b); });
  document.getElementById('cval').addEventListener('input', coupon);
  function coupon() {
    const v = +document.getElementById('cval').value; document.getElementById('cv').textContent = usd(v);
    const o = I.opts.find((x) => x.k === optK);
    const who = D.inactive.filter(o.f);
    const back = who.reduce((a, d) => a + d[2], 0);
    document.getElementById('iout').innerHTML = `<div class="big">${nf(who.length)}</div><div class="small" style="margin-top:2px">${T(I.sent)}</div>
      <div class="kv"><span>${T(I.anyway)}</span><span>${nf(back)}</span><span>${T(I.wasted)}</span><span>${usd(back * v)}</span></div>
      <p class="small">${lang === 'es' ? 'Recomendación: no mandar cupón a los 484 “entre temporadas” (436 son familias del arbolito que vuelven en diciembre) y apuntar a los 436 jardineros de primavera que se saltearon todo 2026.' : 'Recommendation: no coupon for the 484 “between seasons” (436 are Christmas-tree families due back in December); aim at the 436 Spring Gardeners who skipped all of 2026.'}</p>`;
  }
  coupon();

  // ------------------------------------------------------------------ catalog planner
  const P = {
    lead: { en: 'Each printed catalog costs <b>$2.40</b>; with a 45% margin it pays off at <b>$5.33</b> of extra sales. How much it really adds is uncertain (the 2026 comparison ranges from about $0 to $240), so pick a lift and compare two ways of choosing who gets it.', es: 'Cada catálogo impreso cuesta <b>US$2,40</b>; con 45% de margen se paga con <b>US$5,33</b> de ventas extra. Cuánto suma de verdad es incierto (la comparación de 2026 va de ~US$0 a US$240), así que elegí un efecto y compará dos formas de elegir a quién mandarlo.' },
    n: { en: 'Catalogs printed', es: 'Catálogos impresos' }, lift: { en: 'Extra spring sales per catalog (average, my list)', es: 'Ventas extra de primavera por catálogo (promedio, mi lista)' },
    strat: { en: ['My list (likely spring visit × catalog-type spend)', 'Last year’s rule (top spenders)'], es: ['Mi lista (chance de venir × gasto en rubros del catálogo)', 'Regla anterior (los que más gastan)'] },
    marks: { en: ['$10<br>cautious', '$40<br>middle', '$120<br>2026 estimate'], es: ['$10<br>prudente', '$40<br>medio', '$120<br>estimación 2026'] },
    net: { en: 'expected net profit', es: 'ganancia neta esperada' }, wasted: { en: 'catalogs to members it barely moves', es: 'catálogos a socios que casi no reaccionan' },
    who: { en: 'Who gets them', es: 'Quién los recibe' }, y: { en: 'net profit', es: 'ganancia neta' },
    hold: { en: 'Recommended: print 1,500, pick them at random from the best 1,800 and keep 300 unmailed. Comparing the two groups next July measures the real lift (standard error ≈ $70).', es: 'Recomendado: imprimir 1.500, elegirlos al azar entre los mejores 1.800 y dejar 300 sin catálogo. Comparar ambos grupos en julio mide el efecto real (error estándar ≈ US$70).' },
  };
  const pp = document.getElementById('p-plan');
  pp.innerHTML = `<p class="lead">${T(P.lead)}</p><div class="planner"><div class="card chart"><svg id="pc" viewBox="0 0 560 330"></svg></div><div class="card ctl">
    <div class="sl"><label><span>${T(P.n)}</span><b id="nv"></b></label><input type="range" id="nr" min="250" max="3000" step="50" value="1500"></div>
    <div class="sl"><label><span>${T(P.lift)}</span><b id="lv"></b></label><input type="range" id="lr" min="0" max="150" step="1" value="10"><div class="marks">${T(P.marks).map((m, i) => `<span style="left:${[10, 40, 120][i] / 150 * 100}%">${m}</span>`).join('')}</div></div>
    <div class="seg2" id="st"></div>
    <div style="display:flex;gap:22px;align-items:flex-end"><div><div class="big" id="pnet"></div><div class="small" style="margin-top:2px">${T(P.net)}</div></div><div><div class="big" id="pw" style="font-size:20px"></div><div class="small" style="margin-top:2px">${T(P.wasted)}</div></div></div>
    <div class="sub">${T(P.who)}</div><div class="mixbar" id="pmix"></div>
    <p class="small">${T(P.hold)}</p></div></div>`;
  const people = D.plan2027.people; // [seg, eligible, scoreNorm, spend12m]
  const mine = people.slice().sort((a, b) => b[2] - a[2]);
  const rule = people.slice().sort((a, b) => b[3] - a[3]);
  const cum = (arr) => { const c = [0]; arr.forEach((p) => c.push(c[c.length - 1] + p[2])); return c; };
  const cumM = cum(mine), cumR = cum(rule);
  let strat = 0;
  const st = document.getElementById('st');
  T(P.strat).forEach((name, i) => { const b = h('button', { class: i === 0 ? 'on' : '' }, esc(name)); b.addEventListener('click', () => { strat = i; st.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); plan(); }); st.appendChild(b); });
  ['nr', 'lr'].forEach((id) => document.getElementById(id).addEventListener('input', plan));
  const pc = document.getElementById('pc');
  const net = (c, n, lift) => c[n] * lift * 0.45 - n * 2.4;
  function plan() {
    const n = +document.getElementById('nr').value, lift = +document.getElementById('lr').value;
    document.getElementById('nv').textContent = nf(n); document.getElementById('lv').textContent = usd(lift);
    const c = strat === 0 ? cumM : cumR, arr = strat === 0 ? mine : rule;
    document.getElementById('pnet').textContent = usdk(net(c, n, lift));
    document.getElementById('pnet').style.color = net(c, n, lift) < 0 ? 'var(--clay)' : 'var(--leaf)';
    document.getElementById('pw').textContent = nf(arr.slice(0, n).filter((p) => !p[1]).length);
    const mix = {}; arr.slice(0, n).forEach((p) => { const k = p[1] ? p[0] : (p[0] === 'spring' || p[0] === 'projects' ? 'gone' : p[0]); mix[k] = (mix[k] || 0) + 1; });
    const pm = document.getElementById('pmix'); pm.innerHTML = '';
    [...KEYS, 'gone'].forEach((k) => { if (!mix[k]) return; const d = h('div'); d.style.width = (mix[k] / n) * 100 + '%'; d.style.background = color(k); d._k = k; pm.appendChild(d); });
    bindTip(pm, (ev) => { const k = ev.target._k; return k ? `<b>${esc(SEG[lang][k])}</b> · ${nf(mix[k])}` : null; });
    // chart
    pc.innerHTML = '';
    const ns = []; for (let i = 0; i <= 3000; i += 50) ns.push(i);
    const vals2 = ns.flatMap((i) => [net(cumM, i, lift), net(cumR, i, lift)]);
    const ymax = Math.max(1000, ...vals2) * 1.1, ymin = Math.min(-1000, ...vals2) * 1.1;
    const XX = scale(0, 3000, 70, 536), YY = scale(ymin, ymax, 296, 16);
    const ax = s('g', { class: 'axis' }, pc);
    const step = niceStep(ymax - ymin);
    for (let v = Math.ceil(ymin / step) * step; v <= ymax; v += step) {
      s('line', { x1: 70, x2: 536, y1: YY(v), y2: YY(v), stroke: v === 0 ? 'var(--ink-2)' : 'var(--grid)' }, ax);
      s('text', { x: 64, y: YY(v) + 3.5, 'text-anchor': 'end' }, ax).textContent = usdk(v);
    }
    for (let v = 0; v <= 3000; v += 500) s('text', { x: XX(v), y: 314, 'text-anchor': 'middle' }, ax).textContent = nf(v);
    s('text', { x: 536, y: 328, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 10.5 }, pc).textContent = T(P.n).toLowerCase();
    const path = (cc) => ns.map((i, j) => (j ? 'L' : 'M') + XX(i).toFixed(1) + ' ' + YY(net(cc, i, lift)).toFixed(1)).join(' ');
    s('path', { d: path(cumR), fill: 'none', stroke: 'var(--muted)', 'stroke-width': strat === 1 ? 2.6 : 1.6, 'stroke-dasharray': '5 4' }, pc);
    s('path', { d: path(cumM), fill: 'none', stroke: 'var(--leaf)', 'stroke-width': strat === 0 ? 2.8 : 1.8 }, pc);
    s('line', { x1: XX(n), x2: XX(n), y1: 16, y2: 296, stroke: 'var(--ink)', 'stroke-dasharray': '2 3' }, pc);
    s('circle', { cx: XX(n), cy: YY(net(c, n, lift)), r: 5, fill: strat === 0 ? 'var(--leaf)' : 'var(--muted)', stroke: '#fff', 'stroke-width': 2 }, pc);
    const lbl = (cc, txt, col) => { const yv = YY(net(cc, 3000, lift)); s('text', { x: 534, y: yv - 6, 'text-anchor': 'end', fill: col, 'font-size': 11.5, 'font-weight': 600 }, pc).textContent = txt; };
    lbl(cumM, lang === 'es' ? 'mi lista' : 'my list', 'var(--leaf)'); lbl(cumR, lang === 'es' ? 'los que más gastan' : 'top spenders', 'var(--muted)');
    const hit = s('rect', { x: 70, y: 16, width: 466, height: 280, fill: 'transparent' }, pc);
    bindTip(hit, (ev) => {
      const r = pc.getBoundingClientRect(); const xv = ((ev.clientX - r.left) / r.width) * 560;
      const i = Math.max(0, Math.min(3000, Math.round(((xv - 70) / 466) * 3000 / 50) * 50));
      return `<b>${nf(i)} ${lang === 'es' ? 'catálogos' : 'catalogs'}</b><br><span style="color:#9fd18b">${lang === 'es' ? 'mi lista' : 'my list'}: ${usdk(net(cumM, i, lift))}</span><br>${lang === 'es' ? 'regla anterior' : 'old rule'}: ${usdk(net(cumR, i, lift))}`;
    });
  }
  function niceStep(range) { const raw = range / 5; const p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= raw); }
  plan();
})();
