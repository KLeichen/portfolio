// Alder Valley case study: text in both languages + interactive figures built from av.json.
const TX = {
  es: {
    kicker: 'Caso completo · enfermería hospitalaria · escenario simulado',
    title: 'Por qué un hospital gasta US$3M por año en enfermeros de agencia, y qué hacer',
    lede: 'Un hospital de 122 camas duplicó su gasto en agencia en un año y nadie sabía por qué. Limpié 22 meses de fichajes, facturas y censos, medí cada turno contra el ratio legal, probé las cuatro teorías del equipo, calculé cuántos enfermeros contratar y armé un modelo de optimización que hace el cronograma de una unidad en segundos.',
    sim: 'Hospital, personas y datos ficticios, creados para practicar un caso real de punta a punta.',
    toc: ['Problema', 'Datos', 'Gasto', 'Ratio', 'Causas', 'Contratar', 'Cronograma', 'Resultado'],
    s1: 'El problema', s2: 'Los datos y la limpieza', s3: 'Dónde va la plata', s4: '¿Se cumplió el ratio legal?', s5: 'Por qué: las cuatro teorías',
    s6: '¿Contratar o seguir pagando agencia?', s7: 'Un modelo para el cronograma de 3N', s8: 'Resultado',
    k: (k) => [
      ['money', AV.usdm(k.agency_2025) + ' → ' + AV.usdm(k.agency_2026_run_rate, 1), 'gasto en agencia, 2025 → ritmo 2026'],
      ['breach', AV.pct(k.short_pct), 'de los turnos por debajo del ratio legal'],
      ['', '14', 'contrataciones recomendadas (UTI 7, 3N 6, Clínica 4 1)'],
      ['', '−20%', 'costo del cronograma de 3N con el modelo, sin romper reglas'],
    ],
    p1: `<p>Alder Valley es un hospital comunitario con cinco unidades de internación: terapia intensiva (UTI), 3N, dos pisos de clínica médica y pediatría. La ley estatal fija un <strong>mínimo de enfermeros por paciente en cada turno</strong>. Cuando falta gente, hay cuatro salidas: horas extra, un enfermero del pool flotante, uno de agencia, o trabajar por debajo del ratio, que es un incumplimiento legal y un riesgo para los pacientes.</p>
      <div class="quote">"Estamos gastando más que nunca en agencia y el comité de finanzas quiere que explique por qué y qué voy a hacer. Cada uno tiene su teoría: la UTI no logra contratar, el 5.º piso perdió la mitad del equipo después del cambio de jefatura, 3N se complicó cuando pasó a step-down, la gente falta todos los fines de semana. No sé cuál de estas explica la plata."<cite>Grace Whitfield, directora de enfermería</cite></div>
      <p>Me pidió siete cosas: tablas limpias, el gasto en agencia y horas extra por unidad y mes, el cumplimiento del ratio turno por turno, qué teorías se sostienen, cuántos enfermeros contratar con su punto de equilibrio, un cronograma óptimo de dos semanas para 3N comparado con el de la jefa, y un resumen de una página para el comité.</p>`,
    p2: `<p>Seis archivos de cinco sistemas distintos: censo de pacientes cada 4 horas, 43.460 fichajes, 2.169 renglones de facturas de tres agencias, 1.909 ausencias avisadas, la nómina de RR. HH. y las posiciones presupuestadas. Cada sistema nombra las unidades a su manera (más de 40 nombres para 5 unidades) y el sistema de fichaje cambió el 1 de enero de 2026.</p>`,
    fixCols: ['Problema', 'Ejemplo crudo', 'Corrección', 'Filas'],
    fixes: [
      ['IDs sin el prefijo E0 en el sistema viejo', '1885', 'E01885', '24.158'],
      ['Dos formatos de hora; el nuevo con desfase UTC', '02/04/2025 18:49 · 2026-06-17T18:52-07:00', 'hora local del Pacífico', '19.477'],
      ['Fichajes importados dos veces (IDs T2…)', 'T2000190 = T1028258', 'se descartan', '388'],
      ['Fichajes sin salida', 'clock_out vacío', '12,0 h pagas (confirmado por la clienta)', '522'],
      ['Noches con cambio de hora (sistema viejo)', '1 nov 2025: 12 h', '13 h (y 11 h en marzo)', '61'],
      ['40+ nombres de unidad', 'Intensive Care · icu · Telemetry 3N · 5W · 3 North', 'ICU, STEP, MS4, MS5, PEDS', 'todas'],
      ['Agencias escritas de 9 formas, 3 formatos de fecha', 'APEX NURSE STAFFING · 18-Jul-2025 · $1,824.00', '3 agencias, fechas y montos normalizados', '2.169'],
      ['El mismo turno facturado dos veces', 'misma enfermera, fecha y turno en dos facturas', 'marcado y fuera de los turnos trabajados', '18'],
      ['Lecturas de censo duplicadas', '13 y 12 a la misma hora', 'la más alta (la opción segura)', '118'],
      ['Censo caído 16-19 feb 2026', 'sin lecturas', 'esos 20 turnos-unidad quedan fuera', '20'],
      ['Traslados en la nómina', 'una persona, dos filas (5.º piso → 3N)', 'es baja para la unidad, no para el hospital', '7'],
    ],
    p2b: `<p>El resultado es una tabla de <strong>45.223 turnos trabajados</strong> (43.072 propios, 2.151 de agencia) con unidad, fecha, día/noche, horas, tipo de pago y costo. El costo sigue las reglas de la clienta: tarifa 2026 dividida por 1,04 para turnos de 2025, +US$5/h de noche, horas extra a 1,5 × (tarifa + diferencial) y cargas sociales de 1,30 para el costo total.</p>`,
    p3: `<p>La agencia pasó de <strong>US$1,29M en 2025 a US$2,52M en los primeros diez meses de 2026</strong>, un ritmo de US$3,0M por año. Las horas extra crecieron mucho menos (US$0,83M → US$0,86M). Cada unidad tiene su propia historia: la UTI gasta siempre, el 5.º piso explota a mitad de 2025, 3N arranca en abril de 2026 y pediatría sube cada invierno.</p>`,
    spendKinds: { agency: 'Agencia', overtime: 'Horas extra' }, spendT: (k) => (k === 'agency' ? 'Gasto en agencia por unidad y mes' : 'Gasto en horas extra por unidad y mes'),
    spendCap: 'Pasá el mouse por un mes para ver el detalle por unidad. La línea punteada marca el paso de 3N a step-down.',
    p3b: `<h3>Las facturas: la sospecha de Grace era cierta</h3><p>Una de las agencias, Apex, <strong>facturó 18 turnos dos veces</strong>: la misma enfermera, la misma fecha y el mismo turno aparecen en dos facturas consecutivas, US$31.466 en total. Siempre es un turno cerca del final de un período que vuelve a aparecer en el siguiente, lo que parece sistemático. Las tarifas, en cambio, siguen una tabla de contrato limpia (nivel de unidad, +US$5 la noche, +6% en 2026) y todas las líneas cuadran.</p>`,
    dupT: 'Los 18 turnos facturados dos veces por Apex', dupCap: 'Cada punto es un turno cobrado dos veces; pasá el mouse para ver las dos facturas.',
    p4: `<p>La regla legal: <strong>enfermeros necesarios = techo(pico de pacientes en el turno / ratio) + 1 jefe de turno</strong>, que no toma pacientes. El ratio depende de la unidad, y 3N pasó de 1:4 a 1:3 el 1 de abril de 2026. Probalo:</p>`,
    calcUnit: 'Unidad', calcCensus: 'Pico de pacientes en el turno',
    formula: (c, r, n) => `techo(${c} / ${r}) + 1 jefe = <b>${n}</b> enfermeros`,
    slotT: '% de turnos bajo el ratio (rojo) y con enfermeros de más (azul), por franja', slotCap: 'Los fines de semana no son el problema: baja el censo pero no la dotación, así que sobran enfermeros más seguido.',
    slots: { wdD: 'Semana · día', wdN: 'Semana · noche', weD: 'Finde · día', weN: 'Finde · noche' },
    p4b: `<p>De 6.670 turnos-unidad, <strong>16,8% quedaron bajo el ratio</strong> y <strong>17,8% tuvieron enfermeros de más</strong>. Las dos cosas a la vez dicen que hay un problema de distribución además de uno de cantidad: 342 turnos de agencia cayeron en turnos que ya estaban cubiertos sin ellos, unos US$0,33M por año. Una revisión diaria de toda la casa dos horas antes del turno (mover un enfermero, cancelar una agencia) se pagaría sola.</p>`,
    p5: `<p>Para cada teoría crucé vacantes contra presupuesto, renuncias, ausencias y censo, y después un modelo mensual por unidad: cada FTE vacante se asocia a ~3 turnos premium más por mes (el resto lo cubre el pool o se trabaja corto), 15 veces el efecto de una ausencia.</p>`,
    theories: [
      ['"La UTI no logra contratar"', 't', 'Casi cierta', 'Le faltan entre 5 y 8 FTE contra presupuesto todo el período. Contrata (14 en 22 meses) pero pierde casi lo mismo (13), y un puesto tarda 5-6 meses en cubrirse.', 'icu'],
      ['"El 5.º piso perdió la mitad del equipo"', 'm', 'Cierta, exagerada: un tercio', '15 renuncias de junio a diciembre 2025 (antigüedad mediana 7,5 años, 6 jefes de turno), más 5 traslados a 3N. Ya se reconstruyó con 23 contrataciones.', 'ms5'],
      ['"3N se complicó al pasar a step-down"', 't', 'Cierta', 'Mismos pacientes, pero 1:3 en vez de 1:4 suma ~1,8 enfermeros por turno. El presupuesto subió recién en julio y ninguno de los 8,4 FTE nuevos está cubierto.', 'step'],
      ['"La gente falta todos los fines de semana"', 'f', 'Débil', 'Faltan un poco más (5,2% contra 3,8%), pero los fines de semana son los turnos mejor cubiertos. El problema real es el aviso: 57% llega con menos de 4 horas.', 'call'],
    ],
    p5b: `<p>Y una quinta que nadie mencionó: <strong>pediatría es estacional</strong>. No tiene vacantes; su gasto en agencia es todo de diciembre a marzo, cuando los pacientes suben ~50%.</p>`,
    p6: `<p>Un turno cubierto de tres formas, con el costo total (tarifa mediana de la unidad, diferencial nocturno, cargas sociales, y las licencias repartidas sobre los turnos que realmente se trabajan):</p>`,
    costT: 'Costo de un turno de 12 h, por unidad', costCap: 'Reemplazar un turno de agencia ahorra US$460-660; reemplazar horas extra casi nada.',
    costK: { staff: 'Enfermero propio', ot: 'Horas extra', ag: 'Agencia' },
    p6b: `<h3>El punto de equilibrio</h3><p>Una contratación (0,9 FTE) trabaja ~136 turnos al año y tiene un costo único de ~US$30-33k (US$12.000 de orientación más 6 semanas pagas antes de contar en la dotación). <strong>Se paga sola si reemplaza unos 2 turnos de agencia por semana</strong>, aunque el resto de sus turnos no hiciera falta. Una contratación que reemplaza agencia queda en positivo 10-12 meses después de aprobar el puesto.</p>
      <p>Para cuántos contratar, calculé los enfermeros que cada unidad necesita por semana con la regla del ratio (últimos 6 meses), los turnos que de verdad rinde un FTE según los fichajes, y una parte justa del pool flotante, que hoy 3N usa a la mitad:</p>`,
    recCols: ['Unidad', 'Contratar', 'Por qué'],
    recWhy: {
      ICU: '~12-13 turnos de agencia por semana y ~3 bajo ratio. Todo dentro del presupuesto. Publicar primero: 5,5 meses para cubrir.',
      STEP: 'Dentro del nuevo presupuesto. Reemplaza su agencia y le devuelve ~7 turnos por semana al pool, que cubre la agencia del 5.º piso.',
      MS4: 'Agencia chica pero constante. Necesita +0,9 FTE de presupuesto.',
      MS5: 'Con su parte del pool ya cubre lo que necesita. Cubrir bajas y cuidar a los nuevos.',
      PEDS: 'Estacional: contrato de agencia de 13 semanas para el invierno.',
    },
    p6c: '',
    cta1: 'Probá el plan: cambiá las contrataciones por unidad y mirá el ahorro, el costo único y los turnos bajo ratio cubiertos.', ctaBtn1: 'Abrir el simulador →',
    p7: `<p>La jefa de 3N arma el cronograma a mano en una planilla y le lleva dos días. Lo formulé como un <strong>problema de programación entera</strong> (PuLP + HiGHS): elegir quién trabaja cada turno de las dos semanas cumpliendo todas las reglas al menor costo.</p>`,
    model: `<span class="c"># variables (n = enfermera, d = día, s = día/noche)</span>
x[n,d,s] ∈ {0,1}   trabaja ese turno        c[n,d,s] ∈ {0,1}   es jefe de turno
ot[n] ≥ 0          turnos extra             f[d,s], a[d,s] ≥ 0  pool y agencia
p[n,d] ∈ {0,1}     franco pedido no respetado

<span class="k">min</span>  Σ 18·tarifa[n]·ot[n] + Σ 840·f[d,s] + 1680·a[d,s] + Σ 100·p[n,d]

<span class="c"># reglas</span>
Σn x + f + a ≥ techo(p80/3)+1      cubrir cada turno con el pronóstico p80
Σn c = 1, c ≤ x, solo habilitadas  un jefe de turno de 3N por turno
Σd,s x[n] = debe[n] + ot[n]        turnos debidos (menos licencias), extra ≤ ofrecido
x[n,d,D] + x[n,d,N] ≤ 1            un turno por día
x[n,d,N] + x[n,d+1,D] ≤ 1          nunca día después de noche
Σ 4 días seguidos ≤ 3              máximo 3 seguidos;  ≤ 4 por semana dom-sáb
Σ fines de semana ≥ 2 (0,9 FTE)    o ≥ 1 el resto
licencias y capacitaciones libres, sin noche antes de capacitación
f[d,s] ≤ pool disponible[d,s]`,
    p7b: `<p>Se resuelve en dos etapas. Muchos cronogramas empatan en costo (un enfermero de agencia cuesta lo mismo en cualquier turno), y la primera versión puso 8 de agencia en un solo turno con una enfermera propia. La segunda etapa mantiene el costo mínimo y reparte el pool y la agencia lo más parejo posible: nunca más de 2 externos por turno.</p>
      <p>La unidad necesita 250 turnos de enfermería y sus enfermeras deben 193 después de licencias, así que 57 tienen que salir de horas extra, pool o agencia.</p>`,
    schedT: 'Costo extra del período: borrador de la jefa vs modelo',
    p7c: `<p>El modelo usa todas las horas extra que la gente ofreció (21 en vez de 3), baja la agencia de 40 a 18 turnos, respeta todos los francos pedidos y <strong>no rompe ninguna regla; el borrador rompe 11</strong>: un turno sin jefe, una enfermera de agencia como jefe, horas extra que nadie ofreció, rachas de 4 seguidos, un día después de una noche, alguien en su licencia aprobada y alguien con menos turnos de los que debe. <strong>US$70.241 contra US$87.633 (−20%)</strong>, y corre en segundos.</p>`,
    cta2: 'Mirá los dos cronogramas enfermera por enfermera, con cada regla rota marcada.', ctaBtn2: 'Abrir el cronograma →',
    p8: `<ul>
      <li><strong>Para finanzas:</strong> el gasto viene de vacantes en tres unidades, cada una por su motivo, no de la demanda (el censo está plano) ni de las ausencias de fin de semana.</li>
      <li><strong>14 contrataciones</strong> (UTI 7, 3N 6, Clínica 4 1): ~US$2,54M menos de agencia y US$0,19M menos de horas extra contra US$2,39M más de sueldos, <strong>+US$0,34M por año</strong>, y unos 360 turnos por año que hoy están bajo el ratio quedan cubiertos.</li>
      <li><strong>Plata rápida:</strong> recuperar los US$31.466 de Apex, controlar cada factura antes de pagar, y una revisión diaria para cancelar agencia innecesaria (hasta ~US$0,33M por año).</li>
      <li><strong>El modelo de cronograma</strong> le ahorra a 3N ~US$17k por período y dos días de trabajo; se puede extender a las otras unidades.</li>
    </ul>
    <p>La clienta revisó todo contra sus propias reglas y lo aprobó para llevar al comité de finanzas.</p>
    <p class="hint">Herramientas: Python (pandas, NumPy, matplotlib), PuLP + HiGHS para la optimización, Jupyter; esta página y el tablero en JavaScript sin librerías.</p>`,
    foot: 'Escenario simulado: Alder Valley Regional Hospital, sus personas y sus datos son ficticios. Análisis y código: Kevin Leichen.',
    home: '← Kevin Leichen',
  },
  en: {
    kicker: 'Full case study · hospital nursing · simulated scenario',
    title: 'Why a hospital spends $3M a year on agency nurses, and what to do about it',
    lede: "A 122-bed hospital doubled its agency spend in a year and nobody knew why. I cleaned 22 months of timesheets, invoices and census, checked every shift against the legal ratio, tested the team's four theories, worked out how many nurses to hire and built an optimization model that writes a unit's schedule in seconds.",
    sim: 'Hospital, people and data are fictional, created to practise a real case end to end.',
    toc: ['Problem', 'Data', 'Spend', 'Ratio', 'Causes', 'Hire', 'Schedule', 'Result'],
    s1: 'The problem', s2: 'The data and the clean-up', s3: 'Where the money goes', s4: 'Were shifts staffed to the legal ratio?', s5: 'Why: the four theories',
    s6: 'Hire nurses or keep paying agency?', s7: 'A model for the 3N schedule', s8: 'Result',
    k: (k) => [
      ['money', AV.usdm(k.agency_2025) + ' → ' + AV.usdm(k.agency_2026_run_rate, 1), 'agency spend, 2025 → 2026 pace'],
      ['breach', AV.pct(k.short_pct), 'of shifts below the legal ratio'],
      ['', '14', 'recommended hires (ICU 7, 3N 6, Med-surg 4 1)'],
      ['', '−20%', 'cost of the 3N schedule with the model, no rule broken'],
    ],
    p1: `<p>Alder Valley is a community hospital with five inpatient units: intensive care (ICU), 3N, two med-surg floors and pediatrics. State law sets a <strong>minimum ratio of nurses to patients on every shift</strong>. When they are short there are four ways out: overtime, a float pool nurse, an agency nurse, or running short, which is a compliance breach and a patient-safety risk.</p>
      <div class="quote">"We're spending more on agency nurses than we ever have, and the finance committee wants me to explain why and what I'll do about it. Everyone has a theory: the ICU can't hire, 5th floor lost half its staff after the manager change, 3N got harder when it became a step-down unit, people call out every weekend. I don't know which of these really drives the money."<cite>Grace Whitfield, Chief Nursing Officer</cite></div>
      <p>She asked for seven things: clean tables, agency and overtime spend by unit and month, ratio compliance shift by shift, which theories hold up, how many nurses to hire with the break-even, an optimal two-week 3N schedule compared with her manager's, and a one-page summary for the committee.</p>`,
    p2: `<p>Six files from five different systems: patient census every 4 hours, 43,460 timesheets, 2,169 invoice lines from three agencies, 1,909 call-outs, the HR roster and the budgeted positions. Every system names the units its own way (40+ names for 5 units) and the timekeeping system changed on 1 January 2026.</p>`,
    fixCols: ['Issue', 'Raw example', 'Fix', 'Rows'],
    fixes: [
      ['Old system dropped the E0 from IDs', '1885', 'E01885', '24,158'],
      ['Two time formats; the new one with a UTC offset', '02/04/2025 18:49 · 2026-06-17T18:52-07:00', 'Pacific local time', '19,477'],
      ['Timesheets imported twice (T2… IDs)', 'T2000190 = T1028258', 'dropped', '388'],
      ['No clock-out', 'blank clock_out', 'paid 12.0 h (client confirmed)', '522'],
      ['Nights over a clock change (old system)', '1 Nov 2025: 12 h', '13 h (and 11 h in March)', '61'],
      ['40+ unit names', 'Intensive Care · icu · Telemetry 3N · 5W · 3 North', 'ICU, STEP, MS4, MS5, PEDS', 'all'],
      ['9 agency spellings, 3 date formats', 'APEX NURSE STAFFING · 18-Jul-2025 · $1,824.00', '3 agencies, dates and money normalised', '2,169'],
      ['The same shift billed twice', 'same nurse, date and shift on two invoices', 'flagged, kept out of shifts worked', '18'],
      ['Duplicate census readings', '13 and 12 at the same time', 'the higher one (the safe choice)', '118'],
      ['Census down 16-19 Feb 2026', 'no readings', 'those 20 unit-shifts left out', '20'],
      ['Transfers in the roster', 'one person, two rows (5th floor → 3N)', 'a loss for the unit, not for the hospital', '7'],
    ],
    p2b: `<p>The result is one table of <strong>45,223 shifts worked</strong> (43,072 staff, 2,151 agency) with unit, date, day/night, hours, pay type and cost. Cost follows the client's rules: 2026 rate divided by 1.04 for 2025 shifts, +$5/h at night, overtime at 1.5 × (rate + differential), and 1.30 for benefits in the loaded cost.</p>`,
    p3: `<p>Agency went from <strong>$1.29M in 2025 to $2.52M in the first ten months of 2026</strong>, a pace of $3.0M a year. Overtime grew far less ($0.83M → $0.86M). Each unit has its own story: the ICU spends every month, 5th floor explodes in mid-2025, 3N starts in April 2026 and pediatrics rises every winter.</p>`,
    spendKinds: { agency: 'Agency', overtime: 'Overtime' }, spendT: (k) => (k === 'agency' ? 'Agency spend by unit and month' : 'Overtime spend by unit and month'),
    spendCap: 'Hover a month for the breakdown by unit. The dotted line marks 3N becoming step-down.',
    p3b: `<h3>The invoices: Grace's hunch was right</h3><p>One agency, Apex, <strong>billed 18 shifts twice</strong>: the same nurse, date and shift on two consecutive invoices, $31,466 in total. It's always a shift near the end of one billing period billed again on the next, which looks systematic. The rates, on the other hand, follow a clean contract table (unit tier, +$5 nights, +6% in 2026) and every line adds up.</p>`,
    dupT: 'The 18 shifts Apex billed twice', dupCap: 'Each dot is a shift billed twice; hover for the two invoices.',
    p4: `<p>The legal rule: <strong>RNs needed = ceil(peak patients in the shift / ratio) + 1 charge nurse</strong>, who takes no patients. The ratio depends on the unit, and 3N went from 1:4 to 1:3 on 1 April 2026. Try it:</p>`,
    calcUnit: 'Unit', calcCensus: 'Peak patients in the shift',
    formula: (c, r, n) => `ceil(${c} / ${r}) + 1 charge = <b>${n}</b> RNs`,
    slotT: '% of shifts below ratio (red) and overstaffed (blue), by slot', slotCap: "Weekends aren't the problem: census drops but staffing doesn't, so they are overstaffed more often.",
    slots: { wdD: 'Weekday · day', wdN: 'Weekday · night', weD: 'Weekend · day', weN: 'Weekend · night' },
    p4b: `<p>Of 6,670 unit-shifts, <strong>16.8% were below ratio</strong> and <strong>17.8% had more RNs than needed</strong>. Both at once means a distribution problem on top of a headcount one: 342 agency shifts landed on shifts that were already covered without them, about $0.33M a year. A whole-house check two hours before each shift (move a nurse, cancel an agency booking) would pay for itself.</p>`,
    p5: `<p>For each theory I lined up vacancies against budget, resignations, call-outs and census, then fitted a monthly model per unit: each vacant FTE goes with ~3 more premium shifts a month (the rest is covered by float or run short), 15 times the effect of a call-out.</p>`,
    theories: [
      ['"The ICU can\'t hire"', 't', 'Mostly true', 'It is 5 to 8 FTE below budget the whole time. It hires (14 in 22 months) but loses almost as many (13), and a post takes 5-6 months to fill.', 'icu'],
      ['"5th floor lost half its staff"', 'm', 'True, exaggerated: a third', '15 resignations from June to December 2025 (median tenure 7.5 years, 6 charge nurses), plus 5 transfers to 3N. It has rebuilt with 23 hires.', 'ms5'],
      ['"3N got harder as step-down"', 't', 'True', 'Same patients, but 1:3 instead of 1:4 adds ~1.8 RNs per shift. The budget only rose in July and none of the 8.4 new FTE is filled.', 'step'],
      ['"People call out every weekend"', 'f', 'Weak', 'Slightly more (5.2% vs 3.8%), but weekends are the best-covered shifts. The real problem is notice: 57% come less than 4 hours before.', 'call'],
    ],
    p5b: `<p>And a fifth nobody mentioned: <strong>pediatrics is seasonal</strong>. It has no vacancy; its agency spend is all December to March, when census rises ~50%.</p>`,
    p6: `<p>One shift filled three ways, at full cost (unit median rate, night differential, benefits, and PTO spread over the shifts actually worked):</p>`,
    costT: 'Cost of a 12-hour shift, by unit', costCap: 'Replacing an agency shift saves $460-660; replacing overtime saves almost nothing.',
    costK: { staff: 'Staff nurse', ot: 'Overtime', ag: 'Agency' },
    p6b: `<h3>The break-even</h3><p>A hire (0.9 FTE) works ~136 shifts a year and has a one-time cost of ~$30-33k ($12,000 orientation plus 6 paid weeks before counting in staffing). <strong>It pays for itself if it replaces about 2 agency shifts a week</strong>, even if the rest of its shifts weren't needed. A hire that replaces agency is cash-positive 10-12 months after the post is approved.</p>
      <p>To size the hiring, I worked out the RNs each unit needs per week under the ratio rule (last 6 months), the shifts an FTE really delivers according to the timesheets, and a fair share of the float pool, half of which 3N uses today:</p>`,
    recCols: ['Unit', 'Hire', 'Why'],
    recWhy: {
      ICU: '~12-13 agency shifts a week and ~3 below ratio. All within budget. Post first: 5.5 months to fill.',
      STEP: "Within the new budget. Replaces its agency and hands ~7 shifts a week back to the float pool, which covers 5th floor's agency.",
      MS4: 'Small but steady agency. Needs +0.9 FTE of budget.',
      MS5: 'With its float share it already covers its need. Backfill leavers and keep the new staff.',
      PEDS: 'Seasonal: a 13-week agency contract for winter.',
    },
    cta1: 'Try the plan: change the hires per unit and see the saving, the one-time cost and the below-ratio shifts covered.', ctaBtn1: 'Open the simulator →',
    p7: `<p>The 3N manager builds the schedule by hand in a spreadsheet and it takes her two days. I wrote it as an <strong>integer program</strong> (PuLP + HiGHS): choose who works every shift of the two weeks, following every rule, at the lowest cost.</p>`,
    model: `<span class="c"># variables (n = nurse, d = date, s = day/night)</span>
x[n,d,s] ∈ {0,1}   works that shift         c[n,d,s] ∈ {0,1}   is charge nurse
ot[n] ≥ 0          overtime shifts          f[d,s], a[d,s] ≥ 0  float and agency
p[n,d] ∈ {0,1}     "prefer off" broken

<span class="k">min</span>  Σ 18·rate[n]·ot[n] + Σ 840·f[d,s] + 1680·a[d,s] + Σ 100·p[n,d]

<span class="c"># rules</span>
Σn x + f + a ≥ ceil(p80/3)+1       cover every shift at the p80 forecast
Σn c = 1, c ≤ x, capable only      one 3N charge nurse per shift
Σd,s x[n] = owed[n] + ot[n]        shifts owed (minus PTO), extra ≤ offered
x[n,d,D] + x[n,d,N] ≤ 1            one shift a day
x[n,d,N] + x[n,d+1,D] ≤ 1          never a day after a night
Σ any 4 days ≤ 3                   max 3 in a row;  ≤ 4 per Sun-Sat week
Σ weekend shifts ≥ 2 (0.9 FTE)     or ≥ 1 for everyone else
PTO and education off, no night before a class
f[d,s] ≤ float available[d,s]`,
    p7b: `<p>It solves in two stages. Many schedules tie on cost (an agency nurse costs the same on any shift), and the first version put 8 agency nurses on one shift with a single 3N nurse. Stage two keeps the minimum cost and spreads float and agency as evenly as possible: never more than 2 outsiders on a shift.</p>
      <p>The unit needs 250 RN shifts and its nurses owe 193 after PTO, so 57 must come from overtime, float or agency.</p>`,
    schedT: "Extra cost for the pay period: manager's draft vs model",
    p7c: `<p>The model uses every overtime shift people offered (21 instead of 3), cuts agency from 40 to 18 shifts, honours every "prefer off" request and <strong>breaks no rule; the draft breaks 11</strong>: a shift with no charge nurse, an agency nurse as charge, overtime nobody offered, 4-in-a-row runs, a day after a night, someone on approved PTO and someone given fewer shifts than owed. <strong>$70,241 vs $87,633 (−20%)</strong>, and it runs in seconds.</p>`,
    cta2: 'See both schedules nurse by nurse, with every broken rule marked.', ctaBtn2: 'Open the schedule →',
    p8: `<ul>
      <li><strong>For finance:</strong> the spend comes from vacancies on three units, each for its own reason, not from demand (census is flat) or weekend call-outs.</li>
      <li><strong>14 hires</strong> (ICU 7, 3N 6, Med-surg 4 1): ~$2.54M less agency and $0.19M less overtime against $2.39M more payroll, <strong>+$0.34M a year</strong>, and about 360 shifts a year that are below ratio today get covered.</li>
      <li><strong>Quick cash:</strong> claw back Apex's $31,466, check every invoice before paying, and a daily check to cancel unneeded agency (up to ~$0.33M a year).</li>
      <li><strong>The scheduling model</strong> saves 3N ~$17k a pay period and two days of work; it extends to the other units.</li>
    </ul>
    <p>The client checked everything against her own rules and signed it off for the finance committee.</p>
    <p class="hint">Tools: Python (pandas, NumPy, matplotlib), PuLP + HiGHS for the optimization, Jupyter; this page and the board in plain JavaScript.</p>`,
    foot: 'Simulated scenario: Alder Valley Regional Hospital, its people and its data are fictional. Analysis and code: Kevin Leichen.',
    home: '← Kevin Leichen',
  },
};
let D, kind = 'agency', calcU = 'STEP';
const $ = (id) => document.getElementById(id);
const X = () => TX[AV.lang];

