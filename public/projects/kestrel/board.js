// Kestrel quality board: control charts, complaint tracing, fix planner and watch-rule backtest.
(async function () {
  const { lang, nf, money, esc, DEFECTS, DEF, parseD, fmtD, addDays, iso, bindTip, svg, txt, scale, color, weekly, signals } = KQ;
  document.documentElement.lang = lang;
  const D = await KQ.load();
  const PRESSES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
  const T = {
    es: {
      title: 'Kestrel · tablero de calidad', sub: 'Planta de inyección · 6 prensas · mar–nov 2026', sim: 'Escenario simulado',
      tabs: ['Gráficos de control', 'Rastrear un reclamo', 'Plan de acción', 'Regla de vigilancia'],
      defect: 'Defecto', press: 'Prensa', perK: 'por 1.000 piezas', normal: 'normal', ucl: 'límite superior de control', sig: 'señal (fuera de control)', event: 'mantenimiento / cambio',
      week: 'Semana del', inspected: 'piezas inspeccionadas', found: 'defectos encontrados', mold: 'molde', dew: 'secador (punto de rocío)', pv: 'resina Polyvance',
      ongoing: 'EN CURSO', ended: 'TERMINADO', inControl: 'EN CONTROL', statusFrom: (a, b) => `señales del ${a} al ${b}`, nsig: (n) => `${n} semanas fuera de control`,
      mapTitle: (d) => `${d}: todas las prensas, semana a semana (color = veces el valor normal; clic para elegir prensa)`,
      spcHelp: 'Cada punto es una semana de muestras de calidad de una prensa (~4.000 piezas). La línea gris es la tasa normal (mar–jun) y la roja punteada el límite de control: por encima, la diferencia ya no es azar. Pasá el mouse por los puntos y por las líneas azules de mantenimiento.',
      type: 'Tipo', all: 'Todos', crack: 'Fisuras', short: 'Incompletas', tpress: 'Prensa', count: (n) => `${n} reclamos`,
      code: 'Código en la tapa', run: 'Corrida', qc: 'Muestra de calidad', resin: 'Resina y secador',
      nightNote: 'Turno noche impreso después de medianoche: la corrida empezó el día anterior.',
      released: 'LIBERADA', hold: 'RETENIDA', noSample: 'SIN MUESTRA', limit: (l, n) => `límite: más de ${l} en ${n}`,
      verdict: { p4: 'Fisura de la P4: secador fallando (punto de rocío {dew} °C) con resina {sup}. La muestra no la frenó.', m07: 'Pieza incompleta del molde M-07, desgastado desde junio. La muestra no la frenó.', resin: 'Fisura en una prensa sana con resina Polyvance (llega 2,5× más húmeda). Desde el cambio de resina, el doble de fisuras en todas las prensas.', other: 'Reclamo dentro del ruido normal: ninguna de las tres causas activas.' },
      recv: 'recibido', made: 'fabricado', qty: 'tapas reportadas', op: 'operario', shift: 'turno',
      lv: { now: ['P4 solo con Northfield + alarma a −35 °C', 'Esta semana, costo cero. Recorta las fisuras de la P4 mientras llega la rueda.'], dryer: ['Rueda desecante nueva en la P4', 'US$6.800 · 1 día de parada'], mold: ['Reparar el molde M-07', 'US$15.500 · 10 días fuera (la P4 cubre la CAP-28)'], resin: ['Resina seca: volver a 100% Northfield', '+US$0,10/kg ≈ US$2.800/mes'] },
      k: { steady: 'reclamos/mes cuando todo esté hecho', today: 'hoy', saved: 'ahorro neto por mes (reclamos + retenciones − resina)', cost: 'costo único', run: 'costo mensual', march: 'reclamos recibidos en marzo', limit: 'límite de Ostara: menos de 10' },
      planChart: 'Reclamos recibidos por mes (real hasta el 11 dic, después proyección)', actual: 'real', proj: 'con este plan', nothing: 'sin hacer nada',
      planHelp: 'Cada arreglo baja la tasa de defectos de una prensa al nivel que medimos en la misma planta (prensas sanas, molde normal, resina seca). Los reclamos suben ~con el cuadrado de la tasa de defectos y llegan 9 a 45 días después de fabricar, por eso diciembre y enero ya están jugados. Movés las fechas y ves cuándo cae el número.',
      sl: { crack: 'Límite de fisuras (por 1.000, últimos N días)', short: 'Límite de incompletas (por 1.000)', win: 'Ventana (días)' },
      w: { p4: 'Fisuras P4 detectadas', m07: 'M-07 detectado (P2)', fa: 'falsas alarmas mar–jun', cmp: 'reclamos explotan', never: 'nunca' },
      watchHelp: 'La regla suma las muestras de los últimos días de cada prensa y avisa si la tasa supera el límite. Con límites bajos avisa antes pero da más falsas alarmas; con límites altos avisa tarde. Los valores propuestos (4 y 6 por 1.000, 7 días) avisaban de la P4 el 12 de agosto, siete semanas antes de la ola de reclamos.',
      wl: { p4: 'Fisuras P4, tasa de 7 días', p2: 'Incompletas P2 (M-07 hasta el 7 sep)', p5: 'Incompletas P5', lim: 'límite' },
    },
    en: {
      title: 'Kestrel · quality board', sub: 'Injection molding plant · 6 presses · Mar–Nov 2026', sim: 'Simulated scenario',
      tabs: ['Control charts', 'Trace a complaint', 'Action plan', 'Watch rule'],
      defect: 'Defect', press: 'Press', perK: 'per 1,000 parts', normal: 'normal', ucl: 'upper control limit', sig: 'signal (out of control)', event: 'maintenance / change',
      week: 'Week of', inspected: 'parts inspected', found: 'defects found', mold: 'mold', dew: 'dryer (dewpoint)', pv: 'Polyvance resin',
      ongoing: 'ONGOING', ended: 'ENDED', inControl: 'IN CONTROL', statusFrom: (a, b) => `signals from ${a} to ${b}`, nsig: (n) => `${n} weeks out of control`,
      mapTitle: (d) => `${d}: every press, week by week (colour = times the normal rate; click to pick a press)`,
      spcHelp: 'Each point is one week of a press’s QC samples (~4,000 parts). The grey line is the normal rate (Mar–Jun) and the dashed red line the control limit: above it, the difference is no longer chance. Hover the points and the blue maintenance lines.',
      type: 'Type', all: 'All', crack: 'Cracks', short: 'Short shots', tpress: 'Press', count: (n) => `${n} complaints`,
      code: 'Code on the cap', run: 'Run', qc: 'QC sample', resin: 'Resin and dryer',
      nightNote: 'Night shift printed after midnight: the run started the day before.',
      released: 'RELEASED', hold: 'HELD', noSample: 'NO SAMPLE', limit: (l, n) => `limit: more than ${l} in ${n}`,
      verdict: { p4: 'P4 crack: failing dryer (dewpoint {dew} °C) with {sup} resin. The sample didn’t stop it.', m07: 'Short shot from mold M-07, worn since June. The sample didn’t stop it.', resin: 'Crack on a healthy press with Polyvance resin (arrives 2.5× wetter). Since the switch, cracks doubled on every press.', other: 'A complaint within normal noise: none of the three active causes.' },
      recv: 'received', made: 'made', qty: 'caps reported', op: 'operator', shift: 'shift',
      lv: { now: ['P4 on Northfield only + alarm at −35 °C', 'This week, zero cost. Cuts P4 cracks until the wheel arrives.'], dryer: ['New desiccant wheel on P4', 'US$6,800 · 1 day down'], mold: ['Refurbish mold M-07', 'US$15,500 · 10 days out (P4 covers CAP-28)'], resin: ['Dry resin: back to 100% Northfield', '+US$0.10/kg ≈ US$2,800/month'] },
      k: { steady: 'complaints/month once everything is done', today: 'today', saved: 'net saving per month (complaints + holds − resin)', cost: 'one-off cost', run: 'monthly cost', march: 'complaints received in March', limit: 'Ostara limit: under 10' },
      planChart: 'Complaints received per month (actual to 11 Dec, then projected)', actual: 'actual', proj: 'with this plan', nothing: 'doing nothing',
      planHelp: 'Each fix brings a press’s defect rate down to a level measured in this same plant (healthy presses, a normal mold, dry resin). Complaints grow ~with the square of the defect rate and arrive 9 to 45 days after the caps are made, so December and January are already baked in. Move the dates and see when the number drops.',
      sl: { crack: 'Crack limit (per 1,000, last N days)', short: 'Short-shot limit (per 1,000)', win: 'Window (days)' },
      w: { p4: 'P4 cracks flagged', m07: 'M-07 flagged (P2)', fa: 'false alarms Mar–Jun', cmp: 'complaints explode', never: 'never' },
      watchHelp: 'The rule adds up each press’s samples over the last few days and flags it when the rate passes the limit. Low limits flag earlier but give more false alarms; high limits flag late. The proposed values (4 and 6 per 1,000, 7 days) flagged P4 on 12 August, seven weeks before the wave of complaints.',
      wl: { p4: 'P4 cracks, 7-day rate', p2: 'P2 short shots (M-07 until 7 Sep)', p5: 'P5 short shots', lim: 'limit' },
    },
  }[lang];
  document.getElementById('title').innerHTML = `${esc(T.title)}<small>${esc(T.sub)}</small>`;
  document.getElementById('simstamp').textContent = T.sim;
  const d0 = parseD(D.days0);

  // ---------- tabs
  const panes = ['spc', 'trace', 'plan', 'watch'];
  const tabs = document.getElementById('tabs');
  panes.forEach((p, i) => {
    const b = document.createElement('button'); b.role = 'tab'; b.innerHTML = `<span class="n">0${i + 1}</span>${esc(T.tabs[i])}`;
    b.addEventListener('click', () => show(p)); b.dataset.p = p; tabs.appendChild(b);
  });
  const drawn = {};
  function show(p) {
    [...tabs.children].forEach((b) => b.setAttribute('aria-selected', b.dataset.p === p));
    panes.forEach((q) => document.getElementById('p-' + q).classList.toggle('on', q === p));
    if (!drawn[p]) { drawn[p] = true; ({ spc: initSPC, trace: initTrace, plan: initPlan, watch: initWatch })[p](); }
  }
  function seg(el, items, cur, on) {
    el.innerHTML = '';
    items.forEach(([v, label]) => {
      const b = document.createElement('button'); b.textContent = label; b.setAttribute('aria-pressed', v === cur);
      b.addEventListener('click', () => { [...el.children].forEach((c) => c.setAttribute('aria-pressed', c === b)); on(v); });
      el.appendChild(b);
    });
  }

  // ---------- 01 control charts
  function initSPC() {
    let defect = 'crack', press = 'P4';
    document.getElementById('l-defect').textContent = T.defect; document.getElementById('l-press').textContent = T.press;
    seg(document.getElementById('seg-defect'), DEFECTS.map((d) => [d, DEF[lang][d]]), defect, (v) => { defect = v; draw(); });
    const segP = document.getElementById('seg-press');
    const setPress = (v) => { press = v; seg(segP, PRESSES.map((p) => [p, p]), press, (x) => setPress(x)); draw(); };
    seg(segP, PRESSES.map((p) => [p, p]), press, (v) => setPress(v));
    document.getElementById('spc-help').textContent = T.spcHelp;
    document.getElementById('spc-legend').innerHTML = `<span><i style="border-color:${color('muted')}"></i>${T.normal}</span><span><i style="border-color:${color('sig')};border-top-style:dashed"></i>${T.ucl}</span><span><span class="dot" style="--c:${color('sig')}"></span> ${T.sig}</span><span><i style="border-color:${color('water')};border-top-style:dotted"></i>${T.event}</span>`;
    function draw() {
      const W = weekly(D, press, defect), S = signals(W);
      const el = document.getElementById('spc-chart'); el.innerHTML = '';
      const M = { l: 46, r: 14, t: 16, b: 28 }, w = 900, h = 330;
      const x = scale(0, W.length - 1, M.l, w - M.r);
      const ymax = Math.max(...W.map((v) => Math.max(v.p, v.ucl))) * 1000 * 1.12;
      const y = scale(0, ymax, h - M.b, M.t);
      for (let g = 0; g <= ymax; g += ymax > 20 ? 5 : ymax > 8 ? 2 : 1) { svg('line', { x1: M.l, x2: w - M.r, y1: y(g), y2: y(g), class: 'gl' }, el); txt(el, M.l - 6, y(g) + 4, nf(g), { 'text-anchor': 'end' }); }
      txt(el, M.l, 10, T.perK, { 'font-size': 10.5 });
      W.forEach((v, i) => { if (v.start.getUTCDate() <= 7) txt(el, x(i), h - 8, KQ.MONTHS[lang][v.start.getUTCMonth()], { 'text-anchor': 'middle' }); });
      // events
      D.events.filter((e) => e.press === 'all' || e.press.split(',').includes(press)).forEach((e) => {
        const di = (parseD(e.date) - W[0].start) / 864e5 / 7; if (di < 0 || di > W.length) return;
        const ln = svg('line', { x1: x(di), x2: x(di), y1: M.t, y2: h - M.b, stroke: color('water'), 'stroke-dasharray': '2 3', 'stroke-width': 1.2 }, el);
        const hit = svg('rect', { x: x(di) - 5, y: M.t, width: 10, height: h - M.b - M.t, fill: 'transparent', style: 'cursor:help' }, el);
        bindTip(hit, () => `<b>${fmtD(e.date)}</b><br>${esc(e[lang])}`);
      });
      const path = (k) => W.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v[k] * 1000)}`).join('');
      svg('path', { d: path('cl'), stroke: color('muted'), fill: 'none', 'stroke-width': 1.2 }, el);
      svg('path', { d: path('ucl'), stroke: color('sig'), fill: 'none', 'stroke-dasharray': '5 4', 'stroke-width': 1.2 }, el);
      svg('path', { d: path('p'), stroke: color('ink'), fill: 'none', 'stroke-width': 1.8 }, el);
      W.forEach((v, i) => {
        const c = svg('circle', { cx: x(i), cy: y(v.p * 1000), r: S[i] ? 5 : 3, fill: S[i] ? color('sig') : color('ink'), stroke: '#fff', 'stroke-width': 1 }, el);
        const hit = svg('rect', { x: x(i) - 9, y: M.t, width: 18, height: h - M.b - M.t, fill: 'transparent' }, el);
        bindTip(hit, () => `<b>${T.week} ${fmtD(v.start)}</b><br>${DEF[lang][defect]}: <b>${nf(v.p * 1000, 1)}</b> ${T.perK}<br><span class="k">${T.normal} ${nf(v.cl * 1000, 1)} · ${T.ucl} ${nf(v.ucl * 1000, 1)}</span><br>${nf(v.x)} ${T.found} / ${nf(v.n)} ${T.inspected}<br><span class="k">${T.mold}:</span> ${esc(v.mold)}<br><span class="k">${T.dew}:</span> ${v.dew == null ? '–' : nf(v.dew, 1) + ' °C'}<br><span class="k">${T.pv}:</span> ${v.pv == null ? '–' : nf(v.pv * 100) + '%'}${S[i] ? `<br><b style="color:#ff9b85">${T.sig}</b>` : ''}`);
        hit.addEventListener('pointerenter', () => c.setAttribute('r', 6)); hit.addEventListener('pointerleave', () => c.setAttribute('r', S[i] ? 5 : 3));
      });
      // status
      const si = S.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
      const st = document.getElementById('spc-status');
      // episodes: ignore lone blips
      const runs = []; si.forEach((i) => { const last = runs[runs.length - 1]; if (last && i - last[1] <= 2) last[1] = i; else runs.push([i, i]); });
      const real = runs.filter((r) => r[1] > r[0] || W[r[0]].p > W[r[0]].ucl * 1.6);
      if (!real.length) st.innerHTML = `<span class="stamp green">${T.inControl}</span><span class="muted">${si.length ? T.nsig(si.length) + ' (' + (lang === 'es' ? 'sueltas, azar' : 'isolated blips, chance') + ')' : ''}</span>`;
      else {
        const lastR = real[real.length - 1], ongoing = lastR[1] >= W.length - 2;
        st.innerHTML = `<span class="stamp ${ongoing ? 'red' : 'grey'}">${ongoing ? T.ongoing : T.ended}</span><span>${T.statusFrom(fmtD(W[lastR[0]].start), fmtD(addDays(W[lastR[1]].start, 6)))} · <b>${T.nsig(lastR[1] - lastR[0] + 1)}</b>${real.length > 1 ? (lang === 'es' ? ' · y un episodio anterior' : ' · plus an earlier episode') : ''}</span>`;
      }
      drawMap();
    }
    function drawMap() {
      const el = document.getElementById('spc-map'); el.innerHTML = '';
      const all = PRESSES.map((p) => { const W = weekly(D, p, defect); return { p, W, S: signals(W) }; });
      const n = Math.max(...all.map((a) => a.W.length)), M = { l: 34, r: 8, t: 22 }, cw = (900 - M.l - M.r) / n, ch = 19;
      txt(el, M.l, 13, T.mapTitle(DEF[lang][defect]), { 'font-size': 11.5, 'font-weight': 600 });
      const c0 = [250, 244, 214], c1 = [209, 67, 43];
      all.forEach((a, r) => {
        txt(el, M.l - 6, M.t + r * ch + 13, a.p, { 'text-anchor': 'end', 'font-weight': a.p === press ? 700 : 400 });
        a.W.forEach((v, i) => {
          const k = Math.min(1, Math.max(0, (v.p / v.cl - 0.5) / 4.5));
          const fill = `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * k)).join(',')})`;
          const rc = svg('rect', { x: M.l + i * cw, y: M.t + r * ch, width: cw - 1, height: ch - 2, fill, stroke: a.p === press ? color('ink') : 'none', 'stroke-width': .6, style: 'cursor:pointer' }, el);
          if (a.S[i]) svg('circle', { cx: M.l + i * cw + cw / 2, cy: M.t + r * ch + ch / 2 - 1, r: 2.2, fill: color('ink'), 'pointer-events': 'none' }, el);
          bindTip(rc, () => `<b>${a.p} · ${T.week} ${fmtD(v.start)}</b><br>${nf(v.p * 1000, 1)} ${T.perK} (${nf(v.p / v.cl, 1)}× ${T.normal})`);
          rc.addEventListener('click', () => { press = a.p; seg(document.getElementById('seg-press'), PRESSES.map((p) => [p, p]), press, (x) => { press = x; draw(); }); draw(); });
        });
      });
    }
    draw();
  }

  // ---------- 02 trace
  function initTrace() {
    let type = 'all', press = 'all', cur = null;
    document.getElementById('l-type').textContent = T.type; document.getElementById('l-tpress').textContent = T.tpress;
    seg(document.getElementById('seg-type'), [['all', T.all], ['crack', T.crack], ['short_shot', T.short]], type, (v) => { type = v; list(); });
    seg(document.getElementById('seg-tpress'), [['all', T.all], ...['P1', 'P2', 'P3', 'P4', 'P5'].map((p) => [p, p])], press, (v) => { press = v; list(); });
    const C = D.complaints.slice().reverse();
    function cause(c) {
      if (c.type === 'crack' && c.press === 'P4' && c.dew != null && c.dew > -35) return 'p4';
      if (c.type === 'short_shot' && c.mold === 'M-07') return 'm07';
      if (c.type === 'crack' && c.sup === 'Polyvance') return c.press === 'P4' ? 'p4' : 'resin';
      return 'other';
    }
    function list() {
      const L = C.filter((c) => (type === 'all' || c.type === type) && (press === 'all' || c.press === press));
      document.getElementById('t-count').textContent = T.count(L.length);
      const el = document.getElementById('t-list'); el.innerHTML = '';
      L.forEach((c) => {
        const b = document.createElement('button');
        b.innerHTML = `<span class="code">${esc(c.code)}</span><span>${esc(fmtD(c.recv))} · ${esc(c.press)}</span><span class="dot d-${c.type}"></span>`;
        b.addEventListener('click', () => { cur = c; [...el.children].forEach((x) => x.setAttribute('aria-current', x === b)); detail(c); });
        el.appendChild(b);
      });
      if (L.length) { const pick = L.includes(cur) ? cur : L[0]; const idx = L.indexOf(pick); el.children[idx].setAttribute('aria-current', true); detail(pick); }
    }
    function detail(c) {
      const q = c.qc, lim = q ? { 200: 7, 125: 5, 80: 3 }[q.n] : null;
      const tot = q ? q.crack + q.short + q.flash + q.sink + q.color : 0;
      const cz = cause(c), vtxt = T.verdict[cz].replace('{dew}', c.dew == null ? '–' : nf(c.dew, 1)).replace('{sup}', c.sup || '');
      const disp = !q ? `<span class="stamp grey">${T.noSample}</span>` : q.disp === 'HOLD' ? `<span class="stamp green">${T.hold}</span>` : `<span class="stamp red">${T.released}</span>`;
      document.getElementById('t-detail').innerHTML = `
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline">
          <div><span class="lbl">${esc(c.id)} · ${T.recv} ${esc(fmtD(c.recv, true))}</span><div style="font:700 22px var(--cond);margin-top:2px">“${esc(c.desc)}”</div></div>
          <div class="mono" style="font-size:13px">${nf(c.qty)} ${T.qty}</div>
        </div>
        <div class="flow">
          <div><span class="lbl">${T.code}</span><b class="mono">${esc(c.code)}</b><span>${c.shift === 'C' ? esc(T.nightNote) : ''}</span></div>
          <div><span class="lbl">${T.run}</span><b class="mono">${esc(c.run)}</b><span>${T.made} ${esc(fmtD(c.made))} · ${T.shift} ${esc(c.shift)} · ${esc(c.part)} · ${T.mold} ${esc(c.mold)} · ${T.op} ${esc(c.op)}</span></div>
          <div><span class="lbl">${T.resin}</span><b>${esc(c.sup)}</b><span class="mono">${esc(c.resin)} · ${c.coa == null ? '–' : nf(c.coa, 3) + '% ' + (lang === 'es' ? 'humedad' : 'moisture')}<br>${T.dew}: <b style="color:${c.dew != null && c.dew > -35 ? color('sig') : 'inherit'}">${c.dew == null ? '–' : nf(c.dew, 1) + ' °C'}</b></span></div>
          <div><span class="lbl">${T.qc}</span>${disp}<span style="display:block;margin-top:6px">${q ? `${nf(tot)} / ${q.n} · ${T.limit(lim, q.n)}` : ''}</span></div>
        </div>
        ${q ? `<div class="qcgrid">${[['crack', q.crack], ['short_shot', q.short], ['flash', q.flash], ['sink', q.sink], ['color_streak', q.color]].map(([d, v]) => `<div class="d-${d}"><b style="color:var(--c)">${v}</b>${esc(DEF[lang][d])}</div>`).join('')}</div>` : ''}
        <div class="verdict ${cz === 'm07' ? 'blue' : cz === 'other' ? 'grey' : ''}">${esc(vtxt)}</div>`;
    }
    list();
  }

  // ---------- 03 plan
  const P = D.plan;
  const projRates = (st) => {
    const r = {}; for (const p in P.now) r[p] = { crack: P.now[p].crack, short: P.now[p].short };
    return r;
  };
  function complaintsFor(r) {
    let tot = 0;
    for (const p in P.now) {
      const n = P.now[p];
      tot += n.cc * Math.pow(r[p].crack / n.crack, P.slope_crack.slope) + n.sc * Math.pow(Math.max(r[p].short, 0) / n.short, P.slope_short.slope);
    }
    return tot;
  }
  function ratesOn(day, L) {
    const r = projRates();
    const t = day.getTime(), on = (k) => L[k].on && t >= parseD(L[k].date).getTime();
    if (on('now')) r.P4.crack = Math.min(r.P4.crack, P.nf_fail);
    if (on('dryer')) r.P4.crack = on('now') || on('resin') ? P.nf_good : P.mix;
    if (on('resin')) for (const p in r) r[p].crack = Math.min(r[p].crack, P.nf_good);
    if (L.mold.on) { const s = parseD(L.mold.date).getTime(); if (t >= s + 10 * 864e5) r.P5.short = P.short_normal; else if (t >= s) r.P5.short = 0; }
    return r;
  }
  function initPlan() {
    const L = { now: { on: true, date: '2026-12-21' }, dryer: { on: true, date: '2026-12-23' }, mold: { on: true, date: '2027-01-04' }, resin: { on: true, date: '2027-01-01' } };
    const lv = document.getElementById('levers');
    Object.keys(L).forEach((k) => {
      const d = document.createElement('div'); d.className = 'lever';
      d.innerHTML = `<label class="t"><input type="checkbox" ${L[k].on ? 'checked' : ''}><span>${esc(T.lv[k][0])}</span></label><div class="sub">${esc(T.lv[k][1])}</div><input type="date" value="${L[k].date}" min="2026-12-01" max="2027-03-31">`;
      d.querySelector('input[type=checkbox]').addEventListener('change', (e) => { L[k].on = e.target.checked; run(); });
      d.querySelector('input[type=date]').addEventListener('change', (e) => { if (e.target.value) { L[k].date = e.target.value; run(); } });
      lv.appendChild(d);
    });
    document.getElementById('plan-help').textContent = T.planHelp;
    function run() {
      const start = parseD('2026-11-01'), end = parseD('2027-03-31'), recv = {}, sq = {};
      const lag = P.lag, today = complaintsFor(projRates());
      for (let day = start; day <= end; day = addDays(day, 1)) {
        const per = complaintsFor(ratesOn(day, L)) / 30.4, per0 = today / 30.4;
        for (const l of lag) { const m = iso(addDays(day, l)).slice(0, 7); recv[m] = (recv[m] || 0) + per / lag.length; sq[m] = (sq[m] || 0) + per0 / lag.length; }
      }
      const final = ratesOn(parseD('2027-06-01'), L), steady = complaintsFor(final);
      const holds = (L.dryer.on ? P.extra_holds.P4 : 0) + (L.mold.on ? P.extra_holds.P5 : 0);
      const saved = (today - steady) * P.costs.complaint + holds * P.costs.hold - (L.resin.on ? P.costs.resin_month : 0);
      const cost = (L.dryer.on ? P.costs.dryer : 0) + (L.mold.on ? P.costs.mold : 0);
      const mar = recv['2027-03'];
      document.getElementById('plan-kpis').innerHTML = `
        <div class="card kpi ${steady < 10 ? 'good' : 'bad'}"><b>${nf(steady)}</b><span>${T.k.steady} (${T.k.today}: ${nf(today)})</span></div>
        <div class="card kpi ${mar < 10 ? 'good' : 'bad'}"><b>${nf(mar)}</b><span>${T.k.march} · ${T.k.limit}</span></div>
        <div class="card kpi"><b>${money(Math.round(saved / 100) * 100)}</b><span>${T.k.saved}</span></div>
        <div class="card kpi"><b>${money(cost)}</b><span>${T.k.cost}${L.resin.on ? ` + ${money(P.costs.resin_month)}/${lang === 'es' ? 'mes' : 'mo'}` : ''}</span></div>`;
      chart(recv, sq);
    }
    function chart(recv, sq) {
      const el = document.getElementById('plan-chart'); el.innerHTML = '';
      const months = ['2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03'];
      const M = { l: 36, r: 10, t: 24, b: 26 }, w = 700, h = 300, bw = (w - M.l - M.r) / months.length;
      const vals = months.map((m) => (m < '2026-12' ? D.recv_month[m] || 0 : recv[m]));
      const ymax = Math.max(70, ...months.map((m) => sq[m] || 0)) * 1.08, y = scale(0, ymax, h - M.b, M.t);
      txt(el, M.l, 12, T.planChart, { 'font-size': 11.5, 'font-weight': 600 });
      for (let g = 0; g <= ymax; g += 10) { svg('line', { x1: M.l, x2: w - M.r, y1: y(g), y2: y(g), class: 'gl' }, el); txt(el, M.l - 6, y(g) + 4, g, { 'text-anchor': 'end' }); }
      months.forEach((m, i) => {
        const proj = m >= '2026-12', v = vals[i], x0 = M.l + i * bw + 4;
        const r = svg('rect', { x: x0, y: y(v), width: bw - 8, height: y(0) - y(v), fill: !proj ? color('muted') : v < 10 ? color('ok') : color('hz') }, el);
        if (m === '2026-12') svg('rect', { x: x0, y: y(D.recv_month[m]), width: bw - 8, height: y(0) - y(D.recv_month[m]), fill: color('muted'), opacity: .55 }, el);
        txt(el, x0 + (bw - 8) / 2, y(v) - 4, nf(v), { 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 600 });
        const [yy, mm] = m.split('-').map(Number); txt(el, x0 + (bw - 8) / 2, h - 8, KQ.MONTHS[lang][mm - 1], { 'text-anchor': 'middle' });
        bindTip(r, () => `<b>${KQ.MONTHS[lang][mm - 1]} ${yy}</b><br>${proj ? T.proj : T.actual}: <b>${nf(v)}</b>${m === '2026-12' ? `<br><span class="k">${T.actual} 1–11 dic: ${D.recv_month[m]}</span>` : ''}${proj ? `<br><span class="k">${T.nothing}: ${nf(sq[m])}</span>` : ''}`);
      });
      const pts = months.map((m, i) => (m >= '2026-12' ? `${M.l + i * bw + bw / 2},${y(sq[m])}` : null)).filter(Boolean);
      svg('polyline', { points: pts.join(' '), fill: 'none', stroke: color('sig'), 'stroke-dasharray': '5 4', 'stroke-width': 1.8 }, el);
      pts.forEach((p) => { const [a, b] = p.split(','); svg('circle', { cx: a, cy: b, r: 3.5, fill: color('sig') }, el); });
      svg('line', { x1: M.l, x2: w - M.r, y1: y(10), y2: y(10), stroke: color('ink'), 'stroke-dasharray': '3 3' }, el);
      txt(el, M.l + 4, y(10) - 5, T.k.limit, { 'font-size': 10.5, fill: color('ink') });
      txt(el, w - M.r, y(sq['2027-01']) - 8, T.nothing, { 'text-anchor': 'end', 'font-size': 10.5, fill: color('sig') });
    }
    run();
  }

  // ---------- 04 watch rule
  function initWatch() {
    const S = { crack: 4, short: 6, win: 7 };
    const box = document.getElementById('sliders');
    [['crack', 2, 8, 0.5], ['short', 3, 12, 0.5], ['win', 3, 21, 1]].forEach(([k, mn, mx, st]) => {
      const c = document.createElement('div'); c.className = 'card';
      c.innerHTML = `<span class="lbl">${esc(T.sl[k])}</span><div><b>${S[k]}</b></div><input type="range" min="${mn}" max="${mx}" step="${st}" value="${S[k]}">`;
      c.querySelector('input').addEventListener('input', (e) => { S[k] = Number(e.target.value); c.querySelector('b').textContent = nf(S[k], k === 'win' ? 0 : 1); run(); });
      box.appendChild(c);
    });
    document.getElementById('watch-help').textContent = T.watchHelp;
    function rolling(p, d, win) {
      const day = D.daily[p], n = [], r = [];
      let sx = 0, sn = 0;
      for (let i = 0; i < D.ndays; i++) {
        sx += day[d][i]; sn += day.sample_size[i];
        if (i >= win) { sx -= day[d][i - win]; sn -= day.sample_size[i - win]; }
        r.push(i >= win - 1 && sn >= win * 285 ? (sx / sn) * 1000 : null); n.push(sn);
      }
      return r;
    }
    const idx = (s) => Math.round((parseD(s) - d0) / 864e5);
    function run() {
      const R = {}; PRESSES.forEach((p) => { R[p] = { crack: rolling(p, 'crack', S.win), short_shot: rolling(p, 'short_shot', S.win) }; });
      const first = (p, d, from, lim) => { for (let i = idx(from); i < D.ndays; i++) if (R[p][d][i] != null && R[p][d][i] > lim) return addDays(d0, i); return null; };
      const f4 = first('P4', 'crack', '2026-07-15', S.crack), f2 = first('P2', 'short_shot', '2026-06-01', S.short);
      let fa = 0;
      PRESSES.forEach((p) => {
        for (let i = 0; i < idx('2026-07-01'); i++) {
          const dt = iso(addDays(d0, i));
          if (p === 'P3' && dt >= '2026-05-08' && dt <= '2026-05-24') continue;
          if (p === 'P2' && dt >= '2026-06-12' && dt <= '2026-06-28') continue;
          if (R[p].crack[i] != null && R[p].crack[i] > S.crack) fa++;
          if (R[p].short_shot[i] != null && R[p].short_shot[i] > S.short) fa++;
        }
      });
      const lead = f4 ? Math.round((parseD('2026-10-01') - f4) / 864e5) : null;
      document.getElementById('wres').innerHTML = `
        <div class="card kpi"><b>${f4 ? fmtD(f4) : T.w.never}</b><span>${T.w.p4}${lead != null ? ` · ${lead} ${lang === 'es' ? 'días antes de la ola' : 'days before the wave'}` : ''}</span></div>
        <div class="card kpi"><b>${f2 ? fmtD(f2) : T.w.never}</b><span>${T.w.m07}</span></div>
        <div class="card kpi ${fa > 40 ? 'bad' : ''}"><b>${nf(fa)}</b><span>${T.w.fa} (${lang === 'es' ? 'prensa-días, 6 prensas' : 'press-days, 6 presses'})</span></div>
        <div class="card kpi"><b>1 oct</b><span>${T.w.cmp}</span></div>`;
      chart(R, f4, f2);
    }
    function chart(R, f4, f2) {
      const el = document.getElementById('watch-chart'); el.innerHTML = '';
      const M = { l: 40, r: 12, t: 14, b: 26 }, w = 900, h = 300, x = scale(0, D.ndays - 1, M.l, w - M.r);
      const ymax = 22, y = scale(0, ymax, h - M.b, M.t);
      for (let g = 0; g <= ymax; g += 4) { svg('line', { x1: M.l, x2: w - M.r, y1: y(g), y2: y(g), class: 'gl' }, el); txt(el, M.l - 6, y(g) + 4, g, { 'text-anchor': 'end' }); }
      for (let i = 0; i < D.ndays; i++) { const dt = addDays(d0, i); if (dt.getUTCDate() === 1) txt(el, x(i), h - 8, KQ.MONTHS[lang][dt.getUTCMonth()], { 'text-anchor': 'middle' }); }
      const line = (arr, col, dash) => { let d = '', pen = false; arr.forEach((v, i) => { if (v == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i)},${y(Math.min(v, ymax))}`; pen = true; }); svg('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.7, 'stroke-dasharray': dash }, el); };
      line(R.P4.crack, color('crack')); line(R.P2.short_shot, color('short_shot')); line(R.P5.short_shot, color('short_shot'), '4 3');
      svg('line', { x1: M.l, x2: w - M.r, y1: y(S.crack), y2: y(S.crack), stroke: color('crack'), 'stroke-dasharray': '2 3', opacity: .8 }, el);
      svg('line', { x1: M.l, x2: w - M.r, y1: y(S.short), y2: y(S.short), stroke: color('short_shot'), 'stroke-dasharray': '2 3', opacity: .8 }, el);
      [[f4, color('crack')], [f2, color('short_shot')]].forEach(([f, c]) => { if (!f) return; const i = (f - d0) / 864e5; svg('line', { x1: x(i), x2: x(i), y1: M.t, y2: h - M.b, stroke: c, 'stroke-width': 1 }, el); txt(el, x(i) + 3, M.t + 10, '⚑ ' + fmtD(f), { fill: c, 'font-size': 10.5, 'font-weight': 600 }); });
      const io = (parseD('2026-10-01') - d0) / 864e5; svg('line', { x1: x(io), x2: x(io), y1: M.t, y2: h - M.b, stroke: color('muted'), 'stroke-dasharray': '1 3' }, el); txt(el, x(io) + 3, h - M.b - 6, T.w.cmp, { 'font-size': 10.5 });
      const hit = svg('rect', { x: M.l, y: M.t, width: w - M.l - M.r, height: h - M.t - M.b, fill: 'transparent' }, el);
      bindTip(hit, (ev) => { const b = el.getBoundingClientRect(); const i = Math.round(((ev.clientX - b.left) / b.width * w - M.l) / (w - M.l - M.r) * (D.ndays - 1)); if (i < 0 || i >= D.ndays) return null;
        const f = (v) => (v == null ? '–' : nf(v, 1)); return `<b>${fmtD(addDays(d0, i), true)}</b><br>${T.wl.p4}: <b>${f(R.P4.crack[i])}</b><br>${T.wl.p2}: <b>${f(R.P2.short_shot[i])}</b><br>${T.wl.p5}: <b>${f(R.P5.short_shot[i])}</b>`; });
      document.getElementById('watch-legend').innerHTML = `<span><i style="border-color:${color('crack')}"></i>${T.wl.p4}</span><span><i style="border-color:${color('short_shot')}"></i>${T.wl.p2}</span><span><i style="border-color:${color('short_shot')};border-top-style:dashed"></i>${T.wl.p5}</span><span><i style="border-color:${color('ink')};border-top-style:dotted"></i>${T.wl.lim}</span>`;
    }
    run();
  }

  const start = new URLSearchParams(location.search).get('tab');
  show(panes.includes(start) ? start : 'spc');
})();
