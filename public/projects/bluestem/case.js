// Bluestem case study: every chart reads bs_data.json, built from the same notebooks as the analysis.
(async function () {
  const D = await BS.load();
  const T = (es, en) => (BS.lang === 'es' ? es : en);
  const $ = (id) => document.getElementById(id);
  const months = D.monthly.map((m) => m.m);
  const feb = D.monthly.find((m) => m.m === '2026-02');
  const oct = D.monthly.find((m) => m.m === '2026-10');
  const yearTot = D.monthly.reduce((s, m) => s + m.tot, 0);
  const sumMoney = (i) => D.money.reduce((s, r) => s + r[i], 0);

  let clockMode = 'raw', wfIdx = Object.keys(D.breakdown).length - 1, pickId = null;
  const ctrlOn = new Set(['gallon_cap', 'geo', 'sale_checklist']);

  // ---------- hero facts
  function facts() {
    $('facts').innerHTML = [
      ['a', BS.usd(feb.tot / 1000, 0) + 'k → ' + BS.usd(oct.tot / 1000, 0) + 'k', T('gasto mensual en combustible, febrero a octubre', 'monthly fuel spend, February to October')],
      ['t', '< 4%', T('del aumento era fuga: el resto, negocio y precio', 'of the jump was leakage: the rest was business and price')],
      ['r', BS.usd(sumMoney(3) / 1000, 1) + 'k', T(`perdidos en el año, de ${BS.usd(yearTot / 1e6, 2)} M facturados`, `lost in the year, out of ${BS.usd(yearTot / 1e6, 2)}M billed`)],
      ['', '150 / 150', T('transacciones de la lista confirmadas por la clienta', 'transactions on the list confirmed by the client')],
      ['r', '10', T('tarjetas clonadas en un mismo surtidor', 'cards cloned at a single pump')],
      ['', '6', T('vehículos con un patrón para revisar', 'vehicles with a pattern to review')],
    ].map(([c, b, s]) => `<div><b class="${c}">${b}</b><span>${s}</span></div>`).join('');
  }

  // ---------- data issues
  function issues() {
    const c = D.counts;
    const L = [
      [T('Descargas superpuestas', 'Overlapping downloads'), T(`<span class="num">${BS.nf(c.overlap)}</span> filas repetidas entre dos exportes`, `<span class="num">${BS.nf(c.overlap)}</span> rows repeated across two exports`)],
      [T('Autorizaciones duplicadas', 'Duplicate authorizations'), T(`<span class="num">${c.dup_auth}</span> filas (US$ 9.001) que FleetLink cobra una sola vez`, `<span class="num">${c.dup_auth}</span> rows ($9,001) that FleetLink bills only once`)],
      [T('Anulaciones', 'Voids'), T(`<span class="num">${c.voids}</span> pares carga + reverso que no son gasto`, `<span class="num">${c.voids}</span> charge + reversal pairs that aren't spend`)],
      [T('Dos formatos de fecha', 'Two date formats'), T('MM/DD/AAAA AM/PM hasta marzo, ISO desde abril', 'MM/DD/YYYY AM/PM until March, ISO from April')],
      [T('Relojes distintos', 'Different clocks'), T('telemetría en UTC, tarjetas en hora local (5 o 6 h)', 'telematics in UTC, cards in local time (5 or 6 h)')],
      [T('Números de chofer mal tipeados', 'Mistyped driver numbers'), T('<span class="num">88</span> que no están en la nómina; 12 eran un dígito cambiado', '<span class="num">88</span> not on the roster; 12 were one digit off')],
      [T('Coordenadas con signo', 'Flipped coordinates'), T('3 estaciones con la longitud positiva (en China)', '3 stations with a positive longitude (in China)')],
      [T('Vehículos escritos de 3 formas', 'Vehicles written 3 ways'), T('51, V051 y V-051 eran el mismo', '51, V051 and V-051 were the same one')],
      [T('Visitas al taller abiertas', 'Open shop visits'), T('3 sin fecha de salida: cerradas con el primer día que la telemetría vuelve a moverse', '3 with no end date: closed on the first day telematics shows driving again')],
    ];
    $('issues').innerHTML = L.map(([b, s]) => `<div class="issue"><b>${b}</b>${s}</div>`).join('');
  }

  // ---------- clock chart
  function clock() {
    const svg = $('clock'); svg.innerHTML = '';
    const W = 860, H = 230, m = { l: 46, r: 14, t: 12, b: 36 };
    const raw = clockMode === 'raw';
    const vals = raw ? D.clock.raw : D.clock.fix;
    const step = raw ? D.clock.raw_step : D.clock.fix_step, x0v = raw ? D.clock.raw_start : 0;
    const x = BS.lin(x0v, x0v + step * vals.length, m.l, W - m.r);
    const ymax = Math.max(...vals) * 1.1, y = BS.lin(0, ymax, H - m.b, m.t);
    const g = BS.el('g', { class: 'grid' }, svg);
    for (let k = 0; k <= 4; k++) { const v = (ymax / 4) * k; BS.el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g); BS.el('text', { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end' }, svg).textContent = BS.nf(v); }
    vals.forEach((v, i) => {
      const r = BS.el('rect', { x: x(x0v + i * step) + 0.5, y: y(v), width: Math.max(1, x(step) - x(0) - 1), height: H - m.b - y(v), fill: raw ? BS.css('amber') : BS.css('teal'), rx: 1 }, svg);
      const a = x0v + i * step;
      BS.bindTip(r, () => raw ? `<b>${BS.nf(a, 2)}–${BS.nf(a + step, 2)} h</b><br>${BS.nf(v)} ${T('cargas', 'fills')}` : `<b>${BS.nf(a, 1)}–${BS.nf(a + step, 1)} min</b><br>${BS.nf(v)} ${T('cargas', 'fills')}`);
    });
    const ticks = raw ? [4.5, 5, 5.5, 6, 6.5] : [0, 2, 4, 6, 8, 10, 12];
    ticks.forEach((t) => { BS.el('text', { x: x(t), y: H - m.b + 16, 'text-anchor': 'middle' }, svg).textContent = raw ? `${BS.nf(t, 1)} h` : `${t} min`; });
    BS.el('text', { x: W - m.r, y: H - 4, 'text-anchor': 'end' }, svg).textContent = raw ? T('horas entre pasada (local) y sensor (UTC)', 'hours between swipe (local) and sensor (UTC)') : T('minutos entre pasada y sensor, en la misma hora', 'minutes between swipe and sensor, same clock');
    if (raw) {
      [[5.05, T('verano (UTC−5)', 'summer (UTC−5)')], [6.05, T('invierno (UTC−6)', 'winter (UTC−6)')]].forEach(([h, s]) => {
        const t = BS.el('text', { x: x(h) + 30, y: m.t + 14, fill: BS.css('ink') }, svg); t.textContent = s; t.style.fill = 'var(--ink)';
      });
    }
  }

  // ---------- link chain
  function chain() {
    const N = [
      ['hub', T('Pasada de tarjeta', 'Card swipe'), T('estación, hora local, galones, producto, n.º de chofer tipeado', 'station, local time, gallons, product, typed driver number'), '17,044'],
      ['', T('Registro de tarjetas', 'Card log'), T('as-of join: qué vehículo tenía la tarjeta en ese instante', 'as-of join: which vehicle held the card at that instant'), T('ventanas por tarjeta', 'windows per card')],
      ['', T('Vehículo', 'Vehicle'), T('tipo, combustible, tanque, fecha de venta', 'type, fuel, tank size, sale date'), '152'],
      ['', T('Estaciones', 'Stations'), T('coordenadas (corregidas) y estado', 'coordinates (fixed) and state'), T('distancia a la zona', 'distance to area')],
      ['', T('Telemetría diaria', 'Daily telematics'), T('millas y odómetro por día local (UTC → Chicago)', 'miles and odometer per local day (UTC → Chicago)'), BS.nf(D.counts.tele_days)],
      ['', T('Sensor de combustible', 'Fuel sensor'), T('evento de carga y GPS, ventana −15/+60 min', 'fill event and GPS, −15/+60 min window'), T(`93% emparejadas`, `93% matched`)],
      ['', T('Despacho', 'Dispatch'), T('quién manejaba y qué ruta ese día', 'who drove and which route that day'), T('chofer y ruta', 'driver and route')],
      ['', T('Taller', 'Shop visits'), T('¿el vehículo estaba en reparación?', 'was the vehicle in the shop?'), '111 ' + T('pasadas', 'swipes')],
    ];
    $('chain').innerHTML = N.map(([c, b, s, k]) => `<div class="node ${c}"><b>${b}</b>${s}<span class="k">${k}</span></div>`).join('');
  }

  // ---------- waterfall
  function waterfall() {
    const keys = Object.keys(D.breakdown).sort();
    const mk = keys[wfIdx], row = D.breakdown[mk];
    $('wfR').max = keys.length - 1; $('wfR').value = wfIdx; $('wfM').textContent = BS.fmtMonth(mk);
    const labels = T(['Más millas, flota existente', '12 camionetas nuevas', 'Precio', 'Rendimiento (MPG)', 'Fuga', 'Otros productos'],
      ['Busier existing fleet', '12 new vans', 'Price', 'Fuel economy (MPG)', 'Leakage', 'Other products']);
    const cur = D.monthly.find((m) => m.m === mk).tot;
    const steps = [{ l: T('Febrero', 'February'), v: feb.tot, base: true }];
    row.slice(0, 6).forEach((v, i) => steps.push({ l: labels[i], v, leak: i === 4 }));
    steps.push({ l: BS.fmtMonth(mk), v: cur, base: true });
    const svg = $('wf'); svg.innerHTML = '';
    const W = 860, H = 300, m = { l: 60, r: 10, t: 22, b: 46 };
    let run = 0, lo = Infinity, hi = -Infinity; const pos = [];
    steps.forEach((s) => {
      if (s.base) { pos.push([0, s.v]); run = s.v; } else { pos.push([run, run + s.v]); run += s.v; }
      const [a, b] = pos[pos.length - 1]; if (!s.base) { lo = Math.min(lo, a, b); } hi = Math.max(hi, a, b);
    });
    lo = Math.min(lo, feb.tot, cur);
    const y0 = Math.max(0, Math.floor((lo - 6000) / 10000) * 10000), y1 = Math.ceil((hi + 3000) / 10000) * 10000;
    const y = BS.lin(y0, y1, H - m.b, m.t), bw = (W - m.l - m.r) / steps.length;
    const g = BS.el('g', { class: 'grid' }, svg);
    for (let v = y0; v <= y1; v += 10000) { BS.el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g); BS.el('text', { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end' }, svg).textContent = BS.usd(v / 1000) + 'k'; }
    steps.forEach((s, i) => {
      const [a, b] = pos[i], cx = m.l + bw * i + bw * 0.16, w = bw * 0.68;
      const fill = s.base ? BS.css('ink-2') : s.leak ? BS.css('red') : s.v >= 0 ? BS.css('amber') : BS.css('teal');
      const top = s.base ? y(b) : y(Math.max(a, b)), h = s.base ? y(y0) - y(b) : Math.max(1.5, Math.abs(y(a) - y(b)));
      const r = BS.el('rect', { x: cx, y: top, width: w, height: h, fill, rx: 2, opacity: s.base ? 0.55 : 1 }, svg);
      if (i < steps.length - 1) BS.el('line', { x1: cx + w, x2: cx + bw, y1: y(s.base ? b : b), y2: y(s.base ? b : b), stroke: BS.css('line-2'), 'stroke-dasharray': '3 3' }, svg);
      const t = BS.el('text', { x: cx + w / 2, y: top - 6, 'text-anchor': 'middle' }, svg);
      t.textContent = s.base ? BS.usd(s.v / 1000, 1) + 'k' : (s.v >= 0 ? '+' : '−') + BS.usd(Math.abs(s.v) / 1000, 1) + 'k';
      t.style.fill = s.leak ? 'var(--red)' : 'var(--ink)'; t.style.fontFamily = 'var(--mono)';
      const words = s.l.split(' '); const lines = []; let cur2 = '';
      words.forEach((wd) => { if ((cur2 + ' ' + wd).trim().length > 15) { lines.push(cur2); cur2 = wd; } else cur2 = (cur2 + ' ' + wd).trim(); }); lines.push(cur2);
      lines.slice(0, 2).forEach((ln, j) => { BS.el('text', { x: cx + w / 2, y: H - m.b + 15 + j * 13, 'text-anchor': 'middle' }, svg).textContent = ln; });
      BS.bindTip(r, () => s.base ? `<b>${s.l}</b><br>${BS.usd(s.v)} ${T('facturados', 'billed')}` :
        `<b>${s.l}</b><br>${(s.v >= 0 ? '+' : '−') + BS.usd(Math.abs(s.v))} ${T('contra febrero', 'vs February')}<br><span class="k">${s.leak ? T('combustible que la telemetría no explica', 'fuel telematics cannot explain') : T('parte explicada del cambio', 'explained part of the change')}</span>`);
    });
  }

  // ---------- rules chart
  function rulesChart() {
    const svg = $('rulesChart'); svg.innerHTML = '';
    const rows = [...D.rules].sort((a, b) => b.n * (1 - b.fa) - a.n * (1 - a.fa) || b.n - a.n);
    const W = 860, rh = 27, m = { l: 190, r: 120, t: 6 };
    const H = m.t + rows.length * rh + 24; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const xmax = Math.max(...rows.map((r) => r.n)), x = BS.lin(0, xmax, m.l, W - m.r);
    rows.forEach((r, i) => {
      const yy = m.t + i * rh, real = r.n * (1 - r.fa);
      const g = BS.el('g', {}, svg);
      BS.el('rect', { x: 0, y: yy, width: W, height: rh, fill: 'transparent' }, g);
      BS.el('text', { x: m.l - 10, y: yy + 17, 'text-anchor': 'end' }, g).textContent = BS.ruleShort(r.id);
      BS.el('rect', { x: m.l, y: yy + 6, width: Math.max(0, x(real) - m.l), height: rh - 12, fill: BS.css('red'), rx: 2 }, g);
      BS.el('rect', { x: x(real), y: yy + 6, width: Math.max(0, x(r.n) - x(real)), height: rh - 12, fill: BS.css('line-2'), rx: 2 }, g);
      const t = BS.el('text', { x: x(r.n) + 8, y: yy + 17 }, g); t.textContent = `${r.n} · ${T('FA', 'FA')} ${BS.pct(r.fa)}`; t.style.fontFamily = 'var(--mono)';
      const grp = { strong: T('fuerte', 'strong'), weak: T('débil: necesita patrón', 'weak: needs a pattern'), policy: T('de política', 'policy') }[BS.GROUP[r.id]];
      BS.bindTip(g, () => `<b>${BS.esc(BS.ruleShort(r.id))}</b> · ${grp}<br>${r.n} ${T('alertas de', 'alerts out of')} ${BS.nf(r.checked)} ${T('transacciones revisables', 'checkable transactions')}<br>${T('Tasa en el grupo control', 'Rate in control group')}: ${BS.pct(r.ctrl, 2)}<br>${T('Falsas alarmas esperadas', 'Expected false alarms')}: ${BS.pct(r.fa)} (${T('mín. 5%', 'floor 5%')})<br>${BS.usd(r.usd)} ${T('en esas transacciones', 'in those transactions')}`);
    });
  }

  // ---------- scoring examples
  const on = BS.RULES.map(() => true);
  const scored = D.txns.map((t) => ({ t, ...BS.score(t, on) }));
  const examples = [];
  ['skim', 'V-137', 'V-014', 'V-089', 'V-065'].forEach((k) => { const c = scored.filter((s) => s.t.kind === k).sort((a, b) => b.evidence - a.evidence); if (c.length) examples.push(c[Math.min(2, c.length - 1)]); });
  const weak = scored.filter((s) => s.t.kind === 'other' && s.t.r.length >= 1).sort((a, b) => a.evidence - b.evidence)[0];
  if (weak) examples.push(weak);
  pickId = examples[0].t.id;
  function scoring() {
    $('pick').innerHTML = examples.map((e) => `<button data-id="${e.t.id}" aria-pressed="${e.t.id === pickId}">${e.t.kind === 'other' ? T('Una sola alerta débil', 'A single weak alert') : BS.esc(BS.KIND[BS.lang][e.t.kind].split(' · ')[0])}</button>`).join('');
    const e = examples.find((x) => x.t.id === pickId), t = e.t, s = D.stations[t.st];
    $('rc').innerHTML = `<div class="receipt"><div class="rc-h">${BS.esc(s[1]).toUpperCase()}</div><div class="rc-s">${BS.esc(s[2])}, ${s[3]}</div><hr>
      <div class="ln"><span>${BS.dow(t.ts)} ${BS.fmtDate(t.ts)}</span><span>${t.ts.slice(11, 16)}</span></div>
      <div class="ln"><span>${T('TARJETA', 'CARD')}</span><span>${t.card}</span></div><div class="ln"><span>${T('VEHÍCULO', 'VEHICLE')}</span><span>${BS.esc(t.unit || '—')}</span></div>
      <div class="ln"><span>${BS.esc(BS.PROD[BS.lang][t.prod]).toUpperCase()}</span><span>${t.gal != null ? BS.nf(t.gal, 2) + ' gal' : ''}</span></div><hr>
      <div class="ln tot"><span>TOTAL</span><span>${BS.usd(t.amt, 2)}</span></div></div>`;
    let q = 1;
    const bars = t.r.map((i) => { const p = Math.min(t.p[i] || 0, 0.999); q *= 1 - p; return `<div class="pbar"><span>${BS.esc(BS.ruleShort(BS.RULES[i]))}</span><span class="tr"><i style="width:${p * 100}%"></i></span><span class="num">${BS.nf(p, 3)}</span><span class="why">${BS.esc(BS.reason(t, i))}</span></div>`; }).join('');
    $('pb').innerHTML = `${bars}<div class="total"><span class="muted">score = 1 − ${t.r.map((i) => `(1 − ${BS.nf(Math.min(t.p[i] || 0, 0.999), 3)})`).join(' × ')}</span></div>
      <div class="total"><b>${BS.nf(1 - q, 3)}</b><span class="muted">${T('evidencia', 'evidence')} ${BS.nf(e.evidence, 1)} · ${T('puesto', 'rank')} ${scored.filter((x) => x.evidence > e.evidence).length + 1} ${T('de', 'of')} ${D.txns.length}</span></div>`;
  }

  // ---------- skimmer timeline
  function skim() {
    const svg = $('skimChart'); svg.innerHTML = '';
    const rows = [...D.skim.map((s) => ({ ...s, risk: false })), ...D.at_risk.map((s) => ({ ...s, fraud: [], risk: true }))];
    const W = 860, rh = 22, m = { l: 190, r: 20, t: 26, b: 30 };
    const H = m.t + rows.length * rh + m.b; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const d0 = new Date('2026-06-20T00:00'), d1 = new Date('2026-09-01T00:00');
    const x = BS.lin(d0.getTime(), d1.getTime(), m.l, W - m.r), X = (s) => x(new Date(s.length > 10 ? s : s + 'T12:00').getTime());
    const g = BS.el('g', { class: 'grid' }, svg);
    for (let mo = 6; mo <= 8; mo++) { const d = new Date(2026, mo, 1); BS.el('line', { x1: x(d.getTime()), x2: x(d.getTime()), y1: m.t - 8, y2: H - m.b }, g); BS.el('text', { x: x(d.getTime()) + 4, y: m.t - 12 }, svg).textContent = BS.fmtMonth(`2026-${String(mo + 1).padStart(2, '0')}`); }
    BS.el('rect', { x: X('2026-07-10'), y: m.t - 6, width: X('2026-07-28') - X('2026-07-10'), height: H - m.b - m.t + 6, fill: BS.css('amber-soft') }, svg);
    rows.forEach((r, i) => {
      const yy = m.t + i * rh + rh / 2;
      if (r.risk && i === D.skim.length) BS.el('line', { x1: 10, x2: W - m.r, y1: yy - rh / 2, y2: yy - rh / 2, stroke: BS.css('line-2'), 'stroke-dasharray': '4 4' }, svg);
      const lab = BS.el('text', { x: 10, y: yy + 4 }, svg); lab.textContent = `${r.card} · ${r.unit}`; lab.style.fontFamily = 'var(--mono)';
      if (!r.risk) { const st = BS.el('text', { x: m.l - 10, y: yy + 4, 'text-anchor': 'end' }, svg); st.textContent = r.status === 'cancelled' ? T('reemb.', 'refunded') : T('reclamar', 'claim'); st.style.fill = r.status === 'cancelled' ? 'var(--muted)' : 'var(--amber)'; }
      else { const st = BS.el('text', { x: m.l - 10, y: yy + 4, 'text-anchor': 'end' }, svg); st.textContent = T('cambiar', 'replace'); st.style.fill = 'var(--teal)'; }
      BS.el('line', { x1: m.l, x2: W - m.r, y1: yy, y2: yy, stroke: BS.css('line') }, svg);
      r.visits.forEach((v) => { const c = BS.el('circle', { cx: X(v), cy: yy, r: 5.5, fill: r.risk ? BS.css('teal') : BS.css('amber') }, svg); BS.bindTip(c, () => `<b>${r.card}</b> · ${r.unit}<br>Midway Travel Center #6, Oak Grove MO<br>${BS.fmtDate(v)}`); });
      r.fraud.forEach((f) => { const xx = X(f); const p = BS.el('path', { d: `M${xx - 4},${yy - 4}L${xx + 4},${yy + 4}M${xx + 4},${yy - 4}L${xx - 4},${yy + 4}`, stroke: BS.css('red'), 'stroke-width': 2.2 }, svg);
        const hit = BS.el('circle', { cx: xx, cy: yy, r: 7, fill: 'transparent' }, svg);
        BS.bindTip(hit, () => `<b>${r.card}</b> · ${T('uso falso', 'fraudulent use')}<br>${BS.dow(f)} ${BS.fmtDate(f)} ${f.slice(11, 16)}<br>${T('Total de la tarjeta', 'Card total')}: ${BS.usd(r.amt)} · ${T('plazo', 'deadline')} ${BS.fmtDate(r.deadline)}`); });
    });
    BS.el('text', { x: W - m.r, y: H - 8, 'text-anchor': 'end' }, svg).textContent = T('Segunda estación en común: ', 'Next shared station: ') + `${D.cpp[1][1]} (${D.cpp[1][3]}/10)`;
  }

  // ---------- case small multiples
  const CASE_TXT = {
    'V-137': [T('Cargas que el sensor nunca vio, muchas en días sin ruta.', 'Fills the sensor never saw, many on days with no route.'), 'whole'],
    'V-065': [T('Una carga extra en días libres, cerca de casa del chofer.', 'An extra fill on days off, near the driver\'s home.'), 'whole'],
    'V-014': [T('Factura más galones de los que el sensor ve entrar.', 'Bills more gallons than the sensor sees go in.'), 'extra'],
    'V-108': [T('Cargas más grandes que el tanque; estimado por DiD.', 'Fills bigger than the tank; estimated with DiD.'), 'extra'],
    'V-111': [T('Nafta con la tarjeta de un camión diésel.', 'Gasoline on a diesel truck\'s card.'), 'whole'],
    'V-089': [T('Camioneta vendida en marzo; la tarjeta siguió en uso.', 'Van sold in March; its card kept being used.'), 'whole'],
  };
  function minis() {
    $('minis').innerHTML = D.cases.map((c) => `<div class="mini"><h4><i style="background:${BS.color(c.unit)}"></i>${c.unit}<span class="num">${BS.usd(c.mid)}</span></h4>
      <p>${c.low !== c.high ? `<span class="num" style="color:var(--ink-2);font-size:11px">${T('rango', 'range')} ${BS.usd(c.low)}–${BS.usd(c.high)}.</span> ` : ''}${CASE_TXT[c.unit][0]} ${c.n} ${T('transacciones', 'transactions')}.</p><svg data-u="${c.unit}" class="svgc" viewBox="0 0 300 96"></svg></div>`).join('');
    document.querySelectorAll('#minis svg').forEach((svg) => {
      const u = svg.dataset.u, ser = D.case_series[u] || [];
      const W = 300, H = 96, m = { l: 4, r: 4, t: 6, b: 16 };
      const bw = (W - m.l - m.r) / 12, ymax = Math.max(...ser.map((s) => s[1]), 1) * 1.05, y = BS.lin(0, ymax, H - m.b, m.t);
      months.forEach((mo, i) => {
        let s = ser.find((r) => r[0] === mo); const xx = m.l + i * bw;
        if (i % 3 === 0) BS.el('text', { x: xx + 1, y: H - 3, style: 'font-size:9.5px' }, svg).textContent = BS.fmtMonth(mo);
        if (!s) { // no telematics that month (sold vehicle): the card's fills are all suspicious
          const g2 = D.txns.filter((t) => t.kind === u && t.ts.slice(0, 7) === mo).reduce((a, t) => a + (t.gal || 0), 0);
          if (!g2) return; s = [mo, g2, g2, 0];
        }
        const g = BS.el('g', {}, svg);
        BS.el('rect', { x: xx + 1.5, y: y(s[1]), width: bw - 3, height: H - m.b - y(s[1]), fill: BS.css('line-2'), rx: 1.5 }, g);
        BS.el('rect', { x: xx + 1.5, y: y(s[2]), width: bw - 3, height: H - m.b - y(s[2]), fill: BS.color(u), rx: 1.5 }, g);
        BS.el('rect', { x: xx, y: 0, width: bw, height: H, fill: 'transparent' }, g);
        BS.bindTip(g, () => `<b>${u} · ${BS.fmtMonth(mo)}</b><br>${BS.nf(s[1])} gal ${T('facturados', 'billed')}<br>${BS.nf(s[2])} gal ${CASE_TXT[u][1] === 'whole' ? T('en cargas sospechosas', 'in suspicious fills') : T('de más (sobre lo medido)', 'extra (over measured)')}<br>${s[3] ? BS.nf(s[3]) + ' ' + T('millas recorridas', 'miles driven') : T('vendida: sin telemetría', 'sold: no telematics')}`);
      });
    });
  }

  // ---------- V-108 DiD
  function did() {
    const svg = $('did'); svg.innerHTML = '';
    const W = 860, H = 260, m = { l: 50, r: 20, t: 16, b: 32 };
    const v = D.v108, bw = (W - m.l - m.r) / v.length;
    const y = BS.lin(1.0, 1.55, H - m.b - 60, m.t), yb = BS.lin(0, 160, H - m.b, H - m.b - 50);
    const g = BS.el('g', { class: 'grid' }, svg);
    [1.0, 1.1, 1.2, 1.3, 1.4, 1.5].forEach((t) => { BS.el('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t) }, g); BS.el('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end' }, svg).textContent = BS.nf(t, 1) + '×'; });
    const pre = v.filter((r) => r[0] < '2026-03'), post = v.filter((r) => r[0] >= '2026-03');
    const mean = (a) => a.reduce((s, r) => s + r[4], 0) / a.length;
    const ip = pre.length;
    const X = (i) => m.l + i * bw + bw / 2;
    [[0, ip, mean(pre)], [ip, v.length, mean(post)]].forEach(([a, b, mu], j) => {
      BS.el('line', { x1: m.l + a * bw, x2: m.l + b * bw, y1: y(mu), y2: y(mu), stroke: j ? BS.css('orange') || '#fb923c' : BS.css('muted'), 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, svg);
      const t = BS.el('text', { x: j ? m.l + b * bw - 6 : m.l + a * bw + 6, y: j ? y(mu) - 6 : y(mu) + 16, 'text-anchor': j ? 'end' : 'start' }, svg); t.textContent = (j ? T('desde marzo ', 'from March ') : T('antes ', 'before ')) + BS.nf(mu, 2) + '×'; t.style.fill = j ? '#fb923c' : 'var(--muted)';
    });
    BS.el('line', { x1: m.l + ip * bw, x2: m.l + ip * bw, y1: m.t, y2: H - m.b, stroke: BS.css('line-2') }, svg);
    BS.el('path', { d: v.map((r, i) => `${i ? 'L' : 'M'}${X(i)},${y(r[4])}`).join(''), fill: 'none', stroke: BS.color('V-108'), 'stroke-width': 2.5 }, svg);
    v.forEach((r, i) => {
      BS.el('rect', { x: m.l + i * bw + bw * 0.25, y: yb(r[5]), width: bw * 0.5, height: H - m.b - yb(r[5]), fill: BS.color('V-108'), opacity: 0.45, rx: 1.5 }, svg);
      BS.el('circle', { cx: X(i), cy: y(r[4]), r: 4, fill: BS.color('V-108') }, svg);
      BS.el('text', { x: X(i), y: H - m.b + 16, 'text-anchor': 'middle' }, svg).textContent = BS.fmtMonth(r[0]);
      const hit = BS.el('rect', { x: m.l + i * bw, y: m.t, width: bw, height: H - m.b - m.t, fill: 'transparent' }, svg);
      BS.bindTip(hit, () => `<b>V-108 · ${BS.fmtMonth(r[0])}</b><br>${T('Galones por milla vs V-102/V-103', 'Gallons per mile vs V-102/V-103')}: ${BS.nf(r[4], 2)}×<br>${BS.nf(r[1])} gal · ${BS.nf(r[2])} ${T('millas', 'miles')}<br>${T('Carga promedio', 'Average fill')}: ${BS.nf(r[3], 1)} gal<br>${T('Galones de más estimados', 'Estimated extra gallons')}: ${BS.nf(r[5])}`);
    });
    BS.el('text', { x: m.l, y: H - m.b - 52 }, svg).textContent = T('galones de más por mes', 'extra gallons per month');
  }

  // ---------- money table
  function money() {
    const G = { 'Outside fraud': T('Fraude externo', 'Outside fraud'), 'Our own people (to verify)': T('Interno, para verificar', 'Inside, to verify'), 'Honest mistakes / policy': T('Errores y política', 'Mistakes and policy'), 'Data problems (no money lost)': T('Problemas de datos (sin pérdida)', 'Data problems (no money lost)') };
    const ES = { 'Cloned cards (skimmer at Oak Grove), already refunded': 'Tarjetas clonadas (skimmer en Oak Grove), ya reembolsadas', 'Cloned cards, 8 cards still active: claimable from FleetLink': 'Tarjetas clonadas, 8 activas: se reclaman a FleetLink',
      '6 vehicle cases above': 'Los 6 casos de vehículos', 'Premium instead of regular (extra cost only), other drivers': 'Premium en vez de común (solo la diferencia), otros choferes', 'Shop items on the card': 'Artículos de tienda con la tarjeta',
      "Rental fuelled on the van's card instead of the spare (fuel was used for work)": 'Auto de alquiler cargado con la tarjeta del vehículo en taller (combustible usado para trabajar)', 'Duplicate authorization rows in the export (billed once)': 'Autorizaciones duplicadas en el export (cobradas una vez)', 'Voided authorizations + their reversals': 'Autorizaciones anuladas y sus reversos' };
    const xmax = 13000, X = (v) => (v / xmax) * 100;
    let last = '', html = `<tr><th></th><th>${T('Central', 'Central')}</th><th class="rng">${T('Rango (bajo – alto)', 'Range (low – high)')}</th></tr>`;
    D.money.forEach((r) => {
      if (r[0] !== last) { html += `<tr><td class="g" colspan="3">${G[r[0]] || r[0]}</td></tr>`; last = r[0]; }
      html += `<tr><td>${BS.esc(T(ES[r[1]] || r[1], r[1]))}</td><td class="num">${BS.usd(r[3])}</td><td class="rng">${r[4] ? `<svg viewBox="0 0 100 10" preserveAspectRatio="none" style="width:100%;height:12px"><rect x="0" y="2" width="${X(r[3])}" height="6" fill="${r[0] === 'Outside fraud' ? 'var(--red)' : 'var(--amber)'}" opacity=".8"/>${r[4] > r[2] ? `<rect x="${X(r[2])}" y="4.4" width="${X(r[4]) - X(r[2])}" height="1.2" fill="var(--ink)"/><rect x="${X(r[2])}" y="2" width=".5" height="6" fill="var(--ink)"/><rect x="${X(r[4]) - 0.5}" y="2" width=".5" height="6" fill="var(--ink)"/>` : ''}</svg>` : '<span class="muted">—</span>'}</td></tr>`;
    });
    html += `<tr class="sum"><td>${T('Total del año', 'Year total')}</td><td class="num">${BS.usd(sumMoney(3))}</td><td class="num muted">${BS.usd(sumMoney(2))} – ${BS.usd(sumMoney(4))}</td></tr>`;
    $('moneyT').innerHTML = html;
  }

  // ---------- controls
  const CTRL = {
    products: [T('Bloquear premium, tienda y el combustible equivocado', 'Block premium, shop items and the wrong fuel'), T('cada tarjeta acepta solo el combustible de su vehículo', 'each card only accepts its vehicle\'s fuel')],
    gallon_cap: [T('Tope de galones por pasada = tanque', 'Gallon cap per swipe = tank size'), T('se configura en FleetLink por tarjeta', 'set in FleetLink per card')],
    hours: [T('Rechazar fuera de turno y domingos sin temporada alta', 'Decline outside shifts and off-peak Sundays'), T('con excepciones para rutas regionales', 'with exceptions for regional routes')],
    geo: [T('Rechazar fuera de Kansas y Missouri', 'Decline outside Kansas and Missouri'), T('las rutas nunca salen de la región', 'routes never leave the region')],
    driver_id: [T('Validar el n.º de chofer contra el despacho', 'Check the driver number against dispatch'), T('el número tiene que ser el del chofer asignado', 'the number must be the dispatched driver\'s')],
    sale_checklist: [T('Cancelar la tarjeta el día de la venta', 'Cancel the card the day a vehicle is sold'), T('un paso en la lista de baja de vehículos', 'one step on the vehicle disposal checklist')],
    weekly_alerts: [T('Revisión semanal de alertas', 'Weekly alert review'), T('cada caso se frena una semana después de su primera alerta', 'each case is stopped one week after its first alert')],
  };
  function controls() {
    const C = D.controls;
    $('ctrlList').innerHTML = C.items.map((c) => `<label class="ctrl"><input type="checkbox" data-c="${c.id}" ${ctrlOn.has(c.id) ? 'checked' : ''}><div><b>${CTRL[c.id][0]}</b><span>${CTRL[c.id][1]}</span></div><span class="num">${BS.usd(c.usd)}<br><span class="muted">${c.n} tx</span></span></label>`).join('');
    gauge();
  }
  function gauge() {
    const C = D.controls, set = new Set();
    ctrlOn.forEach((k) => C.mask[k].forEach((i) => set.add(i)));
    let usd = 0; set.forEach((i) => { usd += C.usd_each[i]; });
    $('gauge').innerHTML = `<div class="lbl">${T('Frenado', 'Stopped')}</div><div class="big">${BS.usd(usd)}</div>
      <div class="bar"><i style="width:${(usd / C.total) * 100}%"></i></div>
      <div class="muted" style="font-size:13px">${BS.pct(usd / C.total)} ${T('de', 'of')} ${BS.usd(C.total)} ${T('sospechosos', 'suspicious')} · ${set.size} ${T('de', 'of')} ${C.n} ${T('transacciones', 'transactions')}</div>
      <p class="muted" style="font-size:12.5px;margin:10px 0 0">${T('Los controles se superponen: la misma carga puede frenarla más de uno, por eso el total no es la suma.', 'Controls overlap: one fill can be stopped by more than one, so the total is not the sum.')}</p>`;
  }

  // ---------- deliverables
  function delivs() {
    const L = [
      ['review_list_top150.csv', T('Las 150 transacciones a revisar, ordenadas, con el motivo en palabras.', 'The 150 transactions to review, ranked, with the reason in words.')],
      ['vehicle_cases.csv', T('Los 6 casos con chofer principal, transacciones y rango de pérdida.', 'The 6 cases with main driver, transactions and loss range.')],
      ['outside_fraud_cards.csv', T('Las 10 tarjetas clonadas, montos y fecha límite del reclamo.', 'The 10 cloned cards, amounts and claim deadline.')],
      ['suspicious_fills_map.html', T('Mapa interactivo: cada carga sospechosa y dónde estaba el vehículo.', 'Interactive map: every suspicious fill and where the vehicle was.')],
      ['SUMMARY_FOR_FRANK.md', T('Una página para el dueño: el aumento es negocio, el fraude es chico y se corta así.', 'One page for the owner: the jump is business, fraud is small and this is how to stop it.')],
      [T('8 notebooks', '8 notebooks'), T('Auditoría, limpieza, cruce, reglas, patrones, descomposición, puntaje y mapa, reproducibles.', 'Audit, cleaning, linking, rules, patterns, decomposition, scoring and map, reproducible.')],
    ];
    $('delivs').innerHTML = L.map(([b, s]) => `<div class="deliv"><b>${b}</b>${s}</div>`).join('');
  }

  function render() {
    document.documentElement.lang = BS.lang;
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === BS.lang));
    facts(); issues(); clock(); chain(); waterfall(); rulesChart(); scoring(); skim(); minis(); did(); money(); controls(); delivs();
  }

  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    BS.lang = b.dataset.lang; const u = new URL(location); u.searchParams.set('lang', BS.lang); history.replaceState(null, '', u); render();
  }));
  $('clockSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; clockMode = b.dataset.v; $('clockSeg').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); clock(); });
  $('wfR').addEventListener('input', (e) => { wfIdx = +e.target.value; waterfall(); });
  $('pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pickId = b.dataset.id; scoring(); });
  $('ctrlList').addEventListener('change', (e) => { const c = e.target.dataset.c; if (!c) return; e.target.checked ? ctrlOn.add(c) : ctrlOn.delete(c); gauge(); });
  // highlight current section in the top nav
  const links = [...document.querySelectorAll('#toc a')];
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('section[id]').forEach((s) => io.observe(s));
  render();
})();