function setLang(l) {
  AV.lang = l; document.documentElement.lang = l;
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
  document.querySelectorAll('[data-t]').forEach((e) => { const v = X()[e.dataset.t]; if (typeof v === 'string') e.innerHTML = v; });
  const u = new URL(location); u.searchParams.set('lang', l); history.replaceState(null, '', u);
  $('homeLink').href = l === 'en' ? '/en/projects/staffing-enfermeria/' : '/proyectos/staffing-enfermeria/';
  $('cta1').href = `board.html?tab=hire&lang=${l}`; $('cta2').href = `board.html?tab=sched&lang=${l}`;
  render();
}

function render() {
  const x = X();
  $('toc').innerHTML = x.toc.map((t, i) => `<a href="#s${i + 1}">${t}</a>`).join('');
  $('kpis').innerHTML = x.k(D.key).map(([c, b, s]) => `<div class="card kpi ${c}"><b>${b}</b><span>${s}</span></div>`).join('');
  ['p1', 'p2', 'p2b', 'p3', 'p3b', 'p4', 'p4b', 'p5', 'p5b', 'p6', 'p6b', 'p7', 'p7b', 'p7c', 'p8'].forEach((k) => ($(k).innerHTML = x[k] || ''));
  $('model').innerHTML = x.model;
  $('fixes').innerHTML = `<tr>${x.fixCols.map((c, i) => `<th class="${i === 3 ? 'num' : ''}">${c}</th>`).join('')}</tr>` +
    x.fixes.map(([a, b, c, d]) => `<tr><td>${a}</td><td class="raw">${AV.esc(b)}</td><td class="fixed">${AV.esc(c)}</td><td class="num">${d}</td></tr>`).join('');
  spend(); dups(); calc(); slots(); theories(); costs(); rec(); sched();
}

