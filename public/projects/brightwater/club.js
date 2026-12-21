// Brightwater Wash Club demo: per-site counterfactual, effect over time, the three claims and a rollout calculator.
const { T, num, money, k, signedK, pct, mlabel, esc, tip, row, scale, ticks, extent, pathOf, svgEl, siteName, groupLabel, groupColor, exclReason } = BW;
const $ = (id) => document.getElementById(id);
const setText = (id, s) => { $(id).textContent = s; };

BW.load().then((D) => {
  // ---------------------------------------------------------------- header
  setText('kick', T('Brightwater Car Wash · Phoenix · caso simulado', 'Brightwater Car Wash · Phoenix · simulated case'));
  setText('title', T('¿Cuánto ganó de verdad el club de lavado ilimitado?', 'What did the Unlimited Wash Club really make?'));
  setText('sub', T('Cada sede con club comparada contra lo que habría vendido sin el club, estimado con las sedes que no lo tienen. Pasá el mouse por cualquier gráfico para ver los números.',
    'Each club site compared with what it would have sold without the club, estimated from the sites that don’t have it. Hover any chart for the numbers.'));
  const att = D.att, st = D.steady;
  $('kpis').innerHTML = [
    [signedK(att['Total revenue ($)'].est), T('ingresos por sede por mes (promedio desde el lanzamiento)', 'revenue per site per month (average since launch)')],
    [signedK(st['Contribution ($)'].est), T('margen por sede por mes desde el mes 3', 'contribution per site per month from month 3')],
    [signedK(D.so_far.after_all, 0), T('ganado hasta nov 2026, neto de software y lanzamiento', 'made by Nov 2026, after software and launch costs')],
  ].map(([v, l]) => `<div class="kpi"><b class="pos">${v}</b><span>${l}</span></div>`).join('');

  const tabs = [['sites', T('Sede por sede', 'Site by site')], ['time', T('Efecto en el tiempo', 'Effect over time')], ['claims', T('Las tres afirmaciones', 'The three claims')], ['calc', T('Calculadora de expansión', 'Rollout calculator')]];
  $('tabs').innerHTML = tabs.map(([id, l], i) => `<button role="tab" data-t="${id}" aria-selected="${i === 0}"><span class="n">0${i + 1}</span>${l}</button>`).join('');
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $('tabs').querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', x === b));
    document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === 'p-' + b.dataset.t));
    if (b.dataset.t === 'time') drawEvent(); if (b.dataset.t === 'sites') drawSite(); if (b.dataset.t === 'claims') { drawDecomp(); drawRobust(); }
  });
  setText('foot', T('Datos simulados con fines de práctica: Brightwater, sus personas y sus números son ficticios.', 'Simulated data for practice: Brightwater, its people and its numbers are fictional.'));

  const seg = (el, opts, cur, on) => {
    el.innerHTML = opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('');
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); on(b.dataset.v); });
  };

  // ---------------------------------------------------------------- 01 site by site
  setText('mapT', T('22 sedes en el área de Phoenix', '22 sites across metro Phoenix'));
  setText('mapH', T('Clic en un punto para ver la sede. Los rombos son locales de Splash Express.', 'Click a dot to open the site. Diamonds are Splash Express locations.'));
  const comps = [['Gilbert', 33.381, -111.754, '2026-06'], ['Glendale', 33.5385, -112.182, '2026-06'], ['Tempe', 33.3775, -111.906, '2026-09'], ['Buckeye', 33.417, -112.584, '2027-02'], ['Mesa', 33.396, -111.6, '2025-03']];
  let site = 'BW-01', metric1 = 'revenue';
  const drawMap = () => {
    const W = 300, H = 230, lats = D.sites.map((s) => s.latitude), lons = D.sites.map((s) => s.longitude);
    const x = scale(-112.62, -111.58, 12, W - 10), y = scale(33.84, 33.22, 10, H - 12);
    let s = '';
    for (const z of [[-112.2, 'WEST'], [-111.98, 'CENTRAL'], [-111.72, 'EAST']]) s += `<text x="${x(z[0])}" y="${H - 2}" text-anchor="middle" style="font-size:9px;letter-spacing:.12em;fill:#bfb5a0">${z[1]}</text>`;
    s += `<text x="${x(-111.95)}" y="12" text-anchor="middle" style="font-size:9px;letter-spacing:.12em;fill:#bfb5a0">NORTH</text>`;
    for (const c of [['Phoenix', 33.45, -112.07], ['Scottsdale', 33.56, -111.86], ['Mesa', 33.44, -111.78], ['Chandler', 33.29, -111.84], ['Glendale', 33.585, -112.2], ['Buckeye', 33.37, -112.5], ['Peoria', 33.74, -112.24], ['Queen Creek', 33.225, -111.72]])
      s += `<text x="${x(c[2])}" y="${y(c[1])}" text-anchor="middle" style="font:italic 9.5px var(--body);fill:#c6bba5">${c[0]}</text>`;
    for (const c of comps) { const cx = x(c[2]), cy = y(c[1]); s += `<path class="comp" data-c="${c[0]}|${c[3]}" d="M${cx},${cy - 6}L${cx + 6},${cy}L${cx},${cy + 6}L${cx - 6},${cy}Z" fill="none" stroke="var(--neg)" stroke-width="1.5"/>`; }
    for (const si of D.sites) {
      const sel = si.site_id === site, flex = si.format === 'Flex';
      s += `<circle data-s="${si.site_id}" cx="${x(si.longitude).toFixed(1)}" cy="${y(si.latitude).toFixed(1)}" r="${sel ? 8 : 6}" fill="${flex ? 'var(--card)' : groupColor(si.group)}" stroke="${sel ? 'var(--ink)' : groupColor(si.group)}" stroke-width="${sel ? 2.5 : flex ? 2.2 : 1}"/>`;
    }
    $('map').innerHTML = svgEl(W, H, s);
  };
  $('mapLeg').innerHTML = [['Wave 1 (May)'], ['Wave 2 (Aug)'], ['No club']].map(([g]) => `<span><i class="sw" style="background:${groupColor(g)};border-radius:50%"></i>${groupLabel(g)}</span>`).join('') +
    `<span><i class="sw" style="background:var(--card);border:2px solid var(--nc);border-radius:50%"></i>${T('Flex (con interiores)', 'Flex (interiors)')}</span>`;
  $('map').addEventListener('click', (e) => { const c = e.target.closest('circle'); if (c) { site = c.dataset.s; $('sitesel').value = site; drawSite(); } });
  $('map').addEventListener('mousemove', (e) => {
    const c = e.target.closest('circle'), d = e.target.closest('.comp');
    if (c) { const si = D.sites.find((q) => q.site_id === c.dataset.s); tip(`<div class="h">${si.site_id} · ${groupLabel(si.group)}</div><b>${esc(si.name)}</b><br>${si.city} · ${si.format}`, e); }
    else if (d) { const [n, m] = d.dataset.c.split('|'); tip(`<div class="h">Splash Express</div><b>${n}</b><br>${T(m > '2026-12' ? 'Anunciado para ' : 'Abrió en ', m > '2026-12' ? 'Announced for ' : 'Opened ')}${mlabel(m, true)}`, e); }
    else tip(null);
  });
  $('map').addEventListener('mouseleave', () => tip(null));
  $('sitesel').innerHTML = D.sites.map((s) => `<option value="${s.site_id}">${s.site_id} · ${esc(s.name)} — ${groupLabel(s.group)}</option>`).join('');
  $('sitesel').addEventListener('change', (e) => { site = e.target.value; drawSite(); });
  seg($('metric1'), [['revenue', T('Ingresos', 'Revenue')], ['contribution', T('Margen', 'Contribution')]], metric1, (v) => { metric1 = v; drawSite(); });

  const drawSite = () => {
    drawMap();
    const si = D.sites.find((s) => s.site_id === site), S = D.series[site];
    const act = S[metric1], cf = S['cf_' + metric1], n = S.months.length, club = si.group !== 'No club';
    const launchIdx = club ? S.months.indexOf(si.group.startsWith('Wave 1') ? '2026-05' : '2026-08') : -1;
    setText('siteT', `${si.site_id} · ${si.name}`);
    setText('siteH', club ? T(`Club desde ${si.group.startsWith('Wave 1') ? '1 may 2026' : '15 ago 2026'} · línea punteada = lo que habría hecho sin el club`, `Club since ${si.group.startsWith('Wave 1') ? '1 May 2026' : '15 Aug 2026'} · dashed = what it would have done without the club`)
      : T('Sede sin club: sirve de comparación. La punteada es el ajuste del modelo.', 'No-club site: used as comparison. Dashed = the model’s fit.'));
    $('leg1').innerHTML = `<span><i style="border-color:${club ? 'var(--club)' : 'var(--ink-2)'}"></i>${T('Real', 'Actual')}</span><span><i class="dash" style="border-color:var(--without)"></i>${club ? T('Sin club (estimado)', 'Without the club (estimated)') : T('Modelo', 'Model')}</span>` +
      (club ? `<span><i class="sw" style="background:var(--club-soft)"></i>${T('Efecto del club', 'Club effect')}</span>` : '') + `<span><i class="sw" style="background:repeating-linear-gradient(45deg,#e6dcc7 0 3px,transparent 3px 6px)"></i>${T('Meses que no se usan para comparar', 'Months not used for comparison')}</span>`;
    const W = Math.max(420, $('chart1').clientWidth || 780), H = Math.round(Math.min(290, W * 0.42)), m = { l: 52, r: 12, t: 10, b: 24 };
    const [lo, hi] = extent([...act, ...cf]);
    const x = scale(0, n - 1, m.l, W - m.r), y = scale(lo * 0.94, hi * 1.03, H - m.b, m.t);
    let s = '<g class="ax">';
    for (const tv of ticks(lo * 0.94, hi * 1.03, 5)) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(tv)}" y2="${y(tv)}"/><text x="${m.l - 6}" y="${y(tv) + 3}" text-anchor="end">${k(tv, 0)}</text>`;
    S.months.forEach((mm, i) => { if (mm.endsWith('-01') || mm.endsWith('-07')) s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${mlabel(mm)}</text>`; });
    s += '</g><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#e9dfca"/></pattern></defs>';
    S.excluded.forEach((r, i) => { if (r) s += `<rect x="${x(i - 0.5)}" y="${m.t}" width="${x(1) - x(0)}" height="${H - m.t - m.b}" fill="url(#hatch)" opacity=".9"/>`; });
    if (club && launchIdx >= 0) {
      const pts = [];
      for (let i = launchIdx; i < n; i++) if (cf[i] != null) pts.push([x(i), y(act[i])]);
      const back = []; for (let i = n - 1; i >= launchIdx; i--) if (cf[i] != null) back.push([x(i), y(cf[i])]);
      if (pts.length) s += `<path d="${pathOf(pts)}L${back.map((p) => p.join(',')).join('L')}Z" fill="var(--club-soft)"/>`;
      s += `<line x1="${x(launchIdx - (si.group.startsWith('Wave 2') ? 0 : 0.5))}" x2="${x(launchIdx - (si.group.startsWith('Wave 2') ? 0 : 0.5))}" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-dasharray="2 3"/>`;
      s += `<text x="${x(launchIdx) - 4}" y="${m.t + 10}" text-anchor="end" style="fill:var(--ink)">${T('lanza el club', 'club launches')}</text>`;
    }
    s += `<path d="${pathOf(cf.map((v, i) => (v == null ? null : [x(i), y(v)])))}" fill="none" stroke="var(--without)" stroke-width="2" stroke-dasharray="5 4"/>`;
    s += `<path d="${pathOf(act.map((v, i) => [x(i), y(v)]))}" fill="none" stroke="${club ? 'var(--club)' : 'var(--ink-2)'}" stroke-width="2.6"/>`;
    s += `<line id="hov" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-width="1" opacity="0"/><circle id="hovc" r="4" fill="${club ? 'var(--club)' : 'var(--ink-2)'}" opacity="0"/>`;
    s += `<rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent" id="hit"/>`;
    $('chart1').innerHTML = svgEl(W, H, s);
    const svg = $('chart1').querySelector('svg');
    $('hit').addEventListener('mousemove', (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const i = Math.max(0, Math.min(n - 1, Math.round(x.inv(p.x))));
      $('hov').setAttribute('x1', x(i)); $('hov').setAttribute('x2', x(i)); $('hov').setAttribute('opacity', .35);
      $('hovc').setAttribute('cx', x(i)); $('hovc').setAttribute('cy', y(act[i])); $('hovc').setAttribute('opacity', 1);
      let h = `<div class="h">${mlabel(S.months[i], true)}</div>` + row(T('Real', 'Actual'), money(act[i]), club ? '#9c8cf0' : '#c9c1ae');
      if (cf[i] != null) h += row(club ? T('Sin club', 'Without club') : T('Modelo', 'Model'), money(cf[i]), '#b49a6c');
      if (cf[i] != null && club && i >= launchIdx) h += row('<b>' + T('Efecto', 'Effect') + '</b>', '<b>' + signedK(act[i] - cf[i]) + '</b>');
      if (S.members[i]) h += row(T('Socios', 'Members'), num(S.members[i])) + row(T('Cuotas netas', 'Net membership'), money(S.membership[i]));
      h += row(T('Lavados sueltos', 'Single washes'), num(S.single_cars[i])); if (S.club_cars[i]) h += row(T('Lavados de socios', 'Member washes'), num(S.club_cars[i]));
      if (S.excluded[i]) h += `<div style="margin-top:4px;color:#f2c98a">⚠ ${esc(exclReason(S.excluded[i]))}</div>`;
      tip(h, e);
    });
    $('hit').addEventListener('mouseleave', () => { tip(null); $('hov').setAttribute('opacity', 0); $('hovc').setAttribute('opacity', 0); });
    // site KPIs
    const post = []; for (let i = 0; i < n; i++) if (club && i >= launchIdx && cf[i] != null) post.push(i);
    const effR = post.map((i) => S.revenue[i] - S.cf_revenue[i]), effC = post.map((i) => S.contribution[i] - S.cf_contribution[i]);
    const avg = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
    const last = n - 1;
    if (club && post.length) {
      $('skpis').innerHTML = [
        [signedK(avg(effR)), T('ingresos por mes desde el lanzamiento', 'revenue per month since launch')],
        [signedK(avg(effC)), T('margen por mes (−US$1,40 por lavado)', 'contribution per month (−$1.40/wash)')],
        [num(S.members[last]), T('socios en noviembre', 'members in November')],
        [num(S.club_cars[last] / S.members[last], 1), T('lavados por socio por mes', 'washes per member per month')],
      ].map(([v, l]) => `<div class="skpi"><b class="${v.startsWith('−') ? 'neg' : ''}">${v}</b><span>${l}</span></div>`).join('');
    } else if (club) {
      $('skpis').innerHTML = [[num(S.members[last]), T('socios en noviembre', 'members in November')], [num(S.club_cars[last] / S.members[last], 1), T('lavados por socio por mes', 'washes per member per month')]].map(([v, l]) => `<div class="skpi"><b>${v}</b><span>${l}</span></div>`).join('');
    } else {
      const fitErr = avg(S.months.map((mm, i) => (cf[i] != null ? Math.abs(act[i] / cf[i] - 1) : null)).filter((v) => v != null)) * 100;
      $('skpis').innerHTML = [[money(avg(S[metric1].slice(-12))), T('promedio mensual (últimos 12 meses)', 'monthly average (last 12 months)')], [num(fitErr, 1) + '%', T('error medio del modelo en esta sede', 'model’s average miss at this site')], [si.format, T('formato', 'format')], [si.zone, T('zona', 'zone')]]
        .map(([v, l]) => `<div class="skpi"><b>${v}</b><span>${l}</span></div>`).join('');
    }
    const notes = {
      'BW-14': T('Ahwatukee tuvo media entrada cerrada por obras en Ray Rd de junio 2025 a abril 2026. Su “antes” está roto, por eso el +62% que mostraba el dueño no es del club.', 'Ahwatukee had half its entrance coned off by the Ray Rd works from June 2025 to April 2026. Its “before” is broken, which is why the owner’s +62% isn’t the club.'),
      'BW-21': T('Tempe Baseline lanzó el club el 15 ago y Splash Express abrió a 1 km el 4 sep: no se pueden separar. Juntos, queda US$10-18k por mes debajo de lo esperado.', 'Tempe Baseline launched the club on 15 Aug and Splash Express opened 1 km away on 4 Sep: they can’t be separated. Combined, it’s $10-18k a month below expectation.'),
      'BW-03': T('Splash Express abrió al lado en junio 2026: desde ahí no sirve como comparación (bajaría el “sin club” e inflaría el efecto).', 'Splash Express opened next door in June 2026: from then on it can’t be a comparison (it would drag the baseline down and inflate the effect).'),
      'BW-09': T('Splash Express abrió al lado en junio 2026: desde ahí no sirve como comparación.', 'Splash Express opened next door in June 2026: from then on it can’t be a comparison.'),
      'BW-11': T('Cerrada del 9 feb al 22 mar 2026 por la reconstrucción del túnel: esos ceros no son demanda.', 'Closed 9 Feb – 22 Mar 2026 for a tunnel rebuild: those zeros aren’t demand.'),
      'BW-19': T('En septiembre 2026 una actualización del POS guardó los ingresos en centavos (100x). Corregido.', 'In September 2026 a POS update stored revenue in cents (100x). Fixed.'),
      'BW-22': T('Splash Express anunció un local al lado para febrero 2027: hay que tenerlo en cuenta en la expansión.', 'Splash Express has announced a site next door for February 2027: keep it in mind for the rollout.'),
    };
    $('snote').hidden = !notes[site]; $('snote').textContent = notes[site] || '';
  };
  drawSite();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const on = document.querySelector('.pane.on').id; if (on === 'p-sites') drawSite(); if (on === 'p-time') drawEvent(); if (on === 'p-claims') { drawDecomp(); drawRobust(); } }, 150); });

  // ---------------------------------------------------------------- 02 effect over time
  setText('evT', T('Efecto del club por sede y por mes, antes y después del lanzamiento', 'Club effect per site per month, before and after launch'));
  setText('evH', T('Promedio de las sedes con club · banda = rango del 95% (bootstrap por sede)', 'Average over club sites · band = 95% range (site bootstrap)'));
  let metric2 = 'revenue';
  seg($('metric2'), [['revenue', T('Ingresos', 'Revenue')], ['contribution', T('Margen', 'Contribution')]], metric2, (v) => { metric2 = v; drawEvent(); });
  const pre = (() => { // pre-launch average miss of club sites, by months before launch
    const out = {}; for (const si of D.sites) { if (si.group === 'No club') continue; const S = D.series[si.site_id]; const L = S.months.indexOf(si.group.startsWith('Wave 1') ? '2026-05' : '2026-08');
      S.months.forEach((mm, i) => { const r = i - L; if (r < 0 && r >= -8 && S.cf_revenue[i] != null) { (out[r] = out[r] || { revenue: [], contribution: [] }); out[r].revenue.push(S.revenue[i] - S.cf_revenue[i]); out[r].contribution.push(S.contribution[i] - S.cf_contribution[i]); } }); }
    return out; })();
  const drawEvent = () => {
    const E = D.event, key = metric2, lo = E[key === 'revenue' ? 'rev_lo' : 'con_lo'], hi = E[key === 'revenue' ? 'rev_hi' : 'con_hi'];
    const rel = [...Object.keys(pre).map(Number).sort((a, b) => a - b), ...E.rel];
    const val = rel.map((r) => (r < 0 ? pre[r][key].reduce((a, b) => a + b, 0) / pre[r][key].length : E[key][E.rel.indexOf(r)]));
    const W = Math.max(420, $('chart2').clientWidth || 720), H = 300, m = { l: 52, r: 12, t: 12, b: 34 };
    const x = scale(rel[0] - 0.5, rel.at(-1) + 0.5, m.l, W - m.r), y = scale(-14000, 36000, H - m.b, m.t);
    let s = '<g class="ax">';
    for (const tv of ticks(-14000, 36000, 5)) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(tv)}" y2="${y(tv)}"/><text x="${m.l - 6}" y="${y(tv) + 3}" text-anchor="end">${k(tv, 0)}</text>`;
    rel.forEach((r) => (s += `<text x="${x(r)}" y="${H - 18}" text-anchor="middle">${r}</text>`));
    s += `<text x="${(m.l + W) / 2}" y="${H - 3}" text-anchor="middle">${T('meses desde el lanzamiento', 'months since launch')}</text></g>`;
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1"/>`;
    s += `<rect x="${x(-0.5)}" y="${m.t}" width="${x(rel.at(-1) + 0.5) - x(-0.5)}" height="${H - m.t - m.b}" fill="var(--club-soft)" opacity=".45"/>`;
    const band = E.rel.map((r, i) => [x(r), y(hi[i])]).concat(E.rel.map((r, i) => [x(r), y(lo[i])]).reverse());
    s += `<path d="${pathOf(band)}Z" fill="var(--club)" opacity=".16"/>`;
    s += `<path d="${pathOf(rel.map((r, i) => [x(r), y(val[i])]))}" fill="none" stroke="var(--club)" stroke-width="2.4"/>`;
    rel.forEach((r, i) => (s += `<circle data-i="${i}" cx="${x(r)}" cy="${y(val[i])}" r="${r < 0 ? 4 : 5.5}" fill="${r < 0 ? 'var(--card)' : 'var(--club)'}" stroke="var(--club)" stroke-width="2" style="cursor:pointer"/>`));
    s += `<text x="${x(-4)}" y="${m.t + 14}" text-anchor="middle" style="fill:var(--ink-2)">${T('antes: ≈ 0 (como debe ser)', 'before: ≈ 0 (as it should be)')}</text>`;
    $('chart2').innerHTML = svgEl(W, H, s);
    $('chart2').onmousemove = (e) => {
      const c = e.target.closest('circle'); if (!c) return tip(null);
      const i = +c.dataset.i, r = rel[i];
      let h = `<div class="h">${r < 0 ? T(`${-r} meses antes`, `${-r} months before`) : T(`mes ${r} desde el lanzamiento`, `month ${r} since launch`)}</div>` + row(key === 'revenue' ? T('Efecto en ingresos', 'Revenue effect') : T('Efecto en margen', 'Contribution effect'), '<b>' + signedK(val[i]) + '</b>');
      if (r >= 0) { const j = E.rel.indexOf(r); h += row(T('Rango 95%', '95% range'), `${signedK(lo[j])} … ${signedK(hi[j])}`) + row(T('Sedes promediadas', 'Sites averaged'), E.n[j]); }
      const why = { 0: T('Primer mes a US$1 (promo) y los socios dejan de comprar lavados sueltos.', 'First month at $1 (promo) and members stop buying single washes.'), 1: T('Los socios pasan a precio completo.', 'Members move to full price.'), 4: T('Solo ola 1 (7 sedes). Septiembre fue un mes fuerte.', 'Wave 1 only (7 sites). September was a strong month.') }[r];
      if (why) h += `<div style="margin-top:4px;color:#cfc7b5">${why}</div>`;
      tip(h, e);
    };
    $('chart2').onmouseleave = () => tip(null);
    $('evNote').innerHTML = T(`<b>Lectura:</b> antes del lanzamiento la diferencia es cero; el mes del lanzamiento cae (promo a US$1); después sube hasta <b>${signedK(D.steady['Total revenue ($)'].est)}</b> de ingresos y <b>${signedK(D.steady['Contribution ($)'].est)}</b> de margen por mes desde el mes 3.`,
      `<b>Reading it:</b> zero before launch; the launch month dips ($1 promo); then it climbs to <b>${signedK(D.steady['Total revenue ($)'].est)}</b> revenue and <b>${signedK(D.steady['Contribution ($)'].est)}</b> contribution per month from month 3.`);
  };
  drawEvent();

  // bridge (month 3+)
  setText('brT', T('De dónde sale la plata (una sede, un mes, mes 3+)', 'Where the money comes from (one site, one month, month 3+)'));
  setText('brH', T('Los encargados tienen razón en que se pierden lavados sueltos; las cuotas más que lo compensan.', 'Managers are right that single washes are lost; the fees more than make up for it.'));
  const B = D.bridge;
  const steps = [
    [T('Lavados sueltos perdidos', 'Lost single washes'), B['lost single-wash revenue $'], `${num(-B['single washes lost (cars)'])} ${T('autos', 'cars')}`],
    [T('Cuotas de socios', 'Membership fees'), B['membership revenue $'], `${num(B['member washes (cars)'])} ${T('lavados de socios', 'member washes')}`],
    [T('Costo de lavados extra', 'Cost of extra washes'), B['extra wash cost $'], `${num(B['net extra cars (cars)'] ?? B['net extra cars'])} × US$1,40`],
    [T('Software', 'Software'), B['software $'], T('US$450 por mes', '$450 a month')],
  ];
  const drawBridge = () => {
    const W = 380, H = 190, m = { l: 8, r: 8, t: 14, b: 44 }, n = steps.length + 1, bw = (W - m.l - m.r) / n;
    const y = scale(-40000, 60000, H - m.b, m.t); let run = 0, s = `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)"/>`;
    steps.forEach(([l, v, d], i) => {
      const a = run, b = run + v; run = b;
      s += `<rect data-i="${i}" x="${m.l + i * bw + 6}" y="${y(Math.max(a, b))}" width="${bw - 12}" height="${Math.abs(y(a) - y(b))}" rx="3" fill="${v < 0 ? 'var(--neg)' : 'var(--club)'}" opacity=".85"/>`;
      s += `<text x="${m.l + i * bw + bw / 2}" y="${y(Math.max(a, b)) - 4}" text-anchor="middle" style="fill:var(--ink)">${signedK(v, 0)}</text>`;
      s += `<foreignObject x="${m.l + i * bw}" y="${H - m.b + 4}" width="${bw}" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:11px/1.2 var(--body);color:var(--ink-2);text-align:center">${l}</div></foreignObject>`;
    });
    const i = steps.length;
    s += `<rect data-i="net" x="${m.l + i * bw + 6}" y="${y(run)}" width="${bw - 12}" height="${y(0) - y(run)}" rx="3" fill="var(--pos)"/>`;
    s += `<text x="${m.l + i * bw + bw / 2}" y="${y(run) - 4}" text-anchor="middle" style="fill:var(--pos);font-weight:600">${signedK(run, 1)}</text>`;
    s += `<foreignObject x="${m.l + i * bw}" y="${H - m.b + 4}" width="${bw}" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 11px/1.2 var(--body);color:var(--ink);text-align:center">${T('Margen neto', 'Net contribution')}</div></foreignObject>`;
    $('bridge').innerHTML = svgEl(W, H, s);
    $('bridge').onmousemove = (e) => { const r = e.target.closest('rect'); if (!r) return tip(null); const i = r.dataset.i;
      if (i === 'net') tip(`<div class="h">${T('Resultado', 'Result')}</div>${row(T('Margen extra por sede por mes', 'Extra contribution per site per month'), '<b>' + money(run) + '</b>')}`, e);
      else { const [l, v, d] = steps[+i]; tip(`<div class="h">${l}</div>${row(T('Por sede por mes', 'Per site per month'), money(v))}<div style="color:#cfc7b5">${d}</div>`, e); } };
    $('bridge').onmouseleave = () => tip(null);
  };
  drawBridge();
  setText('pbT', T('Cuándo se recupera la inversión', 'When the launch cost is paid back'));
  setText('pbH', T('Margen acumulado por sede, neto de software, menos los US$6.000 del lanzamiento', 'Cumulative contribution per site, after software, minus the $6,000 launch'));
  (() => {
    const P = D.payback, W = 380, H = 130, m = { l: 46, r: 8, t: 8, b: 20 };
    const x = scale(-0.5, P.rel.length - 0.5, m.l, W - m.r), [lo, hi] = extent([...P.cum, 0]), y = scale(lo * 1.1, hi * 1.1, H - m.b, m.t);
    let s = '<g class="ax">'; for (const tv of ticks(lo * 1.1, hi * 1.1, 3)) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(tv)}" y2="${y(tv)}"/><text x="${m.l - 5}" y="${y(tv) + 3}" text-anchor="end">${k(tv, 0)}</text>`;
    P.rel.forEach((r) => (s += `<text x="${x(r)}" y="${H - 5}" text-anchor="middle">${T('m', 'm')}${r}</text>`)); s += '</g>';
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)"/>`;
    P.rel.forEach((r, i) => (s += `<rect data-i="${i}" x="${x(r) - 13}" y="${y(Math.max(0, P.cum[i]))}" width="26" height="${Math.abs(y(P.cum[i]) - y(0))}" rx="3" fill="${P.cum[i] < 0 ? 'var(--neg)' : 'var(--pos)'}" opacity=".85"/>`));
    $('payback').innerHTML = svgEl(W, H, s);
    $('payback').onmousemove = (e) => { const r = e.target.closest('rect'); if (!r) return tip(null); const i = +r.dataset.i;
      tip(`<div class="h">${T('Fin del mes', 'End of month')} ${P.rel[i]}</div>${row(T('Margen neto ese mes', 'Net contribution that month'), signedK(P.net[i]))}${row(T('Acumulado − lanzamiento', 'Cumulative − launch'), '<b>' + signedK(P.cum[i]) + '</b>')}`, e); };
    $('payback').onmouseleave = () => tip(null);
  })();

  let drawDecomp = () => {}, drawRobust = () => {};
  // ---------------------------------------------------------------- 03 claims
  const dc = D.decomp;
  const claims = [
    { who: T('Hank, el dueño', 'Hank, the owner'), q: T('Las sedes con club subieron 21% contra el verano pasado.', 'Club sites are up 21% on last summer.'), chip: ['half', T('Número correcto, comparación equivocada', 'Right number, wrong comparison')],
      p: T('Mezcla el club con todo lo demás que pasó en un año: la suba de precios, el crecimiento de la cadena y Ahwatukee recuperándose de las obras (+62% sola).', 'It mixes the club with everything else in a year: the price rise, chain growth and Ahwatukee bouncing back from road works (+62% on its own).'),
      bars: [[T('Afirmado', 'Claimed'), dc.hank, 'var(--nc)'], [T('Del club', 'The club'), dc.club, 'var(--club)']] },
    { who: T('Encargados de sede', 'Site managers'), q: T('Bajaron los lavados sueltos: el club se come las ventas.', 'Single washes are down: the club eats our sales.'), chip: ['ok', T('Cierto, pero es la mitad', 'True, but only half the story')],
      p: T(`Los sueltos bajaron 6,4% (−9% contra lo esperado). Pero por cada lavado suelto perdido hay ~3,5 lavados de socios, y las cuotas (${k(D.bridge['membership revenue $'], 0)}) superan lo perdido (${k(-D.bridge['lost single-wash revenue $'], 0)}).`, `Singles fell 6.4% (−9% vs expected). But for every single wash lost there are ~3.5 member washes, and fees (${k(D.bridge['membership revenue $'], 0)}) beat what’s lost (${k(-D.bridge['lost single-wash revenue $'], 0)}).`),
      bars: [[T('Sueltos', 'Singles'), D.att['Single-wash cars'].pct, 'var(--neg)'], [T('Autos totales', 'All cars'), D.att['Cars washed'].pct, 'var(--club)']] },
    { who: T('Finanzas', 'Finance'), q: T('El club sumó 16 puntos de crecimiento contra las otras sedes.', 'The club added 16 points of growth vs the other sites.'), chip: ['half', T('Buena idea, datos contaminados', 'Right idea, contaminated inputs')],
      p: T('Comparar contra las sedes sin club es lo correcto, pero incluye las obras de Ahwatukee y dos sedes de comparación golpeadas por Splash Express. Sin eso: ~8 puntos.', 'Comparing with no-club sites is right, but it includes Ahwatukee’s road works and two comparison sites hit by Splash Express. Without them: ~8 points.'),
      bars: [[T('Afirmado', 'Claimed'), dc.finance, 'var(--nc)'], [T('Corregido', 'Corrected'), dc.club, 'var(--club)']] },
  ];
  $('claims').innerHTML = claims.map((c) => {
    const mx = Math.max(...c.bars.map((b) => Math.abs(b[1])), 25);
    return `<div class="card claim"><div class="who">${c.who}</div><q>${c.q}</q><span class="chip ${c.chip[0]}">${c.chip[1]}</span><p>${c.p}</p>` +
      c.bars.map(([l, v, col]) => `<div class="vs"><span>${l}</span><span class="tr"><i style="width:${(Math.abs(v) / mx) * 100}%;background:${col}"></i></span><span class="v">${pct(v)}</span></div>`).join('') + '</div>';
  }).join('');
  setText('dcT', T('El +21% de Hank, desarmado', 'Hank’s +21%, taken apart'));
  setText('dcH', T('7 sedes de mayo, jun–oct 2026 contra jun–oct 2025, ingresos totales', '7 May sites, Jun–Oct 2026 vs Jun–Oct 2025, total revenue'));
  drawDecomp = () => {
    const parts = [[T('Toda la cadena', 'Whole chain'), dc.chain, 'var(--nc)', T('Suba de US$1, crecimiento y clima: lo que crecieron las 8 sedes sin club que no tuvieron problemas.', '$1 price rise, growth and weather: what the 8 clean no-club sites grew.')],
      [T('Rebote de Ahwatukee', 'Ahwatukee bounce'), dc.ahwatukee, 'var(--sun)', T('Una sola sede con obras en 2025 que reabrió justo antes del club.', 'One site with road works in 2025 that reopened just before the club.')],
      [T('El club', 'The club'), dc.club, 'var(--club)', T('Lo que queda: el efecto real, consistente con el modelo completo.', 'What’s left: the real effect, consistent with the full model.')]];
    const W = Math.max(400, $('decomp').clientWidth || 520), H = 120, x = scale(0, 22, 10, W - 10); let s = '', run = 0;
    parts.forEach(([l, v, col], i) => { s += `<rect data-i="${i}" x="${x(run)}" y="34" width="${x(run + v) - x(run)}" height="38" fill="${col}" rx="4"/><text x="${(x(run) + x(run + v)) / 2}" y="58" text-anchor="middle" style="fill:#fff;font-size:12px;font-weight:600">${pct(v)}</text><text x="${(x(run) + x(run + v)) / 2}" y="88" text-anchor="middle" style="fill:var(--ink-2)">${l}</text>`; run += v; });
    s += `<text x="${x(run)}" y="26" text-anchor="end" style="fill:var(--ink);font-size:12px">= ${pct(dc.hank)} ${T('(lo que vio Hank)', '(what Hank saw)')}</text>`;
    $('decomp').innerHTML = svgEl(W, H, s);
    $('decomp').onmousemove = (e) => { const r = e.target.closest('rect'); if (!r) return tip(null); const [l, v, , d] = parts[+r.dataset.i]; tip(`<div class="h">${l}</div>${row(T('Puntos', 'Points'), pct(v))}<div style="color:#cfc7b5">${d}</div>`, e); };
    $('decomp').onmouseleave = () => tip(null);
  };
  drawDecomp();
  setText('rbT', T('¿Qué tan firme es el número?', 'How solid is the number?'));
  setText('rbH', T('Efecto en ingresos por sede por mes, cambiando una decisión a la vez', 'Revenue effect per site per month, changing one choice at a time'));
  drawRobust = () => {
    const names = { 'Main estimate': T('Estimación principal', 'Main estimate'), 'No exclusions at all': T('Sin excluir nada', 'No exclusions at all'), 'Keep BW-14 road-works months': T('Dejar las obras de BW-14', 'Keep BW-14 road works'),
      'Keep BW-03 & BW-09 after Splash': T('Dejar sedes golpeadas por Splash', 'Keep Splash-hit sites'), 'Express-only comparison (drop 4 flex)': T('Comparar solo con express', 'Express-only comparison'),
      'Wave 1 only (drop wave 2 sites)': T('Solo ola 1', 'Wave 1 only'), 'Data up to Oct 2026 only': T('Datos hasta octubre', 'Data up to October'), 'Dollars instead of logs (additive model)': T('Modelo en dólares (no en %)', 'Dollars, not percent') };
    const R = D.robustness, W = Math.max(400, $('robust').clientWidth || 520), H = 22 * R.length + 34, x = scale(0, 24000, 190, W - 50); let s = '<g class="ax">';
    for (const tv of (W < 600 ? [0, 10000, 20000] : [0, 5000, 10000, 15000, 20000])) s += `<line x1="${x(tv)}" x2="${x(tv)}" y1="6" y2="${H - 22}"/><text x="${x(tv)}" y="${H - 8}" text-anchor="middle">${k(tv, 0)}</text>`;
    s += '</g>';
    s += `<rect x="${x(D.att['Total revenue ($)'].lo)}" y="4" width="${x(D.att['Total revenue ($)'].hi) - x(D.att['Total revenue ($)'].lo)}" height="${H - 26}" fill="var(--club-soft)"/>`;
    R.forEach((r, i) => { const v = r['revenue $/site-month'], bad = /exclusions|BW-14|Splash/.test(r.variant), y0 = 16 + i * 22;
      s += `<text x="182" y="${y0 + 4}" text-anchor="end" style="fill:var(--ink-2);font-family:var(--body);font-size:11.5px">${names[r.variant] || r.variant}</text><circle data-i="${i}" cx="${x(v)}" cy="${y0}" r="6" fill="${i === 0 ? 'var(--club)' : bad ? 'var(--sun)' : 'var(--card)'}" stroke="${bad ? 'var(--sun)' : 'var(--club)'}" stroke-width="2"/><text x="${x(v) + 10}" y="${y0 + 4}" style="fill:var(--ink)">${k(v)}</text>`; });
    $('robust').innerHTML = svgEl(W, H, s) + `<div class="legend" style="margin-top:4px"><span><i class="sw" style="background:var(--club-soft)"></i>${T('rango 95% de la estimación principal', '95% range of the main estimate')}</span><span><i class="sw" style="background:var(--sun);border-radius:50%"></i>${T('usa comparaciones contaminadas', 'uses contaminated comparisons')}</span></div>`;
    $('robust').onmousemove = (e) => { const c = e.target.closest('circle'); if (!c) return tip(null); const r = R[+c.dataset.i];
      tip(`<div class="h">${names[r.variant] || r.variant}</div>${row(T('Ingresos', 'Revenue'), money(r['revenue $/site-month']))}${row(T('Margen', 'Contribution'), money(r['contribution $/site-month']))}`, e); };
    $('robust').onmouseleave = () => tip(null);
  };
  drawRobust();

  // ---------------------------------------------------------------- 04 rollout calculator
  const RI = D.rollout_in, info = Object.fromEntries(D.sites.map((s) => [s.site_id, s]));
  const state = { flex: 50, scen: 'central', start: 1, stagger: true };
  $('ctl').innerHTML = `
    <div class="total"><span id="totL"></span><b id="tot"></b><span id="totS"></span></div>
    <div><label>${T('Efecto en sedes flex', 'Effect at flex sites')} <span id="flexV"></span></label><input type="range" id="flex" min="0" max="100" step="10" value="50">
      <div class="small">${T('% del efecto medido en sedes express. Ninguna sede flex tuvo el club todavía: es el gran desconocido.', '% of the effect measured at express sites. No flex site has had the club yet: it’s the big unknown.')}</div></div>
    <div><label>${T('Escenario', 'Scenario')}</label><div class="seg" id="scen"></div>
      <div class="small">${T('Bajo y alto = extremos del rango del 95% del efecto estable.', 'Low and high = ends of the 95% range of the steady effect.')}</div></div>
    <div><label>${T('Mes de lanzamiento (2027)', 'Launch month (2027)')}</label><select id="start">${BW.MES.slice(0, 6).map((mm, i) => `<option value="${i + 1}">${mm} 2027</option>`).join('')}</select></div>
    <label class="toggle"><input type="checkbox" id="stag" checked><span>${T('Escalonar flex: BW-04 y BW-06 cuatro meses después (sirven de comparación)', 'Stagger flex: BW-04 and BW-06 four months later (they act as the comparison)')}</span></label>`;
  seg($('scen'), [['low', T('Bajo', 'Low')], ['central', T('Central', 'Central')], ['high', T('Alto', 'High')]], 'central', (v) => { state.scen = v; drawCalc(); });
  $('flex').addEventListener('input', (e) => { state.flex = +e.target.value; drawCalc(); });
  $('start').addEventListener('change', (e) => { state.start = +e.target.value; drawCalc(); });
  $('stag').addEventListener('change', (e) => { state.stagger = e.target.checked; drawCalc(); });
  setText('cT', T('Margen neto del primer año, por sede', 'First-year net contribution, by site'));
  setText('cH', T('Base = cada sede en 2026 mes a mes · efecto medido por mes desde el lanzamiento · menos US$6.000 y US$450/mes', 'Baseline = each site’s own 2026 months · measured effect by month since launch · minus $6,000 and $450/month'));
  const drawCalc = () => {
    setText('flexV', state.flex + '%');
    const sc = state.scen === 'low' ? RI.lo_ratio : state.scen === 'high' ? RI.hi_ratio : 1;
    const rows = Object.entries(RI.base).map(([sid, base]) => {
      const flex = info[sid].format === 'Flex', late = state.stagger && (sid === 'BW-04' || sid === 'BW-06');
      const start = state.start + (late ? 4 : 0), mult = sc * (flex ? state.flex / 100 : 1);
      let gain = 0, cum = -6000, pay = null; const monthly = [];
      for (let i = 0; i < 12; i++) { const cal = ((start - 1 + i) % 12); const g = base[cal] * RI.profile[i] * mult; gain += g; monthly.push(g); cum += g - 450; if (pay == null && cum >= 0) pay = i; }
      const net = gain - 6000 - 12 * 450, breakeven = 11400 / base.reduce((a, b) => a + b, 0) * 100;
      return { sid, name: info[sid].name, flex, late, start, gain, net, pay, breakeven };
    }).sort((a, b) => b.net - a.net);
    const total = rows.reduce((a, r) => a + r.net, 0), ex = rows.filter((r) => !r.flex).reduce((a, r) => a + r.net, 0);
    setText('totL', T('Las 10 sedes, primer año', 'All 10 sites, first year')); setText('tot', signedK(total, 0));
    setText('totS', T(`express ${signedK(ex, 0)} · flex ${signedK(total - ex, 0)}`, `express ${signedK(ex, 0)} · flex ${signedK(total - ex, 0)}`));
    const mx = Math.max(...rows.map((r) => Math.abs(r.net)), 20000), mn = Math.min(0, ...rows.map((r) => r.net));
    const x = (v) => ((v - mn) / (mx - mn)) * 100;
    $('cbars').innerHTML = rows.map((r, i) => `<div class="cb" data-i="${i}"><span class="nm">${esc(r.name)}<small>${r.flex ? 'FLEX' : 'EXPRESS'}${r.late ? ' · +4m' : ''}</small></span>
      <span class="tr"><span class="zero" style="left:${x(0)}%"></span><i style="left:${x(Math.min(0, r.net))}%;width:${Math.abs(x(r.net) - x(0))}%;background:${r.net < 0 ? 'var(--neg)' : r.flex ? 'var(--club-2)' : 'var(--club)'}"></i></span>
      <span class="v ${r.net < 0 ? 'neg' : ''}">${signedK(r.net, 0)}</span></div>`).join('');
    $('cbars').onmousemove = (e) => { const el = e.target.closest('.cb'); if (!el) return tip(null); const r = rows[+el.dataset.i];
      tip(`<div class="h">${r.sid} · ${r.flex ? 'Flex' : 'Express'}</div><b>${esc(r.name)}</b>${row(T('Lanza', 'Launches'), BW.MES[(r.start - 1) % 12] + ' 2027')}${row(T('Margen extra 12 meses', 'Extra contribution, 12 months'), money(r.gain))}${row(T('Lanzamiento', 'Launch'), money(-6000))}${row(T('Software 12 × US$450', 'Software 12 × $450'), money(-5400))}${row('<b>' + T('Neto', 'Net') + '</b>', '<b>' + money(r.net) + '</b>')}${row(T('Se paga en', 'Pays back in'), r.pay == null ? T('no en el año', 'not within the year') : T(`mes ${r.pay}`, `month ${r.pay}`))}${row(T('Punto de equilibrio', 'Break-even lift'), num(r.breakeven, 1) + '%')}`, e); };
    $('cbars').onmouseleave = () => tip(null);
    setText('cfoot', T('Las sedes flex solo venden túnel en estos datos (el club no incluye interiores). El efecto en enero (temporada alta) puede diferir del medido en mayo y agosto. Splash Express abre al lado de Buckeye en feb 2027.',
      'Flex sites only show tunnel sales in this data (the club doesn’t cover interiors). A January launch (busy season) may differ from the May and August launches measured. Splash Express opens next to Buckeye in Feb 2027.'));
  };
  drawCalc();
});
