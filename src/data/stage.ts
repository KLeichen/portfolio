// How each case looks on the home page stage: its own paper, ink, typeface and
// figure backdrop, plus the big number on its narrow poster.
import type { Lang } from '../i18n/ui';

type L = Record<Lang, string>;

export interface Look {
  paper: string; ink: string; soft: string; // text side: background, text, secondary text
  pop: string; popInk: string; // main button
  fig: string; figInk: string; figSoft: string; // figure side
  font: string; weight: number; scale: number; // display face, and a size factor to even them out
  flip?: boolean; // figure on the right
  num: string; note: L; // poster
  poster?: [bg: string, ink: string]; // defaults to the figure colours
}

const plex = "'IBM Plex Sans Condensed'", bric = "'Bricolage Grotesque'", atk = "'Atkinson Hyperlegible'", frau = "'Fraunces'", barl = "'Barlow Condensed'", young = "'Young Serif'";

export const stageFonts =
  'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@700&family=Barlow+Condensed:wght@600&family=Bricolage+Grotesque:wght@700&family=Fraunces:opsz,wght@9..144,600&family=IBM+Plex+Sans+Condensed:wght@600&family=Young+Serif&display=swap';

export const looks: Record<string, Look> = {
  'triage-mantenimiento': {
    paper: '#f3f0e8', ink: '#1c2733', soft: '#4d5a67', pop: '#c8421f', popInk: '#fff', fig: '#24527a', figInk: '#fff', figSoft: '#c3d6e6',
    font: plex, weight: 600, scale: 1.06, num: '32/32', note: { es: 'emergencias detectadas', en: 'emergencies caught' },
  },
  'club-lavado': {
    paper: '#f4eee2', ink: '#1b2130', soft: '#565b68', pop: '#5b46d6', popInk: '#fff', fig: '#f6cf74', figInk: '#1b2130', figSoft: '#554a2c',
    font: bric, weight: 700, scale: 0.94, flip: true, num: '+8%', note: { es: 'es lo que aportó el club, no +21%', en: 'is what the club really added, not +21%' },
  },
  'staffing-enfermeria': {
    paper: '#f3f5f2', ink: '#102a3a', soft: '#4a5f6c', pop: '#0f766e', popInk: '#fff', fig: '#102a3a', figInk: '#eef5f4', figSoft: '#a9c0c8',
    font: atk, weight: 700, scale: 0.9, num: '−20%', note: { es: 'costo del cronograma', en: 'cost of the schedule' },
  },
  'recomendaciones-libros': {
    paper: '#fbf6ec', ink: '#2a2420', soft: '#62574d', pop: '#8f3a2e', popInk: '#fff', fig: '#1d2b2a', figInk: '#fbf6ec', figSoft: '#b3bfb6',
    font: frau, weight: 600, scale: 0.96, flip: true, num: '46', note: { es: 'de cada 100 socios compraron. Antes, 4', en: 'in 100 members bought. Before, 4' },
  },
  'fraude-combustible': {
    paper: '#16191e', ink: '#f5f1e6', soft: '#b3b0a6', pop: '#ffb627', popInk: '#16130a', fig: '#0c0e11', figInk: '#f5f1e6', figSoft: '#a3a198',
    font: barl, weight: 600, scale: 1.14, poster: ['#ffb627', '#16130a'], num: '1', note: { es: 'surtidor clonó 10 tarjetas', en: 'pump cloned 10 cards' },
  },
  'control-calidad-moldeo': {
    paper: '#efece3', ink: '#1b1f23', soft: '#565a5c', pop: '#1b1f23', popInk: '#f2b705', fig: '#f2b705', figInk: '#1b1f23', figSoft: '#4d3f0d',
    font: barl, weight: 600, scale: 1.14, flip: true, num: '61→5', note: { es: 'reclamos por mes', en: 'complaints a month' },
  },
  'precios-storage': {
    paper: '#f3efe6', ink: '#18271f', soft: '#52604f', pop: '#1f4a3a', popInk: '#fff', fig: '#1f4a3a', figInk: '#f3efe6', figSoft: '#b9ccbd',
    font: barl, weight: 600, scale: 1.14, num: '3×', note: { es: 'más sensibles al precio las unidades chicas', en: 'more price-sensitive: the small units' },
  },
  'segmentos-vivero': {
    paper: '#f5f0e6', ink: '#23301f', soft: '#56604e', pop: '#2f6a2c', popInk: '#fff', fig: '#dfe6cb', figInk: '#23301f', figSoft: '#4f5b45',
    font: frau, weight: 600, scale: 0.96, flip: true, num: '748', note: { es: 'clientes perdidos, no 1.465', en: 'customers lost, not 1,465' },
  },
  'test-ab-registro': {
    paper: '#f3f6f5', ink: '#10242b', soft: '#4c5f64', pop: '#1d6b5f', popInk: '#fff', fig: '#cfe3de', figInk: '#10242b', figSoft: '#3f565b',
    font: young, weight: 400, scale: 0.9, num: '−10%', note: { es: 'de plata por visitante, con +25% de registros', en: 'money per visitor, with +25% signups' },
  },
  'panaderia-demanda': {
    paper: '#f6efe3', ink: '#2b1d12', soft: '#65533f', pop: '#8a4d22', popInk: '#fff', fig: '#38231a', figInk: '#f6efe3', figSoft: '#cdb79c',
    font: frau, weight: 600, scale: 0.96, flip: true, num: '+6,9%', note: { es: 'de ganancia en la prueba real', en: 'profit in the live test' },
  },
  'northgate-ausencias': {
    paper: '#f3f5f4', ink: '#17201f', soft: '#4f5d5b', pop: '#0f6b66', popInk: '#fff', fig: '#bfe0da', figInk: '#17201f', figSoft: '#3e5551',
    font: bric, weight: 700, scale: 0.94, num: '48%', note: { es: 'de las ausencias, con las mismas 40 llamadas', en: 'of no-shows reached with the same 40 calls' },
  },
};

export const fallbackLook: Look = {
  paper: '#eef2f4', ink: '#14202a', soft: '#4d5d6a', pop: '#0f6b66', popInk: '#fff', fig: '#14202a', figInk: '#eef2f4', figSoft: '#a6b5c3',
  font: "'Geist'", weight: 600, scale: 1, num: '', note: { es: '', en: '' },
};