/* stacked monthly spend */
function spend() {
  const x = X();
  $('spendT').textContent = x.spendT(kind);
  $('spendKind').innerHTML = Object.entries(x.spendKinds).map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === kind}">${v}</button>`).join('');
  $('spendKind').querySelectorAll('button').forEach((b) => (b.onclick = () => { kind = b.dataset.k; spend(); }));
  const W = 1000, H = 300, m = { l: 58, r: 10, t: 12, b: 28 }, svg = AV.svg($('spend'), W, H), M = D.months;
  const tot = M.map((_, i) => AV.UNITS.reduce((a, u) => a + D[kind][u][i], 0));
  const max = AV.nice(Math.max(...tot)), bw = (W - m.l - m.r) / M.length;
  const y = AV.lin(0, max, H - m.b, m.t);
  AV.yAxis(svg, y, m.l, W - m.r, max, 4, AV.usdk);
  M.forEach((mo, i) => {
    let base = 0; const g = AV.s('g', {}, svg);
    AV.UNITS.forEach((u) => { const v = D[kind][u][i]; AV.s('rect', { x: m.l + i * bw + 3, y: y(base + v), width: bw - 6, height: y(base) - y(base + v), fill: AV.css(u) }, g); base += v; });
    if (i % 3 === 0) { const t = AV.s('text', { x: m.l + i * bw + bw / 2, y: H - 10, 'text-anchor': 'middle', 'font-size': 10.5, fill: AV.css('muted') }, svg); t.textContent = AV.month(mo); }
    const hit = AV.s('rect', { x: m.l + i * bw, y: m.t, width: bw, height: H - m.t - m.b, fill: 'transparent' }, svg);
    hit.addEventListener('pointermove', (ev) => AV.tip(`<span class="t">${AV.month(mo, true)} · ${AV.usd(tot[i])}</span>` +
      AV.UNITS.map((u) => AV.row(`<i class="dot" style="background:var(--${u})"></i> ${AV.unit(u)}`, AV.usd(D[kind][u][i]) + ` (${D[kind + '_shifts'][u][i]})`)).join(''), ev));
    hit.addEventListener('pointerleave', () => AV.tip(null));
  });
  const sd = M.indexOf('2026-04');
  AV.s('line', { x1: m.l + sd * bw, x2: m.l + sd * bw, y1: m.t, y2: H - m.b, stroke: AV.css('ink'), 'stroke-dasharray': '4 3' }, svg);
  $('spendLeg').innerHTML = AV.UNITS.map((u) => `<span><i class="sw" style="background:var(--${u})"></i>${AV.unit(u)}</span>`).join('');
}

