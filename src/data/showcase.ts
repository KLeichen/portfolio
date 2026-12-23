// Home page content that is not plain UI text: per-project colors, the hero chart,
// the "how I work" steps and the tool groups. Kept out of i18n/ui.ts on purpose.
import type { Lang } from '../i18n/ui';

type L = Record<Lang, string>;

/** Each project keeps its own identity on the home page: accent, paper colour, field and method. */
export const themes: Record<string, { accent: string; paper: string; short: L; field: L; method: L }> = {
  'northgate-ausencias': {
    short: { es: 'Veterinaria', en: 'Vet clinic' },
    accent: '#3fbfb3', paper: '#f3f5f4',
    field: { es: 'Salud animal', en: 'Veterinary care' },
    method: { es: 'Clasificación + política', en: 'Classification + policy' },
  },
  'panaderia-demanda': {
    short: { es: 'Panadería', en: 'Bakery' },
    accent: '#e0a443', paper: '#f6efe3',
    field: { es: 'Gastronomía', en: 'Food retail' },
    method: { es: 'Pronóstico + optimización', en: 'Forecasting + optimisation' },
  },
  'test-ab-registro': {
    short: { es: 'Test A/B', en: 'A/B test' },
    accent: '#f07a48', paper: '#f3f6f5',
    field: { es: 'Suscripciones', en: 'Subscriptions' },
    method: { es: 'Experimento A/B', en: 'A/B experiment' },
  },
  'triage-mantenimiento': {
    short: { es: 'Triage NLP', en: 'NLP triage' },
    accent: '#6ea6dc', paper: '#f3f0e8',
    field: { es: 'Inmobiliaria', en: 'Property management' },
    method: { es: 'NLP bilingüe', en: 'Bilingual NLP' },
  },
  'control-calidad-moldeo': {
    short: { es: 'Calidad SPC', en: 'SPC quality' },
    accent: '#f2b705', paper: '#efece3',
    field: { es: 'Manufactura', en: 'Manufacturing' },
    method: { es: 'Control estadístico + causa raíz', en: 'SPC + root cause' },
  },
  'staffing-enfermeria': {
    short: { es: 'Hospital', en: 'Hospital' },
    accent: '#14b8a6', paper: '#f3f5f2',
    field: { es: 'Salud', en: 'Healthcare' },
    method: { es: 'Optimización + análisis de costos', en: 'Optimisation + cost analysis' },
  },
  'club-lavado': {
    short: { es: 'Club de lavado', en: 'Wash club' },
    accent: '#8b7cf6', paper: '#f4eee2',
    field: { es: 'Lavaderos de autos', en: 'Car washes' },
    method: { es: 'Inferencia causal (DiD)', en: 'Causal inference (DiD)' },
  },
  'segmentos-vivero': {
    short: { es: 'Vivero', en: 'Garden center' },
    accent: '#5e9a3a', paper: '#f5f0e6',
    field: { es: 'Retail / viveros', en: 'Garden retail' },
    method: { es: 'Segmentación + causal', en: 'Segmentation + causal' },
  },
  'fraude-combustible': {
    short: { es: 'Fraude de combustible', en: 'Fuel fraud' },
    accent: '#ff5a4e', paper: '#f5f1e6',
    field: { es: 'Logística y flotas', en: 'Logistics and fleets' },
    method: { es: 'Detección de anomalías + geoespacial', en: 'Anomaly detection + geospatial' },
  },
  'precios-storage': {
    short: { es: 'Precios', en: 'Pricing' },
    accent: '#d9738b', paper: '#f3efe6',
    field: { es: 'Depósitos (self storage)', en: 'Self storage' },
    method: { es: 'Experimentos + elasticidad', en: 'Experiments + elasticity' },
  },
  'recomendaciones-libros': {
    short: { es: 'Librería', en: 'Bookshop' },
    accent: '#b5651d', paper: '#fbf6ec',
    field: { es: 'Librerías / retail', en: 'Bookshops / retail' },
    method: { es: 'Sistemas de recomendación', en: 'Recommender systems' },
  },
};
export const fallbackTheme = {
  accent: '#4fd1c5', paper: '#ffffff', short: { es: 'Proyecto', en: 'Project' },
  field: { es: 'Proyecto', en: 'Project' }, method: { es: 'Ciencia de datos', en: 'Data science' },
};

