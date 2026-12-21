// Brightwater case study: interactive figures for the long-form page.
const { T, num, money, k, signedK, pct, mlabel, esc, tip, row, scale, ticks, extent, pathOf, svgEl, siteName, groupLabel, groupColor, exclReason } = BW;
const $ = (id) => document.getElementById(id);
const hoverOff = (el) => el.addEventListener('mouseleave', () => tip(null));

BW.load().then((D) => {
  const back = $('back'); back.textContent = T('← Volver al proyecto', '← Back to the project');
  back.href = BW.lang === 'en' ? '/en/projects/club-lavado' : '/proyectos/club-lavado';
  document.title = T('Brightwater · Caso completo', 'Brightwater · Full case');
  const secs = [['s1', T('problema', 'problem')], ['s2', T('datos', 'data')], ['s3', T('afirmaciones', 'claims')], ['s4', T('método', 'method')], ['s5', T('efecto', 'effect')], ['s6', T('pruebas', 'checks')], ['s7', T('ganancia', 'profit')], ['s8', T('decisión', 'decision')], ['s9', T('límites', 'limits')]];
  $('toc').innerHTML = secs.map(([id, l], i) => `<a href="#${id}" data-s="${id}">${String(i + 1).padStart(2, '0')} ${l}</a>`).join('');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $('toc').querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.s === e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(([id]) => io.observe($(id)));

  // hero stats
  $('stats').innerHTML = [
    [signedK(D.att['Total revenue ($)'].est), T('ingresos por sede por mes, promedio desde el lanzamiento (no el +21%)', 'revenue per site per month, average since launch (not +21%)')],
    [signedK(D.steady['Contribution ($)'].est), T('margen por sede por mes una vez asentado (mes 3+)', 'contribution per site per month once settled (month 3+)')],
    [signedK(D.so_far.after_all, 0), T('ganado hasta nov 2026, neto de software y lanzamiento', 'made by Nov 2026, after software and launch')],
    [T('0,6%', '0.6%'), T('aumento que necesita una sede flex para pagar el club', 'lift a flex site needs to pay for the club')],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');

  // ---------------------------------------------------------------- audit table
  const auditTxt = {
    'date formats': [T('Formatos de fecha', 'Date formats'), T('MM/DD/AAAA en 2025, AAAA-MM-DD en 2026 (cambio de exportación del POS)', 'MM/DD/YYYY in 2025, YYYY-MM-DD in 2026 (POS export change)')],
    'site codes': [T('Códigos de sede', 'Site codes'), T('BW01 → BW-01 en el export 2026', 'BW01 → BW-01 in the 2026 export')],
    'package case': [T('Mayúsculas', 'Letter case'), T('ULTIMATE → Ultimate', 'ULTIMATE → Ultimate')],
    'double exports': [T('Exportaciones dobles', 'Double exports'), T('días-sede repetidos, eliminados', 'repeated site-days, dropped')],
    'BW-19 Sept 2026': [T('Cave Creek, sep 2026', 'Cave Creek, Sep 2026'), T('una actualización del POS guardó ingresos en centavos (100x); los precios cierran exactos tras dividir', 'a POS update stored revenue in cents (100x); prices match exactly after dividing')],
    'outage days': [T('Días sin internet', 'Outage days'), T('31 días-sede abiertos pero sin sincronizar: reconstruidos con el mismo día de la semana ±1-2 semanas', '31 site-days open but never synced: rebuilt from the same weekday ±1-2 weeks')],
    'billing TEST SITE': [T('Sede de prueba', 'Test location'), T('una sede “TEST” en la facturación, eliminada', 'a “TEST” location in billing, dropped')],
    'billing names': [T('Nombres tipeados a mano', 'Hand-typed names'), T('12 nombres de facturación mapeados a código de sede', '12 billing names mapped to site ids')],
    'November 2026': [T('Noviembre incompleto', 'Short November'), T('los datos terminan el 29: POS escalado a 30 días', 'data ends on the 29th: POS scaled to 30 days')],
  };
  $('auditT').innerHTML = `<tr><th>${T('Problema', 'Issue')}</th><th>${T('Arreglo', 'Fix')}</th><th style="text-align:right">${T('Filas', 'Rows')}</th></tr>` +
    D.audit.map((a) => { const t = auditTxt[a.issue] || [a.issue, a.fix]; return `<tr><td><b>${t[0]}</b></td><td>${t[1]}</td><td class="num mono">${num(a.rows)}</td></tr>`; }).join('');

  // ---------------------------------------------------------------- small multiples
  (() => {
    const months = D.series['BW-01'].months, ctrlIds = D.sites.filter((s) => s.group === 'No club').map((s) => s.site_id);
    const cars = (id, i) => D.series[id].single_cars[i] + D.series[id].club_cars[i];
    const ctrl = months.map((m, i) => { const v = ctrlIds.filter((id) => !(id === 'BW-11' && (m === '2026-02' || m === '2026-03'))).map((id) => cars(id, i)); return v.reduce((a, b) => a + b, 0) / v.length; });
    const notes = { 'BW-14': T('Obras en Ray Rd jun 2025 – abr 2026; reabre justo antes del club.', 'Ray Rd works Jun 2025 – Apr 2026; reopens just before the club.'), 'BW-11': T('Cerrada 9 feb – 22 mar 2026 (túnel).', 'Closed 9 Feb – 22 Mar 2026 (tunnel).'),
      'BW-03': T('Splash Express abre al lado: 12 jun 2026.', 'Splash Express opens next door: 12 Jun 2026.'), 'BW-09': T('Splash Express abre al lado: 26 jun 2026.', 'Splash Express opens next door: 26 Jun 2026.'),
      'BW-21': T('Club 15 ago + Splash Express a 1 km el 4 sep.', 'Club 15 Aug + Splash Express 1 km away on 4 Sep.') };
    const W = 150, H = 62;
    $('mult').innerHTML = D.sites.map((s) => {
      const rel = months.map((m, i) => cars(s.site_id, i) / ctrl[i]); const base = rel.slice(0, 5).reduce((a, b) => a + b, 0) / 5; const r = rel.map((v) => v / base);
      const x = scale(0, months.length - 1, 2, W - 2), y = scale(0.25, 1.45, H - 2, 2);
      const svg = `<line x1="0" x2="${W}" y1="${y(1)}" y2="${y(1)}" stroke="var(--rule)"/><path d="${pathOf(r.map((v, i) => [x(i), y(v)]))}" fill="none" stroke="${groupColor(s.group)}" stroke-width="1.8"/>`;
      return `<div class="m" data-s="${s.site_id}"><div class="l"><span>${s.site_id}</span>${notes[s.site_id] ? '<span style="color:var(--neg)">●</span>' : ''}</div>${svgEl(W, H, svg)}</div>`;
    }).join('');
    $('multLeg').innerHTML = ['Wave 1 (May)', 'Wave 2 (Aug)', 'No club'].map((g) => `<span><i class="sw" style="background:${groupColor(g)}"></i>${groupLabel(g)}</span>`).join('') + `<span><span style="color:var(--neg)">●</span> ${T('evento puntual en esa sede', 'one-off event at that site')}</span>`;
    $('mult').addEventListener('mousemove', (e) => { const m = e.target.closest('.m'); if (!m) return tip(null); const s = D.sites.find((q) => q.site_id === m.dataset.s);
      tip(`<div class="h">${s.site_id} · ${groupLabel(s.group)}</div><b>${esc(s.name)}</b> · ${s.format}${notes[s.site_id] ? `<div style="margin-top:4px;color:#f2c98a">${notes[s.site_id]}</div>` : ''}`, e); });
    hoverOff($('mult'));
  })();

  // ---------------------------------------------------------------- decomposition
  (() => {
    const dc = D.decomp;
    const parts = [[T('Toda la cadena', 'Whole chain'), dc.chain, 'var(--nc)', T('Precio, crecimiento y clima: lo que crecieron las 8 sedes sin club limpias.', 'Price, growth and weather: what the 8 clean no-club sites grew.')],
      [T('Rebote de Ahwatukee', 'Ahwatukee bounce'), dc.ahwatukee, 'var(--sun)', T('Una sola sede: +62% por volver de las obras.', 'One site: +62% from coming back after road works.')],
      [T('El club', 'The club'), dc.club, 'var(--club)', T('Lo que queda. Coincide con el modelo completo (+8-9% en sedes asentadas).', 'What’s left. Matches the full model (+8-9% at settled sites).')]];
    const W = 760, H = 110, x = scale(0, 22, 10, W - 10); let s = '', run = 0;
    parts.forEach(([l, v, col], i) => { s += `<rect data-i="${i}" x="${x(run)}" y="30" width="${x(run + v) - x(run) - 2}" height="40" fill="${col}" rx="5"/><text x="${(x(run) + x(run + v)) / 2}" y="55" text-anchor="middle" style="fill:#fff;font-size:13px;font-weight:600">${pct(v)}</text><text x="${(x(run) + x(run + v)) / 2}" y="90" text-anchor="middle" style="fill:var(--ink-2);font-size:12px">${l}</text>`; run += v; });
    s += `<text x="${x(run)}" y="20" text-anchor="end" style="fill:var(--ink);font-size:12.5px">= ${pct(dc.hank)} ${T('lo que vio Hank', 'what Hank saw')}</text>`;
    $('decomp').innerHTML = svgEl(W, H, s);
    $('decomp').addEventListener('mousemove', (e) => { const r = e.target.closest('rect'); if (!r) return tip(null); const [l, v, , d] = parts[+r.dataset.i]; tip(`<div class="h">${l}</div>${row(T('Puntos', 'Points'), pct(v))}<div style="color:#cfc7b5">${d}</div>`, e); });
    hoverOff($('decomp'));
  })();

  // ---------------------------------------------------------------- gap chart
  (() => {
    const G = D.gap, n = G.months.length, W = 760, H = 240, m = { l: 40, r: 10, t: 10, b: 24 };
    const x = scale(0, n - 1, m.l, W - m.r), y = scale(-4, 14, H - m.b, m.t);
    let s = '<g class="ax">'; for (const tv of [-4, 0, 4, 8, 12]) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(tv)}" y2="${y(tv)}"/><text x="${m.l - 6}" y="${y(tv) + 3}" text-anchor="end">${tv}%</text>`;
    G.months.forEach((mm, i) => { if (mm.endsWith('-01') || mm.endsWith('-07')) s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${mlabel(mm)}</text>`; }); s += '</g>';
    s += `<rect x="${m.l}" y="${y(2)}" width="${W - m.l - m.r}" height="${y(-2) - y(2)}" fill="var(--sand-2)" opacity=".7"/><line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)"/>`;
    const L1 = G.months.indexOf('2026-05'), L2 = G.months.indexOf('2026-08');
    s += `<line x1="${x(L1 - 0.5)}" x2="${x(L1 - 0.5)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--club)" stroke-dasharray="3 3"/><line x1="${x(L2)}" x2="${x(L2)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--w2)" stroke-dasharray="3 3"/>`;
    s += `<path d="${pathOf(G.w2.map((v, i) => (v == null ? null : [x(i), y(v)])))}" fill="none" stroke="var(--w2)" stroke-width="2.2"/><path d="${pathOf(G.w1.map((v, i) => (v == null ? null : [x(i), y(v)])))}" fill="none" stroke="var(--club)" stroke-width="2.6"/>`;
    s += `<text x="${x(2)}" y="${y(2) - 5}" style="fill:var(--ink-2)">±2%</text>`;
    s += `<rect id="gapHit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent"/>`;
    $('gap').innerHTML = `<div class="legend" style="margin-bottom:4px"><span><i style="border-color:var(--club)"></i>${groupLabel('Wave 1 (May)')}</span><span><i style="border-color:var(--w2)"></i>${groupLabel('Wave 2 (Aug)')}</span></div>` + svgEl(W, H, s);
    const svg = $('gap').querySelector('svg');
    $('gapHit').addEventListener('mousemove', (e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); const i = Math.max(0, Math.min(n - 1, Math.round(x.inv(p.x))));
      tip(`<div class="h">${mlabel(G.months[i], true)}</div>${row(groupLabel('Wave 1 (May)'), G.w1[i] == null ? '—' : pct(G.w1[i]), '#9c8cf0')}${row(groupLabel('Wave 2 (Aug)'), G.w2[i] == null ? '—' : pct(G.w2[i]), '#e07a3f')}`, e); });
    hoverOff($('gapHit'));
  })();

  // ---------------------------------------------------------------- stepper
  (() => {
    const S = D.series['BW-01'], n = S.months.length, L = S.months.indexOf('2026-05');
    const txt = [
      T('1 · Lo que se ve: ingresos reales de Mesa Main St (POS + cuotas). Sube después de mayo… pero también sube toda la cadena hacia el invierno.', '1 · What you see: Mesa Main St’s actual revenue (POS + fees). It rises after May… but so does the whole chain heading into winter.'),
      T('2 · El modelo aprende solo de meses sin club: los de esta sede antes de mayo (sólidos) y los de las sedes sin club. Los meses con club (gris) no se usan para ajustar.', '2 · The model learns only from months without the club: this site’s months before May (solid) and the no-club sites’ months. Club months (grey) aren’t used to fit.'),
      T('3 · Predicción “sin club”: tamaño de la sede + lo que le pasó a toda la cadena ese mes. Antes de mayo calza casi perfecto (error medio <1%), lo que da confianza para después.', '3 · “Without the club” prediction: the site’s size + what happened to the whole chain that month. Before May it fits almost perfectly (average miss <1%), which earns trust for after.'),
      T('4 · El efecto es la diferencia sombreada: real − predicho. En esta sede, ~US$15,6k por mes desde el lanzamiento y ~US$22k desde el mes 3.', '4 · The effect is the shaded gap: actual − predicted. At this site, ~$15.6k a month since launch and ~$22k from month 3.'),
    ];
    let step = 0;
    $('steps').innerHTML = [1, 2, 3, 4].map((i) => `<button data-i="${i - 1}" aria-pressed="${i === 1}">${T('Paso', 'Step')} ${i}</button>`).join('');
    $('steps').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; step = +b.dataset.i; $('steps').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); });
    const W = 760, H = 260, m = { l: 52, r: 10, t: 10, b: 24 };
    const [lo, hi] = extent([...S.revenue, ...S.cf_revenue]); const x = scale(0, n - 1, m.l, W - m.r), y = scale(lo * 0.95, hi * 1.03, H - m.b, m.t);
    const draw = () => {
      $('stepTxt').textContent = txt[step];
      let s = '<g class="ax">'; for (const tv of ticks(lo * 0.95, hi * 1.03, 4)) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(tv)}" y2="${y(tv)}"/><text x="${m.l - 6}" y="${y(tv) + 3}" text-anchor="end">${k(tv, 0)}</text>`;
      S.months.forEach((mm, i) => { if (mm.endsWith('-01') || mm.endsWith('-07')) s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${mlabel(mm)}</text>`; }); s += '</g>';
      s += `<line x1="${x(L - 0.5)}" x2="${x(L - 0.5)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-dasharray="2 3"/>`;
      if (step >= 3) { const a = [], b = []; for (let i = L; i < n; i++) { a.push([x(i), y(S.revenue[i])]); b.unshift([x(i), y(S.cf_revenue[i])]); } s += `<path d="${pathOf(a)}L${b.map((p) => p.join(',')).join('L')}Z" fill="var(--club-soft)"/>`; }
      if (step >= 2) s += `<path d="${pathOf(S.cf_revenue.map((v, i) => [x(i), y(v)]))}" fill="none" stroke="var(--without)" stroke-width="2" stroke-dasharray="5 4"/>`;
      if (step === 1) { s += `<path d="${pathOf(S.revenue.map((v, i) => (i < L ? [x(i), y(v)] : null)))}" fill="none" stroke="var(--club)" stroke-width="2.6"/><path d="${pathOf(S.revenue.map((v, i) => (i >= L - 1 ? [x(i), y(v)] : null)))}" fill="none" stroke="var(--nc)" stroke-width="2" opacity=".6"/>`;
        S.revenue.forEach((v, i) => { if (i < L) s += `<circle cx="${x(i)}" cy="${y(v)}" r="2.6" fill="var(--club)"/>`; }); }
      else s += `<path d="${pathOf(S.revenue.map((v, i) => [x(i), y(v)]))}" fill="none" stroke="var(--club)" stroke-width="2.6"/>`;
      s += `<rect id="stHit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent"/>`;
      $('stepper').innerHTML = svgEl(W, H, s);
      const svg = $('stepper').querySelector('svg');
      $('stHit').addEventListener('mousemove', (e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); const i = Math.max(0, Math.min(n - 1, Math.round(x.inv(p.x))));
        let h = `<div class="h">${mlabel(S.months[i], true)}</div>${row(T('Real', 'Actual'), money(S.revenue[i]), '#9c8cf0')}`; if (step >= 2) h += row(T('Sin club', 'Without club'), money(S.cf_revenue[i]), '#b49a6c'); if (step >= 3 && i >= L) h += row('<b>' + T('Efecto', 'Effect') + '</b>', '<b>' + signedK(S.revenue[i] - S.cf_revenue[i]) + '</b>'); tip(h, e); });
      hoverOff($('stHit'));
    };
    draw();
  })();

  // ---------------------------------------------------------------- ATT table
  const lab = { 'Total revenue ($)': T('Ingresos totales', 'Total revenue'), 'POS wash revenue ($)': T('Ingresos del POS (lavados sueltos)', 'POS wash revenue (single washes)'), 'Contribution ($)': T('Margen (− US$1,40 por lavado)', 'Contribution (− $1.40 per wash)'), 'Cars washed': T('Autos lavados', 'Cars washed'), 'Single-wash cars': T('Lavados sueltos', 'Single washes') };
  const isMoney = (key) => key.includes('$');
  $('attT').innerHTML = `<tr><th>${T('Por sede, por mes', 'Per site, per month')}</th><th style="text-align:right">${T('Efecto', 'Effect')}</th><th style="text-align:right">${T('Rango 95%', '95% range')}</th><th style="text-align:right">%</th><th style="text-align:right">${T('Mes 3+', 'Month 3+')}</th></tr>` +
    Object.entries(D.att).map(([key, v]) => { const f = isMoney(key) ? (z) => signedK(z) : (z) => (z > 0 ? '+' : '−') + num(Math.abs(z)); const stv = D.steady[key];
      return `<tr><td>${key.startsWith('Total') || key.startsWith('Contribution') ? '<b>' + lab[key] + '</b>' : lab[key]}</td><td class="num mono ${v.est < 0 ? 'neg' : 'pos'}">${f(v.est)}</td><td class="num mono">${f(v.lo)} … ${f(v.hi)}</td><td class="num mono">${pct(v.pct)}</td><td class="num mono">${stv ? f(stv.est) : '—'}</td></tr>`; }).join('');

  // ---------------------------------------------------------------- event study
  (() => {
    const pre = {}; for (const si of D.sites) { if (si.group === 'No club') continue; const S = D.series[si.site_id], L = S.months.indexOf(si.group.startsWith('Wave 1') ? '2026-05' : '2026-08');
      S.months.forEach((mm, i) => { const r = i - L; if (r < 0 && r >= -8 && S.cf_revenue[i] != null) { (pre[r] = pre[r] || { revenue: [], contribution: [] }); pre[r].revenue.push(S.revenue[i] - S.cf_revenue[i]); pre[r].contribution.push(S.contribution[i] - S.cf_contribution[i]); } }); }
    let key = 'revenue';
    const segEl = $('evSeg'); segEl.innerHTML = `<button data-v="revenue" aria-pressed="true">${T('Ingresos', 'Revenue')}</button><button data-v="contribution" aria-pressed="false">${T('Margen', 'Contribution')}</button>`;
    segEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; key = b.dataset.v; segEl.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); });
    const draw = () => {
      const E = D.event, lo = E[key === 'revenue' ? 'rev_lo' : 'con_lo'], hi = E[key === 'revenue' ? 'rev_hi' : 'con_hi'];
      const rel = [...Object.keys(pre).map(Number).sort((a, b) => a - b), ...E.rel], val = rel.map((r) => (r < 0 ? pre[r][key].reduce((a, b) => a + b, 0) / pre[r][key].length : E[key][E.rel.indexOf(r)]));
      const W = 760, H = 280, m = { l: 52, r: 10, t: 10, b: 34 }, x = scale(rel[0] - 0.5, rel.at(-1) + 0.5, m.l, W - m.r), y = scale(-14000, 36000, H - m.b, m.t);
      let s = '<g class="ax">'; for (const tv of ticks(-14000, 36000, 5)) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(tv)}" y2="${y(tv)}"/><text x="${m.l - 6}" y="${y(tv) + 3}" text-anchor="end">${k(tv, 0)}</text>`;
      rel.forEach((r) => (s += `<text x="${x(r)}" y="${H - 18}" text-anchor="middle">${r}</text>`)); s += `<text x="${(m.l + W) / 2}" y="${H - 3}" text-anchor="middle">${T('meses desde el lanzamiento', 'months since launch')}</text></g>`;
      s += `<rect x="${x(-0.5)}" y="${m.t}" width="${x(rel.at(-1) + 0.5) - x(-0.5)}" height="${H - m.t - m.b}" fill="var(--club-soft)" opacity=".45"/><line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)"/>`;
      s += `<path d="${pathOf(E.rel.map((r, i) => [x(r), y(hi[i])]).concat(E.rel.map((r, i) => [x(r), y(lo[i])]).reverse()))}Z" fill="var(--club)" opacity=".16"/><path d="${pathOf(rel.map((r, i) => [x(r), y(val[i])]))}" fill="none" stroke="var(--club)" stroke-width="2.4"/>`;
      rel.forEach((r, i) => (s += `<circle data-i="${i}" cx="${x(r)}" cy="${y(val[i])}" r="${r < 0 ? 4 : 5.5}" fill="${r < 0 ? 'var(--card)' : 'var(--club)'}" stroke="var(--club)" stroke-width="2" style="cursor:pointer"/>`));
      $('event').innerHTML = svgEl(W, H, s);
      $('event').onmousemove = (e) => { const c = e.target.closest('circle'); if (!c) return tip(null); const i = +c.dataset.i, r = rel[i];
        let h = `<div class="h">${r < 0 ? T(`${-r} meses antes`, `${-r} months before`) : T(`mes ${r}`, `month ${r}`)}</div>${row(T('Efecto', 'Effect'), '<b>' + signedK(val[i]) + '</b>')}`;
        if (r >= 0) { const j = E.rel.indexOf(r); h += row(T('Rango 95%', '95% range'), `${signedK(lo[j])} … ${signedK(hi[j])}`) + row(T('Sedes', 'Sites'), E.n[j]); } tip(h, e); };
      hoverOff($('event'));
    };
    draw();
  })();

  // ---------------------------------------------------------------- placebo
  (() => {
    const P = D.placebo, W = 760, H = 170, m = { l: 20, r: 20, t: 16, b: 28 }, x = scale(-2, 8, m.l, W - m.r);
    const bins = {}; P.fake.forEach((v) => { const b = Math.round(v / 0.2) * 0.2; bins[b.toFixed(1)] = (bins[b.toFixed(1)] || 0) + 1; });
    const mx = Math.max(...Object.values(bins)), y = scale(0, mx, H - m.b, m.t + 20);
    let s = '<g class="ax">'; for (let tv = -2; tv <= 8; tv += 2) s += `<line x1="${x(tv)}" x2="${x(tv)}" y1="${m.t}" y2="${H - m.b}"/><text x="${x(tv)}" y="${H - 10}" text-anchor="middle">${pct(tv, 0)}</text>`; s += '</g>';
    Object.entries(bins).forEach(([b, c]) => (s += `<rect data-b="${b}" data-c="${c}" x="${x(+b - 0.09)}" y="${y(c)}" width="${x(0.18) - x(0)}" height="${y(0) - y(c)}" fill="var(--nc)" rx="2"/>`));
    s += `<line x1="${x(P.real)}" x2="${x(P.real)}" y1="${m.t + 8}" y2="${H - m.b}" stroke="var(--club)" stroke-width="3"/><text x="${x(P.real) - 6}" y="${m.t + 18}" text-anchor="end" style="fill:var(--club);font-size:12px;font-weight:600">${T('club real', 'real club')}: ${pct(P.real)}</text>`;
    s += `<text x="${x(0)}" y="${m.t + 8}" text-anchor="middle" style="fill:var(--ink-2)">${T('70 clubes falsos', '70 fake clubs')}: ${pct(Math.min(...P.fake))} … ${pct(Math.max(...P.fake))}</text>`;
    $('placebo').innerHTML = svgEl(W, H, s);
    $('placebo').addEventListener('mousemove', (e) => { const r = e.target.closest('rect'); if (!r) return tip(null); tip(`${r.dataset.c} ${T('combinaciones con efecto falso ≈', 'combinations with a fake effect ≈')} ${pct(+r.dataset.b)}`, e); });
    hoverOff($('placebo'));
    const v = signedK(-447, 1); $('pl1').textContent = v; $('pl1e').textContent = v;
  })();

  // ---------------------------------------------------------------- robustness
  (() => {
    const names = { 'Main estimate': T('Estimación principal', 'Main estimate'), 'No exclusions at all': T('Sin excluir nada', 'No exclusions at all'), 'Keep BW-14 road-works months': T('Dejar las obras de BW-14', 'Keep BW-14 road works'),
      'Keep BW-03 & BW-09 after Splash': T('Dejar sedes golpeadas por Splash', 'Keep Splash-hit sites'), 'Express-only comparison (drop 4 flex)': T('Comparar solo con express', 'Express-only comparison'),
      'Wave 1 only (drop wave 2 sites)': T('Solo ola 1', 'Wave 1 only'), 'Data up to Oct 2026 only': T('Datos hasta octubre', 'Data up to October'), 'Dollars instead of logs (additive model)': T('Modelo en dólares (no en %)', 'Dollars, not percent') };
    const R = D.robustness, W = 760, H = 24 * R.length + 34, x = scale(0, 24000, 240, W - 70); let s = '<g class="ax">';
    for (const tv of [0, 5000, 10000, 15000, 20000]) s += `<line x1="${x(tv)}" x2="${x(tv)}" y1="6" y2="${H - 22}"/><text x="${x(tv)}" y="${H - 8}" text-anchor="middle">${k(tv, 0)}</text>`; s += '</g>';
    s += `<rect x="${x(D.att['Total revenue ($)'].lo)}" y="4" width="${x(D.att['Total revenue ($)'].hi) - x(D.att['Total revenue ($)'].lo)}" height="${H - 26}" fill="var(--club-soft)"/>`;
    R.forEach((r, i) => { const v = r['revenue $/site-month'], bad = /exclusions|BW-14|Splash/.test(r.variant), y0 = 16 + i * 24;
      s += `<text x="230" y="${y0 + 4}" text-anchor="end" style="fill:var(--ink-2);font-family:var(--body);font-size:12px">${names[r.variant] || r.variant}</text><circle data-i="${i}" cx="${x(v)}" cy="${y0}" r="6.5" fill="${i === 0 ? 'var(--club)' : bad ? 'var(--sun)' : 'var(--card)'}" stroke="${bad ? 'var(--sun)' : 'var(--club)'}" stroke-width="2"/><text x="${x(v) + 11}" y="${y0 + 4}" style="fill:var(--ink)">${k(v)} · ${pct(r['revenue %'])}</text>`; });
    $('robust').innerHTML = svgEl(W, H, s);
    $('robust').addEventListener('mousemove', (e) => { const c = e.target.closest('circle'); if (!c) return tip(null); const r = R[+c.dataset.i]; tip(`<div class="h">${names[r.variant] || r.variant}</div>${row(T('Ingresos', 'Revenue'), money(r['revenue $/site-month']))}${row(T('Margen', 'Contribution'), money(r['contribution $/site-month']))}`, e); });
    hoverOff($('robust'));
  })();

  // ---------------------------------------------------------------- bridge + payback
  (() => {
    const B = D.bridge, steps = [[T('Sueltos perdidos', 'Lost singles'), B['lost single-wash revenue $']], [T('Cuotas', 'Fees'), B['membership revenue $']], [T('Costo lavados extra', 'Extra wash cost'), B['extra wash cost $']], [T('Software', 'Software'), B['software $']]];
    const W = 760, H = 220, m = { l: 10, r: 10, t: 18, b: 30 }, n = steps.length + 1, bw = (W - m.l - m.r) / n, y = scale(-40000, 62000, H - m.b, m.t);
    let run = 0, s = `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)"/>`;
    steps.forEach(([l, v], i) => { const a = run, b = run + v; run = b; const cx = m.l + i * bw + bw / 2;
      s += `<rect x="${m.l + i * bw + 18}" y="${y(Math.max(a, b))}" width="${bw - 36}" height="${Math.max(2, Math.abs(y(a) - y(b)))}" rx="4" fill="${v < 0 ? 'var(--neg)' : 'var(--club)'}" opacity=".85"/><text x="${cx}" y="${y(Math.max(a, b)) - 5}" text-anchor="middle" style="fill:var(--ink);font-size:12px">${signedK(v, 1)}</text><text x="${cx}" y="${H - 10}" text-anchor="middle" style="fill:var(--ink-2);font-size:12px;font-family:var(--body)">${l}</text>`; });
    const cx = m.l + steps.length * bw + bw / 2;
    s += `<rect x="${m.l + steps.length * bw + 18}" y="${y(run)}" width="${bw - 36}" height="${y(0) - y(run)}" rx="4" fill="var(--pos)"/><text x="${cx}" y="${y(run) - 5}" text-anchor="middle" style="fill:var(--pos);font-size:13px;font-weight:600">${signedK(run, 1)}</text><text x="${cx}" y="${H - 10}" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-weight:600;font-family:var(--body)">${T('Margen neto', 'Net contribution')}</text>`;
    $('bridge').innerHTML = svgEl(W, H, s);
    $('bridgeCap').textContent = T(`Se pierden ~${num(-B['single washes lost (cars)'])} lavados sueltos, pero hay ~${num(B['member washes (cars)'])} lavados de socios: ~${num(B['net extra cars'])} visitas que no habrían existido. Cada una cuesta US$1,40 y aun así el mes cierra en ${signedK(run, 1)}.`,
      `About ${num(-B['single washes lost (cars)'])} single washes are lost, but there are ~${num(B['member washes (cars)'])} member washes: ~${num(B['net extra cars'])} visits that wouldn't have happened. Each costs $1.40 and the month still ends at ${signedK(run, 1)}.`);
    const P = D.payback, W2 = 760, H2 = 170, m2 = { l: 52, r: 10, t: 10, b: 22 }, x2 = scale(-0.5, P.rel.length - 0.5, m2.l, W2 - m2.r), [lo, hi] = extent([...P.cum, 0]), y2 = scale(lo * 1.15, hi * 1.1, H2 - m2.b, m2.t);
    let s2 = '<g class="ax">'; for (const tv of ticks(lo * 1.15, hi * 1.1, 4)) s2 += `<line x1="${m2.l}" x2="${W2 - m2.r}" y1="${y2(tv)}" y2="${y2(tv)}"/><text x="${m2.l - 6}" y="${y2(tv) + 3}" text-anchor="end">${k(tv, 0)}</text>`;
    P.rel.forEach((r) => (s2 += `<text x="${x2(r)}" y="${H2 - 6}" text-anchor="middle">${T('mes', 'month')} ${r}</text>`)); s2 += `</g><line x1="${m2.l}" x2="${W2 - m2.r}" y1="${y2(0)}" y2="${y2(0)}" stroke="var(--ink)"/>`;
    P.rel.forEach((r, i) => (s2 += `<rect data-i="${i}" x="${x2(r) - 22}" y="${y2(Math.max(0, P.cum[i]))}" width="44" height="${Math.max(2, Math.abs(y2(P.cum[i]) - y2(0)))}" rx="4" fill="${P.cum[i] < 0 ? 'var(--neg)' : 'var(--pos)'}" opacity=".85"/><text x="${x2(r)}" y="${P.cum[i] < 0 ? y2(0) - 5 : y2(P.cum[i]) - 4}" text-anchor="middle" style="fill:var(--ink)">${signedK(P.cum[i], 1)}</text>`));
    $('payback').innerHTML = svgEl(W2, H2, s2);
    $('payback').addEventListener('mousemove', (e) => { const r = e.target.closest('rect'); if (!r) return tip(null); const i = +r.dataset.i; tip(`<div class="h">${T('Fin del mes', 'End of month')} ${P.rel[i]}</div>${row(T('Neto ese mes', 'Net that month'), signedK(P.net[i]))}${row(T('Acumulado − US$6.000', 'Cumulative − $6,000'), '<b>' + signedK(P.cum[i]) + '</b>')}`, e); });
    hoverOff($('payback'));
  })();

  // ---------------------------------------------------------------- scenarios + plan
  const scenNames = { 'Central (flex at half the express effect)': T('Central (flex con la mitad del efecto)', 'Central (flex at half the effect)'), 'Low end of range, flex at half': T('Extremo bajo del rango', 'Low end of the range'), 'Flex gets nothing': T('Flex no gana nada', 'Flex gets nothing'), 'Flex as good as express': T('Flex igual que express', 'Flex as good as express') };
  $('scenT').innerHTML = `<tr><th>${T('Escenario (primer año, neto)', 'Scenario (first year, net)')}</th><th style="text-align:right">${T('6 express', '6 express')}</th><th style="text-align:right">${T('4 flex', '4 flex')}</th><th style="text-align:right">${T('Las 10', 'All 10')}</th></tr>` +
    D.scenarios.map((r, i) => `<tr><td>${i === 0 ? '<b>' + scenNames[r.index] + '</b>' : scenNames[r.index] || r.index}</td><td class="num mono">${signedK(r['6 express sites'], 0)}</td><td class="num mono ${r['4 flex sites'] < 0 ? 'neg' : ''}">${signedK(r['4 flex sites'], 0)}</td><td class="num mono"><b>${signedK(r['all 10'], 0)}</b></td></tr>`).join('');
  (() => {
    const W = 760, H = 170, m = { l: 170, r: 10, t: 22, b: 10 }, x = scale(0, 12, m.l, W - m.r);
    const rows = [[T('6 sedes express', '6 express sites'), 0, 'var(--club)'], ['Buckeye + Indian School (flex)', 0, 'var(--club-2)'], ['Chandler Alma + Scottsdale Shea (flex)', 4, 'var(--club-2)']];
    let s = ''; BW.MES.forEach((mm, i) => (s += `<text x="${(x(i) + x(i + 1)) / 2}" y="14" text-anchor="middle">${mm}</text>`));
    s += `<line x1="${x(1.03)}" x2="${x(1.03)}" y1="18" y2="${H - 6}" stroke="var(--neg)" stroke-dasharray="3 3"/><text x="${x(1.03) + 4}" y="${H - 8}" style="fill:var(--neg)">Splash Buckeye</text>`;
    rows.forEach(([l, st, col], i) => { const y0 = m.t + 12 + i * 40;
      s += `<text x="${m.l - 8}" y="${y0 + 14}" text-anchor="end" style="fill:var(--ink);font-family:var(--body);font-size:12px">${l}</text>`;
      if (st > 0) s += `<rect x="${x(0)}" y="${y0}" width="${x(st) - x(0)}" height="22" rx="5" fill="none" stroke="var(--nc)" stroke-dasharray="4 3"/><text x="${(x(0) + x(st)) / 2}" y="${y0 + 15}" text-anchor="middle">${T('comparación', 'comparison')}</text>`;
      s += `<rect x="${x(st)}" y="${y0}" width="${x(12) - x(st)}" height="22" rx="5" fill="${col}"/><text x="${x(st) + 8}" y="${y0 + 15}" style="fill:#fff">${T('club', 'club')} →</text>`;
      if (i === 1) s += `<text x="${x(4) + 4}" y="${y0 - 3}" style="fill:var(--ink-2)">${T('revisión a los 4 meses', '4-month review')}</text><line x1="${x(4)}" x2="${x(4)}" y1="${y0 - 2}" y2="${y0 + 64}" stroke="var(--ink)" stroke-dasharray="2 3"/>`; });
    $('plan').innerHTML = svgEl(W, H, s);
  })();
});