/* double-billed timeline */
function dups() {
  const W = 1000, H = 120, m = { l: 20, r: 20 }, svg = AV.svg($('dups'), W, H);
  const t0 = new Date('2026-03-01').getTime(), t1 = new Date('2026-11-01').getTime();
  const x = AV.lin(t0, t1, m.l, W - m.r);
  AV.s('line', { x1: m.l, x2: W - m.r, y1: 70, y2: 70, stroke: AV.css('rule'), 'stroke-width': 2 }, svg);
  for (let mo = 3; mo <= 11; mo++) {
    const t = new Date(`2026-${String(mo).padStart(2, '0')}-01`).getTime();
    AV.s('line', { x1: x(t), x2: x(t), y1: 66, y2: 74, stroke: AV.css('muted') }, svg);
    if (mo < 11) { const tx = AV.s('text', { x: x(t) + 4, y: 92, 'font-size': 11, fill: AV.css('muted') }, svg); tx.textContent = AV.month(`2026-${String(mo).padStart(2, '0')}`); }
  }
  const seen = {};
  D.double_billed.forEach((d) => {
    const t = new Date(d.date + 'T12:00:00').getTime(), wk = Math.round(x(t) / 14); seen[wk] = (seen[wk] || 0) + 1;
    const cy = 70 - 14 * seen[wk];
    const c = AV.s('circle', { cx: x(t), cy, r: 6, fill: AV.css(d.unit), stroke: '#fff', 'stroke-width': 1.5 }, svg);
    c.addEventListener('pointermove', (ev) => AV.tip(`<span class="t">${AV.day(d.date)} · ${d.shift === 'D' ? (AV.lang === 'es' ? 'día' : 'day') : (AV.lang === 'es' ? 'noche' : 'night')}</span>${AV.esc(d.nurse)} · ${AV.unit(d.unit)}<br>${d.inv1} + ${d.inv2}<br><b>${AV.usd(d.amount, 2)}</b> ${AV.lang === 'es' ? 'cobrado dos veces' : 'billed twice'}`, ev));
    c.addEventListener('pointerleave', () => AV.tip(null));
  });
  const tt = AV.s('text', { x: W - m.r, y: 114, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: AV.css('agency') }, svg);
  tt.textContent = `18 × ≈ ${AV.usd(1748)} = ${AV.usd(D.key.double_billed_usd)}`;
}

