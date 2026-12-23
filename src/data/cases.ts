// Recruiter-facing summary of each case: the order on the home page, the problem
// types used by the filter chips, which highlight leads, and the short brief shown
// on the home stage and in the "In short" box on each case page.
import type { Lang } from '../i18n/ui';

type L = Record<Lang, string>;

export type Kind = 'ml' | 'causal' | 'optim' | 'forecast' | 'nlp' | 'segment' | 'anomaly';

export const kinds: { id: Kind; label: L }[] = [
  { id: 'ml', label: { es: 'Predicción y ML', en: 'Prediction & ML' } },
  { id: 'causal', label: { es: 'Experimentos y causalidad', en: 'Experiments & causal' } },
  { id: 'optim', label: { es: 'Optimización', en: 'Optimisation' } },
  { id: 'forecast', label: { es: 'Pronóstico', en: 'Forecasting' } },
  { id: 'nlp', label: { es: 'NLP', en: 'NLP' } },
  { id: 'segment', label: { es: 'Segmentación', en: 'Segmentation' } },
  { id: 'anomaly', label: { es: 'Anomalías y calidad', en: 'Anomalies & quality' } },
];

export interface CaseInfo {
  rank: number; // home page order: strongest and most varied first
  kinds: Kind[];
  lead: number; // index of the highlight shown as the headline number
  problem: L;
  approach: L;
  result: L;
  skills: Record<Lang, string[]>;
}

