// Kestrel case study: charts for the 8D report.
(async function () {
  const { lang, nf, esc, parseD, fmtD, addDays, bindTip, svg, txt, scale, color, weekly, signals, MONTHS } = KQ;
  document.documentElement.lang = lang;
  const en = lang === 'en';
  const q = en ? '?lang=en' : '';
  document.getElementById('home').href = en ? '/en/projects/control-calidad-moldeo/' : '/proyectos/control-calidad-moldeo/';
  const sw = document.getElementById('langsw'); sw.textContent = en ? 'ES' : 'EN'; sw.href = en ? 'case.html' : 'case.html?lang=en';
  for (const id of ['lnk-spc', 'lnk-plan', 'lnk-watch']) { const a = document.getElementById(id); a.href += (a.href.includes('?') ? '&' : '?') + (en ? 'lang=en' : ''); }
  document.title = en ? 'Kestrel · 8D quality report' : 'Kestrel · informe 8D de calidad';
  const D = await KQ.load();
  const d0 = parseD(D.days0);
  const S = (es, enS) => (en ? enS : es);
  const grid = (el, M, w, ymax, y, step, fmt = (v) => nf(v)) => { for (let g = 0; g <= ymax + 1e-9; g += step) { svg('line', { x1: M.l, x2: w - M.r, y1: y(g), y2: y(g), class: 'gl' }, el); txt(el, M.l - 6, y(g) + 4, fmt(g), { 'text-anchor': 'end' }); } };

  // nav highlight
  const links = [...document.querySelectorAll('#tabs a')];
  const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section').forEach((s) => obs.observe(s));

  // D0 complaints received
  (function () {
    const el = document.getElementById('c-recv'), M = { l: 36, r: 10, t: 10, b: 26 }, w = 900, h = 260;
    const months = Object.keys(D.recv_month), bw = (w - M.l - M.r) / months.length, ymax = 70, y = scale(0, ymax, h - M.b, M.t);
    grid(el, M, w, ymax, y, 10);
    months.forEach((m, i) => {
      const t = D.recv_month_type[m] || {}, x0 = M.l + i * bw + 8, bwi = bw - 16;
      let acc = 0;
      [['crack', 'crack'], ['short_shot', 'short_shot'], ['other', 'muted']].forEach(([k, c]) => { const v = t[k] || 0; if (!v) return; svg('rect', { x: x0, y: y(acc + v), width: bwi, height: y(acc) - y(acc + v), fill: color(c) }, el); acc += v; });
      txt(el, x0 + bwi / 2, y(acc) - 5, acc, { 'text-anchor': 'middle', 'font-weight': 600 });
      const [, mm] = m.split('-').map(Number); txt(el, x0 + bwi / 2, h - 8, MONTHS[lang][mm - 1], { 'text-anchor': 'middle' });
      const hit = svg('rect', { x: x0, y: M.t, width: bwi, height: h - M.b - M.t, fill: 'transparent' }, el);
      bindTip(hit, () => `<b>${MONTHS[lang][mm - 1]} ${m.slice(0, 4)}</b><br>${S('Fisuras', 'Cracks')}: ${t.crack || 0}<br>${S('Incompletas', 'Short shots')}: ${t.short_shot || 0}${t.other ? `<br>${S('Otros', 'Other')}: ${t.other}` : ''}`);
    });
    svg('line', { x1: M.l, x2: w - M.r, y1: y(10), y2: y(10), stroke: color('ink'), 'stroke-dasharray': '4 3' }, el);
    txt(el, M.l + 4, y(10) - 5, S('meta de Ostara: menos de 10', 'Ostara target: under 10'), { fill: color('ink'), 'font-size': 11 });
    txt(el, w - M.r, M.t + 10, '■ ' + S('fisuras', 'cracks'), { 'text-anchor': 'end', fill: color('crack') });
    txt(el, w - M.r, M.t + 26, '■ ' + S('incompletas', 'short shots'), { 'text-anchor': 'end', fill: color('short_shot') });
  })();

  // D1 cleaning table
  (function () {
    const rows = [
      ['973', S('IDs de inspección del tablet viejo (<code>260912-4-C</code>) pasados al formato nuevo', 'old-tablet inspection ids (<code>260912-4-C</code>) converted to the new format')],
      ['116', S('inspecciones guardadas dos veces: me quedé con la última (la corrección; en 49 cambiaban los números)', 'inspections saved twice: kept the later one (the correction; 49 had different counts)')],
      ['885', S('nombres de prensa tipeados como “Press 4” o “p-04”', 'press names typed as “Press 4” or “p-04”')],
      ['755', S('temperaturas de la P6 en °F (controlador viejo) pasadas a °C', 'P6 temperatures in °F (old controller) converted to °C')],
      ['100', S('corridas sin muestra de calidad: salieron sin control (marcadas, no borradas)', 'runs with no QC sample: shipped unchecked (flagged, not dropped)')],
      ['6', S('reclamos duplicados: Ostara llamó por teléfono por un reclamo ya enviado por mail', 'duplicate complaints: Ostara phoned about a complaint already emailed')],
      ['89', S('proveedor de resina escrito de 5 formas: lo tomé del grado (NF-ABS / PV-ABS)', 'resin supplier typed 5 ways: taken from the grade (NF-ABS / PV-ABS)')],
      ['333', S('lecturas del secador perdidas (~7%, al azar): quedan vacías', 'dryer readings dropped (~7%, at random): left empty')],
    ];
    document.getElementById('t-clean').innerHTML = `<thead><tr><th class="num">${S('filas', 'rows')}</th><th>${S('arreglo', 'fix')}</th></tr></thead><tbody>${rows.map((r) => `<tr><td class="num"><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</tbody>`;
  })();

  // weekly p-chart helper
  function pchart(id, series, w, h, ymax, step, events) {
    const el = document.getElementById(id), M = { l: 34, r: 8, t: 10, b: 24 };
    const W0 = series[0].W, x = scale(0, W0.length - 1, M.l, w - M.r), y = scale(0, ymax, h - M.b, M.t);
    grid(el, M, w, ymax, y, step);
    W0.forEach((v, i) => { if (v.start.getUTCDate() <= 7 && v.start.getUTCMonth() % 2 === 0) txt(el, x(i), h - 7, MONTHS[lang][v.start.getUTCMonth()], { 'text-anchor': 'middle' }); });
    (events || []).forEach(([d, lab]) => { const i = (parseD(d) - W0[0].start) / 864e5 / 7; svg('line', { x1: x(i), x2: x(i), y1: M.t, y2: h - M.b, stroke: color('water'), 'stroke-dasharray': '2 3' }, el); txt(el, x(i) + 3, M.t + 9, lab, { fill: color('water'), 'font-size': 10 }); });
    svg('path', { d: W0.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v.cl * 1000)}`).join(''), stroke: color('muted'), fill: 'none' }, el);
    svg('path', { d: W0.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v.ucl * 1000)}`).join(''), stroke: color('sig'), fill: 'none', 'stroke-dasharray': '5 4' }, el);
    series.forEach((s) => {
      svg('path', { d: s.W.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(Math.min(v.p * 1000, ymax))}`).join(''), stroke: s.col, fill: 'none', 'stroke-width': 1.8, 'stroke-dasharray': s.dash }, el);
      const sg = signals(s.W);
      s.W.forEach((v, i) => { if (sg[i]) svg('circle', { cx: x(i), cy: y(Math.min(v.p * 1000, ymax)), r: 3.2, fill: color('sig') }, el); });
    });
    const hit = svg('rect', { x: M.l, y: M.t, width: w - M.l - M.r, height: h - M.t - M.b, fill: 'transparent' }, el);
    bindTip(hit, (ev) => { const b = el.getBoundingClientRect(); const i = Math.round(((ev.clientX - b.left) / b.width * w - M.l) / (w - M.l - M.r) * (W0.length - 1)); if (i < 0 || i >= W0.length) return null;
      return `<b>${S('Semana del', 'Week of')} ${fmtD(W0[i].start)}</b>` + series.map((s) => `<br>${s.name}: <b>${nf(s.W[i].p * 1000, 1)}</b> ${S('por 1.000', 'per 1,000')}`).join('') + `<br><span class="k">${S('límite', 'limit')} ${nf(W0[i].ucl * 1000, 1)}</span>`; });
  }
  pchart('c-p4', [{ W: weekly(D, 'P4', 'crack'), col: color('ink'), name: 'P4' }], 480, 230, 18, 3, [['2026-08-26', S('alarma', 'alarm')], ['2026-09-23', S('límite −20', 'limit −20')]]);
  pchart('c-m07', [{ W: weekly(D, 'P2', 'short_shot'), col: color('short_shot'), name: 'P2' }, { W: weekly(D, 'P5', 'short_shot'), col: color('ink'), name: 'P5', dash: '4 3' }], 480, 230, 24, 4, [['2026-09-07', S('M-07 → P5', 'M-07 → P5')]]);

  // D3 operating curve
  (function () {
    const el = document.getElementById('c-oc'), M = { l: 40, r: 12, t: 12, b: 30 }, w = 900, h = 250;
    const lgam = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
    const sf = (k, n, p) => { let c = 0; for (let i = 0; i <= k; i++) c += Math.exp(lgam(n) - lgam(i) - lgam(n - i) + i * Math.log(p) + (n - i) * Math.log(1 - p)); return 1 - c; };
    const x = scale(0, 8, M.l, w - M.r), y = scale(0, 1, h - M.b, M.t);
    grid(el, M, w, 1, y, 0.25, (v) => nf(v * 100) + '%');
    for (let v = 0; v <= 8; v++) txt(el, x(v), h - 12, v + '%', { 'text-anchor': 'middle' });
    svg('rect', { x: x(1.2), y: M.t, width: x(2.0) - x(1.2), height: h - M.b - M.t, fill: color('sig'), opacity: .1 }, el);
    txt(el, x(1.6), M.t + 14, S('P4 / P5 hoy', 'P4 / P5 today'), { 'text-anchor': 'middle', fill: color('sig'), 'font-size': 11 });
    const curves = [[200, 7, color('ink'), S('200 piezas, más de 7', '200 parts, more than 7')], [80, 3, color('water'), S('noche: 80 piezas, más de 3', 'night: 80 parts, more than 3')]];
    curves.forEach(([n, k, c, lab], j) => {
      const pts = []; for (let p = 0.0005; p <= 0.08; p += 0.0005) pts.push(`${x(p * 100)},${y(sf(k, n, p))}`);
      svg('polyline', { points: pts.join(' '), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-dasharray': j ? '5 4' : null }, el);
      txt(el, x(5.6), y(sf(k, n, 0.056)) + (j ? 16 : -8), lab, { fill: c, 'font-size': 11.5, 'font-weight': 600 });
    });
    const hit = svg('rect', { x: M.l, y: M.t, width: w - M.l - M.r, height: h - M.t - M.b, fill: 'transparent' }, el);
    bindTip(hit, (ev) => { const b = el.getBoundingClientRect(); const pv = ((ev.clientX - b.left) / b.width * w - M.l) / (w - M.l - M.r) * 8; if (pv <= 0 || pv > 8) return null; const p = pv / 100;
      return `<b>${S('Corrida con', 'Run with')} ${nf(pv, 1)}% ${S('defectuoso', 'defective')}</b><br>${S('retenida (200)', 'held (200)')}: <b>${nf(sf(7, 200, p) * 100)}%</b><br>${S('retenida (80)', 'held (80)')}: <b>${nf(sf(3, 80, p) * 100)}%</b>`; });
  })();

  // D4 heat table
  (function () {
    const ct = D.crack_table, rows = [['good', S('Secador bien (≤ −35 °C)', 'Dryer good (≤ −35 °C)')], ['weak', S('Secador flojo (−35 a −25)', 'Dryer weak (−35 to −25)')], ['failing', S('Secador fallando (> −25)', 'Dryer failing (> −25)')]];
    const cell = (k) => { const v = ct[k]; const a = Math.min(1, v.rate / 16); return `<td class="c" style="background:rgba(209,67,43,${0.08 + a * 0.75});color:${a > .55 ? '#fff' : 'inherit'}" title="${v.runs} runs">${nf(v.rate, 1)}<div style="font:400 10.5px var(--mono);opacity:.8">${nf(v.runs)} ${S('corridas', 'runs')}</div></td>`; };
    document.getElementById('t-heat').innerHTML = `<thead><tr><th></th><th>Northfield</th><th>Polyvance</th></tr></thead><tbody>${rows.map(([k, l]) => `<tr><td>${l}</td>${cell(k + '|Northfield')}${cell(k + '|Polyvance')}</tr>`).join('')}</tbody>`;
  })();

  // D4 lots scatter
  (function () {
    const el = document.getElementById('c-lots'), M = { l: 36, r: 10, t: 10, b: 32 }, w = 480, h = 260;
    const x = scale(0.02, 0.17, M.l, w - M.r), y = scale(0, 8, h - M.b, M.t);
    grid(el, M, w, 8, y, 2);
    [0.04, 0.08, 0.12, 0.16].forEach((v) => txt(el, x(v), h - 16, nf(v, 2) + '%', { 'text-anchor': 'middle' }));
    txt(el, (M.l + w) / 2, h - 2, S('humedad en el certificado del lote', 'moisture on the lot certificate'), { 'text-anchor': 'middle', 'font-size': 10.5 });
    D.lots.forEach((l) => {
      const c = svg('circle', { cx: x(l.coa), cy: y(Math.min(l.rate, 8)), r: 3 + Math.sqrt(l.runs) / 2.2, fill: l.sup === 'Polyvance' ? color('sig') : color('water'), opacity: .65, stroke: '#fff' }, el);
      bindTip(c, () => `<b>${esc(l.lot)}</b> · ${esc(l.sup)}<br>${S('humedad', 'moisture')}: ${nf(l.coa, 3)}%<br>${S('fisuras', 'cracks')}: <b>${nf(l.rate, 1)}</b> ${S('por 1.000', 'per 1,000')}<br><span class="k">${l.runs} ${S('corridas con secador bien', 'good-dryer runs')}</span>`);
    });
    txt(el, M.l + 6, M.t + 10, '● Northfield', { fill: color('water'), 'font-weight': 600 }); txt(el, M.l + 6, M.t + 25, '● Polyvance', { fill: color('sig'), 'font-weight': 600 });
  })();

  // D4 P4 dewpoint
  (function () {
    const el = document.getElementById('c-dew'), M = { l: 40, r: 10, t: 10, b: 26 }, w = 900, h = 240;
    const dp = D.daily.P4.dewpoint, x = scale(0, D.ndays - 1, M.l, w - M.r), y = scale(-50, 0, h - M.b, M.t);
    for (let g = -50; g <= 0; g += 10) { svg('line', { x1: M.l, x2: w - M.r, y1: y(g), y2: y(g), class: 'gl' }, el); txt(el, M.l - 6, y(g) + 4, g + '°', { 'text-anchor': 'end' }); }
    for (let i = 0; i < D.ndays; i++) { const dt = addDays(d0, i); if (dt.getUTCDate() === 1) txt(el, x(i), h - 8, MONTHS[lang][dt.getUTCMonth()], { 'text-anchor': 'middle' }); }
    svg('rect', { x: M.l, y: y(-35), width: w - M.l - M.r, height: y(-50) - y(-35), fill: color('ok'), opacity: .07 }, el);
    svg('line', { x1: M.l, x2: w - M.r, y1: y(-40), y2: y(-40), stroke: color('ok'), 'stroke-dasharray': '4 3' }, el);
    txt(el, w - M.r - 4, y(-47), S('especificación: −40 °C o más frío', 'spec: −40 °C or colder'), { fill: color('ok'), 'font-size': 10.5, 'text-anchor': 'end' });
    let d = '', pen = false; dp.forEach((v, i) => { if (v == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i)},${y(v)}`; pen = true; });
    svg('path', { d, fill: 'none', stroke: color('water'), 'stroke-width': 1.5 }, el);
    [['2026-08-26', S('alarma', 'alarm')], ['2026-09-09', S('alarma', 'alarm')], ['2026-09-23', S('límite → −20 °C', 'limit → −20 °C')], ['2026-10-14', S('rueda gastada, pedida', 'wheel worn, ordered')]].forEach(([dt, lab], j) => {
      const i = (parseD(dt) - d0) / 864e5; svg('line', { x1: x(i), x2: x(i), y1: M.t, y2: h - M.b, stroke: color('sig'), 'stroke-dasharray': '2 3' }, el); txt(el, x(i) + 3, M.t + 10 + j * 13, lab, { fill: color('sig'), 'font-size': 10.5 });
    });
    const hit = svg('rect', { x: M.l, y: M.t, width: w - M.l - M.r, height: h - M.t - M.b, fill: 'transparent' }, el);
    bindTip(hit, (ev) => { const b = el.getBoundingClientRect(); const i = Math.round(((ev.clientX - b.left) / b.width * w - M.l) / (w - M.l - M.r) * (D.ndays - 1)); if (i < 0 || i >= D.ndays) return null;
      return `<b>${fmtD(addDays(d0, i), true)}</b><br>${S('punto de rocío P4', 'P4 dewpoint')}: <b>${dp[i] == null ? '–' : nf(dp[i], 1) + ' °C'}</b><br><span class="k">Polyvance: ${D.daily.P4.pv[i] == null ? '–' : nf(D.daily.P4.pv[i] * 100) + '%'}</span>`; });
  })();

  // D4 forest plot
  (function () {
    const el = document.getElementById('c-forest'), M = { l: 250, r: 20, t: 10, b: 28 }, w = 900, h = 230;
    const names = { polyvance: S('Resina Polyvance', 'Polyvance resin'), dew: S('+1 °C en el secador (Northfield)', '+1 °C in the dryer (Northfield)'), 'polyvance:dew': S('+1 °C extra con Polyvance', 'extra +1 °C with Polyvance'), rh: S('+1% humedad de planta', '+1% plant humidity'), night: S('Turno noche', 'Night shift'), op31: 'OP-31', p4: S('Prensa P4 (sin su secador)', 'Press P4 (dryer aside)') };
    const keys = Object.keys(names), x = (v) => scale(Math.log(0.7), Math.log(2.6), M.l, w - M.r)(Math.log(v)), rh = (h - M.t - M.b) / keys.length;
    [0.8, 1, 1.5, 2, 2.5].forEach((v) => { svg('line', { x1: x(v), x2: x(v), y1: M.t, y2: h - M.b, class: v === 1 ? 'ax' : 'gl', 'stroke-width': v === 1 ? 1.5 : 1 }, el); txt(el, x(v), h - 10, '×' + nf(v, 1), { 'text-anchor': 'middle' }); });
    keys.forEach((k, i) => {
      const g = D.glm[k], yy = M.t + i * rh + rh / 2, sig = g.lo > 1 || g.hi < 1;
      txt(el, M.l - 10, yy + 4, names[k], { 'text-anchor': 'end', 'font-size': 12 });
      svg('line', { x1: x(g.lo), x2: x(g.hi), y1: yy, y2: yy, stroke: sig ? color('sig') : color('muted'), 'stroke-width': 2 }, el);
      const c = svg('circle', { cx: x(g.or), cy: yy, r: 5, fill: sig ? color('sig') : color('muted') }, el);
      bindTip(c, () => `<b>${names[k]}</b><br>odds ratio ×${nf(g.or, 3)}<br><span class="k">95%: ${nf(g.lo, 2)}–${nf(g.hi, 2)} · p = ${g.p < 0.001 ? '<0.001' : nf(g.p, 3)}</span>`);
    });
  })();

  // D4 humidity vs cracks
  (function () {
    const el = document.getElementById('c-rh'), M = { l: 34, r: 34, t: 10, b: 24 }, w = 480, h = 230, m = D.monthly, bw = (w - M.l - M.r) / m.length;
    const y = scale(0, 6, h - M.b, M.t), y2 = scale(40, 70, h - M.b, M.t);
    grid(el, M, w, 6, y, 2);
    [40, 55, 70].forEach((v) => txt(el, w - M.r + 4, y2(v) + 4, v + '%', { fill: color('water') }));
    m.forEach((r, i) => {
      const x0 = M.l + i * bw + 6; const b = svg('rect', { x: x0, y: y(r.crack), width: bw - 12, height: y(0) - y(r.crack), fill: color('crack'), opacity: .85 }, el);
      txt(el, x0 + (bw - 12) / 2, h - 8, MONTHS[lang][Number(r.m.slice(5)) - 1], { 'text-anchor': 'middle' });
      bindTip(b, () => `<b>${MONTHS[lang][Number(r.m.slice(5)) - 1]}</b><br>${S('fisuras', 'cracks')}: <b>${nf(r.crack, 1)}</b> ${S('por 1.000', 'per 1,000')}<br>${S('humedad de planta', 'plant humidity')}: <b>${nf(r.rh, 0)}%</b>`);
    });
    svg('polyline', { points: m.map((r, i) => `${M.l + i * bw + bw / 2},${y2(r.rh)}`).join(' '), fill: 'none', stroke: color('water'), 'stroke-width': 2 }, el);
    m.forEach((r, i) => svg('circle', { cx: M.l + i * bw + bw / 2, cy: y2(r.rh), r: 3, fill: color('water') }, el));
    txt(el, M.l + 4, M.t + 10, S('barras: fisuras por 1.000 · línea: humedad', 'bars: cracks per 1,000 · line: humidity'), { 'font-size': 10.5 });
  })();

  // D5 steps
  (function () {
    const el = document.getElementById('c-steps'), M = { l: 40, r: 10, t: 16, b: 46 }, w = 900, h = 270;
    const steps = [[55, S('Hoy', 'Today'), '', color('muted')], [33, S('Rueda del secador P4', 'P4 dryer wheel'), 'US$6.800', color('hz')], [13, S('+ Reparar molde M-07', '+ Refurbish M-07'), 'US$15.500', color('hz')], [5, S('+ Resina seca (Northfield)', '+ Dry resin (Northfield)'), S('+US$2.800/mes', '+US$2,800/mo'), color('ok')]];
    const bw = (w - M.l - M.r) / steps.length, y = scale(0, 60, h - M.b, M.t);
    grid(el, M, w, 60, y, 10);
    steps.forEach(([v, lab, cost, c], i) => {
      const x0 = M.l + i * bw + 26, bwi = bw - 52, prev = i ? steps[i - 1][0] : null;
      if (prev) svg('rect', { x: x0, y: y(prev), width: bwi, height: y(v) - y(prev), fill: 'none', stroke: color('rule'), 'stroke-dasharray': '3 3' }, el);
      const b = svg('rect', { x: x0, y: y(v), width: bwi, height: y(0) - y(v), fill: c }, el);
      txt(el, x0 + bwi / 2, y(v) - 6, '~' + v, { 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: color('ink') });
      txt(el, x0 + bwi / 2, h - 28, lab, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: color('ink') });
      txt(el, x0 + bwi / 2, h - 12, cost, { 'text-anchor': 'middle', 'font-size': 11 });
      bindTip(b, () => `<b>${lab}</b><br>~${v} ${S('reclamos por mes', 'complaints a month')}${prev ? `<br><span class="k">−${prev - v} ${S('respecto del paso anterior', 'vs the previous step')}</span>` : ''}`);
    });
    svg('line', { x1: M.l, x2: w - M.r, y1: y(10), y2: y(10), stroke: color('ink'), 'stroke-dasharray': '4 3' }, el);
    txt(el, w - M.r - 4, y(10) - 5, S('límite de Ostara: 10', 'Ostara limit: 10'), { 'text-anchor': 'end', fill: color('ink') });
  })();
})();