/* ratio calculator */
function calc() {
  const x = X();
  $('calcUnit').innerHTML = ['ICU', 'STEP', 'STEP_T', 'MS4', 'PEDS'].map((u) => `<button data-u="${u}" aria-pressed="${u === calcU}">${u === 'STEP_T' ? '3N (≤ mar 26)' : u === 'STEP' ? '3N (≥ abr 26)' : u === 'MS4' ? AV.unit('MS4') + ' / 5' : AV.unit(u)}</button>`).join('');
  $('calcUnit').querySelectorAll('button').forEach((b) => (b.onclick = () => { calcU = b.dataset.u; calc(); }));
  const c = +$('calcCensus').value, r = { ICU: 2, STEP: 3, STEP_T: 4, MS4: 5, PEDS: 4 }[calcU];
  $('calcOut').textContent = c;
  $('formula').innerHTML = x.formula(c, r, Math.ceil(c / r) + 1) +
    (calcU.startsWith('STEP') ? `<br><span style="font-size:12.5px;color:var(--muted)">${AV.lang === 'es' ? 'mismos' : 'same'} ${c} ${AV.lang === 'es' ? 'pacientes' : 'patients'}: 1:4 → ${Math.ceil(c / 4) + 1}, 1:3 → ${Math.ceil(c / 3) + 1}</span>` : '');
  $('calcCensus').oninput = calc;
}

