// Fernhill case study: every step of the segmentation project, with interactive figures.
(async function () {
  const { lang, KEYS, SEG, LATIN, FAM, MONTHS, MONTHS_LONG, color, nf, pct, usd, usdk, esc, T, bindTip, s, h, scale } = FH;
  const D = await FH.data();
  const bySeg = Object.fromEntries(D.segments.map((g) => [g.key, g]));
  const E = lang === 'en';
  const tx = (en, es) => (E ? en : es);

  // ---------------------------------------------------------------- nav + hero
  const SECTIONS = [
    ['brief', tx('Brief', 'El pedido')], ['clean', tx('Cleaning', 'Limpieza')], ['features', tx('Features', 'Variables')],
    ['segments', tx('Segments', 'Segmentos')], ['lost', tx('Lost or seasonal?', '¿Perdidos o estacionales?')],
    ['cat26', tx('2026 catalog', 'Catálogo 2026')], ['cat27', tx('2027 list', 'Lista 2027')], ['email', 'Email'], ['rules', tx('Keeping it alive', 'Mantenerlo vivo')],
  ];
  const tabs = document.getElementById('tabs');
  SECTIONS.forEach(([id, name]) => tabs.appendChild(h('a', { href: '#' + id, 'data-id': id }, esc(name))));
  document.getElementById('home').href = E ? '/en/projects/segmentos-vivero/' : '/proyectos/segmentos-vivero/';
  document.getElementById('home').textContent = tx('← back to the project', '← volver al proyecto');
  const lk = document.getElementById('lang'); lk.href = '?lang=' + (E ? 'es' : 'en'); lk.textContent = E ? 'ES' : 'EN';
  document.title = tx('Fernhill · customer segmentation case study', 'Fernhill · caso de segmentación de clientes');

  document.getElementById('hero').innerHTML = `
    <div class="kick">${tx('Case study · simulated client · garden centers', 'Caso completo · cliente simulado · viveros')}</div>
    <h1>${tx('Seven kinds of gardener, and <em>who we have really lost</em>', 'Siete tipos de jardinero, y <em>a quién perdimos de verdad</em>')}</h1>
    <p class="lede">${tx('Fernhill Garden & Home runs three garden centers around Columbus, Ohio, with about 5,500 loyalty members. Everyone got the same email every two weeks, and the spring catalog went to the top spenders. I cleaned three years of point-of-sale data, found the customer groups behind the sales, separated seasonal shoppers from lost ones, checked honestly whether last year\'s catalog worked, and picked who should get this year\'s.',
      'Fernhill Garden & Home tiene tres viveros en Columbus, Ohio, y unos 5.500 socios en su club de fidelidad. Todos recibían el mismo mail cada dos semanas y el catálogo de primavera iba a los que más gastaban. Limpié tres años de datos de caja, encontré los grupos de clientes detrás de las ventas, separé a los estacionales de los perdidos, revisé con honestidad si el catálogo del año pasado funcionó y elegí a quién mandarle el de este año.')}</p>
    <div class="kpis">
      <div class="card kpi" style="--c:var(--leaf)"><b>${nf(D.customers)}</b><span>${tx('real customers, from 137k receipts in two POS formats, 259 lost cards merged', 'clientes reales, de 137 mil tickets en dos formatos de caja, con 259 tarjetas perdidas unidas')}</span></div>
      <div class="card kpi" style="--c:var(--houseplant)"><b>7</b><span>${tx('segments, stable on resampling; 7 paper rules match the model for ' + pct(D.rules.agree), 'segmentos, estables al remuestrear; 7 reglas en papel coinciden con el modelo en el ' + pct(D.rules.agree))}</span></div>
      <div class="card kpi" style="--c:var(--holiday)"><b>484 / 1.465</b><span>${tx('“inactive” members who are only between seasons (most are Christmas-tree families)', 'socios “inactivos” que solo están entre temporadas (casi todos, familias del arbolito)')}</span></div>
      <div class="card kpi" style="--c:var(--clay)"><b>1.500 + 300</b><span>${tx('catalogs aimed at outdoor gardeners, with a random holdout to measure what they really add', 'catálogos para jardineros de exterior, con un grupo de control al azar para medir lo que suman')}</span></div>
    </div>`.replace(/484 \/ 1\.465/, E ? '484 / 1,465' : '484 / 1.465').replace(/1\.500 \+ 300/, E ? '1,500 + 300' : '1.500 + 300');

  const main = document.getElementById('main');
  const sec = (id, n, title, html) => { const e = h('section', { id }, `<div class="sh"><span class="n">${n}</span><h2>${title}</h2></div>${html}`); main.appendChild(e); return e; };

  // ---------------------------------------------------------------- 01 brief
  sec('brief', '01', tx('What the client asked', 'Qué pidió el cliente'), `
    <blockquote class="quote">${tx('“I see completely different people at the registers: landscapers loading pallets of mulch at 7 am, young people who only buy houseplants, families who come once a year for a Christmas tree, people who show up in April with a plan for the whole backyard and then vanish.”',
      '“En las cajas veo gente completamente distinta: paisajistas cargando pallets de mulch a las 7 de la mañana, jóvenes que solo compran plantas de interior, familias que vienen una vez al año por el arbolito, gente que aparece en abril con un plan para todo el patio y después desaparece.”')}<cite>Nadia Kowalski, ${tx('Marketing & Loyalty Manager (fictional)', 'gerente de marketing y fidelización (ficticia)')}</cite></blockquote>
    <div class="prose"><p>${tx('Two arguments to settle with the owner, Gus: he said the 2026 spring catalog “clearly worked” because recipients spent far more, and he wanted a win-back coupon for the ~1,500 members the POS calls inactive. And a budget for only <b>1,500 printed catalogs</b> at $2.40 each.', 'Dos discusiones para resolver con el dueño, Gus: él decía que el catálogo de primavera 2026 “claramente funcionó” porque quienes lo recibieron gastaron mucho más, y quería un cupón para los ~1.500 socios que la caja marca como inactivos. Y presupuesto para solo <b>1.500 catálogos impresos</b> a US$2,40 cada uno.')}</p>
    <ol class="asks">${(E ? ['One clean table, one row per real customer', '4 to 8 segments that make sense to people who sell plants', 'How many “inactive” members are really gone', 'Whether the 2026 catalog worked, and how to know next year', 'A list of 1,500 members for the 2027 catalog', 'An email plan per segment', 'Rules a person can follow, and a one-page summary for the owner']
      : ['Una tabla limpia, una fila por cliente real', 'Entre 4 y 8 segmentos que tengan sentido para gente que vende plantas', 'Cuántos “inactivos” se perdieron de verdad', 'Si el catálogo 2026 funcionó, y cómo saberlo el año que viene', 'Una lista de 1.500 socios para el catálogo 2027', 'Un plan de mails por segmento', 'Reglas que una persona pueda seguir, y un resumen de una página para el dueño']).map((x) => `<li>${x}</li>`).join('')}</ol></div>`);

  // ---------------------------------------------------------------- 02 cleaning
  const ledger = E ? [
    ['Receipts from the old POS (before 1 Mar 2025) reformatted: dates, $ totals, card numbers', 47601],
    ['Duplicate receipts from overlapping monthly exports, dropped', 1808],
    ['Receipts on the store\'s own card (FH-000000, written “0” by the old POS), treated as non-members', 13898],
    ['Item lines whose SKU is missing from the product list (department inferred from the SKU block)', 20126],
    ['Department spellings unified (21 → 14)', 93],
    ['Duplicate CRM rows dropped', 42],
    ['Old cards merged into the same person\'s new card (same email or phone, same last name)', 259],
    ['Staff found by their 30% discount, left out of the segments', 35],
    ['Trade accounts found by the 15% trade price (90 not marked in the CRM)', 204],
  ] : [
    ['Tickets del sistema viejo (antes del 1 mar 2025) reformateados: fechas, totales con $, números de tarjeta', 47601],
    ['Tickets duplicados por exportaciones mensuales superpuestas, eliminados', 1808],
    ['Tickets con la tarjeta de la propia tienda (FH-000000, “0” en el sistema viejo), tratados como no socios', 13898],
    ['Líneas con un SKU que no está en la lista de productos (rubro deducido del bloque de SKU)', 20126],
    ['Nombres de rubro unificados (21 → 14)', 93],
    ['Filas duplicadas del CRM eliminadas', 42],
    ['Tarjetas viejas unidas a la nueva de la misma persona (mismo mail o teléfono, mismo apellido)', 259],
    ['Empleados detectados por su 30% de descuento, fuera de los segmentos', 35],
    ['Cuentas profesionales detectadas por el precio de 15% (90 sin marcar en el CRM)', 204],
  ];
  const cl = sec('clean', '02', tx('Cleaning: two cash registers in one file', 'Limpieza: dos sistemas de caja en un mismo archivo'), `
    <div class="prose"><p>${tx('Fernhill switched POS systems on 1 March 2025. The new one restarted receipt numbers at every store, so receipt <code>10001</code> exists twice in each store. The old one wrote dates, totals and card numbers differently. A receipt is only unique as <b>store + date + number</b>; with that key every one of the 363k item lines matches exactly one receipt, and receipt totals match their lines to the cent.',
      'Fernhill cambió de sistema de caja el 1 de marzo de 2025. El nuevo reinició la numeración de tickets en cada tienda, así que el ticket <code>10001</code> existe dos veces en cada local. El viejo escribía fechas, totales y tarjetas de otra forma. Un ticket solo es único como <b>tienda + fecha + número</b>; con esa clave, cada una de las 363 mil líneas coincide con exactamente un ticket, y los totales cuadran al centavo.')}</p></div>
    <div class="receipts">
      <div class="rc"><div class="t">${tx('OLD POS · Worthington', 'SISTEMA VIEJO · Worthington')}</div>
        <div class="row"><span>store_id</span><span>1</span></div><div class="row"><span>receipt_no</span><span>10001</span></div>
        <div class="row"><span>receipt_ts</span><span><mark>12/01/2023 07:00 AM</mark></span></div><div class="row"><span>loyalty_id</span><span><mark>63446</mark></span></div>
        <div class="row"><span>payment</span><span>CASH</span></div><div class="row"><span>total</span><span><mark>$428.63</mark></span></div>
        <div class="note">${tx('MM/DD/YYYY 12-hour time, “$” in the total, card number without FH- and leading zeros; “0” = the store\'s own card.', 'Fecha MM/DD/AAAA con AM/PM, “$” en el total, tarjeta sin FH- ni ceros; “0” = la tarjeta de la tienda.')}</div></div>
      <div class="rc"><div class="t">${tx('NEW POS · Worthington', 'SISTEMA NUEVO · Worthington')}</div>
        <div class="row"><span>store_id</span><span>1</span></div><div class="row"><span>receipt_no</span><span><mark>10001</mark></span></div>
        <div class="row"><span>receipt_ts</span><span>2025-03-01T08:00:00</span></div><div class="row"><span>loyalty_id</span><span>FH-063446</span></div>
        <div class="row"><span>payment</span><span>CARD</span></div><div class="row"><span>total</span><span>428.63</span></div>
        <div class="note">${tx('Same receipt number again: numbering restarted at the switch.', 'El mismo número de ticket otra vez: la numeración se reinició con el cambio.')}</div></div>
    </div>
    <div class="card fig tbl"><h4>${tx('Cleaning log', 'Registro de limpieza')}</h4><table class="ledger"><thead><tr><th>${tx('Fix', 'Arreglo')}</th><th class="num">${tx('Rows', 'Filas')}</th></tr></thead><tbody>${ledger.map(([a, n]) => `<tr><td>${a}</td><td class="num">${nf(n)}</td></tr>`).join('')}</tbody></table></div>
    <h3>${tx('Discounts are fingerprints', 'Los descuentos son huellas digitales')}</h3>
    <div class="prose"><p>${tx('Trade accounts get 15% off and staff 30%. Promotions use 10–50%, so one discounted line means nothing, but the share of a member\'s lines at exactly 15% separates cleanly: trade accounts sit at 100%, almost everyone else under 30%. 90 of the 204 trade accounts were not marked as trade in the CRM.', 'Las cuentas profesionales tienen 15% de descuento y los empleados 30%. Las promociones usan 10–50%, así que una línea con descuento no dice nada, pero la proporción de líneas de un socio con exactamente 15% separa limpio: las cuentas profesionales están en 100%, casi todo el resto por debajo de 30%. 90 de las 204 cuentas profesionales no estaban marcadas en el CRM.')}</p></div>
    <div class="card fig"><svg id="finger" viewBox="0 0 900 250"></svg><div class="cap">${tx('Members by share of their item lines sold at the 15% trade price (members with 5+ lines). Log scale; hover a bar.', 'Socios según la proporción de sus líneas con el precio profesional de 15% (socios con 5+ líneas). Escala logarítmica; pasá el mouse.')}</div></div>
    <h3>${tx('Lost cards and the store\'s own card', 'Tarjetas perdidas y la tarjeta de la tienda')}</h3>
    <div class="prose"><p>${tx('When a member loses a card they get a new number and the CRM keeps both. I linked cards that share an email or phone <i>and</i> a last name (a household sharing an email with two surnames stays as two people). The check: of 191 people who bought on two cards, only 1 used both in the same period; the rest switched cleanly. Cashiers also scan the store\'s own card for non-members to give them the sale price; 13,898 receipts carry it. Left in, it would be the chain\'s “best customer”.', 'Cuando un socio pierde la tarjeta recibe un número nuevo y el CRM guarda los dos. Uní tarjetas que comparten mail o teléfono <i>y</i> apellido (un hogar que comparte mail con dos apellidos sigue siendo dos personas). El control: de 191 personas que compraron con dos tarjetas, solo 1 usó ambas en el mismo período; el resto cambió limpio. Los cajeros además pasan la tarjeta de la tienda a no socios para darles el precio de oferta; la tienen 13.898 tickets. Si quedaba, iba a ser el “mejor cliente” de la cadena.')}</p></div>`);
  // fingerprint chart
  (function () {
    const svg = document.getElementById('finger'); const f = D.fingerprint;
    const series = [['others15', tx('Other members', 'Otros socios'), 'var(--gone)'], ['trade_marked', tx('Trade, marked in CRM', 'Profesionales marcados en el CRM'), 'var(--trade)'], ['trade_unmarked', tx('Trade, NOT marked', 'Profesionales SIN marcar'), 'var(--clay)']];
    const X = (i) => 70 + i * 80, Y = scale(0, Math.log10(6000), 210, 20);
    const ax = s('g', { class: 'axis' }, svg);
    [1, 10, 100, 1000].forEach((v) => { s('line', { x1: 64, x2: 880, y1: Y(Math.log10(v)), y2: Y(Math.log10(v)) }, ax); s('text', { x: 58, y: Y(Math.log10(v)) + 4, 'text-anchor': 'end' }, ax).textContent = nf(v); });
    for (let i = 0; i < 10; i++) s('text', { x: X(i) + 36, y: 230, 'text-anchor': 'middle' }, ax).textContent = `${i * 10}–${i * 10 + 10}%`;
    for (let i = 0; i < 10; i++) {
      let w = 22; series.forEach(([k, , c], j) => {
        const v = f[k][i]; if (!v) return;
        const r = s('rect', { x: X(i) + 6 + j * (w + 2), y: Y(Math.log10(v + 1)), width: w, height: 210 - Y(Math.log10(v + 1)), fill: c, rx: 2 }, svg);
        r._t = `<b>${series[j][1]}</b><br>${i * 10}–${i * 10 + 10}% ${tx('of lines at 15%', 'de líneas al 15%')}: ${nf(v)}`;
      });
    }
    series.forEach(([, name, c], j) => { s('rect', { x: 600, y: 24 + j * 18, width: 11, height: 11, fill: c, rx: 2 }, svg); s('text', { x: 617, y: 34 + j * 18, 'font-size': 12, fill: 'var(--ink-2)' }, svg).textContent = name; });
    bindTip(svg, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- 03 features
  const fe = sec('features', '03', tx('Turning receipts into a description of each customer', 'Convertir tickets en una descripción de cada cliente'), `
    <div class="prose"><p>${tx('Clustering needs every customer described by the same numbers. I used the last 24 months (two full garden years) and three kinds of input:', 'El clustering necesita describir a cada cliente con los mismos números. Usé los últimos 24 meses (dos años completos de jardín) y tres tipos de variables:')}</p>
    <ul><li><b>${tx('What they buy', 'Qué compran')}</b>: ${tx('share of spend in 10 product families (outdoor plants, trees, bulk & hardscape, soil, tools & fertilizer, houseplants, pots, holiday, gifts, birds).', 'proporción del gasto en 10 familias de productos (plantas de exterior, árboles, áridos y paisajismo, tierra, herramientas y fertilizante, interior, macetas, Navidad, regalos, aves).')}</li>
    <li><b>${tx('When', 'Cuándo')}</b>: ${tx('share of spend in 5 garden seasons (Jan–Feb, Mar–Jun, Jul–Aug, Sep–Oct, Nov–Dec).', 'proporción del gasto en 5 temporadas (ene–feb, mar–jun, jul–ago, sep–oct, nov–dic).')}</li>
    <li><b>${tx('How', 'Cómo')}</b>: ${tx('visits and basket size, on a log scale so one $3,000 landscaping order doesn\'t dominate.', 'visitas y ticket promedio, en escala logarítmica para que un pedido de paisajismo de US$3.000 no domine.')}</li></ul>
    <p>${tx('Shares rather than dollars make a $300-a-year houseplant buyer and a $3,000 one look alike, which is the point: they want the same emails. Trade accounts are a segment by rule, not by clustering: they are a different business. Then k-means, after standardizing every input.', 'Usar proporciones en vez de dólares hace que un comprador de interior de US$300 al año y uno de US$3.000 se parezcan, y esa es la idea: quieren los mismos mails. Las cuentas profesionales son un segmento por regla, no por clustering: son otro negocio. Después, k-means, con todas las variables estandarizadas.')}</p>
    <h3>${tx('How many groups?', '¿Cuántos grupos?')}</h3>
    <p>${tx('Click a value of k. Silhouette barely moves between 4 and 8, so it can\'t decide. What decides is whether the groups come back when the data is resampled (stability, adjusted Rand index), and whether any group is too small to act on.', 'Hacé clic en un valor de k. El silhouette casi no cambia entre 4 y 8, así que no decide. Lo que decide es si los grupos vuelven a aparecer al remuestrear los datos (estabilidad, índice de Rand ajustado) y si algún grupo es demasiado chico para usarlo.')}</p></div>
    <div class="card fig"><div class="ksel" id="ksel"></div><p id="kmsg" style="font-size:14px;margin:14px 2px 2px;min-height:44px"></p></div>`);
  (function () {
    const K = D.kSelection; const box = document.getElementById('ksel');
    const msg = {
      3: tx('Stable, but mixes Christmas-tree families with houseplant buyers.', 'Estable, pero mezcla a las familias del arbolito con los fans de interior.'),
      4: tx('Very stable, but Backyard Projects and Spring Gardeners share a group, and they need different catalogs.', 'Muy estable, pero proyectos de patio y jardineros de primavera quedan juntos, y necesitan catálogos distintos.'),
      5: tx('Stable; the year-round shoppers are still folded into the core gardeners.', 'Estable; los que compran todo el año siguen dentro de los jardineros principales.'),
      6: tx('Chosen: the last k that is stable (ARI 0.95) with no tiny group. Every group is describable by staff at the till.', 'Elegido: el último k estable (ARI 0,95) sin grupos diminutos. Cada grupo se puede describir desde la caja.'),
      7: tx('Splits off only 23 gift buyers: too small to plan for.', 'Solo separa 23 compradores de regalos: demasiado chico para planificar.'),
      8: tx('Unstable (ARI 0.89) and a group of 2 people.', 'Inestable (ARI 0,89) y un grupo de 2 personas.'),
      9: tx('Unstable, with tiny groups.', 'Inestable, con grupos diminutos.'),
    };
    K.forEach((k) => {
      const c = h('button', { class: 'kc' + (k.k === 6 ? ' on' : '') }, `<b>k=${k.k}</b><span class="m">sil ${nf(k.sil, 3)}</span><div class="barw"><div style="width:${(k.ari - 0.85) / 0.15 * 100}%"></div></div><span class="m">ARI ${nf(k.ari, 2)} · min ${nf(k.small)}</span>`);
      c.addEventListener('click', () => { box.querySelectorAll('.kc').forEach((x) => x.classList.remove('on')); c.classList.add('on'); document.getElementById('kmsg').innerHTML = `<b>k = ${k.k}.</b> ${msg[k.k]}`; });
      box.appendChild(c);
    });
    document.getElementById('kmsg').innerHTML = `<b>k = 6.</b> ${msg[6]}`;
  })();

  // ---------------------------------------------------------------- 04 segments
  const order = ['spring', 'projects', 'trade', 'houseplant', 'bargain', 'holiday', 'newfall'];
  const gone = { members: 748, share: 0.14, sales: 0.007 };
  sec('segments', '04', tx('Six clusters plus trade: seven kinds of customer', 'Seis clusters más los profesionales: siete tipos de cliente'), `
    <div class="prose"><p>${tx('Each group is named for what staff would recognise at the till. Sizes count <b>current customers</b>; the 748 members who are gone (section 05) are on their own line, as the client asked.', 'Cada grupo lleva el nombre de lo que el equipo reconocería en la caja. Los tamaños cuentan <b>clientes actuales</b>; los 748 socios perdidos (sección 05) van en su propia línea, como pidió la clienta.')}</p></div>
    <div class="card fig tbl"><table><thead><tr><th>${tx('Segment', 'Segmento')}</th><th class="num">${tx('Members', 'Socios')}</th><th class="num">${tx('Sales 12 mo', 'Ventas 12 m')}</th><th class="num">${tx('Median / yr', 'Mediana / año')}</th><th class="num">${tx('Basket', 'Ticket')}</th><th class="num">${tx('On sale', 'En oferta')}</th></tr></thead><tbody>
    ${order.map((k) => { const g = bySeg[k]; return `<tr><td><span class="sw" style="background:${color(k)}"></span><b>${esc(SEG[lang][k])}</b> <i style="color:var(--muted);font-family:var(--serif)">${LATIN[k]}</i></td><td class="num">${nf(g.members)}</td><td class="num">${pct(g.shareSales)}</td><td class="num">${usd(g.medianSpend)}</td><td class="num">${usd(g.basket)}</td><td class="num">${pct(g.discounted)}</td></tr>`; }).join('')}
    <tr class="gone"><td><span class="sw" style="background:var(--gone)"></span>${tx('Gone (out of their groups)', 'Perdidos (fuera de sus grupos)')}</td><td class="num">${nf(gone.members)}</td><td class="num">${pct(gone.sales, 1)}</td><td class="num">–</td><td class="num">–</td><td class="num">–</td></tr></tbody></table></div>
    <div class="row2">
      <div class="card fig"><h4>${tx('When each group buys', 'Cuándo compra cada grupo')}</h4><svg id="heat" viewBox="0 0 480 300"></svg><div class="cap">${tx('Share of each group\'s spend by month (2 years). Hover a cell.', 'Proporción del gasto de cada grupo por mes (2 años). Pasá el mouse.')}</div></div>
      <div class="card fig"><h4>${tx('What each group buys', 'Qué compra cada grupo')}</h4><svg id="mixc" viewBox="0 0 480 300"></svg><div class="cap">${tx('Share of spend by product family. Hover a band.', 'Proporción del gasto por familia de productos. Pasá el mouse.')}</div></div>
    </div>
    <div class="callout"><b>${tx('The group that wasn\'t a kind of gardener.', 'El grupo que no era un tipo de jardinero.')}</b> ${tx('One cluster bought 75% of its spend in September and October. I nearly called it “Fall Planters”. But when I rebuilt the segments on data up to Nov 2025, 91% of people landed in the same group as today, except this one: only 18 of its 212 members were in it a year earlier. 3 in 4 had signed up after September 2025. They weren\'t fall gardeners; they were new members we had only seen in one fall. So it became <b>New This Fall</b>: welcome them now, re-check after spring.', 'Un cluster hacía el 75% de su gasto en septiembre y octubre. Casi lo llamo “Plantadores de otoño”. Pero al rearmar los segmentos con datos hasta nov 2025, el 91% de las personas cayó en el mismo grupo que hoy, salvo en este: solo 18 de sus 212 miembros estaban ahí un año antes. 3 de cada 4 se habían asociado después de septiembre 2025. No eran jardineros de otoño; eran socios nuevos que solo vimos un otoño. Así que quedó como <b>Nuevos de otoño</b>: darles la bienvenida ahora y revisar después de la primavera.')}</div>
    <div class="callout green"><b>${tx('Why trust them:', 'Por qué confiar:')}</b> ${tx('resampled k-means reproduces them (ARI above 0.9); 91% of people get the same group a year back; and each group differs on things visible at the register (months, product mix, basket, time of day).', 'k-means remuestreado los reproduce (ARI arriba de 0,9); el 91% de las personas queda en el mismo grupo un año antes; y cada grupo difiere en cosas visibles desde la caja (meses, mix de productos, ticket, hora del día).')}</div>`);
  (function () {
    const svg = document.getElementById('heat');
    const cw = 30, ch = 34, x0 = 118, y0 = 14;
    order.forEach((k, r) => {
      const g = bySeg[k]; const mx = Math.max(...g.months);
      s('text', { x: x0 - 8, y: y0 + r * ch + ch / 2 + 4, 'text-anchor': 'end', 'font-size': 11.5, fill: 'var(--ink-2)' }, svg).textContent = SEG[lang][k].length > 17 ? SEG[lang][k].slice(0, 16) + '…' : SEG[lang][k];
      g.months.forEach((v, m) => {
        const c = s('rect', { x: x0 + m * cw, y: y0 + r * ch, width: cw - 2, height: ch - 2, rx: 3, fill: color(k), 'fill-opacity': 0.06 + 0.94 * (v / mx) }, svg);
        c._t = `<b>${esc(SEG[lang][k])}</b> · ${MONTHS_LONG[lang][m]}<br>${pct(v, 1)} ${tx('of their yearly spend', 'de su gasto anual')}`;
      });
    });
    MONTHS[lang].forEach((m, i) => s('text', { x: x0 + i * cw + cw / 2 - 1, y: y0 + order.length * ch + 14, 'text-anchor': 'middle', class: 'mono', 'font-size': 10.5, fill: 'var(--muted)' }, svg).textContent = m);
    bindTip(svg, (ev) => ev.target._t || null);
    const svg2 = document.getElementById('mixc');
    const famCol = { outdoor_plants: '#5e9a3a', trees: '#2f6b3a', landscape: '#b5683b', soil: '#8a6b4a', care: '#a3a04a', houseplants: '#2e8c86', pots: '#7fb7b0', holiday: '#b3363f', gifts: '#d29a2e', birds: '#5c8fb0' };
    const W = 340;
    order.forEach((k, r) => {
      const g = bySeg[k]; let x = 118;
      s('text', { x: 110, y: 14 + r * 34 + 21, 'text-anchor': 'end', 'font-size': 11.5, fill: 'var(--ink-2)' }, svg2).textContent = SEG[lang][k].length > 17 ? SEG[lang][k].slice(0, 16) + '…' : SEG[lang][k];
      Object.entries(g.mix).forEach(([f, v]) => {
        if (v <= 0) return;
        const rr = s('rect', { x, y: 14 + r * 34 + 4, width: v * W, height: 26, fill: famCol[f] }, svg2);
        rr._t = `<b>${esc(SEG[lang][k])}</b><br>${esc(FAM[lang][f])}: ${pct(v)}`; x += v * W;
      });
    });
    bindTip(svg2, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- 05 lost
  const inact = D.inactive;
  const byStat = (st) => inact.filter((d) => d[1] === st);
  sec('lost', '05', tx('Who have we actually lost?', '¿A quién perdimos de verdad?'), `
    <div class="prose"><p>${tx('The POS calls a member inactive after six months without a purchase. At a garden center that catches everyone who shops in one season: on 15 November, a Christmas-tree family last seen in December is “inactive” for another two weeks. I rebuilt the number: <b>1,629 cards</b>, of which 122 are old cards of people now using a new one and 42 are second cards of someone already counted, leaving <b>1,465 people</b>.', 'La caja marca como inactivo a un socio tras seis meses sin comprar. En un vivero eso atrapa a todos los que compran en una sola temporada: el 15 de noviembre, una familia del arbolito que vino por última vez en diciembre está “inactiva” dos semanas más. Rearmé el número: <b>1.629 tarjetas</b>, de las cuales 122 son tarjetas viejas de gente que ya usa una nueva y 42 son segundas tarjetas de alguien ya contado: quedan <b>1.465 personas</b>.')}</p>
    <p>${tx('To tell gone from between seasons I went back a year. Of the 885 people who looked inactive on 15 Nov 2025, 57% came back by Nov 2026. A logistic regression on segment, months since the last visit, years seen, visits and tenure separates them (cross-validated AUC 0.85), and its bands are calibrated on that real outcome:', 'Para distinguir perdidos de estacionales volví un año atrás. De las 885 personas que parecían inactivas el 15 nov 2025, el 57% volvió antes de nov 2026. Una regresión logística con segmento, meses desde la última visita, años vistos, visitas y antigüedad los separa (AUC con validación cruzada 0,85), y sus franjas están calibradas con ese resultado real:')}</p></div>
    <div class="row2">
      <div class="card fig"><h4>${tx('Backtest: last year\'s “inactive” list', 'Prueba hacia atrás: la lista de “inactivos” del año pasado')}</h4><svg id="bt" viewBox="0 0 460 230"></svg><div class="cap">${tx('Share who actually came back within a year, by predicted band.', 'Proporción que realmente volvió en un año, según la franja predicha.')}</div></div>
      <div class="card fig"><h4>${tx('Today\'s 1,465, by segment', 'Los 1.465 de hoy, por segmento')}</h4><svg id="st" viewBox="0 0 460 230"></svg><div class="cap"><span class="lg"><i style="background:var(--leaf)"></i>${tx('between seasons', 'entre temporadas')}</span><span class="lg"><i style="background:var(--newfall)"></i>${tx('either way', 'puede volver')}</span><span class="lg"><i style="background:var(--clay)"></i>${tx('gone', 'perdidos')}</span> · ${tx('Hover a bar.', 'Pasá el mouse.')}</div></div>
    </div>
    <div class="prose"><p>${tx(`<b>${byStat('between seasons').length} are between seasons</b> (436 of them Christmas-tree families), <b>${byStat('could go either way').length} could go either way</b> (mostly finished backyard projects) and <b>${byStat('gone').length} are gone</b>, including 436 Spring Gardeners, frequent shoppers who skipped the whole 2026 season. A coupon to all 1,465 would mostly discount Christmas trees for people coming back anyway; the win-back effort belongs with the lost Spring Gardeners.`,
      `<b>${byStat('between seasons').length} están entre temporadas</b> (436 son familias del arbolito), <b>${byStat('could go either way').length} pueden volver o no</b> (casi todos proyectos de patio terminados) y <b>${byStat('gone').length} se perdieron</b>, incluidos 436 jardineros de primavera, clientes frecuentes que se saltearon toda la temporada 2026. Un cupón a los 1.465 sobre todo haría descuento en arbolitos a gente que igual vuelve; el esfuerzo de recuperación va para los jardineros de primavera perdidos.`)}</p></div>`);
  (function () {
    const svg = document.getElementById('bt');
    const bands = D.backtest.bands; const lab = { gone: tx('“gone”', '“perdidos”'), 'could go either way': tx('“either way”', '“puede volver”'), 'between seasons': tx('“between seasons”', '“entre temporadas”') };
    const cols = { gone: 'var(--clay)', 'could go either way': 'var(--newfall)', 'between seasons': 'var(--leaf)' };
    const Y = scale(0, 1, 190, 20);
    const ax = s('g', { class: 'axis' }, svg);
    [0, .25, .5, .75, 1].forEach((v) => { s('line', { x1: 46, x2: 450, y1: Y(v), y2: Y(v) }, ax); s('text', { x: 40, y: Y(v) + 4, 'text-anchor': 'end' }, ax).textContent = pct(v); });
    bands.forEach((b, i) => {
      const x = 70 + i * 130;
      const r = s('rect', { x, y: Y(b.rate), width: 90, height: 190 - Y(b.rate), fill: cols[b.band], rx: 3 }, svg);
      r._t = `${lab[b.band]}: ${nf(b.n)} ${tx('people', 'personas')}<br>${pct(b.rate)} ${tx('came back', 'volvieron')}`;
      s('text', { x: x + 45, y: Y(b.rate) - 6, 'text-anchor': 'middle', class: 'mono', 'font-size': 13, 'font-weight': 600, fill: 'var(--ink)' }, svg).textContent = pct(b.rate);
      s('text', { x: x + 45, y: 210, 'text-anchor': 'middle', 'font-size': 11.5, fill: 'var(--ink-2)' }, svg).textContent = lab[b.band];
    });
    bindTip(svg, (ev) => ev.target._t || null);
    const sv2 = document.getElementById('st');
    const segs = ['spring', 'projects', 'holiday', 'bargain', 'houseplant', 'newfall'];
    const stats = ['between seasons', 'could go either way', 'gone'];
    const mx = Math.max(...segs.map((k) => inact.filter((d) => d[0] === k).length));
    const X = scale(0, mx, 168, 450);
    segs.forEach((k, r) => {
      let x = 168; const y = 12 + r * 34;
      s('text', { x: 160, y: y + 17, 'text-anchor': 'end', 'font-size': 11.5, fill: 'var(--ink-2)' }, sv2).textContent = SEG[lang][k].length > 24 ? SEG[lang][k].slice(0, 23) + '…' : SEG[lang][k];
      stats.forEach((st) => {
        const n = inact.filter((d) => d[0] === k && d[1] === st).length; if (!n) return;
        const w = X(n) - 168;
        const rr = s('rect', { x, y, width: w, height: 24, fill: { gone: 'var(--clay)', 'could go either way': 'var(--newfall)', 'between seasons': 'var(--leaf)' }[st] }, sv2);
        rr._t = `<b>${esc(SEG[lang][k])}</b><br>${lab[st]}: ${nf(n)}`; x += w;
      });
    });
    bindTip(sv2, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- 06 catalog 2026
  const C = D.catalog;
  sec('cat26', '06', tx('Did the 2026 spring catalog work?', '¿Funcionó el catálogo de primavera 2026?'), `
    <div class="prose"><p>${tx('Gus\'s evidence: members who got the catalog spent $1,484 each from March to June, against $308 for everyone else. But the catalog went to the 2,000 biggest spenders, and those same people had spent $1,728 against $221 in spring 2025, <i>before</i> this catalog. The gap was there already. Even growth comparisons mislead: people picked for a big year tend to have a smaller next one (regression to the mean), so the mailed group\'s spending fell.', 'La evidencia de Gus: los socios que recibieron el catálogo gastaron US$1.484 cada uno de marzo a junio, contra US$308 del resto. Pero el catálogo fue a los 2.000 que más gastaban, y esas mismas personas habían gastado US$1.728 contra US$221 en la primavera 2025, <i>antes</i> de este catálogo. La diferencia ya estaba. Hasta comparar el crecimiento engaña: quienes se eligen por un año fuerte suelen tener uno más flojo después (regresión a la media), así que el gasto del grupo que recibió el catálogo bajó.')}</p>
    <p>${tx('I rebuilt the selection (top 2,000 cards by net spend from 28 Feb 2025 to 27 Feb 2026 matches 1,988 of the 2,000; cut-off about <b>$993 a year</b>). A customer ranked 1,990th and one ranked 2,010th are the same kind of customer; only one got the catalog. Comparing spring spending on both sides of the line is a <b>regression discontinuity</b>. Move the bandwidth to see how the estimate depends on how close to the line you look.', 'Rearmé la selección (las 2.000 tarjetas con más gasto neto del 28 feb 2025 al 27 feb 2026 coinciden en 1.988 de 2.000; corte en unos <b>US$993 al año</b>). Un cliente en el puesto 1.990 y otro en el 2.010 son el mismo tipo de cliente; solo uno recibió el catálogo. Comparar el gasto de primavera a ambos lados de la línea es una <b>regresión discontinua</b>. Mové el ancho de banda para ver cómo cambia la estimación según qué tan cerca de la línea mirás.')}</p></div>
    <div class="card fig"><div class="ctl"><span>${tx('Bandwidth around the cut-off', 'Ancho de banda alrededor del corte')}</span><input type="range" id="bw" min="200" max="1000" step="50" value="500"><b id="bwv"></b><span class="pill" id="jump"></span><label><input type="checkbox" id="pl"> ${tx('show spring 2025 (placebo, before the catalog)', 'mostrar primavera 2025 (placebo, antes del catálogo)')}</label></div>
      <svg id="rd" viewBox="0 0 900 360"></svg>
      <div class="cap">${tx('Each dot: average Mar–Jun spend of customers in a $60 slice of prior-year spend. Lines: separate linear fits on each side within the bandwidth; the gap at the line is the estimate.', 'Cada punto: gasto promedio mar–jun de los clientes en una franja de US$60 de gasto previo. Líneas: ajustes lineales separados a cada lado dentro del ancho de banda; el salto en la línea es la estimación.')}</div></div>
    <div class="card fig tbl"><table><thead><tr><th>${tx('Outcome', 'Resultado')}</th><th class="num">${tx('Bandwidth', 'Ancho')}</th><th class="num">${tx('Customers', 'Clientes')}</th><th class="num">${tx('Jump', 'Salto')}</th><th class="num">${tx('95% range', 'Rango 95%')}</th></tr></thead><tbody>
      ${C.rd.map((r) => `<tr><td>${{ spring26: tx('Spring 2026 (after)', 'Primavera 2026 (después)'), spring25: tx('Spring 2025 (placebo)', 'Primavera 2025 (placebo)'), summerfall26: tx('Summer–fall 2026', 'Verano–otoño 2026') }[r.outcome]}</td><td class="num">±${usd(r['bandwidth_$'])}</td><td class="num">${nf(r.cards)}</td><td class="num">${usd(r['jump_$'])}</td><td class="num">${usd(r.low95)} … ${usd(r.high95)}</td></tr>`).join('')}</tbody></table>
      <div class="cap">${tx('From the notebook (statsmodels OLS with robust errors).', 'Del notebook (OLS de statsmodels con errores robustos).')}</div></div>
    <div class="prose"><p>${tx('<b>What the data can say:</b> near the line, the catalog likely added something, roughly $90–130 of spring sales per customer, but the 95% range reaches about zero. No jump in spring 2025 (so the two sides were alike), no lasting effect after June, and the lift sits with outdoor gardeners. Break-even is only $5.33 of extra sales per catalog.', '<b>Qué pueden decir los datos:</b> cerca de la línea, el catálogo probablemente sumó algo, del orden de US$90–130 de ventas de primavera por cliente, pero el rango del 95% llega casi a cero. No hay salto en la primavera 2025 (los dos lados eran parecidos), no hay efecto duradero después de junio, y el efecto está en los jardineros de exterior. El punto de equilibrio es de solo US$5,33 de ventas extra por catálogo.')}</p>
    <p>${tx('<b>What it can\'t:</b> what the catalog did for the very top spenders, since nobody comparable went unmailed. And a quarter of the 2026 catalogs went to people a spring outdoor catalog barely moves:', '<b>Qué no pueden decir:</b> qué hizo el catálogo en los que más gastan, porque nadie comparable se quedó sin él. Y un cuarto de los catálogos 2026 fue a gente a la que un catálogo de exterior casi no mueve:')}</p></div>
    <div class="card fig"><svg id="mm" viewBox="0 0 900 70"></svg><div class="cap">${tx('Who received the 2,000 catalogs in 2026. Hover a block.', 'Quién recibió los 2.000 catálogos en 2026. Pasá el mouse.')}</div></div>`);
  (function () {
    const svg = document.getElementById('rd'); const P = C.points; const B = C.bins;
    const X = scale(-1000, 1000, 60, 880);
    const draw = () => {
      const bw = +document.getElementById('bw').value; const pl = document.getElementById('pl').checked;
      document.getElementById('bwv').textContent = '±' + usd(bw);
      svg.innerHTML = '';
      const ymax = 1500; const Y = scale(0, ymax, 320, 14);
      const ax = s('g', { class: 'axis' }, svg);
      for (let v = 0; v <= ymax; v += 300) { s('line', { x1: 60, x2: 880, y1: Y(v), y2: Y(v) }, ax); s('text', { x: 54, y: Y(v) + 4, 'text-anchor': 'end' }, ax).textContent = usd(v); }
      for (let v = -1000; v <= 1000; v += 250) s('text', { x: X(v), y: 340, 'text-anchor': v === 1000 ? 'end' : v === -1000 ? 'start' : 'middle' }, ax).textContent = (v > 0 ? '+' : '') + usd(v);
      s('rect', { x: X(-bw), y: 14, width: X(bw) - X(-bw), height: 306, fill: 'var(--paper-2)', opacity: 0.6 }, svg);
      s('line', { x1: X(0), x2: X(0), y1: 10, y2: 320, stroke: 'var(--ink)', 'stroke-dasharray': '4 4' }, svg);
      s('text', { x: X(0) + 8, y: 26, 'font-size': 12, fill: 'var(--ink-2)' }, svg).textContent = tx('mailed →', 'con catálogo →');
      s('text', { x: X(0) - 8, y: 26, 'font-size': 12, fill: 'var(--ink-2)', 'text-anchor': 'end' }, svg).textContent = tx('← not mailed', '← sin catálogo');
      s('text', { x: 880, y: 356, 'font-size': 11, fill: 'var(--muted)', 'text-anchor': 'end' }, svg).textContent = tx('prior 12-month spend minus the $993 cut-off', 'gasto de los 12 meses previos menos el corte de US$993');
      const col = pl ? 2 : 1;
      B.filter((b) => Math.abs(b[0]) < 1000).forEach((b) => {
        const c = s('circle', { cx: X(b[0]), cy: Y(b[col]), r: Math.max(3, Math.sqrt(b[3]) / 2.2), fill: pl ? 'var(--gone)' : (b[0] > 0 ? 'var(--leaf)' : 'var(--spring)'), 'fill-opacity': Math.abs(b[0]) < bw ? 0.85 : 0.3 }, svg);
        c._t = `${usd(b[0] - 30)} … ${usd(b[0] + 30)}<br>${nf(b[3])} ${tx('customers', 'clientes')} · ${pct(b[4])} ${tx('mailed', 'con catálogo')}<br>${tx('avg Mar–Jun', 'prom. mar–jun')}: <b>${usd(b[col])}</b>`;
      });
      const yi = pl ? 2 : 1;
      const fit = (pts) => { const n = pts.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; pts.forEach((p) => { sx += p[0]; sy += p[yi]; sxx += p[0] * p[0]; sxy += p[0] * p[yi]; }); const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { a: (sy - b * sx) / n, b, n }; };
      const L = fit(P.filter((p) => p[0] < 0 && p[0] > -bw)), R = fit(P.filter((p) => p[0] >= 0 && p[0] < bw));
      s('line', { x1: X(-bw), y1: Y(L.a - L.b * bw), x2: X(0), y2: Y(L.a), stroke: 'var(--ink)', 'stroke-width': 2.4 }, svg);
      s('line', { x1: X(0), y1: Y(R.a), x2: X(bw), y2: Y(R.a + R.b * bw), stroke: 'var(--ink)', 'stroke-width': 2.4 }, svg);
      s('line', { x1: X(0), x2: X(0), y1: Y(L.a), y2: Y(R.a), stroke: 'var(--clay)', 'stroke-width': 4 }, svg);
      const j = R.a - L.a;
      document.getElementById('jump').textContent = `${tx('jump', 'salto')} ${j >= 0 ? '+' : ''}${usd(j)} · n=${nf(L.n + R.n)}`;
    };
    document.getElementById('bw').addEventListener('input', draw); document.getElementById('pl').addEventListener('change', draw);
    bindTip(svg, (ev) => ev.target._t || null); draw();
    const mm = document.getElementById('mm'); const mix = C.mailMix; const tot = Object.values(mix).reduce((a, b) => a + b, 0);
    let x = 10; ['spring', 'projects', 'bargain', 'newfall', 'houseplant', 'trade', 'holiday'].forEach((k) => {
      const v = mix[k] || 0; if (!v) return; const w = (v / tot) * 880;
      const r = s('rect', { x, y: 8, width: Math.max(1, w - 2), height: 34, fill: color(k), rx: 3 }, mm); r._t = `<b>${esc(SEG[lang][k])}</b>: ${nf(v)} ${tx('catalogs', 'catálogos')}`;
      if (w > 60) s('text', { x: x + 6, y: 30, 'font-size': 11.5, fill: '#fff', 'font-weight': 600 }, mm).textContent = nf(v);
      x += w;
    });
    s('text', { x: 10, y: 62, 'font-size': 11.5, fill: 'var(--ink-2)' }, mm).textContent = tx('513 to houseplant, trade and holiday customers; 35 to old lost cards; 294 recipients have since stopped shopping', '513 a clientes de interior, profesionales y navideños; 35 a tarjetas perdidas; 294 destinatarios dejaron de comprar');
    bindTip(mm, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- 07 catalog 2027
  const P27 = D.plan2027;
  sec('cat27', '07', tx('Who gets the 2027 catalog', 'A quién mandarle el catálogo 2027'), `
    <div class="prose"><p>${tx('The catalog is 24 pages of full-price trees, perennials and landscaping. So instead of “top spenders”, the score is <b>the chance of a spring visit × full-price spend in the catalog\'s departments</b>:', 'El catálogo son 24 páginas de árboles, perennes y paisajismo a precio lleno. Así que en vez de “los que más gastan”, el puntaje es <b>la chance de que venga en primavera × su gasto a precio lleno en los rubros del catálogo</b>:')}</p>
    <ul><li>${tx('<b>Eligible (2,335):</b> current Spring Gardeners, Backyard Projects and New This Fall, not trade and not gone. Bargain Hunters only if most of their spend is at full price (59% of a typical Bargain Hunter\'s spend is on sale).', '<b>Elegibles (2.335):</b> jardineros de primavera, proyectos de patio y nuevos de otoño actuales, sin profesionales ni perdidos. Cazadores de ofertas solo si la mayor parte de su gasto es a precio lleno (el 59% del gasto típico de un cazador de ofertas es en oferta).')}</li>
    <li>${tx('<b>Chance of a spring visit:</b> gradient boosting trained on how Nov 2025 history predicted who shopped in spring 2026 (cross-validated AUC 0.93; of people given 80%+, 94% came).', '<b>Chance de venir en primavera:</b> gradient boosting entrenado con cómo la historia a nov 2025 predijo quién compró en la primavera 2026 (AUC con validación cruzada 0,93; de quienes tenían 80%+, vino el 94%).')}</li>
    <li>${tx('<b>Catalog-type spend:</b> full-price spend on plants, trees, landscaping, soil and garden care per active year. This is where Backyard Projects\' big baskets count.', '<b>Gasto tipo catálogo:</b> gasto a precio lleno en plantas, árboles, paisajismo, tierra y cuidado del jardín por año activo. Acá cuentan los tickets grandes de los proyectos de patio.')}</li></ul>
    <p>${tx('An earlier version capped the extra sales a catalog could bring at $300 and leaned towards Bargain Hunters. The client pushed back (“my clearance crowd won\'t buy a full-price catalog”), and she was right: the re-ranked list moved Backyard Projects from 249 to 440 and Bargain Hunters from 300 to 45.', 'Una versión anterior limitaba a US$300 las ventas extra por catálogo y se inclinaba hacia los cazadores de ofertas. La clienta lo objetó (“mi público de liquidación no compra un catálogo a precio lleno”), y tenía razón: la lista nueva pasó los proyectos de patio de 249 a 440 y los cazadores de ofertas de 300 a 45.')}</p></div>
    <div class="split"><div class="box"><b>${nf(1800)}</b>${tx('best-scored members', 'mejores puntajes')}</div><div class="arrow">→</div><div class="box" style="border-color:var(--leaf)"><b>${nf(1500)}</b>${tx('mailed, picked at random', 'reciben catálogo, elegidos al azar')}</div><div class="box"><b>${nf(P27.holdout)}</b>${tx('holdout, not mailed', 'control, sin catálogo')}</div></div>
    <div class="card fig"><svg id="lm" viewBox="0 0 900 60"></svg><div class="cap">${tx('The 1,500 by segment. No trade, houseplant, holiday or gone members.', 'Los 1.500 por segmento. Sin profesionales, interior, navideños ni perdidos.')}</div></div>
    <h3>${tx('What it could earn: a range, led by the cautious end', 'Cuánto podría dejar: un rango, empezando por el caso prudente')}</h3>
    <div class="prose"><p>${tx('If the 2026 lift of ~$120 per customer were real for all 2,000 people mailed, spring sales would have jumped by ~$240k, and the store totals show nothing like that. So the measured number isn\'t taken at face value:', 'Si el efecto de ~US$120 por cliente de 2026 fuera real para los 2.000 que recibieron el catálogo, las ventas de primavera habrían saltado unos US$240 mil, y los totales del local no muestran nada así. Así que el número medido no se toma al pie de la letra:')}</p></div>
    <div class="card fig tbl"><table><thead><tr><th>${tx('Case', 'Caso')}</th><th class="num">${tx('Extra sales per catalog', 'Ventas extra por catálogo')}</th><th class="num">${tx('Net after $3,600 of printing', 'Neto tras US$3.600 de impresión')}</th></tr></thead><tbody>
      ${P27.cases.map((c, i) => `<tr${i === 0 ? ' style="font-weight:600"' : ''}><td>${[tx('Cautious', 'Prudente'), tx('Middle', 'Medio'), tx('If the 2026 estimate holds', 'Si se sostiene la estimación 2026')][i]}</td><td class="num">${usd(c.perCatalog)}</td><td class="num">${c.net >= 0 ? '+' : ''}${usdk(c.net)}</td></tr>`).join('')}</tbody></table></div>
    <div class="callout green">${tx('<b>The holdout is the measurement.</b> Next July, compare the spring spending of the 1,500 mailed with the 300 who weren\'t, both drawn at random from the same pool. Spend varies a lot per person, so the comparison has a standard error of about $70: enough to confirm an effect around $200, while a smaller one needs visit rates too and a second spring. Either way, next year\'s decision rests on a measurement instead of an argument.', '<b>El grupo de control es la medición.</b> En julio se compara el gasto de primavera de los 1.500 que recibieron el catálogo con los 300 que no, ambos elegidos al azar del mismo grupo. El gasto varía mucho entre personas, así que la comparación tiene un error estándar de unos US$70: alcanza para confirmar un efecto de unos US$200, y uno más chico necesita además las tasas de visita y una segunda primavera. En cualquier caso, la decisión del año que viene se apoya en una medición y no en una discusión.')}</div>`);
  (function () {
    const svg = document.getElementById('lm'); const mix = P27.listMix; const tot = Object.values(mix).reduce((a, b) => a + b, 0);
    let x = 10; ['spring', 'projects', 'newfall', 'bargain'].forEach((k) => {
      const v = mix[k] || 0; if (!v) return; const w = (v / tot) * 880;
      const r = s('rect', { x, y: 8, width: Math.max(1, w - 2), height: 40, fill: color(k), rx: 3 }, svg); r._t = `<b>${esc(SEG[lang][k])}</b>: ${nf(v)}`;
      if (w > 90) s('text', { x: x + 8, y: 33, 'font-size': 12, fill: '#fff', 'font-weight': 600 }, svg).textContent = `${SEG[lang][k]} · ${nf(v)}`;
      else if (w > 28) s('text', { x: x + 4, y: 33, 'font-size': 11, fill: '#fff', 'font-weight': 600 }, svg).textContent = nf(v);
      x += w;
    });
    bindTip(svg, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- 08 email
  const EM = D.email;
  const PLAN_ES = {
    spring: 'Guías de plantación y novedades cada 2 semanas feb–jun y sep–oct; mensual en verano; 1 en nov–ene',
    bargain: 'Ofertas y liquidaciones primero, cada 2 semanas todo el año',
    projects: 'Planificación de proyectos, mensual feb–may y 1 en septiembre',
    trade: 'Lista de precios mensual del sector profesional, no newsletters',
    houseplant: 'Cuidado de plantas y novedades tropicales cada 3–4 semanas, extra en enero y fines de noviembre',
    newfall: 'Bienvenida de 3 mails ahora, después cada 2–3 semanas feb–jun',
    holiday: '3 mails en nov–dic (árboles, coronas, regalos) y 1 en abril',
  };
  sec('email', '08', tx('Email: send each group what it opens', 'Email: a cada grupo lo que abre'), `
    <div class="prose"><p>${tx('Everyone got the same email every two weeks. Across 64k sends since February 2025, click rates by theme show how differently the groups read them.', 'Todos recibían el mismo mail cada dos semanas. En 64 mil envíos desde febrero 2025, las tasas de clic por tema muestran lo distinto que los lee cada grupo.')}</p></div>
    <div class="row2"><div class="card fig"><h4>${tx('Click rate by segment and theme', 'Tasa de clic por segmento y tema')}</h4><svg id="em" viewBox="0 0 470 300"></svg><div class="cap">${tx('Hover a cell.', 'Pasá el mouse.')}</div></div>
    <div class="card fig tbl"><h4>${tx('The plan', 'El plan')}</h4><table><tbody>${order.map((k) => { const p = EM.plan.find((x) => x.key === k); return `<tr><td style="white-space:nowrap"><span class="sw" style="background:${color(k)}"></span>${esc(SEG[lang][k])}</td><td style="font-size:12.5px">${E ? esc(p.often) : esc(PLAN_ES[k])}</td></tr>`; }).join('')}</tbody></table></div></div>`);
  (function () {
    const svg = document.getElementById('em'); const th = EM.themes;
    const thl = { holiday: tx('Holiday', 'Navidad'), houseplant: tx('Houseplant', 'Interior'), outdoor: tx('Outdoor', 'Exterior'), sale: tx('Sale', 'Ofertas') };
    const cw = 80, ch = 36, x0 = 130, y0 = 26;
    th.forEach((t, j) => s('text', { x: x0 + j * cw + cw / 2, y: 16, 'text-anchor': 'middle', 'font-size': 11.5, fill: 'var(--ink-2)', 'font-weight': 600 }, svg).textContent = thl[t]);
    order.forEach((k, i) => {
      s('text', { x: x0 - 8, y: y0 + i * ch + 22, 'text-anchor': 'end', 'font-size': 11.5, fill: 'var(--ink-2)' }, svg).textContent = SEG[lang][k].length > 17 ? SEG[lang][k].slice(0, 16) + '…' : SEG[lang][k];
      EM.clicks[k].forEach((v, j) => {
        const r = s('rect', { x: x0 + j * cw, y: y0 + i * ch, width: cw - 3, height: ch - 3, rx: 3, fill: 'var(--leaf)', 'fill-opacity': Math.min(1, 0.05 + v / 0.25) }, svg);
        r._t = `<b>${esc(SEG[lang][k])}</b> · ${thl[th[j]]}<br>${pct(v, 1)} ${tx('clicked', 'hizo clic')}`;
        s('text', { x: x0 + j * cw + cw / 2 - 1, y: y0 + i * ch + 22, 'text-anchor': 'middle', class: 'mono', 'font-size': 12, fill: v > 0.13 ? '#fff' : 'var(--ink)', 'pointer-events': 'none' }, svg).textContent = pct(v);
      });
    });
    bindTip(svg, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- 09 rules
  const R = D.rules;
  const rules = E ? ['15% trade price on 3 of 4 lines, or pays on account → Trade Pros', '70%+ of spend in Nov–Dec → Holiday Traditions', '55%+ of spend in Sep–Oct → New This Fall', 'Half or more on houseplants + pots → Houseplant People', 'Over half on bulk, hardscape or trees, and 40%+ in Mar–Jun → Backyard Projects', '40%+ in Mar–Jun and under 15% indoor → Spring Gardeners', 'Everyone else → Bargain Hunters']
    : ['Precio profesional en 3 de cada 4 líneas, o paga en cuenta → Profesionales', '70%+ del gasto en nov–dic → Tradición navideña', '55%+ del gasto en sep–oct → Nuevos de otoño', 'La mitad o más en interior + macetas → Fans de plantas de interior', 'Más de la mitad en áridos, paisajismo o árboles, y 40%+ en mar–jun → Proyectos de patio', '40%+ en mar–jun y menos de 15% de interior → Jardineros de primavera', 'El resto → Cazadores de ofertas'];
  sec('rules', '09', tx('Keeping it alive without a data scientist', 'Mantenerlo vivo sin un científico de datos'), `
    <div class="prose"><p>${tx('A k-means model is a black box for a marketing team. A shallow decision tree trained on the cluster labels showed which cut-offs matter; rounded, they become seven rules a person can apply to any member\'s last two years of receipts. They agree with the model for <b>' + pct(R.agree) + '</b> of members.', 'Un modelo k-means es una caja negra para un equipo de marketing. Un árbol de decisión poco profundo entrenado con las etiquetas de los clusters mostró qué cortes importan; redondeados, se convierten en siete reglas que una persona puede aplicar a los últimos dos años de tickets de cualquier socio. Coinciden con el modelo en el <b>' + pct(R.agree) + '</b> de los socios.')}</p>
    <ol class="asks">${rules.map((r) => `<li>${r}</li>`).join('')}</ol>
    <p>${tx('Plus two clean-ups for the CRM: mark the 90 unmarked trade accounts and merge the 259 replaced cards. Re-run every December; new members get re-checked after their first spring. Try the rules in the interactive tool on the project page.', 'Más dos arreglos para el CRM: marcar las 90 cuentas profesionales sin marcar y unir las 259 tarjetas reemplazadas. Repetir cada diciembre; los socios nuevos se revisan después de su primera primavera. Probá las reglas en la herramienta interactiva de la página del proyecto.')}</p></div>
    <div class="card fig"><h4>${tx('Rules vs. model', 'Reglas vs. modelo')}</h4><svg id="cm" viewBox="0 0 560 330" style="max-width:620px;margin:0 auto"></svg><div class="cap">${tx('Rows: model segment. Columns: what the rules say. Hover a cell.', 'Filas: segmento del modelo. Columnas: lo que dicen las reglas. Pasá el mouse.')}</div></div>`);
  (function () {
    const svg = document.getElementById('cm'); const ord = ['spring', 'bargain', 'projects', 'trade', 'houseplant', 'newfall', 'holiday'];
    const cw = 52, x0 = 150, y0 = 54;
    ord.forEach((k, j) => { const t = s('text', { x: x0 + j * cw + cw / 2, y: y0 - 8, 'text-anchor': 'start', 'font-size': 10.5, fill: 'var(--ink-2)', transform: `rotate(-28 ${x0 + j * cw + cw / 2} ${y0 - 8})` }, svg); t.textContent = SEG[lang][k].split(' ')[0]; });
    ord.forEach((k, i) => {
      const row = R.confusion[k]; const tot = row.reduce((a, b) => a + b, 0);
      s('text', { x: x0 - 8, y: y0 + i * 36 + 22, 'text-anchor': 'end', 'font-size': 11.5, fill: 'var(--ink-2)' }, svg).textContent = SEG[lang][k].length > 20 ? SEG[lang][k].slice(0, 19) + '…' : SEG[lang][k];
      row.forEach((v, j) => {
        const r = s('rect', { x: x0 + j * cw, y: y0 + i * 36, width: cw - 3, height: 33, rx: 3, fill: i === j ? color(k) : 'var(--clay)', 'fill-opacity': v ? 0.08 + 0.92 * (v / tot) : 0.03 }, svg);
        r._t = `${tx('Model', 'Modelo')}: <b>${esc(SEG[lang][k])}</b><br>${tx('Rules', 'Reglas')}: <b>${esc(SEG[lang][ord[j]])}</b><br>${nf(v)} ${tx('members', 'socios')} (${pct(v / tot)})`;
        if (v) s('text', { x: x0 + j * cw + cw / 2 - 1, y: y0 + i * 36 + 21, 'text-anchor': 'middle', class: 'mono', 'font-size': 11, fill: v / tot > 0.5 ? '#fff' : 'var(--ink)', 'pointer-events': 'none' }, svg).textContent = nf(v);
      });
    });
    bindTip(svg, (ev) => ev.target._t || null);
  })();

  // ---------------------------------------------------------------- footer + nav highlight
  document.getElementById('foot').innerHTML = `<p><b>${tx('Tools', 'Herramientas')}:</b> Python, pandas, scikit-learn (k-means, logistic regression, gradient boosting, decision tree), statsmodels, matplotlib, Jupyter, JavaScript.</p>
    <p>${tx('Notebooks: 01 audit · 02 cleaning · 03 segments · 04 lost or seasonal · 05 catalog 2026 · 06 catalog 2027 · 07 email · 08 rules · 09 client charts.', 'Notebooks: 01 auditoría · 02 limpieza · 03 segmentos · 04 perdidos o estacionales · 05 catálogo 2026 · 06 catálogo 2027 · 07 email · 08 reglas · 09 gráficos para el cliente.')}</p>
    <p><i>${tx('Simulated client scenario: Fernhill Garden & Home, its people and its data are fictional, created for portfolio practice.', 'Escenario de cliente simulado: Fernhill Garden & Home, su gente y sus datos son ficticios, creados para práctica de portfolio.')}</i></p>`;
  const links = [...tabs.querySelectorAll('a')];
  const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.dataset.id === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  SECTIONS.forEach(([id]) => obs.observe(document.getElementById(id)));
})();