export const cases: Record<string, CaseInfo> = {
  'triage-mantenimiento': {
    rank: 1, kinds: ['nlp', 'ml'], lead: 1,
    problem: {
      es: 'Una administradora de 18 edificios leía 700 pedidos al mes a mano y 4 de cada 10 emergencias caían en la cola normal.',
      en: 'A property manager with 18 buildings read 700 requests a month by hand, and 4 in 10 emergencies landed in the normal queue.',
    },
    approach: {
      es: 'Modelo de texto bilingüe (TF-IDF + regresión logística) más reglas de emergencia, evaluado contra lo que hacía recepción.',
      en: 'A bilingual text model (TF-IDF + logistic regression) plus emergency rules, evaluated against the intake team.',
    },
    result: {
      es: 'Detecta las 32 emergencias reales del lote nuevo (recepción: 18) y asigna el oficio bien en el 95,5% de los casos.',
      en: 'Catches all 32 real emergencies in the new batch (intake: 18) and picks the right trade 95.5% of the time.',
    },
    skills: { es: ['NLP', 'Clasificación de texto', 'Evaluación de modelos'], en: ['NLP', 'Text classification', 'Model evaluation'] },
  },
  'club-lavado': {
    rank: 2, kinds: ['causal'], lead: 1,
    problem: {
      es: 'Una cadena de 22 lavaderos lanzó un club mensual en 12 sedes y tenía tres números distintos sobre si funcionaba.',
      en: 'A 22-site car wash chain launched a monthly club at 12 sites and had three different numbers on whether it worked.',
    },
    approach: {
      es: 'Diferencias en diferencias con sedes de control para separar el efecto del club de precios, estacionalidad y obras.',
      en: 'Difference in differences with control sites to separate the club from prices, seasonality and roadworks.',
    },
    result: {
      es: 'De +21% de crecimiento, solo ~8 puntos son del club: +US$16k de margen por sede por mes. Recomendé seguir el despliegue.',
      en: 'Of the +21% growth, only ~8 points are the club: +$16k contribution per site per month. I recommended the rollout.',
    },
    skills: { es: ['Inferencia causal', 'Diferencias en diferencias', 'statsmodels'], en: ['Causal inference', 'Difference in differences', 'statsmodels'] },
  },
  'staffing-enfermeria': {
    rank: 3, kinds: ['optim'], lead: 2,
    problem: {
      es: 'Un hospital duplicó en un año lo que gastaba en enfermeras de agencia y nadie sabía por qué.',
      en: 'A hospital doubled its agency nurse spend in a year and nobody knew why.',
    },
    approach: {
      es: 'Revisé 45.000 turnos contra el ratio legal, calculé contratar vs. agencia y armé el cronograma con programación lineal entera.',
      en: 'Checked 45,000 shifts against the legal ratio, priced hiring vs agency, and built the schedule with integer programming.',
    },
    result: {
      es: 'Contratar 14 enfermeras ahorra US$344k al año, y el cronograma óptimo cuesta 20% menos que el borrador sin romper reglas.',
      en: 'Hiring 14 nurses saves $344k a year, and the optimal schedule costs 20% less than the draft with no rule broken.',
    },
    skills: { es: ['Optimización (PuLP)', 'Análisis de costos', 'Programación entera'], en: ['Optimisation (PuLP)', 'Cost analysis', 'Integer programming'] },
  },
  'recomendaciones-libros': {
    rank: 4, kinds: ['ml'], lead: 0,
    problem: {
      es: 'Cinco librerías mandaban los mismos seis libros a 8.000 socios en su newsletter.',
      en: 'Five bookshops sent the same six books to all 8,000 members in their newsletter.',
    },
    approach: {
      es: 'Recomendador híbrido (EASE + series + autores) probado con un test justo contra los staff picks.',
      en: 'A hybrid recommender (EASE + series + authors) tested fairly against the staff picks.',
    },
    result: {
      es: '46 de cada 100 socios compraron uno de sus libros recomendados, contra 4 con los staff picks. La lista de enero quedó lista.',
      en: '46 in 100 members bought one of their recommended books, against 4 with the staff picks. The January list is ready.',
    },
    skills: { es: ['Sistemas de recomendación', 'Evaluación offline', 'NumPy / SciPy'], en: ['Recommender systems', 'Offline evaluation', 'NumPy / SciPy'] },
  },
  'fraude-combustible': {
    rank: 5, kinds: ['anomaly'], lead: 0,
    problem: {
      es: 'Una flota de 152 vehículos vio subir el combustible de US$80k a US$108k al mes y sospechaba de sus choferes.',
      en: 'A 152-vehicle courier fleet saw fuel spend climb from $80k to $108k a month and suspected its drivers.',
    },
    approach: {
      es: 'Crucé un año de cargas con telemetría y sensores de tanque, y armé un ranking de anomalías con mapas.',
      en: 'Matched a year of card swipes against telematics and tank sensors, and built a ranked anomaly list with maps.',
    },
    result: {
      es: 'Menos del 4% del salto era fraude. Las 150 cargas más sospechosas se confirmaron, incluido un skimmer en un surtidor.',
      en: 'Under 4% of the jump was leakage. The top 150 flagged swipes were all confirmed, including a skimmer at one pump.',
    },
    skills: { es: ['Detección de anomalías', 'Análisis geoespacial', 'folium'], en: ['Anomaly detection', 'Geospatial analysis', 'folium'] },
  },
  'control-calidad-moldeo': {
    rank: 6, kinds: ['anomaly', 'causal'], lead: 0,
    problem: {
      es: 'Una planta de tapas plásticas pasó de 5 a 61 reclamos al mes de su mayor cliente, que amenazaba con irse.',
      en: 'A plastic cap plant went from 5 to 61 complaints a month from its biggest customer, who threatened to leave.',
    },
    approach: {
      es: 'Gráficos de control (SPC) y 223 reclamos rastreados hasta la corrida que los fabricó, para probar cada teoría del equipo.',
      en: 'Control charts (SPC) and 223 complaints traced back to the run that made them, to test each of the team\u2019s theories.',
    },
    result: {
      es: 'Encontré las 3 causas reales y descarté 4 teorías. El plan vuelve a ~5 reclamos al mes y ahorra ~US$90k al mes.',
      en: 'Found the 3 real causes and ruled out 4 theories. The plan gets back to ~5 complaints a month and saves ~$90k a month.',
    },
    skills: { es: ['Control estadístico (SPC)', 'Causa raíz', 'Pruebas de hipótesis'], en: ['Statistical process control', 'Root cause analysis', 'Hypothesis testing'] },
  },
  'precios-storage': {
    rank: 7, kinds: ['causal', 'optim'], lead: 1,
    problem: {
      es: 'Una cadena de 12 depósitos fijaba precios a ojo y el fundador creía que el precio no importaba.',
      en: 'A 12-facility storage chain set rates by gut feel, and the founder was sure price didn\u2019t matter.',
    },
    approach: {
      es: 'Analicé dos experimentos aleatorizados olvidados, medí la elasticidad por tamaño y armé un plan de precios 2027.',
      en: 'Analysed two forgotten randomised experiments, measured elasticity by unit size and built a 2027 rate plan.',
    },
    result: {
      es: 'Las unidades chicas son 3 veces más sensibles al precio. El plan suma US$12,7k al mes y respeta el piso de ocupación del banco.',
      en: 'Small units are 3x more price-sensitive. The plan adds $12.7k a month and keeps the bank\u2019s occupancy floor.',
    },
    skills: { es: ['Experimentos A/B', 'Elasticidad de precio', 'Regresión'], en: ['A/B experiments', 'Price elasticity', 'Regression'] },
  },
  'segmentos-vivero': {
    rank: 8, kinds: ['segment', 'causal'], lead: 1,
    problem: {
      es: 'Un vivero con 3 locales mandaba el mismo email a todos y el catálogo de primavera solo a quienes más gastaban.',
      en: 'A 3-store garden center sent the same email to everyone and its spring catalog only to the top spenders.',
    },
    approach: {
      es: 'Clustering sobre tres años de tickets, separé clientes estacionales de perdidos y medí el efecto real del catálogo.',
      en: 'Clustering on three years of receipts, separated seasonal customers from lost ones and measured the catalog\u2019s real effect.',
    },
    result: {
      es: '7 segmentos estables; de 1.465 "inactivos" solo 748 se fueron de verdad. Cada catálogo suma US$90–130 contra US$5,33 de costo.',
      en: '7 stable segments; of 1,465 "inactive" members only 748 are really gone. Each catalog adds $90–130 against a $5.33 cost.',
    },
    skills: { es: ['Clustering (k-means)', 'Segmentación', 'Medición causal'], en: ['Clustering (k-means)', 'Segmentation', 'Causal measurement'] },
  },
  'test-ab-registro': {
    rank: 9, kinds: ['causal'], lead: 1,
    problem: {
      es: 'Una suscripción de comida probó un registro más corto con 50% off y el dashboard decía "+35%".',
      en: 'A meal-kit subscription tested a shorter signup with 50% off, and the dashboard said "+35%".',
    },
    approach: {
      es: 'Arreglé el test (desbalance en Android), seguí a los clientes 8 semanas y medí plata por visitante, no solo registros.',
      en: 'Fixed the test (an Android imbalance), followed customers for 8 weeks and measured money per visitor, not just signups.',
    },
    result: {
      es: 'Trae 25% más registros pero 10% menos plata por visitante. Recomendé no lanzarlo y propuse el siguiente test.',
      en: 'It brings 25% more signups but 10% less money per visitor. I advised against the rollout and designed the next test.',
    },
    skills: { es: ['Experimentos A/B', 'Estadística inferencial', 'Análisis de cohortes'], en: ['A/B testing', 'Statistical inference', 'Cohort analysis'] },
  },
  'panaderia-demanda': {
    rank: 10, kinds: ['forecast', 'optim'], lead: 0,
    problem: {
      es: 'Una panadería de tres locales tiraba 1 de cada 4 productos y aun así se quedaba sin stock.',
      en: 'A three-shop bakery threw away 1 in 4 items and still sold out.',
    },
    approach: {
      es: 'Pronóstico diario por local y producto, corrigiendo la demanda oculta de los días agotados, y un plan de horneado.',
      en: 'A daily forecast per shop and product, correcting for hidden demand on sold-out days, plus a bake plan.',
    },
    result: {
      es: 'Error de pronóstico de 21% contra 32% de la regla actual, y +6,9% de ganancia en la prueba real de 2 semanas.',
      en: 'Forecast error of 21% against 32% for the current rule, and +6.9% profit in the 2-week live test.',
    },
    skills: { es: ['Pronóstico de demanda', 'Backtesting', 'Optimización de inventario'], en: ['Demand forecasting', 'Backtesting', 'Inventory optimisation'] },
  },
  'northgate-ausencias': {
    rank: 11, kinds: ['ml'], lead: 1,
    problem: {
      es: 'Un grupo de cuatro veterinarias perdía 1 de cada 5 turnos por ausencias.',
      en: 'A group of four vet clinics was losing 1 in 5 appointments to no-shows.',
    },
    approach: {
      es: 'Modelo de clasificación validado en el tiempo para priorizar llamadas, y simulación de políticas de seña.',
      en: 'A classification model validated over time to rank reminder calls, plus a simulation of deposit policies.',
    },
    result: {
      es: 'Con las mismas 40 llamadas se alcanza el 48% de las ausencias (27% al azar); seña + llamadas recupera 20–29k al año.',
      en: 'The same 40 calls reach 48% of no-shows (27% at random); deposits + calls recover 20–29k a year.',
    },
    skills: { es: ['Clasificación', 'Validación temporal', 'Simulación de políticas'], en: ['Classification', 'Time-based validation', 'Policy simulation'] },
  },
};

export const caseInfo = (page: string): CaseInfo | undefined => cases[page];

/** Pages in home-page order (by rank, unknown pages last by date order kept by caller). */
export const byRank = <T extends { data: { page: string } }>(list: T[]) =>
  list.slice().sort((a, b) => (cases[a.data.page]?.rank ?? 99) - (cases[b.data.page]?.rank ?? 99));
