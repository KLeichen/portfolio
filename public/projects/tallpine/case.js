// Tallpine case study: every number on this page comes from tp_data.json (exported by the Python notebooks).
(async function () {
  const { t, lang, nf, pct, spct, usd, susd, css, el, frame, line, hoverX, bindTip, tip, compare, GROUP_NAME, MONTHS } = TP;
  const D = await TP.load();
  const G = ['small', 'medium', 'large'];
  const home = lang === 'en' ? '/en/projects/precios-storage/' : '/proyectos/precios-storage/';
  document.getElementById('home').href = home;
  document.getElementById('home').textContent = '← ' + t('Volver al proyecto', 'Back to the project');
  const lk = document.getElementById('lang'); lk.textContent = lang === 'en' ? 'ES' : 'EN'; lk.href = lang === 'en' ? '?' : '?lang=en';
  const PLAN = compare(D, D.plan, 'mid');
  const incMgr = D.inc_dollars['14'] - D.mgr_gain;
  const y1 = PLAN.y1 + incMgr, full = PLAN.full + incMgr;
  const zs = (z) => z.replace('x', '×');

  const SECTIONS = [
    ['problema', t('El problema', 'The problem')], ['datos', t('Los datos', 'The data')], ['walt', t('La teoría de Walt', "Walt's theory")],
    ['test', t('El test de precios', 'The price test')], ['aumentos', t('Aumentos de alquiler', 'Rent increases')],
    ['plan', t('El plan 2027', 'The 2027 plan')], ['resultado', t('Resultado', 'Result')],
  ];
  document.getElementById('tabs').innerHTML = SECTIONS.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('');

  const app = document.getElementById('app');
  app.innerHTML = `
  <header class="hero">
    <span class="tag">${t('Caso completo · precios y elasticidad', 'Full case study · pricing and elasticity')}</span>
    <h1>${t('¿Al cliente le importa el precio? Un plan de tarifas para 12 depósitos', 'Does price matter? A rate plan for 12 storage facilities')}</h1>
    <p class="lede">${t(
      'Tallpine Self Storage fija sus tarifas a ojo. El fundador dice que el precio no importa. Usé dos experimentos aleatorios que nadie había analizado para medir cuánto reacciona cada cliente, y armé un plan 2027 por tamaño de unidad que el banco y el fundador pueden aceptar.',
      "Tallpine Self Storage sets its rates by gut feel, and the founder says price doesn't matter. I used two randomized experiments nobody had analysed to measure how much customers react, and built a 2027 plan per unit size that both the bank and the founder can accept.")}</p>
    <div class="kpis">
      <div class="card kpi"><b>${nf(D.eps.mid.small, 1)} / ${nf(D.eps.mid.medium, 1)} / ${nf(D.eps.mid.large, 1)}</b><span>${t('elasticidad de unidades chicas / medianas / grandes', 'elasticity of small / medium / large units')}</span></div>
      <div class="card kpi"><b>14%</b><span>${t('aumento estándar recomendado (hoy: 2% a 23% a criterio)', 'recommended standard increase (today: 2% to 23%, by feel)')}</span></div>
      <div class="card kpi"><b>${susd(Math.round(y1 / 100) * 100)}</b><span>${t('ganancia extra por mes en 2027', 'extra profit per month in 2027')}</span></div>
      <div class="card kpi"><b>${susd(Math.round(full / 100) * 100)}</b><span>${t('por mes con el efecto completo, ocupación sobre el 85% del banco', 'per month at full effect, occupancy above the bank’s 85%')}</span></div>
    </div>
    <p class="note" style="margin-top:16px">${t('Escenario simulado: Tallpine, Renee, Walt y los datos son ficticios, creados para practicar. El análisis, el código y los números son reales.', 'Simulated scenario: Tallpine, Renee, Walt and the data are fictional, created for practice. The analysis, code and numbers are real.')}</p>
  </header>

  <section id="problema"><div class="sh"><span class="n">01</span><h2>${SECTIONS[0][1]}</h2></div>
    <div class="prose">
      <p>${t('Tallpine tiene 12 depósitos alrededor de Raleigh, Durham y Chapel Hill, con unas 5.400 unidades de 5×5 a 10×30, todas mes a mes. Gana plata de dos formas: la <b>tarifa de calle</b> (lo que paga un cliente nuevo) y los <b>aumentos</b> a quienes ya alquilan (una carta, y 30 días después el alquiler nuevo).',
        'Tallpine runs 12 facilities around Raleigh, Durham and Chapel Hill, about 5,400 units from 5×5 lockers to 10×30 drive-ups, all month to month. It makes money two ways: the <b>street rate</b> (what a new customer pays) and <b>rent increases</b> for existing tenants (a letter, then the new rent 30 days later).')}</p>
      <div class="quote">${t('"Todos los abriles subimos las tarifas y mayo siempre es nuestro mejor mes. Subí todo un 10% y dejá de preocuparte."', '"Every April we raise rates, and May is always our best month. Raise everything 10% and stop worrying."')}<cite>Walt, ${t('fundador', 'founder')}</cite></div>
      <p>${t('Renee Castillo, directora de operaciones, no estaba tan segura: las unidades chicas siempre tienen vacías y las grandes siempre están llenas. Y en 2025 corrieron dos experimentos que nadie había mirado:', "Renee Castillo, Director of Operations, wasn't so sure: the small units always have empties and the big ones are always full. And in 2025 they had run two experiments nobody had looked at:")}</p>
      <ul>
        <li>${t('<b>Tarifas:</b> de marzo a octubre, cada tamaño de cada sede recibió cada 4 semanas un precio al azar: 20% o 10% por debajo o por encima de lo normal.', '<b>Street rates:</b> March to October, every 4 weeks each size at each facility got a random price: 20% or 10% below or above normal.')}</li>
        <li>${t('<b>Aumentos:</b> todas las cartas de febrero a diciembre se asignaron al azar a 0%, 6%, 10%, 14% o 18%.', '<b>Increases:</b> every letter from February to December was randomly assigned 0%, 6%, 10%, 14% or 18%.')}</li>
      </ul>
      <p>${t('Pedía seis cosas: una tabla semanal limpia, revisar la teoría de Walt, cuánto reaccionan los clientes nuevos por tamaño (con rango), cuántos inquilinos echa cada aumento, un plan 2027 en dólares por mes y una página para Walt.',
        'She wanted six things: a clean weekly table, a check of Walt’s theory, how price-sensitive new customers are by size (with a range), how many tenants each increase pushes out, a 2027 plan in dollars per month, and one page for Walt.')}</p>
    </div>
  </section>

  <section id="datos"><div class="sh"><span class="n">02</span><h2>${SECTIONS[1][1]}</h2></div>
    <div class="prose"><p>${t('Seis CSV: un libro de alquileres (20.928 filas), el registro de cambios de tarifa que cargan a mano los encargados, 9.857 cartas de aumento, el mix de unidades, las sedes y un relevamiento mensual de la competencia. En enero de 2025 cambiaron de sistema, y se nota.',
      'Six CSVs: a rental ledger (20,928 rows), the rate-change log the managers type in by hand, 9,857 increase letters, the unit mix, the facilities and a monthly competitor survey. They switched software in January 2025, and it shows.')}</p></div>
    <div class="card fig tbl"><table>
      <tr><th>${t('Problema', 'Issue')}</th><th class="n">${t('Filas', 'Rows')}</th><th>${t('Qué hice', 'What I did')}</th></tr>
      ${[
        [t('Alquileres importados dos veces en el cambio de sistema', 'Rentals imported twice in the software switch'), '166', t('Borré los duplicados exactos', 'Dropped exact duplicates')],
        [t('Sede escrita como nombre ("Tallpine Cary") o "TP03"', 'Facility as a name ("Tallpine Cary") or "TP03"'), '~9.800', t('Mapeada a TP-03', 'Mapped to TP-03')],
        [t('24 formas de escribir 6 tamaños ("10X10 CC", "10 x 20")', '24 spellings of 6 sizes ("10X10 CC", "10 x 20")'), '~8.700', t('Normalizadas', 'Normalised')],
        [t('Dos formatos de fecha en la misma columna', 'Two date formats in the same column'), t('sistema viejo', 'old system'), t('Cada formato leído por separado, nunca adivinado', 'Each format parsed explicitly, never guessed')],
        [t('Mudanza el 1/1/1900 (el "ninguna" del sistema viejo)', 'Move-out on 1 Jan 1900 (old system’s "none")'), '161', t('En blanco: siguen alquilando', 'Blank: still renting')],
        [t('Traslados entre unidades', 'Transfers between units'), '386', t('No cuentan como clientes nuevos ni como bajas', 'Not new customers, not move-outs')],
        [t('Dos tarifas distintas el 1/1/2024 (saldo inicial vs. encargado)', 'Two different rates on 1 Jan 2024 (opening balance vs manager)'), '9', t('Gana la del encargado (los alquileres de enero la confirman)', 'Manager row wins (January move-in rents confirm it)')],
        [t('US$1.560 en lugar de US$156 durante dos días', '$1,560 instead of $156 for two days'), '1', t('Error de tipeo: queda US$156', 'Typo: $156 stays')],
        [t('Bloque 5 del test con 51 de 72 filas', 'Test block 5 has 51 of 72 rows'), '21', t('El registro solo anota cambios: precio igual al bloque 4', 'The log only records changes: same price as block 4')],
      ].map((r) => `<tr><td>${r[0]}</td><td class="n">${lang === 'en' ? r[1].replace('.', ',') : r[1]}</td><td>${r[2]}</td></tr>`).join('')}
    </table></div>
    <div class="callout"><b>${t('Una prueba que valida todo junto:', 'One test that checks it all at once:')}</b> ${t('si el registro de tarifas limpio está bien, el primer alquiler de cada cliente nuevo tiene que ser igual a la tarifa publicada ese día. Lo es en el <b>99,94%</b> de 15.580 ingresos (los 10 que no coinciden entraron el 1/1/2024 con el precio de diciembre).', 'if the cleaned rate log is right, every new customer’s first rent must equal the posted rate that day. It does for <b>99.94%</b> of 15,580 move-ins (the 10 that don’t all moved in on 1 Jan 2024 at the December price).')}</div>
    <div class="prose"><p>${t('Con eso armé la tabla que pedía Renee: <b>10.944 filas</b>, una por sede × tamaño × semana (de lunes), con tarifa, ingresos nuevos, unidades ocupadas y totales. Elegí cualquier combinación:', 'With that I built the table Renee asked for: <b>10,944 rows</b>, one per facility × size × Monday week, with street rate, new move-ins, units occupied and total units. Pick any combination:')}</p></div>
    <div class="card fig"><h4>${t('La tabla semanal, por dentro', 'Inside the weekly table')}</h4>
      <div class="ctrl"><select id="selF"></select><select id="selZ"></select><span class="legend"><span><i style="background:var(--pine)"></i>${t('tarifa de calle', 'street rate')}</span><span><i style="background:var(--amber);height:8px"></i>${t('ingresos por semana', 'move-ins per week')}</span><span><i style="background:var(--amber-2);height:8px;opacity:.5"></i>${t('test 2025', '2025 test')}</span></span></div>
      <div id="chHist"></div><div class="cap" id="capHist"></div></div>
  </section>

  <section id="walt"><div class="sh"><span class="n">03</span><h2>${SECTIONS[2][1]}</h2></div>
    <div class="prose"><p>${t('Walt tiene razón en algo: mayo siempre le gana a abril. Pero eso no prueba que el precio no importe. Los encargados subieron todas las tarifas el 1 de abril de 2024 y de 2026. En 2025 <b>no hubo aumento en abril</b>: estaba corriendo el test.', 'Walt is right about one thing: May always beats April. But that doesn’t prove price doesn’t matter. Managers raised every rate on 1 April 2024 and 2026. In 2025 there was <b>no April raise</b>: the test was running.')}</p></div>
    <div class="card fig"><h4>${t('Ingresos nuevos por mes, los tres años', 'New move-ins per month, all three years')}</h4><div class="sub">${t('Por fecha real de ingreso · pasá el mouse por un mes', 'By actual move-in date · hover a month')}</div><div id="chWalt"></div><div class="legend" id="legWalt"></div></div>
    <div class="chips" id="chipsWalt"></div>
    <div class="row2">
      <div class="card fig"><h4>${t('Mismo mes, otro precio: 2026 contra 2025', 'Same month, different price: 2026 vs 2025')}</h4><div class="sub">${t('Tarifas 6–17% más caras; marzo a octubre, 4,6% menos ingresos', 'Rates 6–17% higher; March to October, 4.6% fewer move-ins')}</div><div id="chYoY"></div></div>
      <div class="card fig"><h4>${t('Por qué los datos "normales" engañan', 'Why the "normal" data mislead')}</h4><div class="sub">${t('La misma regresión, tres formas', 'The same regression, three ways')}</div><div id="chNaive"></div>
        <div class="cap">${t('Con precios de los encargados el resultado cambia de −0,9 a −1,5 según qué controle: suben cuando el depósito se llena y bajan cuando se vacía. Con precios al azar ese problema desaparece.', 'With manager-set prices the answer moves from −0.9 to −1.5 depending on the controls: they raise when a facility fills up and cut when it empties. With random prices that problem goes away.')}</div></div>
    </div>
    <div class="callout amber">${t('<b>Respuesta para Renee:</b> el patrón de Walt es la temporada de mudanzas. En 2025, sin aumento en abril, mayo subió 25%, lo mismo que en los años con aumento. Y en 2026, con tarifas ~12% más caras, la temporada trajo 4,6% menos clientes que en 2025. Los clientes sí reaccionan al precio: la temporada es más grande que el efecto del precio y lo tapa.', "<b>Answer for Renee:</b> Walt’s pattern is the moving season. In 2025, with no April raise, May still jumped 25%, about the same as in the years with one. And in 2026, with rates ~12% higher, the busy season brought 4.6% fewer customers than 2025. Customers do react to price: the season is just bigger than the price effect and hides it.")}</div>
  </section>

  <section id="test"><div class="sh"><span class="n">04</span><h2>${SECTIONS[3][1]}</h2></div>
    <div class="prose">
      <p>${t('Como el precio se sorteó, comparar semanas con precio alto y bajo (misma sede, mismo tamaño, misma semana del año) mide el efecto del precio y nada más. Primero verifiqué el sorteo: cada nivel salió exactamente 48 veces por grupo, y la ocupación al empezar cada bloque era la misma en los cuatro niveles.', 'Because the price was drawn at random, comparing high-price and low-price weeks (same facility, same size, same week of the year) measures the price effect and nothing else. First I checked the draw: each level came up exactly 48 times per group, and occupancy at the start of each block was the same across the four levels.')}</p>
      <p>${t('La <b>elasticidad</b> es cuánto cambian los ingresos (en %) cuando el precio sube 1%. −2 quiere decir: +10% de precio, ~18% menos clientes.', '<b>Elasticity</b> is the % change in move-ins for a 1% price change. −2 means: +10% on the price, ~18% fewer customers.')}</p>
    </div>
    <div class="card fig"><h4>${t('Precio del test contra ingresos', 'Test price vs move-ins')}</h4><div class="sub">${t('Ingresos por semana relativos al promedio de cada sede × tamaño durante el test', 'Move-ins per week relative to each facility × size average during the test')}</div><div id="chRaw"></div><div class="legend" id="legRaw"></div></div>
    <h3>${t('La trampa: un depósito lleno no puede recibir más clientes', 'The trap: a full building can’t take more customers')}</h3>
    <div class="prose"><p>${t('Cuando una combinación está llena, un precio bajo no genera más ingresos: no hay qué alquilar. Las unidades grandes tenían 2 o menos vacías en el <b>' + pct(D.test_full_share.large) + '</b> de las semanas del test. Si se cuentan esas semanas, la demanda que crea un precio bajo queda escondida y el cliente parece menos sensible de lo que es.', 'When a combination is full, a cheap price can’t produce more move-ins: there’s nothing to rent. Large units had 2 or fewer empties in <b>' + pct(D.test_full_share.large) + '</b> of test weeks. Counting those weeks hides the demand a low price creates and makes customers look less sensitive than they are.')}</p></div>
    <div class="row2">
      <div class="card fig"><h4>${t('Elasticidad por grupo', 'Elasticity by group')}</h4>
        <div class="ctrl"><div class="seg" id="segCens"><button data-k="all">${t('Todas las semanas', 'All weeks')}</button><button data-k="room" class="on">${t('Con lugar para alquilar', 'With room to rent')}</button></div></div><div id="chGroup"></div>
        <div class="cap">${t('Regresión de Poisson con efectos fijos de sede × tamaño y de semana; error estándar agrupado por combinación. Barras: rango del 95%.', 'Poisson regression with facility × size and week fixed effects; standard errors clustered by combination. Bars: 95% range.')}</div></div>
      <div class="card fig"><h4>${t('Por tamaño', 'By unit size')}</h4><div class="sub">${t('Menos datos por tamaño, rangos más anchos', 'Less data per size, wider ranges')}</div><div id="chSize"></div></div>
    </div>
    <div class="card fig"><h4>${t('¿Qué significa en clientes?', 'What does it mean in customers?')}</h4>
      <div class="ctrl">${t('Cambio de tarifa', 'Rate change')} <input type="range" id="calcIn" min="-20" max="20" step="1" value="10"> <b class="num" id="calcV"></b></div>
      <div class="calc" id="calcOut"></div>
      <div class="cap">${t('Rango: extremos del intervalo del 95%. Además verifiqué que quien entró con precio alto no se va antes: no lo hace.', 'Range: ends of the 95% interval. I also checked that customers who moved in at a high test price don’t leave sooner: they don’t.')}</div></div>
  </section>

  <section id="aumentos"><div class="sh"><span class="n">05</span><h2>${SECTIONS[4][1]}</h2></div>
    <div class="prose">
      <p>${t('El grupo A recibió una carta diciendo que su alquiler no cambia: la comparación justa (mismo momento, misma carta, sin aumento). Cuento las bajas desde la <b>fecha de la carta</b>, porque muchos se van antes de que empiece el alquiler nuevo, y dejo cada carta en su grupo aunque un encargado haya perdonado el aumento después: eso también es parte de lo que produce una política de mandar X%.', 'Group A got a letter saying their rent stays the same: the fair comparison (same timing, same letter, no increase). I count move-outs from the <b>letter date</b>, because many leave before the new rent starts, and keep every letter in its group even if a manager later waived it: that is part of what a policy of sending X% produces.')}</p>
    </div>
    <div class="row2">
      <div class="card fig"><h4>${t('Quiénes siguen alquilando después de la carta', 'Who is still renting after the letter')}</h4><div class="sub">${t('Pasá el mouse por un día', 'Hover a day')}</div><div id="chSurv"></div><div class="legend" id="legSurv"></div></div>
      <div class="card fig"><h4>${t('Bajas extra cada 100 cartas, contra el 0%', 'Extra move-outs per 100 letters, vs 0%')}</h4>
        <div class="ctrl"><div class="seg" id="segWin"></div></div><div id="chExtra"></div><div class="cap" id="capExtra"></div></div>
    </div>
    <div class="prose"><p>${t('Un modelo de riesgos proporcionales por tramos lo resume: cada punto extra de aumento sube el riesgo diario de irse un <b>' + nf((D.hr[0][0] - 1) * 100, 1) + '%</b> los primeros 60 días, un <b>' + nf((D.hr[1][0] - 1) * 100, 1) + '%</b> entre los días 60 y 180, y <b>nada</b> después. El aumento <i>adelanta</i> bajas: parte de esa gente se iba a ir igual dentro del año.', 'A piecewise proportional-hazards model sums it up: each extra point of increase raises the daily chance of leaving by <b>' + nf((D.hr[0][0] - 1) * 100, 1) + '%</b> in the first 60 days, <b>' + nf((D.hr[1][0] - 1) * 100, 1) + '%</b> in days 60-180, and <b>nothing</b> after that. The increase <i>pulls departures forward</i>: some of these people would have left within the year anyway.')}</p>
      <h3>${t('¿Conviene un aumento más grande?', 'Is a bigger increase worth it?')}</h3>
      <p>${t('Para cada tamaño de aumento calculé el alquiler cobrado en los 12 meses después de la carta. La pregunta clave es qué pasa con la unidad cuando alguien se va. Con 84–90% de ocupación en todos los tamaños, los clientes nuevos llegan por la tarifa de calle, no porque haya una vacía más: <b>la unidad liberada no se vuelve a alquilar</b>, y un inquilino perdido es alquiler perdido. La línea punteada muestra el caso contrario (se realquila en ~45 días), que solo aplica si un tamaño está lleno.', 'For each increase size I computed the rent collected in the 12 months after the letter. The key question is what happens to the unit when someone leaves. At 84–90% occupancy for every size, new customers come because of the street rate, not because there’s one more empty unit: <b>the freed unit isn’t re-rented</b>, so a lost tenant is lost rent. The dashed line shows the opposite case (re-rented in ~45 days), which only applies when a size is full.')}</p></div>
    <div class="row2">
      <div class="card fig"><h4>${t('Alquiler extra en 12 meses según el aumento', 'Extra rent over 12 months by increase size')}</h4><div class="sub">${t('Línea llena: la unidad no se realquila (caso normal)', 'Solid: unit not re-rented (normal case)')}</div><div id="chVal"></div><div class="legend" id="legVal"></div></div>
      <div class="card fig"><h4>${t('Lo que hacen hoy los encargados', 'What managers do today')}</h4><div class="sub">${t('Aumentos fuera del test en 2026 (cartas por punto %)', 'Increases outside the test in 2026 (letters per % point)')}</div><div id="chMgr"></div>
        <div class="cap">${t('Mismo promedio (~14%) pero muy disperso. Como la ganancia se aplana y después cae, un 14% para todos rinde más que la mezcla: ', 'Same average (~14%) but widely spread. Because the gain flattens and then falls, one 14% for everyone earns more than the mix: ')}<b>${susd(D.inc_dollars['14'])}</b> ${t('contra', 'vs')} <b>${susd(D.mgr_gain)}</b> ${t('por mes frente a no aumentar.', 'per month compared with no increase.')}</div></div>
    </div>
    <div class="callout amber">${t('<b>Recomendación:</b> un aumento estándar de <b>14%</b> para todos los tamaños (12% es prácticamente igual). Por encima de ~15% las bajas extra se comen el alquiler extra, más rápido en las medianas. Vale ', '<b>Recommendation:</b> one standard <b>14%</b> increase for every size (12% is practically the same). Above ~15% the extra move-outs eat the extra rent, fastest for medium units. Worth ')}<b>${susd(incMgr)}</b>${t('/mes más que la mezcla actual, y es fácil de explicar y de controlar.', '/month more than today’s mix, and it’s easy to explain and to enforce.')}</div>
  </section>

  <section id="plan"><div class="sh"><span class="n">06</span><h2>${SECTIONS[5][1]}</h2></div>
    <div class="prose"><p>${t('Para pasar de elasticidades a dólares simulé mes a mes cada una de las 72 combinaciones sede × tamaño durante 36 meses:', 'To get from elasticities to dollars I simulated each of the 72 facility × size combinations month by month for 36 months:')}</p>
      <ol class="steps">
        <li>${t('Arranca con la ocupación y los alquileres de hoy (noviembre 2026).', 'Start from today’s occupancy and in-place rents (November 2026).')}</li>
        <li>${t('Cada mes se va una parte de los inquilinos (la tasa histórica de ese tamaño en ese mes del año).', 'Each month some tenants leave (that size’s historical rate for that calendar month).')}</li>
        <li>${t('Llegan clientes al ritmo estacional de los últimos 12 meses, multiplicado por el efecto del precio:', 'Customers arrive at the seasonal pace of the last 12 months, times the price effect:')}<div class="formula">${t('ingresos = ritmo<sub>mes</sub> × (1 + cambio)<sup>elasticidad</sup>', 'move-ins = pace<sub>month</sub> × (1 + change)<sup>elasticity</sup>')}</div></li>
        <li>${t('Ninguna combinación pasa del 95% (la demanda que sobra se pierde): el tope se aplica por sede, donde importa.', 'No combination goes above 95% (extra demand is turned away): the cap is applied per facility, where it matters.')}</li>
        <li>${t('Los nuevos pagan la tarifa nueva; los actuales siguen con la suya. Ganancia = alquileres − US$85 por ingreso.', 'New customers pay the new rate; existing tenants keep theirs. Profit = rent − $85 per move-in.')}</li>
      </ol>
      <p>${t('Calibré la tasa de bajas para que "sin cambios" reproduzca la ocupación de los últimos 12 meses, y el simulador en JavaScript da exactamente lo mismo que el de Python.', 'I calibrated the move-out rate so "no change" reproduces the last 12 months’ occupancy, and the JavaScript simulator gives exactly the same numbers as the Python one.')}</p>
      <h3>${t('El límite que manda es el banco', 'The binding limit is the bank')}</h3>
      <p>${t('Mirando cada tamaño por separado, conviene subir todo lo mediano y grande al máximo (clientes poco sensibles, 10×30 seguido llenas). Pero cada aumento baja la ocupación, y el banco exige que el promedio de 12 meses de la empresa quede sobre el 85% en cada reporte trimestral. Subir todo lo que rinde la llevaría a ~82%.', 'Looking at each size on its own, it pays to raise every medium and large size to the max (low sensitivity, 10×30s often full). But every raise lowers occupancy, and the bank needs the company’s 12-month average above 85% at every quarterly report. Raising everything that pays would take it to ~82%.')}</p>
      <p>${t('Busqué el plan que más gana con las elasticidades centrales <b>pero que respeta el 85% incluso con las pesimistas</b>, en pasos menores al 15% que un encargado pueda publicar. Bajar las 5×5 cuesta poco y llena muchas unidades: esa ocupación es la que permite subir las grandes.', 'I searched for the plan that earns the most with the central elasticities <b>but still keeps 85% with the pessimistic ones</b>, in steps under 15% a manager can post. Cutting 5×5s costs little and fills many units: that occupancy is what lets the big units go up.')}</p></div>
    <div class="card fig tbl"><table id="planTbl"></table><div class="cap">${t('Rango: con las elasticidades del extremo pesimista y del optimista. "Efecto completo" = 2029, cuando casi todos los inquilinos entraron con la tarifa nueva.', 'Range: with the pessimistic and optimistic ends of the elasticities. "Full effect" = 2029, when almost every tenant moved in at the new rate.')}</div></div>
    <div class="row2">
      <div class="card fig"><h4>${t('Probá otros planes contra el banco', 'Try other plans against the bank')}</h4><div class="sub">${t('Ganancia con efecto completo y peor promedio de 12 meses', 'Full-effect profit and lowest 12-month average')}</div><div id="chAlt"></div></div>
      <div class="card fig"><h4>${t('Sedes para ajustar a mano', 'Facilities to adjust by hand')}</h4><div class="sub">${t('El plan es uno por tamaño; estas combinaciones quedarían muy lejos del resto', 'The plan is one per size; these combinations would end up far from the rest')}</div><div id="flags"></div></div>
    </div>
    <p><a class="cta" href="${home}#demo">${t('Abrir la mesa de precios interactiva →', 'Open the interactive rate desk →')}</a></p>
  </section>

  <section id="resultado"><div class="sh"><span class="n">07</span><h2>${SECTIONS[6][1]}</h2></div>
    <div class="prose">
      <p>${t('Renee aprobó el análisis sin cambios y lo lleva así al presupuesto 2027. Lo que más le sirvió: la comparación de 2025 (sin aumento, mayo subió igual 25%) para responderle a Walt, y la idea de que a su ocupación una unidad liberada no se realquila, así que un inquilino perdido es plata perdida.', 'Renee approved the analysis with no changes and is taking it into the 2027 budget as written. What helped her most: the 2025 comparison (no raise, May still up 25%) to answer Walt, and the point that at her occupancy a freed unit isn’t re-rented, so a lost tenant is lost money.')}</p>
      <p>${t('Sus dos decisiones, que comparto: la 10×10 es la más vendida y su rango va de poco a bastante sensible, así que va a empezar con +5% y mirar los ingresos después de la primavera. Y la suba de las 10×30 queda fuera de lo que se testeó (ya habían subido ~25% en 2026), así que entra con la regla que propuse: si en el primer trimestre los ingresos de 10×30 caen más de ~10%, se vuelve atrás.', 'Her two calls, which I agree with: the 10×10 is the best seller and its range runs from barely to quite sensitive, so she’ll start it at +5% and check move-ins after the spring. And the 10×30 raise is outside what was tested (rates already rose ~25% in 2026), so it goes in with the rule I proposed: if 10×30 move-ins fall more than ~10% in the first quarter, pull back.')}</p>
      <h3>${t('Qué haría después', 'What I’d do next')}</h3>
      <ul>
        <li>${t('Repetir un test chico de tarifas en 2027 para las 10×30 y las 10×10, alrededor de los precios nuevos.', 'Run a small rate test in 2027 for 10×30s and 10×10s, around the new prices.')}</li>
        <li>${t('Precios por sede: con más datos por combinación, la elasticidad local permitiría un plan por sede en vez de por tamaño.', 'Facility-level pricing: with more data per combination, local elasticities would allow a plan per facility instead of per size.')}</li>
        <li>${t('Seguir la encuesta de competidores: hoy la 10×10 queda ~10–15% por encima de la competencia cercana.', 'Keep an eye on the competitor survey: the 10×10 will sit ~10–15% above nearby competitors.')}</li>
      </ul>
    </div>
  </section>
  <footer><span>${t('Escenario con datos sintéticos. Tallpine Self Storage y sus personas son ficticios.', 'Scenario with synthetic data. Tallpine Self Storage and its people are fictional.')}</span><span>Kevin Leichen · 2026 · Python (pandas, statsmodels) + JavaScript</span></footer>`;

  // ---------- 02 weekly explorer
  const selF = document.getElementById('selF'), selZ = document.getElementById('selZ');
  selF.innerHTML = Object.entries(D.facilities).map(([k, v]) => `<option value="${k}">${k} · ${v}</option>`).join('');
  selZ.innerHTML = D.sizes.map((z) => `<option>${z}</option>`).join('');
  selF.value = 'TP-07'; selZ.value = '10x20';
  const weeks = D.weeks.map((w) => new Date(w + 'T00:00:00'));
  const ti = weeks.map((d) => d >= new Date('2025-03-03') && d <= new Date('2025-10-12'));
  function drawHist() {
    const h = D.hist[selF.value + '|' + selZ.value]; const host = document.getElementById('chHist');
    const pmax = Math.max(...h.p) * 1.08, pmin = Math.min(...h.p) * 0.9, mmax = Math.max(4, ...h.mi);
    const F = frame(host, { h: 250, m: { l: 50, r: 36, t: 10, b: 24 }, x: [0, weeks.length - 1], y: [pmin, pmax], yt: (v) => 'US$' + nf(v),
      xticks: weeks.map((d, i) => [d, i]).filter(([d, i]) => i === 0 || d.getFullYear() !== weeks[i - 1].getFullYear()).map(([, i]) => i), xt: (v) => String(weeks[Math.min(weeks.length - 1, Math.round(v) + 1)].getFullYear()) });
    const s = weeks.findIndex((x, i) => ti[i]), e = weeks.length - 1 - [...ti].reverse().findIndex(Boolean);
    el('rect', { x: F.x(s), width: F.x(e) - F.x(s), y: 0, height: F.H, fill: css('amber-2'), opacity: .18 }, F.g);
    const ym = (v) => F.H - (v / mmax) * F.H * 0.45, bw = Math.max(1, F.W / weeks.length - 0.6);
    h.mi.forEach((v, i) => { if (v) el('rect', { x: F.x(i) - bw / 2, width: bw, y: ym(v), height: F.H - ym(v), fill: css('amber'), opacity: .55 }, F.g); });
    const tx = el('text', { x: F.W + 6, y: ym(mmax) + 4 }, F.g); tx.textContent = mmax;
    line(F.g, h.p.map((v, i) => [F.x(i), F.y(v)]), { stroke: css('pine'), 'stroke-width': 2 });
    hoverX(F, weeks.map((_, i) => F.x(i)), (i) => `<b>${t('Semana del', 'Week of')} ${weeks[i].toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</b>${ti[i] ? ' · test' : ''}<br>${t('Tarifa', 'Street rate')}: <span class="m">${usd(h.p[i])}</span><br>${t('Ingresos', 'Move-ins')}: <span class="m">${h.mi[i]}</span><br>${t('Ocupación', 'Occupancy')}: <span class="m">${pct(h.occ[i], 1)}</span>`);
    const pre = h.p.slice(0, 52), last = h.p.slice(-26);
    document.getElementById('capHist').textContent = t(`Tarifa entre US$${nf(Math.min(...h.p))} y US$${nf(Math.max(...h.p))}. En la franja naranja el precio lo sorteaba la central; el resto del tiempo lo fijaba el encargado.`, `Rate between $${nf(Math.min(...h.p))} and $${nf(Math.max(...h.p))}. In the orange band corporate drew the price at random; the rest of the time the manager set it.`);
  }
  selF.onchange = selZ.onchange = drawHist; drawHist();

  // ---------- 03 Walt
  const YC = { 2024: css('muted'), 2025: css('amber'), 2026: css('pine') };
  (function () {
    const host = document.getElementById('chWalt'); const all = [].concat(...[2024, 2025, 2026].map((y) => D.walt[y].mi)).filter((v) => v != null);
    const F = frame(host, { h: 260, x: [0, 11], y: [0, Math.max(...all) * 1.1], xticks: [...Array(12).keys()], xt: (v) => MONTHS[v] });
    el('line', { x1: F.x(3), x2: F.x(3), y1: 0, y2: F.H, stroke: css('ink'), 'stroke-dasharray': '2 3', opacity: .5 }, F.g);
    const lab = el('text', { x: F.x(3) + 4, y: 10 }, F.g); lab.textContent = t('1 de abril', '1 April');
    for (const y of [2024, 2025, 2026]) {
      const pts = D.walt[y].mi.map((v, i) => [F.x(i), v == null ? null : F.y(v)]);
      line(F.g, pts, { stroke: YC[y], 'stroke-width': y === 2025 ? 3 : 2 });
      pts.forEach((p) => p[1] != null && el('circle', { cx: p[0], cy: p[1], r: 2.8, fill: YC[y] }, F.g));
    }
    hoverX(F, [...Array(12).keys()].map((i) => F.x(i)), (i) => `<b>${MONTHS[i]}</b>` + [2024, 2025, 2026].map((y) => `<br><span style="color:${YC[y]}">■</span> ${y}: <span class="m">${nf(D.walt[y].mi[i])}</span> ${t('ingresos', 'move-ins')} · ${t('tarifa media', 'avg rate')} <span class="m">${usd(D.walt[y].rate[i])}</span>`).join(''));
    document.getElementById('legWalt').innerHTML = [2024, 2025, 2026].map((y) => `<span><i style="background:${YC[y]}"></i>${y} ${y === 2025 ? t('(sin aumento en abril)', '(no April raise)') : t('(aumento en abril)', '(April raise)')}</span>`).join('');
    const am = (y) => D.walt[y].mi[4] / D.walt[y].mi[3] - 1;
    document.getElementById('chipsWalt').innerHTML = [2024, 2025, 2026].map((y) => `<div class="card chip" style="border-top:3px solid ${YC[y]}"><b>${spct(am(y), 0)}</b><span>${t('abril → mayo', 'April → May')} ${y}${y === 2025 ? t(' · sin aumento', ' · no raise') : t(' · con aumento', ' · with raise')}</span></div>`).join('');
  })();
  (function () {
    const host = document.getElementById('chYoY'); const ms = [2, 3, 4, 5, 6, 7, 8, 9];
    const rate = ms.map((m) => D.walt[2026].rate[m] / D.walt[2025].rate[m] - 1), mi = ms.map((m) => D.walt[2026].mi[m] / D.walt[2025].mi[m] - 1);
    const F = frame(host, { h: 220, x: [-0.5, ms.length - 0.5], y: [-0.35, 0.25], yt: (v) => spct(v, 0), xticks: ms.map((_, i) => i), xt: (v) => MONTHS[ms[v]] });
    el('line', { x1: 0, x2: F.W, y1: F.y(0), y2: F.y(0), stroke: css('ink'), opacity: .4 }, F.g);
    const bw = F.W / ms.length / 3;
    ms.forEach((m, i) => {
      for (const [v, c, off] of [[rate[i], css('pine'), -bw / 2 - 1], [mi[i], css('amber'), bw / 2 + 1]]) el('rect', { x: F.x(i) + off - bw / 2, width: bw, y: Math.min(F.y(v), F.y(0)), height: Math.abs(F.y(v) - F.y(0)), fill: c, rx: 2 }, F.g);
    });
    hoverX(F, ms.map((_, i) => F.x(i)), (i) => `<b>${MONTHS[ms[i]]}: 2026 ${t('vs', 'vs')} 2025</b><br>${t('Tarifa', 'Street rate')}: <span class="m">${spct(rate[i], 1)}</span><br>${t('Ingresos', 'Move-ins')}: <span class="m">${spct(mi[i], 1)}</span>`);
    host.insertAdjacentHTML('beforeend', `<div class="legend"><span><i style="background:var(--pine);height:8px"></i>${t('tarifa', 'street rate')}</span><span><i style="background:var(--amber);height:8px"></i>${t('ingresos', 'move-ins')}</span></div>`);
  })();
  function dots(host, rows, xr, opts = {}) {
    const F = frame(host, { h: opts.h || 40 + rows.length * 34, m: { l: opts.l || 150, r: 20, t: 6, b: 26 }, x: xr, y: [0, rows.length], yticks: [], xt: (v) => nf(v, 1) });
    el('line', { x1: F.x(0), x2: F.x(0), y1: 0, y2: F.H, stroke: css('ink'), opacity: .35 }, F.g);
    rows.forEach((r, i) => {
      const y = F.y(rows.length - i - 0.5);
      const lb = el('text', { x: -8, y: y + 4, 'text-anchor': 'end' }, F.g); lb.textContent = r.label; lb.setAttribute('fill', css('ink-2')); lb.setAttribute('font-size', '12');
      if (r.lo != null) el('line', { x1: F.x(r.lo), x2: F.x(r.hi), y1: y, y2: y, stroke: r.c, 'stroke-width': 5, opacity: .35, 'stroke-linecap': 'round' }, F.g);
      const c = el('circle', { cx: F.x(r.v), cy: y, r: 6, fill: r.c }, F.g);
      const vt = el('text', { x: F.x(r.v), y: y - 10, 'text-anchor': 'middle' }, F.g); vt.textContent = nf(r.v, 2); vt.setAttribute('fill', css('ink'));
      bindTip(c, () => r.tip);
    });
  }
  dots(document.getElementById('chNaive'), [
    { label: t('Encargados, sin temporada', 'Managers, no season'), v: D.naive.mgr_noseason, c: css('muted'), tip: t('Precios de los encargados, sin controlar la temporada', 'Manager prices, no season control') },
    { label: t('Encargados, + mes', 'Managers, + month'), v: D.naive.mgr_month, c: css('muted'), tip: t('Precios de los encargados, controlando mes × grupo', 'Manager prices, month × group control') },
    { label: t('Test (precio al azar)', 'Test (random price)'), v: D.naive.test, c: css('amber'), tip: t('Precio sorteado + efectos fijos de semana', 'Random price + week fixed effects') },
  ], [-2, 0.2]);

  // ---------- 04 test
  (function () {
    const host = document.getElementById('chRaw'); const lv = D.test_levels;
    const F = frame(host, { h: 250, x: [0.78, 1.22], y: [0.6, 1.45], xticks: lv, xt: (v) => spct(v - 1, 0), yt: (v) => nf(v, 1) + '×' });
    el('line', { x1: 0, x2: F.W, y1: F.y(1), y2: F.y(1), stroke: css('ink'), opacity: .35 }, F.g);
    for (const g of G) {
      const pts = D.test_raw[g].map((v, i) => [F.x(lv[i]), F.y(v)]);
      line(F.g, pts, { stroke: css(g), 'stroke-width': 2.4 }); pts.forEach((p) => el('circle', { cx: p[0], cy: p[1], r: 4, fill: css(g) }, F.g));
    }
    hoverX(F, lv.map((v) => F.x(v)), (i) => `<b>${t('Precio', 'Price')} ${spct(lv[i] - 1, 0)} ${t('vs normal', 'vs normal')}</b>` + G.map((g) => `<br><span style="color:var(--${g})">■</span> ${GROUP_NAME[g]}: <span class="m">${nf(D.test_raw[g][i], 2)}×</span> ${t('el promedio', 'average')}`).join(''));
    document.getElementById('legRaw').innerHTML = G.map((g) => `<span><i style="background:var(--${g})"></i>${GROUP_NAME[g]} (${g === 'small' ? '5×5, 5×10' : g === 'medium' ? '10×10, 10×15' : '10×20, 10×30'})</span>`).join('');
  })();
  function drawGroup(k) {
    document.querySelectorAll('#segCens button').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
    const S = D.elast_samples[k];
    dots(document.getElementById('chGroup'), G.map((g) => ({ label: GROUP_NAME[g], v: S[g][0], lo: S[g][1], hi: S[g][2], c: css(g),
      tip: `<b>${GROUP_NAME[g]}</b>: <span class="m">${nf(S[g][0], 2)}</span> (${nf(S[g][1], 2)} ${t('a', 'to')} ${nf(S[g][2], 2)})<br>${t('+10% de precio →', '+10% price →')} ${spct(Math.pow(1.1, S[g][0]) - 1, 0)} ${t('ingresos', 'move-ins')}` })), [-3, 0.4], { l: 80 });
  }
  document.querySelectorAll('#segCens button').forEach((b) => (b.onclick = () => drawGroup(b.dataset.k))); drawGroup('room');
  dots(document.getElementById('chSize'), D.sizes.map((z) => { const e = D.elast_size[z]; return { label: zs(z), v: e.elasticity, lo: e.low, hi: e.high, c: css(D.size_group[z]),
    tip: `<b>${zs(z)}</b>: <span class="m">${nf(e.elasticity, 2)}</span> (${nf(e.low, 2)} ${t('a', 'to')} ${nf(e.high, 2)})` }; }), [-3, 0.6], { l: 60 });
  const calcIn = document.getElementById('calcIn');
  function calc() {
    const c = +calcIn.value / 100; document.getElementById('calcV').textContent = spct(c, 0);
    document.getElementById('calcOut').innerHTML = G.map((g) => { const e = D.elast_group[g], f = (x) => Math.pow(1 + c, x) - 1, a = f(e.low), b = f(e.high);
      return `<div class="card" style="border-top:3px solid var(--${g})"><span style="font-size:12.5px;color:var(--muted)">${GROUP_NAME[g]}</span><b>${spct(f(e.elasticity), 0)}</b><span style="font-size:12.5px">${t('ingresos', 'move-ins')} (${spct(Math.min(a, b), 0)} ${t('a', 'to')} ${spct(Math.max(a, b), 0)})</span></div>`; }).join('');
  }
  calcIn.oninput = calc; calc();

  // ---------- 05 increases
  const GC = { A: css('muted'), B: '#8ecae6', C: '#219ebc', D: css('medium'), E: css('bad') }, GP = { A: 0, B: 6, C: 10, D: 14, E: 18 };
  (function () {
    const host = document.getElementById('chSurv'); const days = D.surv.A.map((_, i) => i * 5);
    const F = frame(host, { h: 250, x: [0, 365], y: [0.4, 1], yt: (v) => pct(v), xticks: [0, 30, 90, 180, 270, 365], xt: (v) => (v ? v + 'd' : '0') });
    el('line', { x1: F.x(30), x2: F.x(30), y1: 0, y2: F.H, stroke: css('ink'), 'stroke-dasharray': '2 3', opacity: .4 }, F.g);
    const lb = el('text', { x: F.x(30) + 4, y: F.H - 6 }, F.g); lb.textContent = t('empieza el alquiler nuevo', 'new rent starts');
    for (const k of 'ABCDE') line(F.g, D.surv[k].map((v, i) => [F.x(days[i]), F.y(v)]), { stroke: GC[k], 'stroke-width': k === 'A' || k === 'E' ? 2.6 : 1.6 });
    hoverX(F, days.map((d) => F.x(d)), (i) => `<b>${t('Día', 'Day')} ${days[i]}</b>` + 'ABCDE'.split('').map((k) => `<br><span style="color:${GC[k]}">■</span> ${k} (${GP[k]}%): <span class="m">${pct(D.surv[k][i], 1)}</span>`).join(''));
    document.getElementById('legSurv').innerHTML = 'ABCDE'.split('').map((k) => `<span><i style="background:${GC[k]}"></i>${k}: ${GP[k]}% (n=${D.groups_n[k]})</span>`).join('');
  })();
  const segWin = document.getElementById('segWin');
  segWin.innerHTML = ['30', '60', '90', '180', '365'].map((w) => `<button data-w="${w}"${w === '90' ? ' class="on"' : ''}>${w} ${t('días', 'days')}</button>`).join('');
  function drawExtra(w) {
    segWin.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.w === w));
    const E = D.extra_moveouts[w], ks = 'BCDE'.split(''); const host = document.getElementById('chExtra');
    const F = frame(host, { h: 230, x: [-0.5, 3.5], y: [-6, 18], xticks: [0, 1, 2, 3], xt: (v) => `${ks[v]} · ${GP[ks[v]]}%`, yt: (v) => (v > 0 ? '+' : '') + nf(v) });
    el('line', { x1: 0, x2: F.W, y1: F.y(0), y2: F.y(0), stroke: css('ink'), opacity: .4 }, F.g);
    ks.forEach((k, i) => {
      const [v, lo, hi] = E[k], x = F.x(i), bw = 34;
      const r = el('rect', { x: x - bw / 2, width: bw, y: Math.min(F.y(v), F.y(0)), height: Math.abs(F.y(v) - F.y(0)), fill: GC[k], rx: 3 }, F.g);
      el('line', { x1: x, x2: x, y1: F.y(lo), y2: F.y(hi), stroke: css('ink'), 'stroke-width': 1.3 }, F.g);
      const tx = el('text', { x: x + bw / 2 + 4, y: F.y(v) + 4 }, F.g); tx.textContent = (v > 0 ? '+' : '') + nf(v, 1); tx.setAttribute('fill', css('ink'));
      bindTip(r, () => `<b>${k}: ${GP[k]}%</b><br>${t('Bajas extra cada 100 cartas', 'Extra move-outs per 100 letters')}: <span class="m">${nf(v, 1)}</span><br>${t('Rango 95%', '95% range')}: ${nf(lo, 1)} ${t('a', 'to')} ${nf(hi, 1)}`);
    });
    document.getElementById('capExtra').innerHTML = t(`Con 0% (grupo A) igual se van <b>${nf(E.A, 1)}</b> de cada 100 en ${w} días. Las barras son lo que se suma por el aumento.`, `After a 0% letter (group A), <b>${nf(E.A, 1)}</b> in 100 leave within ${w} days anyway. The bars are what the increase adds.`);
  }
  segWin.querySelectorAll('button').forEach((b) => (b.onclick = () => drawExtra(b.dataset.w))); drawExtra('90');
  (function () {
    const host = document.getElementById('chVal');
    const F = frame(host, { h: 250, x: [0, 25], y: [-2, 13], xticks: [0, 5, 10, 15, 20, 25], xt: (v) => v + '%', yt: (v) => (v > 0 ? '+' : '') + nf(v) + '%' });
    el('rect', { x: F.x(12), width: F.x(15) - F.x(12), y: 0, height: F.H, fill: css('amber-2'), opacity: .25 }, F.g);
    el('line', { x1: 0, x2: F.W, y1: F.y(0), y2: F.y(0), stroke: css('ink'), opacity: .4 }, F.g);
    for (const g of G) { const c = D.inc_curves[g];
      line(F.g, c.tenant.map((v, i) => [F.x(i), F.y(v)]), { stroke: css(g), 'stroke-width': 2.6 });
      line(F.g, c.rerent.map((v, i) => [F.x(i), F.y(v)]), { stroke: css(g), 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }); }
    hoverX(F, [...Array(26).keys()].map((i) => F.x(i)), (i) => `<b>${t('Aumento', 'Increase')} ${i}%</b>` + G.map((g) => `<br><span style="color:var(--${g})">■</span> ${GROUP_NAME[g]}: <span class="m">${spct(D.inc_curves[g].tenant[i] / 100, 1)}</span> (${t('si se realquila', 'if re-rented')} ${spct(D.inc_curves[g].rerent[i] / 100, 1)})`).join(''));
    document.getElementById('legVal').innerHTML = G.map((g) => `<span><i style="background:var(--${g})"></i>${GROUP_NAME[g]}</span>`).join('') + `<span><i style="background:var(--amber-2)"></i>${t('zona óptima común 12–15%', 'common best zone 12–15%')}</span>`;
  })();
  (function () {
    const host = document.getElementById('chMgr'); const h = D.mgr_increase_hist, mx = Math.max(...h);
    const F = frame(host, { h: 210, x: [-0.5, 24.5], y: [0, mx * 1.1], xticks: [0, 6, 10, 14, 18, 24], xt: (v) => v + '%' });
    h.forEach((v, i) => { const r = el('rect', { x: F.x(i - 0.42), width: F.x(0.84) - F.x(0), y: F.y(v), height: F.H - F.y(v), fill: i === 14 ? css('amber') : css('pine'), opacity: i === 14 ? 1 : .55, rx: 1.5 }, F.g);
      bindTip(r, () => `<b>${i}–${i + 1}%</b>: <span class="m">${nf(v)}</span> ${t('cartas', 'letters')}`); });
  })();

  // ---------- 06 plan
  const pt = D.plan_tab; let tl = 0, tf = 0, tlo = 0, thi = 0;
  document.getElementById('planTbl').innerHTML = `<tr><th>${t('Tamaño', 'Size')}</th><th>${t('Decisión', 'Call')}</th><th class="n">${t('Tarifa hoy', 'Rate today')}</th><th class="n">2027</th><th class="n">${t('Ocupación 12m → 2029', 'Occupancy 12m → 2029')}</th><th class="n">${t('US$/mes 2027', '$/month 2027')}</th><th class="n">${t('Efecto completo (rango)', 'Full effect (range)')}</th></tr>` +
    D.sizes.map((z) => { const r = pt[z]; tl += r.con_y1; tf += r.con_full; tlo += r.con_full_lo; thi += r.con_full_hi;
      const call = r.change > 0 ? t('subir', 'raise') + ' ' + spct(r.change, 1) : r.change < 0 ? t('bajar', 'cut') + ' ' + spct(-r.change, 0).replace('+', '') : t('mantener', 'hold');
      return `<tr><td><b style="color:var(--${D.size_group[z]})">${zs(z)}</b></td><td>${call}</td><td class="n">${usd(r.street_now)}</td><td class="n">${usd(r.street_2027)}</td><td class="n">${pct(r.occ_now_12m, 1)} → ${pct(r.occ_2029, 1)}</td><td class="n">${susd(r.con_y1)}</td><td class="n">${susd(r.con_full)} <span style="color:var(--muted)">(${susd(Math.min(r.con_full_lo, r.con_full_hi))} ${t('a', 'to')} ${susd(Math.max(r.con_full_lo, r.con_full_hi))})</span></td></tr>`; }).join('') +
    `<tr><td colspan="5">${t('Tarifas de calle', 'Street rates')}</td><td class="n"><b>${susd(tl)}</b></td><td class="n"><b>${susd(tf)}</b> <span style="color:var(--muted)">(${susd(tlo)} ${t('a', 'to')} ${susd(thi)})</span></td></tr>
     <tr><td colspan="5">${t('Aumento estándar 14% (vs. mezcla actual)', 'Standard 14% increase (vs current mix)')}</td><td class="n">${susd(incMgr)}</td><td class="n">${susd(incMgr)}</td></tr>
     <tr><td colspan="5"><b>${t('Total', 'Total')}</b> · ${t('ocupación 12 meses mínima', 'lowest 12-month occupancy')} ${pct(PLAN.minTrailing, 1)}</td><td class="n"><b>${susd(tl + incMgr)}</b></td><td class="n"><b>${susd(tf + incMgr)}</b></td></tr>`;
  (function () {
    const alts = [
      { n: t('Sin cambios', 'No change'), p: {} },
      { n: t('Mi plan', 'My plan'), p: D.plan },
      { n: t('Walt: +10% a todo', 'Walt: +10% on all'), p: Object.fromEntries(D.sizes.map((z) => [z, 0.1])) },
      { n: t('Máximo sin el banco', 'Max, ignoring the bank'), p: { '5x5': 0.025, '5x10': 0.05, '10x10': 0.15, '10x15': 0.125, '10x20': 0.15, '10x30': 0.15 } },
      { n: t('Solo grandes', 'Large only'), p: { '10x20': 0.10, '10x30': 0.15 } },
    ].map((a) => { const r = compare(D, a.p, 'mid'), rl = compare(D, a.p, 'lo'); return Object.assign(a, { full: r.full, occ: r.minTrailing, occLo: rl.minTrailing }); });
    const host = document.getElementById('chAlt');
    const F = frame(host, { h: 250, m: { l: 52, r: 16, t: 14, b: 34 }, x: [0.80, 0.885], y: [-2000, 42000], xt: (v) => pct(v, 1), xn: 5, yt: (v) => 'US$' + nf(v / 1000) + 'k' });
    el('rect', { x: 0, width: F.x(0.85), y: 0, height: F.H, fill: css('bad'), opacity: .07 }, F.g);
    el('line', { x1: F.x(0.85), x2: F.x(0.85), y1: 0, y2: F.H, stroke: css('bad'), 'stroke-dasharray': '4 3' }, F.g);
    const bl = el('text', { x: F.x(0.85) - 4, y: 10, 'text-anchor': 'end' }, F.g); bl.textContent = t('el banco dice no', 'bank says no'); bl.setAttribute('fill', css('bad'));
    const xl = el('text', { x: F.W / 2, y: F.H + 30, 'text-anchor': 'middle' }, F.g); xl.textContent = t('peor promedio de 12 meses (central; raya = pesimista)', 'lowest 12-month average (central; dash = pessimistic)');
    alts.forEach((a, i) => {
      el('line', { x1: F.x(a.occLo), x2: F.x(a.occ), y1: F.y(a.full), y2: F.y(a.full), stroke: css('ink'), opacity: .35, 'stroke-width': 2 }, F.g);
      const mine = i === 1, c = el('circle', { cx: F.x(a.occ), cy: F.y(a.full), r: mine ? 8 : 6, fill: mine ? css('amber') : a.occ < 0.85 ? css('bad') : css('pine') }, F.g);
      const tx = el('text', { x: F.x(a.occ) + 10, y: F.y(a.full) + 4 }, F.g); tx.textContent = a.n; tx.setAttribute('fill', css('ink')); tx.setAttribute('font-size', '11.5');
      bindTip(c, () => `<b>${a.n}</b><br>${t('Efecto completo', 'Full effect')}: <span class="m">${susd(a.full)}</span>/${t('mes', 'month')}<br>${t('Peor promedio 12m', 'Lowest 12m average')}: <span class="m">${pct(a.occ, 1)}</span> (${t('pesimista', 'pessimistic')} ${pct(a.occLo, 1)})`);
    });
  })();
  const fl = D.plan_fac.filter((r) => r.flag);
  document.getElementById('flags').innerHTML = `<table><tr><th>${t('Sede', 'Facility')}</th><th>${t('Tamaño', 'Size')}</th><th class="n">${t('Ocup. 2029', 'Occ. 2029')}</th><th>${t('Sugerencia', 'Suggestion')}</th></tr>` +
    fl.sort((a, b) => b.avg - a.avg).map((r) => `<tr><td>${D.facilities[r.f]}</td><td>${zs(r.z)}</td><td class="n" style="color:${r.avg >= 0.93 ? 'var(--bad)' : 'var(--medium)'}">${pct(r.avg, 0)}</td><td>${r.avg >= 0.93 ? t('+5% local: rechaza clientes', '+5% locally: turning people away') : t('−5% local: muy vacía', '−5% locally: very empty')}</td></tr>`).join('') + '</table>';

  // tabs highlight
  const secs = SECTIONS.map(([id]) => document.getElementById(id));
  const tabs = [...document.querySelectorAll('#tabs a')];
  addEventListener('scroll', () => { let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 120) cur = i; }); tabs.forEach((a, i) => a.classList.toggle('on', i === cur)); }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => location.reload(), 400); });
})();