/** Hero chart: one before/after pair per project, on a 0–100 scale where higher is better. */
export const heroMetrics: {
  page: string; before: number; after: number; label: L; beforeLabel: L; afterLabel: L; detail: L;
}[] = [
  {
    page: 'triage-mantenimiento', before: 56, after: 100,
    label: { es: 'Emergencias detectadas', en: 'Emergencies caught' },
    beforeLabel: { es: 'Lectura manual: 18 de 32', en: 'Manual intake: 18 of 32' },
    afterLabel: { es: 'Modelo de texto: 32 de 32', en: 'Text model: 32 of 32' },
    detail: {
      es: 'Clasifica cada pedido de mantenimiento al llegar, en inglés o español, y avisa a la guardia.',
      en: 'Reads each maintenance request on arrival, in English or Spanish, and pages on-call.',
    },
  },
  {
    page: 'northgate-ausencias', before: 27, after: 48,
    label: { es: 'Ausencias alcanzadas con 40 llamadas', en: 'No-shows reached with 40 calls' },
    beforeLabel: { es: 'Llamando al azar: 27%', en: 'Calling at random: 27%' },
    afterLabel: { es: 'Priorizando con el modelo: 48%', en: 'Model-ranked list: 48%' },
    detail: {
      es: 'El mismo esfuerzo de recepción llega a casi el doble de turnos que se iban a perder.',
      en: 'The same front-desk effort reaches almost twice as many appointments at risk.',
    },
  },
  {
    page: 'recomendaciones-libros', before: 4.2, after: 45.8,
    label: { es: 'Socios (de 100) que compran un libro recomendado', en: 'Members (of 100) who buy a recommended book' },
    beforeLabel: { es: 'Staff picks para todos: 4', en: 'Same staff picks for all: 4' },
    afterLabel: { es: 'Recomendador híbrido: 46', en: 'Hybrid recommender: 46' },
    detail: {
      es: 'Prueba justa en nov-dic 2026 con 3.400 socios; la lista de enero ya está lista.',
      en: 'Fair test on Nov–Dec 2026 with 3,400 members; the January list is ready.',
    },
  },
  {
    page: 'panaderia-demanda', before: 67.5, after: 78.6,
    label: { es: 'Precisión del pronóstico (1 − WAPE)', en: 'Forecast accuracy (1 − WAPE)' },
    beforeLabel: { es: 'Regla actual: error 32.5%', en: 'Current rule: 32.5% error' },
    afterLabel: { es: 'Mi pronóstico: error 21.4%', en: 'My forecast: 21.4% error' },
    detail: {
      es: 'Validado en 13 ventanas pasadas; en la prueba real dio +6.9% de ganancia.',
      en: 'Validated on 13 past windows; +6.9% profit in the live test.',
    },
  },
];

export const process: { title: L; desc: L; example: L }[] = [
  {
    title: { es: 'Auditar los datos', en: 'Audit the data' },
    desc: {
      es: 'Busco lo roto antes de modelar: duplicados, husos horarios, códigos que cambian.',
      en: 'I find what is broken before modelling: duplicates, time zones, codes that change.',
    },
    example: { es: 'Demanda oculta en días agotados', en: 'Hidden demand on sold-out days' },
  },
  {
    title: { es: 'Modelar con honestidad', en: 'Model honestly' },
    desc: {
      es: 'Comparo contra lo que el equipo ya hace y valido en datos nuevos.',
      en: 'Compared against what the team already does, validated on unseen data.',
    },
    example: { es: '13 ventanas de backtest', en: '13 backtest windows' },
  },
  {
    title: { es: 'Traducir a plata', en: 'Put a price on it' },
    desc: {
      es: 'Traduzco cada opción a costo, ganancia o tiempo para poder decidir.',
      en: 'Every option turned into cost, profit or time, so the choice is clear.',
    },
    example: { es: '+25% registros, pero −10% ingresos', en: '+25% signups, but −10% revenue' },
  },
  {
    title: { es: 'Dejar una herramienta', en: 'Leave a tool behind' },
    desc: {
      es: 'Cierro con algo que el equipo usa: un planificador, un tablero o una lista.',
      en: 'It ends with something the team uses: a planner, a dashboard or a ranked list.',
    },
    example: { es: 'Planificador de horneado', en: 'Bake planner' },
  },
];