/* slot heat table */
function slots() {
  const x = X(), keys = ['wdD', 'wdN', 'weD', 'weN'];
  let h = `<table class="t"><tr><th></th>${keys.map((k) => `<th class="num">${x.slots[k]}</th>`).join('')}</tr>`;
  AV.UNITS.forEach((u) => {
    h += `<tr><td><i class="dot" style="background:var(--${u})"></i> <b>${AV.unit(u)}</b></td>` + keys.map((k) => {
      const s = D.slots.short[u][k], o = D.slots.over[u][k];
      return `<td class="num"><span style="display:inline-block;min-width:46px;padding:3px 6px;border-radius:5px;background:rgba(194,65,12,${0.06 + s / 55});color:${s > 26 ? '#fff' : 'var(--ink)'}">${AV.nf(s, 0)}%</span> <span style="display:inline-block;min-width:46px;padding:3px 6px;border-radius:5px;background:rgba(37,99,235,${0.06 + o / 65});color:${o > 30 ? '#fff' : 'var(--ink)'}">${AV.nf(o, 0)}%</span></td>`;
    }).join('') + '</tr>';
  });
  $('slots').innerHTML = `<div class="tbl">${h}</table></div>`;
}

/* theory cards with mini charts */
function theories() {
  const x = X();
  $('theories').innerHTML = x.theories.map(([q, b, v, p, id]) => `<div class="card th"><span class="q">${q}</span><span><span class="badge ${b}">${v}</span></span><p>${p}</p><div id="th-${id}"></div></div>`).join('');
  const M = D.months, W = 460, H = 130;
  // ICU staffed vs budget
  {
    const svg = AV.svg($('th-icu'), W, H), s = D.fte.ICU, y = AV.lin(26, 38, H - 18, 8), xx = AV.lin(0, M.length - 1, 34, W - 6);
    AV.yAxis(svg, y, 34, W - 6, 38, 1, (v) => '');
    const line = (arr, col, dash) => AV.s('path', { d: 'M' + arr.map((v, i) => `${xx(i)},${y(v)}`).join('L'), fill: 'none', stroke: col, 'stroke-width': 2.2, 'stroke-dasharray': dash || '' }, svg);
    AV.s('path', { d: 'M' + s.budget.map((v, i) => `${xx(i)},${y(v)}`).join('L') + 'L' + s.staffed.map((v, i) => `${xx(i)},${y(v)}`).reverse().join('L') + 'Z', fill: AV.css('breach-soft') }, svg);
    line(s.budget, AV.css('ink'), '4 3'); line(s.staffed, AV.css('ICU'));
    lab(svg, 38, y(36.3) - 4, AV.lang === 'es' ? 'presupuesto 36,3 FTE' : 'budget 36.3 FTE'); lab(svg, 38, y(29) + 14, AV.lang === 'es' ? 'dotación real' : 'staffed', AV.css('ICU'));
    hover(svg, xx, M, (i) => AV.row(AV.lang === 'es' ? 'Dotación' : 'Staffed', AV.nf(s.staffed[i], 1)) + AV.row(AV.lang === 'es' ? 'Presupuesto' : 'Budget', AV.nf(s.budget[i], 1)), W, H);
  }
  // MS5 leavers
  {
    const svg = AV.svg($('th-ms5'), W, H), lv = D.leavers.MS5, ag = D.agency.MS5, bw = (W - 40) / M.length;
    const y = AV.lin(0, 5, H - 18, 10), ya = AV.lin(0, Math.max(...ag), H - 18, 10);
    lv.forEach((v, i) => AV.s('rect', { x: 34 + i * bw + 2, y: y(v), width: bw - 4, height: y(0) - y(v), fill: AV.css('breach'), opacity: .8 }, svg));
    AV.s('path', { d: 'M' + ag.map((v, i) => `${34 + i * bw + bw / 2},${ya(v)}`).join('L'), fill: 'none', stroke: AV.css('MS5'), 'stroke-width': 2 }, svg);
    lab(svg, 38, 16, AV.lang === 'es' ? '▮ renuncias por mes   — agencia' : '▮ resignations per month   — agency');
    hover(svg, (i) => 34 + i * bw + bw / 2, M, (i) => AV.row(AV.lang === 'es' ? 'Renuncias' : 'Resignations', lv[i]) + AV.row(AV.lang === 'es' ? 'Agencia' : 'Agency', AV.usd(ag[i])), W, H);
  }
  // 3N needed vs worked per shift
  {
    const svg = AV.svg($('th-step'), W, H), nd = D.needed.STEP, wk = D.worked.STEP, y = AV.lin(5.5, 9.5, H - 18, 8), xx = AV.lin(0, M.length - 1, 34, W - 6);
    AV.s('path', { d: 'M' + nd.map((v, i) => `${xx(i)},${y(v)}`).join('L'), fill: 'none', stroke: AV.css('ink'), 'stroke-width': 2.2, 'stroke-dasharray': '4 3' }, svg);
    AV.s('path', { d: 'M' + wk.map((v, i) => `${xx(i)},${y(v)}`).join('L'), fill: 'none', stroke: AV.css('STEP'), 'stroke-width': 2.2 }, svg);
    const sd = xx(M.indexOf('2026-04'));
    AV.s('line', { x1: sd, x2: sd, y1: 8, y2: H - 18, stroke: AV.css('muted'), 'stroke-dasharray': '2 3' }, svg);
    lab(svg, 38, 16, AV.lang === 'es' ? '- - necesarios por turno   — trabajaron' : '- - RNs needed per shift   — worked');
    lab(svg, sd + 4, H - 24, '1:4 → 1:3');
    hover(svg, xx, M, (i) => AV.row(AV.lang === 'es' ? 'Necesarios' : 'Needed', AV.nf(nd[i], 2)) + AV.row(AV.lang === 'es' ? 'Trabajaron' : 'Worked', AV.nf(wk[i], 2)) + AV.row(AV.lang === 'es' ? 'Pacientes' : 'Census', AV.nf(D.census.STEP[i], 1)), W, H);
  }
  // call-outs by weekday + notice
  {
    const svg = AV.svg($('th-call'), W, H), dw = D.callout_dow, names = AV.lang === 'es' ? ['L', 'M', 'X', 'J', 'V', 'S', 'D'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const y = AV.lin(0, 6, H - 18, 12), bw = 26;
    dw.forEach((v, i) => {
      AV.s('rect', { x: 10 + i * (bw + 4), y: y(v), width: bw, height: y(0) - y(v), fill: i >= 5 ? AV.css('breach') : AV.css('own') }, svg);
      const t = AV.s('text', { x: 10 + i * (bw + 4) + bw / 2, y: H - 4, 'text-anchor': 'middle', 'font-size': 10, fill: AV.css('muted') }, svg); t.textContent = names[i];
      const t2 = AV.s('text', { x: 10 + i * (bw + 4) + bw / 2, y: y(v) - 3, 'text-anchor': 'middle', 'font-size': 9, fill: AV.css('ink-2') }, svg); t2.textContent = AV.nf(v, 1);
    });
    const labs = ['<2h', '2-4h', '4-8h', '8-12h', '12-24h', '>24h'], nx = 250, nb = 32, yn = AV.lin(0, 40, H - 18, 12);
    D.callout_notice.forEach((v, i) => {
      AV.s('rect', { x: nx + i * (nb + 3), y: yn(v), width: nb, height: yn(0) - yn(v), fill: i < 2 ? AV.css('ot') : AV.css('own') }, svg);
      const t = AV.s('text', { x: nx + i * (nb + 3) + nb / 2, y: H - 4, 'text-anchor': 'middle', 'font-size': 9, fill: AV.css('muted') }, svg); t.textContent = labs[i];
      const t2 = AV.s('text', { x: nx + i * (nb + 3) + nb / 2, y: yn(v) - 3, 'text-anchor': 'middle', 'font-size': 9, fill: AV.css('ink-2') }, svg); t2.textContent = AV.nf(v, 0) + '%';
    });
    lab(svg, 10, 10, AV.lang === 'es' ? '% de turnos con ausencia' : '% of shifts called out');
    lab(svg, nx, 10, AV.lang === 'es' ? 'aviso antes del turno' : 'notice before the shift');
  }
}
function lab(svg, x, y, text, fill) { const t = AV.s('text', { x, y, 'font-size': 10.5, fill: fill || AV.css('ink-2') }, svg); t.textContent = text; }
function hover(svg, xx, M, fn, W, H) {
  const step = (typeof xx === 'function') ? Math.abs(xx(1) - xx(0)) : 10;
  M.forEach((mo, i) => {
    const r = AV.s('rect', { x: xx(i) - step / 2, y: 0, width: step, height: H, fill: 'transparent' }, svg);
    r.addEventListener('pointermove', (ev) => AV.tip(`<span class="t">${AV.month(mo, true)}</span>` + fn(i), ev));
    r.addEventListener('pointerleave', () => AV.tip(null));
  });
}

/* cost of one shift */
function costs() {
  const x = X(), W = 1000, H = 220, m = { l: 110, r: 70, t: 6 }, svg = AV.svg($('costs'), W, H), rowH = (H - 20) / 5;
  const max = 2100, xx = AV.lin(0, max, m.l, W - m.r);
  const kinds = [['staff', 'staff_cost_per_shift', AV.css('teal')], ['ot', 'ot_cost_per_shift', AV.css('ot')], ['ag', 'agency_cost_per_shift', AV.css('agency')]];
  AV.UNITS.forEach((u, r) => {
    const y0 = m.t + r * rowH;
    const t = AV.s('text', { x: m.l - 10, y: y0 + rowH / 2 + 4, 'text-anchor': 'end', 'font-size': 12.5, 'font-weight': 700, fill: AV.css('ink'), 'font-family': 'var(--sans)' }, svg); t.textContent = AV.unit(u);
    kinds.forEach(([k, f, col], j) => {
      const v = D.econ[u][f], bh = (rowH - 8) / 3, y = y0 + 3 + j * bh;
      const rc = AV.s('rect', { x: m.l, y, width: xx(v) - m.l, height: bh - 2, rx: 2, fill: col }, svg);
      const tx = AV.s('text', { x: xx(v) + 5, y: y + bh - 4, 'font-size': 10, fill: AV.css('ink-2') }, svg); tx.textContent = AV.usd(v);
      rc.addEventListener('pointermove', (ev) => AV.tip(`<span class="t">${AV.unit(u)} · ${x.costK[k]}</span>${AV.usd(v)} ${AV.lang === 'es' ? 'por turno' : 'per shift'}${k === 'ag' ? '<br>' + (AV.lang === 'es' ? 'ahorro si lo cubre un contratado: ' : 'saving if a hire covers it: ') + AV.usd(D.econ[u].saving_per_agency_shift) : ''}`, ev));
      rc.addEventListener('pointerleave', () => AV.tip(null));
    });
  });
  const lg = AV.s('g', {}, svg);
  kinds.forEach(([k, , col], j) => { AV.s('rect', { x: m.l + j * 150, y: H - 12, width: 10, height: 10, fill: col }, lg); const t = AV.s('text', { x: m.l + j * 150 + 15, y: H - 3, 'font-size': 11, fill: AV.css('ink-2') }, lg); t.textContent = x.costK[k]; });
}

function rec() {
  const x = X();
  $('rec').innerHTML = `<tr>${x.recCols.map((c, i) => `<th class="${i === 1 ? 'num' : ''}">${c}</th>`).join('')}</tr>` +
    AV.UNITS.map((u) => `<tr><td><i class="dot" style="background:var(--${u})"></i> <b>${AV.unit(u)}</b></td><td class="num"><b style="font-size:17px">${D.rec[u].hires}</b></td><td>${x.recWhy[u]}</td></tr>`).join('') +
    `<tr><td><b>${AV.lang === 'es' ? 'Total' : 'Total'}</b></td><td class="num"><b style="font-size:17px">14</b></td><td>${AV.lang === 'es' ? '12,6 FTE · +US$0,34M por año neto · US$0,44M de costo único · ~360 turnos bajo ratio cubiertos por año' : '12.6 FTE · +$0.34M a year net · $0.44M one-time · ~360 below-ratio shifts covered a year'}</td></tr>`;
}

function sched() {
  const C = D.sched.cost, cols = [['manager draft', AV.lang === 'es' ? 'Borrador (11 reglas rotas)' : 'Draft (11 rules broken)'], ['draft, repaired', AV.lang === 'es' ? 'Borrador reparado' : 'Draft, repaired'], ['optimized', AV.lang === 'es' ? 'Modelo' : 'Model']];
  const parts = [['agency $', AV.css('agency'), AV.lang === 'es' ? 'Agencia' : 'Agency'], ['overtime $', AV.css('ot'), AV.lang === 'es' ? 'Horas extra' : 'Overtime'], ['float $', AV.css('float'), AV.lang === 'es' ? 'Pool flotante' : 'Float pool'], ['goodwill $', AV.css('own'), AV.lang === 'es' ? 'Francos no respetados' : 'Broken "prefer off"']];
  const W = 1000, H = 160, m = { l: 250, r: 90 }, svg = AV.svg($('schedCmp'), W, H), xx = AV.lin(0, 95000, m.l, W - m.r), rh = 44;
  cols.forEach(([k, name], i) => {
    const y = 8 + i * (rh + 6); let base = 0;
    const t = AV.s('text', { x: m.l - 10, y: y + rh / 2 + 4, 'text-anchor': 'end', 'font-size': 12.5, 'font-weight': 700, fill: AV.css('ink'), 'font-family': 'var(--sans)' }, svg); t.textContent = name;
    parts.forEach(([p, col, lbl]) => {
      const v = C[k][p]; if (!v) return;
      const r = AV.s('rect', { x: xx(base), y, width: xx(base + v) - xx(base), height: rh, fill: col }, svg);
      r.addEventListener('pointermove', (ev) => AV.tip(`<span class="t">${name}</span>${lbl}: ${AV.usd(v)}`, ev));
      r.addEventListener('pointerleave', () => AV.tip(null));
      base += v;
    });
    const tt = AV.s('text', { x: xx(base) + 8, y: y + rh / 2 + 5, 'font-size': 14, 'font-weight': 700, fill: k === 'optimized' ? AV.css('teal') : AV.css('ink') }, svg); tt.textContent = AV.usd(C[k]['total $']);
  });
  $('schedLeg').innerHTML = parts.map(([, c, l]) => `<span><i class="sw" style="background:${c}"></i>${l}</span>`).join('');
}

// TOC highlight
const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) document.querySelectorAll('#toc a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
fetch('av.json').then((r) => r.json()).then((d) => {
  D = d;
  document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
  setLang(AV.lang);
  document.querySelectorAll('main section').forEach((s) => obs.observe(s));
});
