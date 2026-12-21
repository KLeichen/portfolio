// Fuel card audit desk: rules on/off, reviewer capacity, ranked queue, map and the evidence behind each transaction.
(function () {
  const S = {
    es: {
      sub: 'mesa de auditoría de tarjetas de combustible', tabs: ['Cola de revisión', 'Mapa', 'Reglas'],
      cap: 'Transacciones que podés revisar', mix: 'Qué entra en la lista', rules: 'Reglas activas',
      groups: { strong: 'Evidencia fuerte', weak: 'Débiles solas, fuertes si se repiten', policy: 'Política (no es pérdida)' },
      fa: 'falsas alarmas', cols: ['#', 'Fecha', 'Vehículo', 'Estación', 'Carga', 'Monto', 'Puntaje', 'Por qué'],
      cut: (n) => `— corte: revisás ${n} —`, dollars: 'en la lista', none: 'Activá al menos una regla.',
      intro: (n, k) => `${n} transacciones con alguna alerta en el año. Con las reglas activas, las ${k} de arriba son las que conviene revisar primero.`,
      receipt: 'Ticket FleetLink', card: 'Tarjeta', drv: 'Chofer n.º', total: 'TOTAL', tele: 'Lo que dicen la telemetría y el sensor',
      veh: 'Vehículo', tank: 'Tanque', miles: 'Millas ese día', route: 'Ruta', noroute: 'sin ruta asignada', spare: 'tarjeta de repuesto (vehículo alquilado)',
      sensor: 'Sensor de combustible', nosensor: 'no tiene', sensOk: (g, m) => `vio ${g} gal, ${m} min después`, sensNo: 'no registró ninguna carga',
      where: 'Dónde estaba el vehículo', src: { sensor: 'GPS del sensor en su carga normal', fill: 'su propia carga normal ese día', pump: 'en el surtidor (carga real, galones de más)', sold: 'en ningún lado: estaba vendido', depot: 'en la zona de su depósito (telemetría)' },
      reasons: 'Por qué está en la lista', p: 'prob. de que sea real', off: 'regla apagada', scoreF: 'puntaje = 1 − Π(1 − p)',
      pick: 'Elegí una transacción de la lista para ver la evidencia.', gal: 'gal', perGal: '/gal',
      mapViews: ['Kansas City', 'Región'], mapNote: 'Cada punto es una carga de la lista; la línea va hasta donde estaba el vehículo.', skimmer: 'Probable skimmer: Midway Travel Center #6, Oak Grove',
      depot: 'Depósito', rcols: ['Tipo', 'Regla', 'Alertas en el año', 'Falsas alarmas', 'Monto alertado', 'En tu lista'],
      rnote: 'La tasa de falsas alarmas sale de un grupo de control: 124 vehículos cuyo combustible coincide con sus millas. Lo que una regla marca ahí es ruido.',
      legendFA: 'probablemente real / falsa alarma',
    },
    en: {
      sub: 'fuel card audit desk', tabs: ['Review queue', 'Map', 'Rules'],
      cap: 'Transactions you can review', mix: "What's in the list", rules: 'Rules on',
      groups: { strong: 'Strong evidence', weak: 'Weak alone, strong when repeated', policy: 'Policy (not a loss)' },
      fa: 'false alarms', cols: ['#', 'Date', 'Vehicle', 'Station', 'Fill', 'Amount', 'Score', 'Why'],
      cut: (n) => `— cut: you review ${n} —`, dollars: 'in the list', none: 'Turn on at least one rule.',
      intro: (n, k) => `${n} transactions tripped at least one check this year. With the rules on, the top ${k} are the ones to check first.`,
      receipt: 'FleetLink receipt', card: 'Card', drv: 'Driver no.', total: 'TOTAL', tele: 'What telematics and the sensor say',
      veh: 'Vehicle', tank: 'Tank', miles: 'Miles that day', route: 'Route', noroute: 'no route assigned', spare: 'spare card (rental van)',
      sensor: 'Fuel sensor', nosensor: 'none fitted', sensOk: (g, m) => `saw ${g} gal, ${m} min later`, sensNo: 'recorded no fill',
      where: 'Where the vehicle was', src: { sensor: 'sensor GPS at its normal fill', fill: 'its own normal fill that day', pump: 'at the pump (real fill, extra gallons)', sold: 'nowhere: it had been sold', depot: 'around its depot (telematics)' },
      reasons: "Why it's on the list", p: 'chance it is real', off: 'rule off', scoreF: 'score = 1 − Π(1 − p)',
      pick: 'Pick a transaction in the list to see the evidence.', gal: 'gal', perGal: '/gal',
      mapViews: ['Kansas City', 'Region'], mapNote: 'Each dot is a fill on your list; the line runs to where the vehicle was.', skimmer: 'Likely skimmer: Midway Travel Center #6, Oak Grove',
      depot: 'Depot', rcols: ['Kind', 'Rule', 'Flags in the year', 'False alarms', 'Dollars flagged', 'In your list'],
      rnote: 'The false-alarm rate comes from a control group: 124 vehicles whose fuel matches their miles. Whatever a rule flags there is noise.',
      legendFA: 'probably real / false alarm',
    },
  };
  const L = () => S[BS.lang];
  const KINDS = ['skim', 'V-089', 'V-137', 'V-014', 'V-065', 'V-108', 'V-111', 'other'];
  let D, tab = 0, cap = 150, sel = null, mapView = 0;
  const on = BS.RULES.map(() => true);
  let ranked = [];

  function rank() {
    ranked = D.txns.map((t) => ({ t, ...BS.score(t, on) })).filter((x) => x.score > 0)
      .sort((a, b) => b.evidence - a.evidence || (b.t.ts > a.t.ts ? 1 : -1));
  }

  function renderSide() {
    const l = L();
    const top = ranked.slice(0, cap);
    const byK = {}; let usd = 0;
    top.forEach((x) => { byK[x.t.kind] = (byK[x.t.kind] || 0) + 1; usd += x.t.amt; });
    const side = document.getElementById('side');
    side.innerHTML = `
      <p class="lbl">${l.cap}</p>
      <div class="cap"><input type="range" id="capr" min="25" max="300" step="5" value="${cap}"><b>${cap}</b></div>
      <div class="mix"><p class="lbl">${l.mix}</p>
        <div class="mixbar">${KINDS.map((k) => byK[k] ? `<span style="width:${(byK[k] / Math.max(top.length, 1)) * 100}%;background:${BS.color(k)}"></span>` : '').join('')}</div>
        <div class="mixleg">${KINDS.filter((k) => byK[k]).map((k) => `<span><i style="background:${BS.color(k)}"></i>${BS.esc(BS.KIND[BS.lang][k])}</span><span class="n">${byK[k]}</span>`).join('')}
        <span class="muted">${BS.usd(usd)} ${l.dollars}</span><span></span></div>
      </div>
      <p class="lbl">${l.rules}</p>
      ${['strong', 'weak', 'policy'].map((g) => `<div class="rg"><h4>${l.groups[g]}</h4>${BS.RULES.map((r, i) => BS.GROUP[r] !== g ? '' : `
        <label class="rule ${on[i] ? '' : 'off'}" data-i="${i}"><input type="checkbox" ${on[i] ? 'checked' : ''}><span>${BS.esc(BS.ruleShort(r))}</span><span class="fa">${BS.pct(D.rules[i].fa)}</span></label>`).join('')}</div>`).join('')}
      <p class="muted" style="font-size:11px;margin-top:10px">% = ${l.fa}</p>`;
    side.querySelector('#capr').oninput = (e) => { cap = +e.target.value; renderAll(false); };
    side.querySelectorAll('.rule input').forEach((c) => (c.onchange = (e) => { on[+e.target.closest('.rule').dataset.i] = e.target.checked; rank(); renderAll(false); }));
  }

  function chips(t) {
    return t.r.filter((i) => on[i]).sort((a, b) => (t.p[b] || 0) - (t.p[a] || 0)).map((i) => `<span class="chip">${BS.esc(BS.ruleShort(BS.RULES[i]))}</span>`)
      .reduce((a, c, j, arr) => j < 2 ? a + c : (j === 2 ? a + `<span class="chip">+${arr.length - 2}</span>` : a), '');
  }

  function renderQueue() {
    const l = L(), q = document.getElementById('queue');
    if (!ranked.length) { q.innerHTML = `<div class="empty">${l.none}</div>`; return; }
    const show = ranked.slice(0, cap + 20);
    q.innerHTML = `<div class="intro">${l.intro(BS.nf(ranked.length), cap)}</div>
      <table class="q"><thead><tr>${l.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>
      ${show.map((x, i) => {
        const t = x.t, s = D.stations[t.st];
        return `<tr data-id="${t.id}" class="${i === cap ? 'cut' : ''} ${i >= cap ? 'below' : ''} ${sel === t.id ? 'sel' : ''}">
          <td class="r">${i + 1}</td><td>${BS.dow(t.ts)} ${BS.fmtDate(t.ts, false)} <span class="muted">${t.ts.slice(11, 16)}</span></td>
          <td class="kd"><i style="background:${BS.color(t.kind)}"></i>${BS.esc(t.unit || t.card)}</td>
          <td>${BS.esc(s[2])}, ${s[3]}</td><td>${t.gal != null ? BS.nf(t.gal, 1) + ' ' + l.gal : ''} <span class="muted">${BS.esc(BS.PROD[BS.lang][t.prod])}</span></td>
          <td class="num">${BS.usd(t.amt, 2)}</td>
          <td><span class="sbar"><span style="width:${Math.min(100, x.evidence / 3 * 100)}%"></span></span><span class="num">${x.score.toFixed(3)}</span></td>
          <td class="why">${chips(t)}</td></tr>`;
      }).join('')}
      </tbody></table>`;
    q.querySelector('tbody').onclick = (e) => { const tr = e.target.closest('tr'); if (tr) select(tr.dataset.id); };
    if (ranked.length > cap) q.querySelector('tr.cut td:first-child').title = l.cut(cap);
  }

  function select(id) {
    sel = id;
    document.querySelectorAll('table.q tr').forEach((tr) => tr.classList.toggle('sel', tr.dataset.id === id));
    renderDet();
    document.getElementById('det').classList.add('show');
  }

  document.getElementById('det').addEventListener('click', (e) => { if (e.target.closest('.detx')) document.getElementById('det').classList.remove('show'); });

  function renderDet() {
    const l = L(), det = document.getElementById('det');
    const x = ranked.find((y) => y.t.id === sel) || (sel && { t: D.txns.find((t) => t.id === sel), ...BS.score(D.txns.find((t) => t.id === sel), on) });
    if (!x || !x.t) { det.innerHTML = `<div class="empty">${l.pick}</div>`; return; }
    const t = x.t, s = D.stations[t.st];
    const spare = (t.unit || '').startsWith('SPARE');
    const sensor = t.sens === 'Y' ? (t.sgal != null ? `<span class="ok">${l.sensOk(BS.nf(t.sgal, 1), t.slag)}</span>` : `<span class="bad">${l.sensNo}</span>`) : `<span class="muted">${l.nosensor}</span>`;
    det.innerHTML = `
      <button class="detx" aria-label="${BS.lang === 'es' ? 'Cerrar' : 'Close'}">×</button>
      <div class="receipt">
        <div class="rc-h">${BS.esc(s[1].toUpperCase())}</div><div class="rc-s">${BS.esc(s[2])}, ${s[3]}</div><hr>
        <div class="ln"><span>${BS.fmtDate(t.ts)}</span><span>${t.ts.slice(11, 16)}</span></div>
        <div class="ln"><span>${t.id}</span><span>${l.card} ****${t.card.slice(-4)}</span></div>
        <div class="ln"><span>${l.drv}</span><span>${BS.esc(t.drv)}</span></div><hr>
        <div class="ln"><span>${BS.esc(BS.PROD[BS.lang][t.prod]).toUpperCase()}</span><span>${t.gal != null ? BS.nf(t.gal, 3) + ' ' + l.gal : ''}</span></div>
        ${t.gal ? `<div class="ln"><span></span><span>@ ${BS.usd(t.amt / t.gal, 3)}${l.perGal}</span></div>` : ''}
        <hr><div class="ln tot"><span>${l.total}</span><span>${BS.usd(t.amt, 2)}</span></div>
      </div>
      <h3>${l.tele}</h3>
      <div class="tele">
        <div class="ln"><span>${l.veh}</span><span>${spare ? l.spare : `${BS.esc(t.unit)} · ${BS.esc((BS.lang === 'es' ? { 'cargo van': 'utilitario', 'box truck': 'camión', pickup: 'pickup' } : {})[t.vtype] || t.vtype || '')}`}</span></div>
        ${t.tank ? `<div class="ln"><span>${l.tank}</span><span>${t.tank} ${l.gal} · ${(BS.lang === 'es' ? { gasoline: 'nafta', diesel: 'diésel' } : { gasoline: 'gasoline', diesel: 'diesel' })[t.ftype] || ''}</span></div>` : ''}
        ${t.mi != null ? `<div class="ln"><span>${l.miles}</span><span class="${t.mi === 0 ? 'bad' : ''}">${BS.nf(t.mi)}</span></div>` : ''}
        ${!spare ? `<div class="ln"><span>${l.route}</span><span class="${t.route ? '' : 'bad'}">${t.route ? BS.esc(t.route) : l.noroute}</span></div>` : ''}
        ${!spare ? `<div class="ln"><span>${l.sensor}</span><span>${sensor}</span></div>` : ''}
        ${t.vs ? `<div class="ln"><span>${l.where}</span><span style="text-align:right">${l.src[t.vs]}</span></div>` : ''}
      </div>
      <h3>${l.reasons}</h3>
      <ul class="rs">${t.r.slice().sort((a, b) => (t.p[b] || 0) - (t.p[a] || 0)).map((i) => `
        <li class="${on[i] ? '' : 'off'}">${BS.esc(BS.reason(t, i))}
          <div class="pb"><span><i style="width:${(t.p[i] || 0) * 100}%"></i></span>${on[i] ? BS.pct(t.p[i] || 0, 1) + ' ' + l.p : l.off}</div></li>`).join('')}</ul>
      <div class="formula">${l.scoreF}<br>= 1 − ${t.r.filter((i) => on[i]).map((i) => `(1 − ${(t.p[i] || 0).toFixed(3)})`).join(' × ') || '1'} = <b>${x.score.toFixed(4)}</b></div>`;
  }

  // ---- map
  function renderMap() {
    const l = L(), box = document.getElementById('map');
    box.innerHTML = `<div class="mapbar"><div class="seg" id="mv">${l.mapViews.map((v, i) => `<button data-v="${i}" aria-pressed="${i === mapView}">${v}</button>`).join('')}</div><span>${l.mapNote}</span></div><div class="mapwrap" id="mw"></div>`;
    box.querySelectorAll('#mv button').forEach((b) => (b.onclick = () => { mapView = +b.dataset.v; renderMap(); }));
    const mw = box.querySelector('#mw');
    const W = mw.clientWidth || 700, H = Math.max(mw.clientHeight, 420);
    const bb = mapView === 0 ? [-95.12, -94.05, 38.74, 39.40] : [-98.9, -93.1, 32.3, 40.0];
    const P = BS.projector(bb, W, H);
    const svg = BS.el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'svgc' }, mw);
    BS.el('rect', { x: 0, y: 0, width: W, height: H, fill: '#0d1013' }, svg);
    for (const [code, polys] of Object.entries(D.geo)) {
      for (const ring of polys) {
        const d = ring.map(([lo, la], i) => (i ? 'L' : 'M') + P(la, lo).map((v) => v.toFixed(1)).join(',')).join('') + 'Z';
        BS.el('path', { d, fill: '#161b20', stroke: '#33404c', 'stroke-width': 1 }, svg);
      }
      if (mapView === 1) {
        const ring = polys[0]; let sx = 0, sy = 0; ring.forEach(([lo, la]) => { sx += lo; sy += la; });
        const [cx, cy] = P(sy / ring.length, sx / ring.length);
        if (cx > 0 && cx < W && cy > 0 && cy < H) BS.el('text', { x: cx, y: cy, 'text-anchor': 'middle', style: 'font:700 22px var(--cond);fill:#2b3540' }, svg).textContent = code;
      }
    }
    D.stations.forEach((s) => { if (s[4] == null) return; const [x, y] = P(s[4], s[5]); BS.el('circle', { cx: x, cy: y, r: 2, fill: '#3a4550' }, svg); });
    const top = ranked.slice(0, cap).filter((x) => x.t.kind !== 'other' || true);
    const g = BS.el('g', {}, svg);
    for (const x of top) {
      const t = x.t, s = D.stations[t.st]; if (s[4] == null) continue;
      const [sx, sy] = P(s[4], s[5]);
      if (t.vl) { const [vx, vy] = P(t.vl[0], t.vl[1]); BS.el('line', { x1: vx, y1: vy, x2: sx, y2: sy, stroke: BS.color(t.kind), 'stroke-opacity': .45, 'stroke-width': 1.2 }, g); }
    }
    for (const x of top) {
      const t = x.t, s = D.stations[t.st]; if (s[4] == null) continue;
      const [sx, sy] = P(s[4], s[5]);
      const c = BS.el('circle', { cx: sx + (Math.random() - .5) * 4, cy: sy + (Math.random() - .5) * 4, r: sel === t.id ? 7 : 4.5, fill: BS.color(t.kind), stroke: '#0d1013', 'stroke-width': 1, style: 'cursor:pointer' }, g);
      BS.bindTip(c, () => `<b>${t.id}</b> · ${BS.esc(BS.KIND[BS.lang][t.kind])}<br>${BS.esc(s[1])}, ${BS.esc(s[2])} ${s[3]}<br>${BS.dow(t.ts)} ${BS.fmtDate(t.ts)} ${t.ts.slice(11, 16)} · ${t.gal ? BS.nf(t.gal, 1) + ' gal · ' : ''}${BS.usd(t.amt, 2)}<br><span class="k">${t.vs ? l.where + ': ' + l.src[t.vs] : ''}</span>`);
      c.onclick = () => { select(t.id); renderMap(); };
    }
    for (const [k, [la, lo]] of Object.entries(D.depots)) {
      const [x, y] = P(la, lo);
      const r = BS.el('rect', { x: x - 6, y: y - 6, width: 12, height: 12, fill: '#eef1f3', stroke: '#0d1013' }, svg);
      BS.el('text', { x: x + 9, y: y + 4, style: 'font:700 12px var(--mono);fill:#eef1f3' }, svg).textContent = k;
      BS.bindTip(r, () => `${l.depot} ${k}`);
    }
    const [kx, ky] = P(39.0067, -94.1288);
    const star = BS.el('path', { d: starPath(kx, ky, 11, 5), fill: '#ff5a4e', stroke: '#fff', 'stroke-width': 1.2 }, svg);
    BS.bindTip(star, () => `<b>${l.skimmer}</b>`);
  }
  function starPath(cx, cy, R, r) {
    let d = ''; for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); }
    return d + 'Z';
  }

  // ---- rules table
  function renderRules() {
    const l = L(), v = document.getElementById('rulesv');
    const top = ranked.slice(0, cap);
    const inList = BS.RULES.map((_, i) => top.filter((x) => x.t.r.includes(i)).length);
    const maxN = Math.max(...D.rules.map((r) => r.n));
    v.innerHTML = `<div class="intro">${l.rnote}</div><table class="rtbl"><thead><tr>${l.rcols.map((c, i) => `<th style="${i >= 2 ? 'text-align:right' : ''}">${c}</th>`).join('')}</tr></thead><tbody>
      ${D.rules.map((r, i) => `<tr style="${on[i] ? '' : 'opacity:.4'}">
        <td><span class="grp ${BS.GROUP[r.id]}">${l.groups[BS.GROUP[r.id]].split(' ')[0]}</span></td>
        <td>${BS.esc(BS.ruleShort(r.id))}<div class="muted" style="font-size:11.5px">${BS.esc(BS.RL[BS.lang][r.id][1]({ out: 'N', jmi: 'N', jmph: 'N', gal: 'N', sgal: 'N', tank: 'N', ph: 'N', prod: 'regular', ftype: 'diesel', vtype: 'box truck', ts: '0000-00-00T22:30', sold: '2026-03-13', amt: 'N', drv: '0000' }).replace(/N/g, '…'))}</div></td>
        <td class="n"><span class="bar2" style="width:${Math.max(14, (r.n / maxN) * 140)}px" title="${l.legendFA}"><i style="width:${(1 - r.fa) * 100}%;background:var(--red)"></i><i style="width:${r.fa * 100}%;background:#47515c"></i></span> ${BS.nf(r.n)}</td>
        <td class="n">${BS.pct(r.fa)}</td><td class="n">${BS.usd(r.usd)}</td><td class="n">${inList[i]}</td></tr>`).join('')}
      </tbody></table>`;
  }

  function renderAll(full = true) {
    const l = L();
    document.getElementById('sub').textContent = l.sub;
    const tabs = document.getElementById('tabs');
    tabs.innerHTML = l.tabs.map((x, i) => `<button role="tab" aria-selected="${i === tab}" data-t="${i}">${x}</button>`).join('');
    tabs.querySelectorAll('button').forEach((b) => (b.onclick = () => { tab = +b.dataset.t; renderAll(false); }));
    ['queue', 'map', 'rulesv'].forEach((id, i) => document.getElementById(id).classList.toggle('on', i === tab));
    renderSide();
    if (tab === 0) renderQueue(); else if (tab === 1) renderMap(); else renderRules();
    renderDet();
  }

  function setLang(v) {
    BS.lang = v; document.documentElement.lang = v;
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === v));
    renderAll();
  }
  document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
  addEventListener('resize', () => { if (tab === 1) renderMap(); });
  BS.load().then((d) => { D = d; rank(); sel = ranked[0] && ranked[0].t.id; setLang(BS.lang); });
})();