export const toolGroups: { name: L; tools: string[] }[] = [
  { name: { es: 'Lenguajes', en: 'Languages' }, tools: ['Python', 'SQL', 'R', 'JavaScript'] },
  { name: { es: 'Análisis', en: 'Analysis' }, tools: ['pandas', 'NumPy', 'SciPy', 'matplotlib'] },
  { name: { es: 'Modelos', en: 'Modelling' }, tools: ['scikit-learn', 'TF-IDF', 'regex'] },
  { name: { es: 'Entrega', en: 'Delivery' }, tools: ['Jupyter', 'Git', 'Astro'] },
];

export const processFns = ['audit(raw)', 'fit(model, baseline)', 'to_money(results)', 'ship(tool)'];

/** Career timeline for the gantt chart (months as YYYY-MM; end null = ongoing). */
export const career: { start: string; end: string | null; label: L; where: L; kind: 'study' | 'work' }[] = [
  { start: '2024-03', end: null, kind: 'study', label: { es: 'Lic. en Ciencias de Datos', en: 'BSc in Data Science' }, where: { es: 'Universidad Austral · 2024 – hoy', en: 'Universidad Austral · 2024 – now' } },
  { start: '2025-01', end: '2025-01', kind: 'work', label: { es: 'Data & Cataloging Assistant', en: 'Data & Cataloging Assistant' }, where: { es: 'Empresa numismática · Ene 2025', en: 'Numismatics company · Jan 2025' } },
  { start: '2024-01', end: '2024-02', kind: 'work', label: { es: 'Data Operations Analyst', en: 'Data Operations Analyst' }, where: { es: 'Plataforma de restaurantes · Ene – Feb 2024', en: 'Restaurant platform · Jan – Feb 2024' } },
];

