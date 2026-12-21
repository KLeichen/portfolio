// Shared helpers for the Bluestem pages: language, labels, rules, scoring, tooltip, tiny SVG kit.
(function (root) {
  const qs = new URLSearchParams(location.search);
  let lang = qs.get('lang') === 'en' ? 'en' : 'es';

  const RULES = ['far_from_route', 'impossible_travel', 'no_sensor_event', 'card_gallons_over_sensor', 'over_tank', 'quick_top_up',
    'vehicle_parked', 'wrong_fuel', 'premium', 'after_hours', 'sunday_off_peak', 'after_sale', 'van_card_while_in_shop', 'merchandise',
    'driver_not_on_roster', 'driver_not_dispatched'];
  const GROUP = { far_from_route: 'strong', card_gallons_over_sensor: 'strong', over_tank: 'strong', vehicle_parked: 'strong', after_hours: 'strong',
    sunday_off_peak: 'strong', quick_top_up: 'strong', after_sale: 'strong', driver_not_dispatched: 'strong', impossible_travel: 'strong',
    no_sensor_event: 'weak', wrong_fuel: 'weak', premium: 'weak', driver_not_on_roster: 'weak', van_card_while_in_shop: 'policy', merchandise: 'policy' };

  const PROD = { es: { regular: 'nafta común', premium: 'premium', diesel: 'diésel', merchandise: 'tienda', car_wash: 'lavado', def: 'DEF' },
    en: { regular: 'regular', premium: 'premium', diesel: 'diesel', merchandise: 'shop items', car_wash: 'car wash', def: 'DEF' } };
  const FTYPE = { es: { gasoline: 'nafta', diesel: 'diésel' }, en: { gasoline: 'gasoline', diesel: 'diesel' } };
  const VTYPE = { es: { 'cargo van': 'utilitario', 'box truck': 'camión', pickup: 'pickup' }, en: { 'cargo van': 'cargo van', 'box truck': 'box truck', pickup: 'pickup' } };
  const KIND = {
    es: { skim: 'Tarjeta clonada', 'V-137': 'V-137 · cargas que el sensor no vio', 'V-065': 'V-065 · cargas extra en días libres', 'V-014': 'V-014 · galones inflados',
      'V-108': 'V-108 · cargas más grandes que el tanque', 'V-111': 'V-111 · nafta en un camión diésel', 'V-089': 'V-089 · camioneta vendida', other: 'Otros' },
    en: { skim: 'Cloned card', 'V-137': 'V-137 · fills the sensor never saw', 'V-065': 'V-065 · extra fills on days off', 'V-014': 'V-014 · padded gallons',
      'V-108': 'V-108 · fills bigger than the tank', 'V-111': 'V-111 · gasoline on a diesel truck', 'V-089': 'V-089 · sold van', other: 'Other' },
  };
  const KSHORT = { es: { skim: 'Clonada', other: 'Otros' }, en: { skim: 'Cloned', other: 'Other' } };

  const RL = {
    es: {
      far_from_route: ['Fuera de zona', (x) => `Cargó a ${x.out} mi fuera de la zona del vehículo`],
      impossible_travel: ['Salto imposible', (x) => `A ${x.jmi} mi de la pasada anterior de la tarjeta: ${x.jmph} mph`],
      no_sensor_event: ['El sensor no vio nada', () => 'El sensor funcionaba y no registró ninguna carga en el vehículo'],
      card_gallons_over_sensor: ['Facturado > medido', (x) => `Se facturaron ${x.gal} gal; el sensor vio entrar ${x.sgal}`],
      over_tank: ['Más que el tanque', (x) => `${x.gal} gal en una carga; el tanque tiene ${x.tank}`],
      quick_top_up: ['2.ª carga rápida', (x) => `${x.ph} h después de la carga anterior; juntas superan el tanque`],
      vehicle_parked: ['Estacionado', () => 'Sin ruta asignada y 0 millas recorridas ese día'],
      wrong_fuel: ['Combustible equivocado', (x) => `${PROD.es[x.prod]} con la tarjeta de un ${VTYPE.es[x.vtype] || 'vehículo'} a ${FTYPE.es[x.ftype]}`],
      premium: ['Premium', () => 'Nafta premium: nunca está permitida'],
      after_hours: ['Fuera de horario', (x) => `A las ${x.ts.slice(11, 16)}, fuera de cualquier turno`],
      sunday_off_peak: ['Domingo', () => 'Domingo fuera de temporada alta: nadie trabaja'],
      after_sale: ['Vehículo vendido', (x) => `El vehículo se vendió el ${fmtDate(x.sold)}`],
      van_card_while_in_shop: ['En taller', () => 'El vehículo estaba en el taller: correspondía la tarjeta de repuesto'],
      merchandise: ['Tienda', (x) => `Artículos de tienda (US$ ${x.amt})`],
      driver_not_on_roster: ['N.º desconocido', (x) => `El número de chofer ${x.drv} no está en la nómina`],
      driver_not_dispatched: ['Otro chofer', () => 'El número tipeado no es el del chofer asignado ese día'],
    },
    en: {
      far_from_route: ['Out of area', (x) => `Fuelled ${x.out} mi outside the vehicle's area`],
      impossible_travel: ['Impossible jump', (x) => `${x.jmi} mi from the card's previous swipe: ${x.jmph} mph`],
      no_sensor_event: ['Sensor saw nothing', () => 'The fuel sensor was working and recorded no fill in the vehicle'],
      card_gallons_over_sensor: ['Billed > measured', (x) => `Billed ${x.gal} gal; the sensor saw ${x.sgal} go in`],
      over_tank: ['Over the tank', (x) => `${x.gal} gal in one fill; the tank holds ${x.tank}`],
      quick_top_up: ['Quick 2nd fill', (x) => `${x.ph} h after the previous fill; together more than a tank`],
      vehicle_parked: ['Parked', () => 'No route and 0 miles driven that day'],
      wrong_fuel: ['Wrong fuel', (x) => `${PROD.en[x.prod]} on a ${FTYPE.en[x.ftype]} ${VTYPE.en[x.vtype] || 'vehicle'}'s card`],
      premium: ['Premium', () => 'Premium unleaded: never allowed'],
      after_hours: ['After hours', (x) => `At ${x.ts.slice(11, 16)}, outside any shift`],
      sunday_off_peak: ['Sunday', () => 'Sunday outside peak season: nobody works'],
      after_sale: ['Sold vehicle', (x) => `The vehicle was sold on ${fmtDate(x.sold)}`],
      van_card_while_in_shop: ['In the shop', () => 'The vehicle was in the shop: the spare card should have been used'],
      merchandise: ['Shop items', (x) => `Shop items ($${x.amt})`],
      driver_not_on_roster: ['Unknown number', (x) => `Driver number ${x.drv} is not on the roster`],
      driver_not_dispatched: ['Other driver', () => 'The number typed in is not the driver dispatched that day'],
    },
  };
  const PATTERN = { es: (k, x) => `este vehículo: ${k} en el año contra ~${x} esperables`, en: (k, x) => `this vehicle: ${k} in the year vs ~${x} expected` };

  const locale = () => (lang === 'es' ? 'es-AR' : 'en-US');
  const nf = (x, d = 0) => (x == null || isNaN(x) ? '–' : Number(x).toLocaleString(locale(), { minimumFractionDigits: d, maximumFractionDigits: d }));
  const usd = (x, d = 0) => (x == null || isNaN(x) ? '–' : (lang === 'es' ? 'US$ ' : '$') + nf(x, d));
  const pct = (x, d = 0) => (x == null || isNaN(x) ? '–' : nf(x * 100, d) + '%');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MON = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  function fmtDate(s, withYear = true) {
    const d = s.slice(0, 10).split('-').map(Number);
    return lang === 'es' ? `${d[2]} ${MON.es[d[1] - 1]}${withYear ? ' ' + d[0] : ''}` : `${d[2]} ${MON.en[d[1] - 1]}${withYear ? ' ' + d[0] : ''}`;
  }
  const fmtMonth = (m) => { const [y, mo] = m.split('-').map(Number); return `${MON[lang][mo - 1]} ${String(y).slice(2)}`; };
  const DOW = { es: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
  const dow = (s) => DOW[lang][new Date(s.slice(0, 10) + 'T12:00:00').getDay()];

  function ruleShort(r) { return RL[lang][r][0]; }
  function reason(tx, i) {
    const r = RULES[i];
    let s = RL[lang][r][1](tx);
    const k = tx.k[i];
    if (k && k[0] >= 5 && k[0] > 5 * k[1] && GROUP[r] !== 'policy') s += ` [${PATTERN[lang](k[0], nf(Math.max(k[1], 0.1), k[1] < 1 ? 1 : 0))}]`;
    return s;
  }

  /** score with a set of enabled rule indexes: 1 − Π(1 − p) */
  function score(tx, on) {
    let q = 1;
    for (const i of tx.r) if (on[i]) q *= 1 - Math.min(tx.p[i] || 0, 0.999);
    return { score: 1 - q, evidence: -Math.log10(Math.max(q, 1e-12)) };
  }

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
  function bindTip(el, fn) {
    el.addEventListener('pointermove', (ev) => tip(fn(ev), ev));
    el.addEventListener('pointerleave', () => tip(null));
  }

  // ---- tiny svg kit
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  const color = (k) => getComputedStyle(document.documentElement).getPropertyValue('--c-' + k).trim() || '#888';
  const css = (k) => getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim();

  // map projection (equirectangular with cos(lat) correction)
  function projector(box, w, h) {
    const [lon0, lon1, lat0, lat1] = box;
    const c = Math.cos(((lat0 + lat1) / 2) * Math.PI / 180);
    const sx = w / ((lon1 - lon0) * c), sy = h / (lat1 - lat0), s = Math.min(sx, sy);
    const ox = (w - (lon1 - lon0) * c * s) / 2, oy = (h - (lat1 - lat0) * s) / 2;
    return (lat, lon) => [ox + (lon - lon0) * c * s, oy + (lat1 - lat) * s];
  }

  async function load() {
    const r = await fetch('bs_data.json');
    return r.json();
  }

  root.BS = {
    get lang() { return lang; }, set lang(v) { lang = v; },
    RULES, GROUP, PROD, KIND, KSHORT, RL, nf, usd, pct, esc, fmtDate, fmtMonth, dow, ruleShort, reason, score,
    tip, bindTip, el, lin, color, css, projector, load,
  };
})(window);
