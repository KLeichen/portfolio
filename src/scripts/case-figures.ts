// One small playable figure per case for the home page stage. Every number comes
// from the case's own results (src/data/figures.json, built by scripts/build-figure-data.mjs).
// Each figure returns a `demo`: a few timed moves it makes by itself when its case
// arrives at the centre, until the visitor touches it.
import data from '../data/figures.json';

type Lang = 'es' | 'en';
type Step = [ms: number, run: () => void];
export interface Figure { demo?: Step[]; reset?: () => void }
type Build = (el: HTMLElement, t: (es: string, en: string) => string, lang: Lang) => Figure;

// ---------- helpers ----------
const make = (html: string) => { const d = document.createElement('template'); d.innerHTML = html.trim(); return d.content.firstElementChild as HTMLElement; };
const q = <T extends Element = HTMLElement>(el: Element, sel: string) => el.querySelector<T>(sel)!;
const qa = <T extends Element = HTMLElement>(el: Element, sel: string) => [...el.querySelectorAll<T>(sel)];
const svg = (tag: string, attrs: Record<string, string | number>, parent?: Element, text?: string) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  if (text != null) n.textContent = text;
  parent?.appendChild(n);
  return n as SVGElement;
};
const num = (v: number, lang: Lang, d = 0) => v.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sign = (v: number, lang: Lang, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), lang, d);
const MONTHS = { es: 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' '), en: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ') };
const month = (ym: string, lang: Lang) => MONTHS[lang][+ym.slice(5, 7) - 1];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Repeatable "random" order, so the same marks light up on every visit. */
const shuffled = (n: number, seed: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { seed = (seed * 16807) % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const tween = (from: number, to: number, ms: number, draw: (v: number) => void) => {
  if (reduced) { draw(to); return () => {}; }
  const t0 = performance.now(); let raf = 0;
  const tick = (now: number) => { const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3; draw(from + (to - from) * e); if (k < 1) raf = requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
};
/** Number that counts to its new value. */
const counter = (el: HTMLElement, fmt: (v: number) => string) => {
  let cur: number | null = null, stop = () => {};
  return (v: number) => { stop(); if (cur == null) { cur = v; el.textContent = fmt(v); return; } stop = tween(cur, v, 500, (x) => { cur = x; el.textContent = fmt(x); }); };
};

let tipEl: HTMLElement | null = null;
const tip = (e: PointerEvent, html: string | null) => {
  if (!tipEl) { tipEl = make('<div class="fig-tip" role="status"></div>'); document.body.appendChild(tipEl); }
  if (!html) { tipEl.classList.remove('on'); return; }
  tipEl.innerHTML = html; tipEl.classList.add('on');
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  tipEl.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, e.clientX - w / 2))}px`;
  tipEl.style.top = `${e.clientY - h - 14 < 8 ? e.clientY + 18 : e.clientY - h - 14}px`;
};
export const hideTip = () => tipEl?.classList.remove('on');
/** Tooltip over a whole area: `at` gets coordinates inside the element and returns the text, or null. */
const hover = (el: Element, at: (x: number, y: number) => string | null) => {
  const f = (e: Event) => { const p = e as PointerEvent, r = el.getBoundingClientRect(); tip(p, at(p.clientX - r.left, p.clientY - r.top)); };
  el.addEventListener('pointermove', f); el.addEventListener('pointerdown', f);
  el.addEventListener('pointerleave', hideTip);
};
/** Row of exclusive choices. */
const choice = (items: string[], pick: (i: number) => void, label: string) => {
  const el = make(`<div class="f-choice" role="group" aria-label="${label}">${items.map((x) => `<button type="button" aria-pressed="false">${x}</button>`).join('')}</div>`);
  const btns = qa<HTMLButtonElement>(el, 'button');
  const set = (i: number) => { btns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); pick(i); };
  btns.forEach((b, i) => b.addEventListener('click', () => set(i)));
  return { el, set };
};
const slider = (min: number, max: number, step: number, label: string, on: (v: number) => void) => {
  const el = make(`<input class="f-range" type="range" min="${min}" max="${max}" step="${step}" value="0" aria-label="${label}">`) as HTMLInputElement;
  const paint = () => el.style.setProperty('--at', `${((+el.value - min) / (max - min)) * 100}%`);
  el.addEventListener('input', () => { paint(); on(+el.value); });
  let stop = () => {};
  el.addEventListener('pointerdown', () => stop());
  const go = (v: number, ms = 900) => { stop(); stop = tween(+el.value, v, ms, (x) => { el.value = String(x); paint(); on(+el.value); }); };
  paint();
  return { el, go };
};
const head = (question: string) => `<h4 class="f-q">${question}</h4>`;

// ---------- 1. Maintenance requests: would you send someone now? ----------
const triage: Build = (el, t, lang) => {
  const ch: Record<string, string> = { portal: 'Portal', app: 'App', email: 'Email', phone: t('Teléfono', 'Phone') };
  const list = data.triage;
  let i = 0;
  el.innerHTML = `${head(t('Llega este pedido. ¿Mandás a alguien ya?', 'This request comes in. Do you send someone now?'))}
    <div class="tr-msg"><span></span><p></p></div>
    <div class="tr-ask"><button type="button" class="f-btn solid">${t('Sí, es urgente', 'Yes, it’s urgent')}</button><button type="button" class="f-btn">${t('Puede esperar', 'It can wait')}</button></div>
    <dl class="tr-ans" hidden></dl>
    <div class="tr-tally">
      <div><span>${t('Recepción', 'Front desk')}</span><i class="dots">${'<b></b>'.repeat(18)}${'<u></u>'.repeat(14)}</i><em>18</em></div>
      <div><span>${t('Mi modelo', 'My model')}</span><i class="dots">${'<b></b>'.repeat(32)}</i><em>32</em></div>
      <p>${t('de las 32 emergencias reales del lote', 'of the 32 real emergencies in the batch')}</p>
    </div>`;
  const ask = q(el, '.tr-ask'), ans = q(el, '.tr-ans');
  const word = (urgent: boolean) => (urgent ? t('ir ya', 'go now') : t('puede esperar', 'can wait'));
  const show = (k: number) => {
    i = k % list.length; const m = list[i];
    q(el, '.tr-msg span').textContent = `${ch[m.ch]}, ${m.at}`;
    q(el, '.tr-msg p').textContent = m.text;
    ask.hidden = false; ans.hidden = true;
  };
  const reveal = (you?: boolean) => {
    const m = list[i], row = (who: string, says: boolean, extra = '') => `<div class="${says === m.em ? 'ok' : 'no'}"><dt>${who}</dt><dd>${word(says)}${extra}</dd></div>`;
    ans.innerHTML = `${you == null ? '' : row(t('Vos', 'You'), you)}${row(t('Recepción', 'Front desk'), m.intake)}${row(t('Mi modelo', 'My model'), m.em, ` <small>(${num(m.p * 100, lang)}% ${t('urgente', 'urgent')})</small>`)}<button type="button" class="f-btn solid">${t('Otro pedido', 'Next request')}</button>`;
    ask.hidden = true; ans.hidden = false;
    q(ans, 'button').addEventListener('click', () => show(i + 1));
  };
  qa(ask, 'button').forEach((b, k) => b.addEventListener('click', () => reveal(k === 0)));
  show(0);
  return { demo: [[3600, () => reveal()]], reset: () => show(i) };
};

// ---------- 2. Car wash club: take the other causes out of +21% ----------
const club: Build = (el, t, lang) => {
  const d = data.club;
  const parts = [
    { v: d.chain, name: t('Toda la cadena', 'Whole chain'), why: t('Las sedes sin club también crecieron. Eso no lo hizo el club.', 'Sites without the club grew too. The club did not do that.') },
    { v: d.road, name: t('Obras', 'Road works'), why: t('Una sede volvió a crecer 62% cuando terminaron las obras de su calle.', 'One site bounced back 62% when its road works ended.') },
    { v: d.club, name: 'Club', why: t('Lo que queda es el efecto real del club.', 'What is left is the club’s real effect.') },
  ];
  el.innerHTML = `${head(t('El dueño vio +21%. Tocá lo que no es del club.', 'The owner saw +21%. Tap what is not the club.'))}
    <div class="cl-top"><strong></strong><p></p></div>
    <div class="cl-bar">${parts.map((p, i) => `<button type="button" style="flex:${p.v}" class="p${i}" aria-pressed="false"><b>${num(p.v, lang, 1)}</b><span>${p.name}</span></button>`).join('')}</div>
    <p class="f-note">${t('Sedes con club contra las que no lo tienen, diferencia en puntos', 'Club sites against sites without it, gap in points')}</p>
    <div class="f-plot"></div>`;
  const big = counter(q(el, '.cl-top strong'), (v) => `${sign(v, lang, 1)}%`), why = q(el, '.cl-top p');
  const btns = qa<HTMLButtonElement>(el, '.cl-bar button'), out = [false, false, false];
  const draw = (msg?: string) => {
    btns.forEach((b, i) => { b.classList.toggle('out', out[i]); b.setAttribute('aria-pressed', String(out[i])); });
    big(out.some(Boolean) ? parts.reduce((s, p, i) => s + (out[i] ? 0 : p.v), 0) : d.hank);
    why.textContent = msg ?? t('de ventas en las sedes con club', 'sales at the club sites');
  };
  const cut = (i: number, to?: boolean) => { if (i < 2) out[i] = to ?? !out[i]; draw(out[i] || i === 2 ? parts[i].why : undefined); };
  btns.forEach((b, i) => b.addEventListener('click', () => cut(i)));
  draw();
  // gap by month: flat until the club opens in May 2026
  const plot = q(el, '.f-plot'), w = plot.clientWidth, h = plot.clientHeight, n = d.gap.length;
  const X = (i: number) => 4 + (i / (n - 1)) * (w - 12), Y = (v: number) => 10 + ((11.5 - v) / 16) * (h - 28);
  const s = svg('svg', { width: w, height: h }, plot), start = d.months.indexOf('2026-05');
  svg('line', { x1: 0, x2: w, y1: Y(0), y2: Y(0), class: 'ax' }, s);
  svg('line', { x1: X(start - 0.5), x2: X(start - 0.5), y1: 4, y2: h - 16, class: 'ax dash' }, s);
  svg('text', { x: X(start - 0.5) - 6, y: 14, 'text-anchor': 'end' }, s, t('abre el club', 'club opens'));
  svg('text', { x: 0, y: h - 3 }, s, t('ene 2025', 'Jan 2025'));
  svg('text', { x: w, y: h - 3, 'text-anchor': 'end' }, s, t('nov 2026', 'Nov 2026'));
  svg('polyline', { points: d.gap.map((v, i) => `${X(i)},${Y(v)}`).join(' '), class: 'ln' }, s);
  const dot = svg('circle', { r: 5, class: 'dot', cx: X(n - 1), cy: Y(d.gap[n - 1]) }, s);
  hover(plot, (x) => {
    const i = Math.max(0, Math.min(n - 1, Math.round(((x - 4) / (w - 12)) * (n - 1))));
    dot.setAttribute('cx', String(X(i))); dot.setAttribute('cy', String(Y(d.gap[i])));
    return `<b>${sign(d.gap[i], lang, 1)} ${t('puntos', 'points')}</b>${month(d.months[i], lang)} ${d.months[i].slice(0, 4)}`;
  });
  return { demo: [[2200, () => cut(0, true)], [4200, () => cut(1, true)]], reset: () => { out[0] = out[1] = false; draw(); } };
};

// ---------- 3. Nurse schedule: the manager's draft against the optimiser ----------
const staffing: Build = (el, t, lang) => {
  const d = data.staffing;
  el.innerHTML = `${head(t('Dos semanas de 3N, enfermero por enfermero', 'Two weeks on 3N, nurse by nurse'))}
    <div class="st-top"></div>
    <div class="f-plot"></div>
    <p class="f-key"><i class="day"></i>${t('día', 'day')}<i class="night"></i>${t('noche', 'night')}<i class="ag"></i>${t('agencia', 'agency')}</p>
    <div class="st-stats"><div><b>0</b><span>${t('costo', 'cost')}</span></div><div><b></b><span>${t('turnos de agencia', 'agency shifts')}</span></div><div><b></b><span>${t('reglas rotas', 'rules broken')}</span></div></div>`;
  const plot = q(el, '.f-plot'), w = plot.clientWidth, h = plot.clientHeight, cols = d.dates.length, own = d.names.length;
  const maxAg = Math.max(...d.draft.agency, ...d.opt.agency), rows = own + maxAg + 2, cw = w / cols, rh = (h - 14) / rows;
  const s = svg('svg', { width: w, height: h }, plot);
  const wd = lang === 'es' ? 'DLMMJVS' : 'SMTWTFS';
  const day = (c: number) => new Date(`${d.dates[c]}T12:00:00`);
  d.dates.forEach((_, c) => svg('text', { x: c * cw + cw / 2, y: 9, 'text-anchor': 'middle' }, s, wd[day(c).getDay()]));
  const cell = (r: number, c: number) => svg('rect', { x: c * cw + 1, y: 14 + r * rh, width: cw - 2, height: Math.max(1.5, rh - 1), rx: 1, style: `transition-delay:${c * 28}ms` }, s);
  const own$ = d.names.map((_, r) => d.dates.map((_, c) => cell(r, c)));
  const ag$ = Array.from({ length: maxAg }, (_, r) => d.dates.map((_, c) => cell(own + 1 + r, c)));
  const stats = qa(el, '.st-stats b');
  const set = [counter(stats[0], (v) => `$${num(v, lang)}`), counter(stats[1], (v) => num(v, lang)), counter(stats[2], (v) => num(v, lang))];
  let cur = d.draft;
  const pick = choice([t('Borrador de la jefa', 'Manager’s draft'), t('Mi optimizador', 'My optimiser')], (i) => {
    cur = i ? d.opt : d.draft;
    own$.forEach((row, r) => row.forEach((x, c) => x.setAttribute('class', cur.rows[r][c] === 'D' ? 'day' : cur.rows[r][c] === 'N' ? 'night' : 'off')));
    ag$.forEach((row, r) => row.forEach((x, c) => x.setAttribute('class', r < cur.agency[c] ? 'ag' : 'none')));
    set[0](cur.total); set[1](cur.agency.reduce((a, b) => a + b, 0)); set[2](cur.broken);
  }, t('Cronograma', 'Schedule'));
  q(el, '.st-top').appendChild(pick.el);
  pick.set(0);
  hover(plot, (x, y) => {
    const c = Math.min(cols - 1, Math.max(0, Math.floor(x / cw))), r = Math.floor((y - 14) / rh);
    if (r < 0) return null;
    const when = day(c).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    if (r >= own) return `<b>${cur.agency[c]} ${t('de agencia', 'from agency')}</b>${when}`;
    const v = cur.rows[r][c];
    return `<b>${d.names[r]}</b>${when}, ${v === 'D' ? t('turno día', 'day shift') : v === 'N' ? t('turno noche', 'night shift') : t('libre', 'off')}`;
  });
  return { demo: [[2400, () => pick.set(1)]], reset: () => pick.set(0) };
};

// ---------- 4. Books: 100 members on the shelves ----------
const books: Build = (el, t, lang) => {
  const vals = data.books;
  el.innerHTML = `${head(t('100 socios, 6 libros recomendados a cada uno', '100 members, 6 recommended books each'))}
    <div class="bk-top"><strong></strong><p>${t('compraron al menos uno de los suyos', 'bought at least one of theirs')}</p></div>
    <div class="f-plot"></div><div class="bk-pick"></div>`;
  const plot = q(el, '.f-plot');
  const names = ['Staff picks', t('Top ventas', 'Bestsellers'), t('Mismo autor', 'Same author'), t('Mi modelo', 'My model')];
  const big = counter(q(el, '.bk-top strong'), (v) => num(v, lang));
  let lit = new Set<number>(), spines: SVGElement[] = [];
  const order = shuffled(100, 41);
  const pick = choice(names, (i) => {
    lit = new Set(order.slice(0, Math.round(vals[i]))); big(Math.round(vals[i]));
    order.forEach((b, k) => { spines[b].style.transitionDelay = `${Math.min(k, 46) * 14}ms`; spines[b].classList.toggle('lit', lit.has(b)); });
  }, t('Quién recomienda', 'Who recommends'));
  q(el, '.bk-pick').appendChild(pick.el);
  const w = plot.clientWidth, h = plot.clientHeight, sh = h / 4, bw = w / 25;
  const s = svg('svg', { width: w, height: h }, plot), rnd = shuffled(100, 7);
  spines = rnd.map((r, i) => {
    const c = i % 25, y = (Math.floor(i / 25) + 1) * sh - 5, bh = (sh - 14) * (0.72 + (r % 10) * 0.031);
    const g = svg('g', { class: 'spine' }, s);
    svg('rect', { x: c * bw + 1, y: y - bh, width: bw - 2, height: bh, rx: 1.5 }, g);
    svg('rect', { x: c * bw + 1, y: y - bh * (r % 2 ? 0.8 : 0.86), width: bw - 2, height: 2, class: 'band' }, g);
    return g;
  });
  [1, 2, 3, 4].forEach((k) => svg('rect', { x: 0, y: k * sh - 5, width: w, height: 3, class: 'shelf' }, s));
  hover(plot, (x, y) => {
    const i = Math.min(3, Math.floor(y / sh)) * 25 + Math.min(24, Math.max(0, Math.floor(x / bw)));
    return `<b>${t('Socio', 'Member')} ${i + 1}</b>${lit.has(i) ? t('compró un libro de su lista', 'bought a book from their list') : t('no compró ninguno de los 6', 'bought none of the 6')}`;
  });
  pick.set(0);
  return { demo: [[1900, () => pick.set(2)], [3600, () => pick.set(3)]], reset: () => pick.set(0) };
};

// ---------- 5. Fuel cards: find the pump that cloned them ----------
const fuel: Build = (el, t) => {
  const pumps = data.pumps as [string, string, number, number, number][];
  const culprit = pumps.findIndex((p) => p[4] === 10);
  el.innerHTML = `${head(t('Clonaron 10 tarjetas. ¿En qué surtidor?', '10 cards were cloned. At which pump?'))}
    <p class="fu-say" aria-live="polite"></p><div class="f-plot"></div>
    <div class="f-row"><button type="button" class="f-btn solid"></button><span class="f-note">${t('Kansas City y alrededores', 'Kansas City area')}</span></div>`;
  const plot = q(el, '.f-plot'), say = q(el, '.fu-say'), btn = q<HTMLButtonElement>(el, 'button');
  const w = plot.clientWidth, h = plot.clientHeight, pad = 18;
  const la = pumps.map((p) => p[2]), lo = pumps.map((p) => p[3]), a0 = Math.min(...la), a1 = Math.max(...la), o0 = Math.min(...lo), o1 = Math.max(...lo);
  const X = (v: number) => pad + ((v - o0) / (o1 - o0)) * (w - 2 * pad), Y = (v: number) => pad + ((a1 - v) / (a1 - a0)) * (h - 2 * pad);
  const s = svg('svg', { width: w, height: h }, plot);
  const line = X(-94.607);
  svg('line', { x1: line, x2: line, y1: 0, y2: h, class: 'ax dash' }, s);
  svg('text', { x: line - 6, y: h - 5, 'text-anchor': 'end' }, s, 'Kansas'); svg('text', { x: line + 6, y: h - 5 }, s, 'Missouri');
  const links = svg('g', { class: 'links' }, s);
  const nodes = pumps.map((p, i) => {
    const g = svg('g', { class: 'pump', transform: `translate(${X(p[3])},${Y(p[2])})`, tabindex: i === culprit ? 0 : -1, role: 'button', 'aria-label': `${p[0]}, ${p[1]}` }, s);
    svg('circle', { r: 11, class: 'hit' }, g); svg('circle', { r: 4, class: 'c' }, g);
    svg('text', { y: -9, 'text-anchor': 'middle', class: 'n' }, g, p[4] < 0 ? '≤2' : String(p[4]));
    return g;
  });
  let tried = 0;
  const reset = () => { tried = 0; nodes.forEach((n) => n.classList.remove('seen', 'found')); links.innerHTML = ''; say.textContent = t('Tocá los surtidores: te digo cuántas de las 10 cargaron ahí.', 'Tap the pumps: I’ll tell you how many of the 10 filled up there.'); btn.textContent = t('Mostrame', 'Show me'); };
  const check = (i: number) => {
    const p = pumps[i], n = nodes[i];
    if (!n.classList.contains('seen')) tried++;
    n.classList.add('seen');
    if (i !== culprit) { say.innerHTML = `<b>${p[0]}</b>, ${p[1]}: ${p[4] < 0 ? t('2 o menos', '2 or fewer') : p[4]} ${t('de 10. Seguí buscando.', 'of 10. Keep looking.')}`; return; }
    n.classList.add('found'); btn.textContent = t('Empezar de nuevo', 'Start again');
    links.innerHTML = '';
    say.innerHTML = `<b>${p[0]}</b>, ${p[1]}: ${t('las 10 cargaron ahí antes de ser clonadas. Tenía un skimmer.', 'all 10 filled up here before they were cloned. It had a skimmer.')}`;
  };
  nodes.forEach((n, i) => { n.addEventListener('click', () => check(i)); n.addEventListener('keydown', (e) => { if (['Enter', ' '].includes((e as KeyboardEvent).key)) { e.preventDefault(); check(i); } }); });
  btn.addEventListener('click', () => (nodes[culprit].classList.contains('found') ? reset() : check(culprit)));
  hover(plot, (x, y) => {
    let best = -1, bd = 14;
    pumps.forEach((p, i) => { const k = Math.hypot(X(p[3]) - x, Y(p[2]) - y); if (k < bd) { bd = k; best = i; } });
    return best < 0 ? null : `<b>${pumps[best][0]}</b>${pumps[best][1]}`;
  });
  reset();
  const some = pumps.map((p, i) => [p[4], i]).filter((p) => p[0] >= 2 && p[0] < 10).map((p) => p[1]);
  return { demo: [...some.slice(0, 3).map((i, k): Step => [1600 + k * 1000, () => check(i)]), [4900, () => check(culprit)]], reset };
};

// ---------- 6. Plastic caps: switch the fixes on ----------
const caps: Build = (el, t, lang) => {
  const d = data.caps, plan = d.plan as Record<string, number>;
  const fixes = [t('Secador nuevo', 'New resin dryer'), t('Reparar molde M\u201107', 'Repair mould M\u201107'), t('Resina seca', 'Dry resin')];
  const why = [t('US$6.800, un día de parada', '$6,800, one day down'), t('US$15.500, diez días', '$15,500, ten days'), t('US$2.800 por mes', '$2,800 a month')];
  el.innerHTML = `${head(t('Reclamos por mes. Activá los arreglos.', 'Complaints a month. Switch the fixes on.'))}
    <div class="f-plot"></div>
    <div class="cp-fix">${fixes.map((f, i) => `<button type="button" role="switch" aria-checked="false"><i></i><span>${f}<small>${why[i]}</small></span></button>`).join('')}</div>`;
  const plot = q(el, '.f-plot'), w = plot.clientWidth, h = plot.clientHeight, n = d.months.length + 1, bw = (w - 14) / n;
  const Y = (v: number) => 18 + (1 - v / 62) * (h - 38), s = svg('svg', { width: w, height: h }, plot);
  const bar = (i: number, v: number, cls: string, label: string) => {
    const x = i * bw + (i === n - 1 ? 14 : 0);
    const r = svg('rect', { x: x + 2, y: Y(v), width: bw - 4, height: Y(0) - Y(v), rx: 2, class: cls }, s);
    svg('text', { x: x + bw / 2, y: h - 4, 'text-anchor': 'middle' }, s, label);
    const tx = svg('text', { x: x + bw / 2, y: Y(v) - 5, 'text-anchor': 'middle', class: 'v' }, s, num(v, lang));
    return { r, tx };
  };
  d.months.forEach(([m, v], i) => bar(i, v as number, 'real', month(m as string, lang)));
  const p = bar(n - 1, plan[0], 'plan', t('plan', 'plan'));
  svg('line', { x1: 0, x2: w, y1: Y(10), y2: Y(10), class: 'ax dash' }, s);
  svg('text', { x: 2, y: Y(10) - 5, class: 'lim' }, s, w < 340 ? t('límite: 10', 'limit: 10') : t('límite del cliente: 10', 'customer’s limit: 10'));
  const btns = qa<HTMLButtonElement>(el, '.cp-fix button'), on = [false, false, false];
  let cur = plan[0], stop = () => {};
  const draw = () => {
    btns.forEach((b, i) => b.setAttribute('aria-checked', String(on[i])));
    const v = plan[String(on.reduce((a, x, i) => a + (x ? 1 << i : 0), 0))];
    stop(); stop = tween(cur, v, 600, (x) => { cur = x; p.r.setAttribute('y', String(Y(x))); p.r.setAttribute('height', String(Y(0) - Y(x))); p.tx.setAttribute('y', String(Y(x) - 5)); p.tx.textContent = num(x, lang, x < 10 ? 1 : 0); p.r.classList.toggle('good', x < 10); });
  };
  btns.forEach((b, i) => b.addEventListener('click', () => { on[i] = !on[i]; draw(); }));
  hover(plot, (x) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor((x - (x > (n - 1) * bw + 7 ? 14 : 0)) / bw)));
    return i === n - 1 ? `<b>${num(cur, lang, 1)} ${t('por mes', 'a month')}</b>${t('ritmo estimado con lo que activaste', 'estimated pace with what you switched on')}` : `<b>${d.months[i][1]} ${t('reclamos', 'complaints')}</b>${month(d.months[i][0] as string, lang)} 2026`;
  });
  return { demo: [[1800, () => { on[0] = true; draw(); }], [3200, () => { on[1] = true; draw(); }], [4600, () => { on[2] = true; draw(); }]], reset: () => { on.fill(false); draw(); } };
};

// ---------- 7. Self storage: raise the price, watch the doors ----------
const storage: Build = (el, t, lang) => {
  const e = data.storage, sizes: [string, string, number, number][] = [
    [t('Chica', 'Small'), '5×5', e.small, 0.62], [t('Mediana', 'Medium'), '10×10', e.medium, 0.85], [t('Grande', 'Large'), '10×30', e.large, 1.1]];
  el.innerHTML = `${head(t('Mové el precio. ¿Cuántos siguen alquilando?', 'Move the price. How many still rent?'))}
    <div class="sg-doors">${sizes.map(([n, s, , w]) => `<div style="flex:${w}"><div class="unit"><i></i><b></b></div><span>${n} <small>${s}</small></span><em></em></div>`).join('')}</div>
    <div class="sg-price"><strong></strong><span>${t('de precio', 'price')}</span></div>`;
  const units = qa(el, '.sg-doors > div'), price = q(el, '.sg-price strong');
  const draw = (x: number) => {
    price.textContent = x ? `${sign(x, lang)}%` : t('Mismo', 'Same');
    units.forEach((u, i) => {
      const keep = (1 + x / 100) ** sizes[i][2], inc = ((1 + x / 100) * keep - 1) * 100, r = Math.round(inc);
      q(u, 'i').style.height = `${100 - Math.min(1, keep / 1.6) * 100}%`;
      q(u, 'b').textContent = num(keep * 100, lang);
      q(u, 'em').innerHTML = `${t('ingreso', 'income')} <b>${r ? sign(r, lang) + '%' : t('igual', 'same')}</b>`;
      u.classList.toggle('bad', r < 0);
    });
  };
  const sl = slider(-20, 20, 1, t('Cambio de precio', 'Price change'), draw);
  q(el, '.sg-price').after(sl.el);
  el.appendChild(make(`<p class="f-note">${t('Nuevos inquilinos por cada 100 de hoy, según dos experimentos de precio.', 'New tenants for every 100 today, from two price experiments.')}</p>`));
  draw(0);
  return { demo: [[1500, () => sl.go(10)], [4300, () => sl.go(18, 1200)]], reset: () => sl.go(0, 300) };
};

// ---------- 8. Garden centre: 1,465 "lost" customers, sorted ----------
const garden: Build = (el, t, lang) => {
  const b = data.garden.bands, total = b.reduce((s, x) => s + x.n, 0);
  const segs: Record<string, string> = { spring: t('jardineros de primavera', 'spring gardeners'), projects: t('proyectos de patio', 'backyard projects'), bargain: t('cazadores de ofertas', 'bargain hunters'), holiday: t('compradores de fiestas', 'holiday shoppers') };
  const label = [t('se fueron', 'gone'), t('dudosos', 'unsure'), t('vuelven en su temporada', 'back next season')];
  el.innerHTML = `${head(t(`${num(total, lang)} clientes “perdidos”. Cada punto es uno.`, `${num(total, lang)} “lost” customers. Each dot is one.`))}
    <div class="gd-top"></div><div class="f-plot"><canvas></canvas></div>
    <div class="gd-lab">${b.map((x, i) => `<div class="g${i}"><b>${num(x.n, lang)}</b><span>${label[i]}</span></div>`).join('')}</div>`;
  const plot = q(el, '.f-plot'), cv = q<HTMLCanvasElement>(el, 'canvas'), g = cv.getContext('2d')!, w = plot.clientWidth, h = plot.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = `${w}px`; cv.style.height = `${h}px`;
  const gap = 18, colors = ['#b0482b', '#8a8f6a', '#2f7a2c'];
  const lay = (n: number, x0: number, width: number, pitch: number) => { const c = Math.max(1, Math.floor(width / pitch)); return Array.from({ length: n }, (_, i) => [x0 + ((i % c) + 0.5) * (width / c), h - (Math.floor(i / c) + 0.5) * pitch]); };
  const pitchA = Math.sqrt((w * h) / total) * 0.98, all = lay(total, 0, w, pitchA);
  const beds: { x: number; w: number }[] = []; let x0 = 0;
  b.forEach((x) => { const bw = ((w - 2 * gap) * x.n) / total; beds.push({ x: x0, w: bw }); x0 += bw + gap; });
  const pitchB = Math.sqrt(((w - 2 * gap) * h) / total) * 0.96, order = shuffled(total, 99);
  const dots: { a: number[]; b: number[]; k: number }[] = [];
  let at = 0;
  b.forEach((x, k) => lay(x.n, beds[k].x, beds[k].w, pitchB).forEach((p) => { dots.push({ a: all[order[at++]], b: p, k }); }));
  let m = 0, stop = () => {};
  const paint = (v: number) => {
    m = v; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const r = Math.min(pitchA, pitchB) * 0.36;
    [0, 1, 2].forEach((k) => {
      g.beginPath();
      dots.forEach((d, i) => { if (d.k !== k) return; const e = Math.max(0, Math.min(1, v * 1.5 - (i % 97) / 194)), z = e * e * (3 - 2 * e); const x = d.a[0] + (d.b[0] - d.a[0]) * z, y = d.a[1] + (d.b[1] - d.a[1]) * z; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); });
      g.globalAlpha = 1; g.fillStyle = '#8c927f'; g.fill(); g.globalAlpha = Math.min(1, v * 1.4); g.fillStyle = colors[k]; g.fill();
    });
    g.globalAlpha = 1;
  };
  const pick = choice([t('Lo que veía el local', 'What the store saw'), t('Lo que encontré', 'What I found')], (i) => { stop(); stop = tween(m, i, 1300, paint); el.classList.toggle('sorted', i === 1); }, t('Vista', 'View'));
  q(el, '.gd-top').appendChild(pick.el);
  hover(plot, (x) => {
    if (m < 0.5) return `<b>${num(total, lang)} ${t('inactivos', 'inactive')}</b>${t('sin comprar hace meses', 'no purchase in months')}`;
    const k = beds.findIndex((bd) => x <= bd.x + bd.w + gap / 2), i = k < 0 ? 2 : k;
    return `<b>${num(b[i].n, lang)} ${label[i]}</b>${t(`En la prueba volvió el ${num(b[i].rate * 100, lang)}%.`, `In the backtest ${num(b[i].rate * 100, lang)}% came back.`)}<br>${t('Sobre todo', 'Mostly')} ${segs[b[i].top[0][0] as string]} (${num(b[i].top[0][1] as number, lang)})`;
  });
  paint(0); pick.set(0);
  return { demo: [[2200, () => pick.set(1)]], reset: () => pick.set(0) };
};

// ---------- 9. A/B test: the winner depends on what you count ----------
const abtest: Build = (el, t, lang) => {
  const d = data.abtest, pct = (v: number) => `${num(v, lang, 1)}%`, usd = (v: number) => `$${num(v, lang, 2)}`;
  const views: [string, number[], (v: number) => string, string, string][] = [
    [t('Registros', 'Signups'), d.signups, pct, t('Gana el nuevo: 25% más registros.', 'New flow wins: 25% more signups.'), t('visitantes que se registran', 'of visitors sign up')],
    [t('Activos', 'Still active'), d.active, pct, t('Gana el nuevo, pero ya solo por 11%.', 'New flow still wins, but only by 11%.'), t('visitantes activos en la semana 8', 'of visitors active in week 8')],
    [t('Descuento', 'Discount'), d.discount, usd, t('El nuevo regala más del doble.', 'The new flow gives away over twice as much.'), t('descuento por visitante', 'discount per visitor')],
    [t('Plata', 'Money'), d.money, usd, t('Gana el viejo: el nuevo deja 10% menos.', 'Old flow wins: the new one leaves 10% less.'), t('margen por visitante en 8 semanas', 'margin per visitor over 8 weeks')],
  ];
  el.innerHTML = `${head(t('¿Qué registro ganó? Depende de qué cuentes.', 'Which signup won? Depends what you count.'))}
    <div class="ab-top"></div>
    <div class="ab-bars"><div class="old"><b></b><i></i><span>${t('Registro viejo', 'Old signup')}</span></div><div class="new"><b></b><i></i><span>${t('Registro nuevo, 50% off', 'New signup, 50% off')}</span></div></div>
    <p class="ab-say"><strong></strong><span></span></p>`;
  const bars = qa(el, '.ab-bars > div');
  const pick = choice(views.map((v) => v[0]), (i) => {
    const [, v, f, say, unit] = views[i], top = Math.max(...v);
    bars.forEach((b, k) => { q(b, 'i').style.height = `${(v[k] / top) * 100}%`; q(b, 'b').textContent = f(v[k]); b.classList.toggle('win', i !== 2 && v[k] === top); });
    q(el, '.ab-say strong').textContent = say; q(el, '.ab-say span').textContent = unit;
  }, t('Métrica', 'Metric'));
  q(el, '.ab-top').appendChild(pick.el);
  pick.set(0);
  return { demo: [[2200, () => pick.set(1)], [4000, () => pick.set(3)]], reset: () => pick.set(0) };
};

// ---------- 10. Bakery: bake more or less than the plan ----------
const bakery: Build = (el, t, lang) => {
  const d = data.bakery, unit = 300, slots = 64;
  const loaf = '<svg viewBox="0 0 24 16"><path d="M3 15 V8 C0 6 2 1 7 1 H17 C22 1 24 6 21 8 V15 Z"/></svg>';
  el.innerHTML = `${head(t('¿Y si horneás más, o menos, que el plan?', 'What if you bake more, or less, than planned?'))}
    <div class="bk-loaves">${`<i>${loaf}</i>`.repeat(slots)}</div>
    <p class="f-key"><i class="sold"></i>${t('vendido', 'sold')}<i class="left"></i>${t('sobra', 'left over')}<i class="miss"></i>${t('faltó', 'ran out')}<span>${t('1 pan = 300 unidades', '1 loaf = 300 items')}</span></p>
    <div class="ba-money"><strong></strong><span></span></div>`;
  const loaves = qa(el, '.bk-loaves i'), base = d.find((r) => r[0] === 0)!;
  const draw = (x: number) => {
    const r = d.reduce((a, c) => (Math.abs(c[0] - x) < Math.abs(a[0] - x) ? c : a)), sold = Math.round(r[1] / unit), left = Math.round(r[2] / unit), miss = Math.round(r[3] / unit);
    loaves.forEach((l, i) => { l.className = i < sold ? 'sold' : i < sold + left ? 'left' : i < sold + left + miss ? 'miss' : ''; });
    q(el, '.ba-money strong').textContent = `€${num(r[4], lang)}`;
    const diff = r[4] - base[4];
    q(el, '.ba-money span').textContent = r[0] === 0 ? t('de ganancia en dos semanas, con mi plan', 'profit in two weeks, with my plan') : `${t('horneando', 'baking')} ${sign(r[0], lang)}%: ${diff < 0 ? '−' : '+'}€${num(Math.abs(diff), lang)} ${t('contra el plan', 'against the plan')}`;
  };
  const sl = slider(-30, 30, 2, t('Cuánto hornear contra el plan', 'How much to bake against the plan'), draw);
  el.appendChild(sl.el);
  el.appendChild(make(`<p class="f-ends"><span>${t('hornear menos', 'bake less')}</span><span>${t('hornear más', 'bake more')}</span></p>`));
  draw(0);
  return { demo: [[1500, () => sl.go(30, 1300)], [3700, () => sl.go(-30, 1700)], [6000, () => sl.go(0)]], reset: () => sl.go(0, 300) };
};

// ---------- 11. Vet clinics: will this owner show up? ----------
const vet: Build = (el, t, lang) => {
  const m = data.vet.model, cut = data.vet.cutoff;
  const price: Record<string, number> = { 'Follow-up': 46, Grooming: 41, Vaccination: 56, Surgery: 635 };
  const score = (f: Record<string, number | string>) => {
    const v: Record<string, any> = { ...m.defaults, ...f };
    let z = m.intercept;
    (m.num as [string, number, number, number, number][]).forEach(([k, med, mean, sd, c]) => { z += (((v[k] ?? med) - mean) / sd) * c; });
    (m.miss as number[][]).forEach(([mean, sd, c]) => { z += (-mean / sd) * c; });
    (m.bin as [string, number][]).forEach(([k, c]) => { z += (v[k] || 0) * c; });
    Object.entries(m.cat as Record<string, Record<string, number>>).forEach(([k, lv]) => { z += lv[v[k]] ?? 0; });
    return 1 / (1 + Math.exp(-z));
  };
  const f: Record<string, number | string> = {};
  el.innerHTML = `${head(t('Armá un turno. ¿Va a venir?', 'Build a booking. Will they show up?'))}
    <div class="vt-form"></div>
    <div class="vt-out"><strong></strong><p></p><div class="vt-bar"><i></i><u style="left:${(cut / 0.6) * 100}%"></u></div><small style="padding-left:${(cut / 0.6) * 100}%">${t('de acá en más, se llama', 'from here on, we call')}</small></div>`;
  const form = q(el, '.vt-form'), big = counter(q(el, '.vt-out strong'), (v) => `${num(v, lang)}%`);
  const run = () => {
    const p = score(f);
    big(p * 100);
    q(el, '.vt-bar i').style.width = `${Math.min(100, (p / 0.6) * 100)}%`;
    q(el, '.vt-out p').innerHTML = `${t('de riesgo de que falte.', 'risk of a no-show.')} <b>${p >= cut ? t('Entra en las 40 llamadas.', 'Makes the 40 calls.') : t('No hace falta llamar.', 'No need to call.')}</b>`;
    el.classList.toggle('call', p >= cut);
  };
  const row = (name: string, items: [string, Record<string, number | string>][]) => {
    const c = choice(items.map((x) => x[0]), (i) => { Object.assign(f, items[i][1]); run(); }, name);
    const r = make(`<div><span>${name}</span></div>`); r.appendChild(c.el); form.appendChild(r);
    return c;
  };
  const type = (k: string) => ({ appointment_type: k, log_price: Math.log(price[k]) });
  const visit = row(t('Visita', 'Visit'), [[t('Vacuna', 'Vaccine'), type('Vaccination')], [t('Control', 'Follow-up'), type('Follow-up')], [t('Baño', 'Grooming'), type('Grooming')], [t('Cirugía', 'Surgery'), type('Surgery')]]);
  const ahead = row(t('Reservó', 'Booked'), [[t('3 días antes', '3 days ahead'), { lead_days: 3 }], [t('2 semanas', '2 weeks'), { lead_days: 14 }], [t('5 semanas', '5 weeks'), { lead_days: 35 }]]);
  const remind = row(t('Aviso', 'Reminder'), [['SMS', { reminder_channel: 'sms' }], [t('Ninguno', 'None'), { reminder_channel: 'none' }]]);
  const dep = row(t('Seña', 'Deposit'), [[t('Sin seña', 'No'), { deposit_paid: 0 }], [t('Pagó', 'Paid'), { deposit_paid: 1 }]]);
  const reset = () => { visit.set(0); ahead.set(0); remind.set(0); dep.set(0); };
  reset();
  return { demo: [[1500, () => visit.set(1)], [2700, () => ahead.set(2)], [3900, () => remind.set(1)], [5600, () => dep.set(1)]], reset };
};

const figures: Record<string, Build> = {
  'triage-mantenimiento': triage, 'club-lavado': club, 'staffing-enfermeria': staffing, 'recomendaciones-libros': books,
  'fraude-combustible': fuel, 'control-calidad-moldeo': caps, 'precios-storage': storage, 'segmentos-vivero': garden,
  'test-ab-registro': abtest, 'panaderia-demanda': bakery, 'northgate-ausencias': vet,
};

export const mountFigure = (page: string, el: HTMLElement, lang: Lang): Figure | null => {
  el.replaceChildren(); el.className = `fig fig-${page}`;
  return figures[page]?.(el, (es, en) => (lang === 'es' ? es : en), lang) ?? null;
};