export const copy = {
  es: {
    status: 'open_to_work',
    role: 'Científico de datos en Buenos Aires',
    mainAction: 'Enviar un mensaje',
    roleSub: 'Estudiante de 4.º año de Ciencias de Datos · Universidad Austral',
    quick: [
      ['lo_fuerte', 'Machine learning · Experimentos y causalidad · Optimización'],
      ['stack', 'Python · pandas · scikit-learn · SQL'],
      ['estado', '4.º año · busco mi primer rol en datos'],
    ] as [string, string][],
    filterLabel: 'Filtrar casos por tipo de problema',
    all: 'Todos',
    toolLabel: 'Herramienta: ',
    stage: { role: 'carrusel', pause: 'Pausar el carrusel', play: 'Reanudar el carrusel' },
    tryTool: 'Probar la herramienta',
    prev: 'Caso anterior',
    next: 'Caso siguiente',
    crm: {
      title: 'También construí',
      sub: 'Un producto de punta a punta, además de los análisis.',
      kind: 'Producto · front-end · listo para personalizar',
      desc: 'Un CRM completo para pequeñas empresas, que se adapta a cada cliente cambiando un solo archivo: marca, colores, equipo, etapas del embudo y meta mensual. Funciona sin servidor.',
      feats: ['Panel con metas y pronóstico', 'Tablero de negocios con arrastrar y soltar', 'Contactos, empresas y tareas', 'Calendario y agenda', 'Reportes con detalle al pasar el mouse', 'Español / inglés, modo claro y oscuro'],
      open: 'Abrir la demo en vivo',
      live: '● demo en vivo',
      note: 'Datos de ejemplo · se guarda en tu navegador',
      alt: 'Panel del CRM: ingresos del mes, pipeline, tasa de cierre y gráfico de ingresos',
    },
    lede: 'Convierto datos desordenados en decisiones con números.',
    pitch: 'Auditoría de datos, modelos predictivos, experimentos y herramientas interactivas, siempre comparados contra lo que el equipo ya hace.',
    seeCases: 'Ver casos',
    fig1: 'Fig. 1 · Antes y después, por caso',
    fig1Before: 'cómo se hacía',
    fig1After: 'con mi trabajo',
    fig1Hint: 'Pasá el mouse por una fila · clic para abrir el caso',
    casesTitle: (n: number) => `${n} casos de ciencia de datos`,
    casesSub: 'Problemas de negocio resueltos de punta a punta, cada uno con una herramienta interactiva. Primero los más fuertes; filtrá por tipo de problema.',
    cols: ['caso', 'sector', 'método', 'resultado_clave'],
    shape: (r: number) => `${r} filas × 4 columnas`,
    open: 'Abrir caso',
    tool: 'herramienta interactiva',
    processTitle: 'Mi proceso de trabajo',
    processSub: 'Los mismos cuatro pasos en cada caso, del dato crudo a una herramienta.',
    example: 'ej.',
    heatTitle: 'Herramientas que uso',
    heatSub: 'Cuántos casos usan cada herramienta. Hacé clic en una para ver esos casos.',
    heatTotal: 'casos',
    heatAlso: 'También uso:',
    heatUsed: (tool: string, n: number) => `${tool} · usado en ${n} ${n === 1 ? 'caso' : 'casos'}`,
    aboutTitle: 'Sobre mí',
    fig2: 'Fig. 2 · Trayectoria',
    now: 'hoy',
    kv: { year: 'año_de_carrera', cases: 'casos_publicados', english: 'nivel_de_inglés', city: 'ciudad' },
    contactTitle: 'Contacto para empleo y proyectos',
    contactSub: 'Contame qué querés entender o decidir, y vemos cómo te pueden ayudar los datos.',
    send: 'enviar()',
    build: 'Último build',
  },
  en: {
    status: 'open_to_work',
    role: 'Data scientist in Buenos Aires',
    mainAction: 'Send a message',
    roleSub: 'Fourth-year Data Science student · Universidad Austral',
    quick: [
      ['strengths', 'Machine learning · Experiments & causal inference · Optimisation'],
      ['stack', 'Python · pandas · scikit-learn · SQL'],
      ['status', '4th year · looking for my first data role'],
    ] as [string, string][],
    filterLabel: 'Filter cases by type of problem',
    all: 'All',
    toolLabel: 'Tool: ',
    stage: { role: 'carousel', pause: 'Pause the carousel', play: 'Resume the carousel' },
    tryTool: 'Try the tool',
    prev: 'Previous case',
    next: 'Next case',
    crm: {
      title: 'Also built',
      sub: 'A product built end to end, besides the analyses.',
      kind: 'Product · front-end · ready to customise',
      desc: 'A complete CRM for small businesses that adapts to each client by editing a single file: brand, colours, team, pipeline stages and monthly goal. It runs with no server.',
      feats: ['Dashboard with goal and forecast', 'Drag-and-drop deals board', 'Contacts, companies and tasks', 'Calendar and agenda', 'Reports with hover details', 'Spanish / English, light and dark'],
      open: 'Open the live demo',
      live: '● live demo',
      note: 'Sample data · saves in your browser',
      alt: 'CRM dashboard: monthly revenue, pipeline, win rate and revenue chart',
    },
    lede: 'I turn messy data into decisions backed by numbers.',
    pitch: 'Data audits, predictive models, experiments and interactive tools, always measured against what the team already does.',
    seeCases: 'See the cases',
    fig1: 'Fig. 1 · Before and after, by case',
    fig1Before: 'how it was done',
    fig1After: 'with my work',
    fig1Hint: 'Hover a row · click to open the case',
    casesTitle: (n: number) => `${n} data science case studies`,
    casesSub: 'Business problems solved end to end, each with an interactive tool. Strongest first; filter by type of problem.',
    cols: ['case', 'field', 'method', 'key_result'],
    shape: (r: number) => `${r} rows × 4 columns`,
    open: 'Open case',
    tool: 'interactive tool',
    processTitle: 'My working process',
    processSub: 'The same four steps in every case, from raw data to a tool.',
    example: 'e.g.',
    heatTitle: 'Tools I use',
    heatSub: 'How many cases use each tool. Click one to see those cases.',
    heatTotal: 'cases',
    heatAlso: 'Also use:',
    heatUsed: (tool: string, n: number) => `${tool} · used in ${n} ${n === 1 ? 'case' : 'cases'}`,
    aboutTitle: 'About me',
    fig2: 'Fig. 2 · Timeline',
    now: 'now',
    kv: { year: 'year_of_degree', cases: 'cases_published', english: 'english_level', city: 'city' },
    contactTitle: 'Contact for jobs and projects',
    contactSub: "Tell me what you want to understand or decide, and we'll see how data can help.",
    send: 'send()',
    build: 'Last build',
  },
};
