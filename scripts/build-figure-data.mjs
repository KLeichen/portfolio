// Builds src/data/figures.json: the small slices of each case's own results that
// the interactive figures in the home carousel draw. Run after a case changes:
//   node scripts/build-figure-data.mjs
import fs from 'node:fs';
import vm from 'node:vm';

const dir = new URL('../public/projects/', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, dir), 'utf8');
const json = (f) => JSON.parse(read(f));
const round = (v, d = 2) => +v.toFixed(d);
/** `const DATA = {...};` embedded in a planner page. */
const embedded = (f) => {
  const line = read(f).split('\n').find((l) => l.trim().startsWith('const DATA = '));
  return vm.runInNewContext(`(${line.trim().slice('const DATA = '.length).replace(/;$/, '')})`);
};

// Harborview: real requests from the new batch, with what intake and the model did.
const hv = json('harborview/case.json').new;
const picks = [/baby is sick/, /circuit breaker trips every time/, /Carbon mono/, /BURNER WON'T TURN OFF/, /BATH FAUCET DRIPS/, /No tenemos nada de agua/, /ground floor please fix/, /radiator stays cold/];
const triage = picks.map((re) => {
  const r = hv.find((x) => re.test(x.text));
  return { text: r.text, ch: r.ch, at: r.ts.slice(11), intake: r.intake === 'urgent', em: r.em, p: round(r.pe) };
});

// Brightwater: growth split and the monthly gap between club and no-club sites.
const bw = json('brightwater/data.json');
const club = { hank: round(bw.decomp.hank, 1), chain: round(bw.decomp.chain, 1), road: round(bw.decomp.ahwatukee, 1), club: round(bw.decomp.club, 1), months: bw.gap.months, gap: bw.gap.w1 };

// Alder Valley: two weeks of the 3N schedule, draft and optimised.
const s = json('alder-valley/av.json').sched;
const ids = s.nurses.map((n) => n.id);
const grid = (list) => {
  const rows = ids.map(() => Array(s.dates.length).fill('.'));
  const agency = s.dates.map(() => 0);
  list.forEach(([d, shift, id]) => {
    const c = s.dates.indexOf(d);
    if (id === 'AGENCY') agency[c]++;
    else if (ids.includes(id)) rows[ids.indexOf(id)][c] = shift;
  });
  return { rows: rows.map((r) => r.join('')), agency };
};
const cost = (k) => ({ total: Math.round(s.cost[k]['total $']) });
const staffing = {
  names: s.nurses.map((n) => n.name), dates: s.dates,
  draft: { ...grid(s.draft), ...cost('manager draft'), broken: s.issues.length },
  opt: { ...grid(s.opt), ...cost('optimized'), broken: 0 },
};

// Lanternfield: members in 100 who bought one of their six picks, per method.
const sb = json('lanternfield/lf_data.json').scoreboard;
const books = ['Staff picks (as sent)', 'Bestsellers', "Ray's rule (same authors)", 'Hybrid'].map((k) => sb[k]['per 100 members']);

// Bluestem: pumps around Kansas City and how many of the 10 cloned cards used each.
const bs = json('bluestem/bs_data.json');
const seen = Object.fromEntries(bs.cpp.map((c) => [c[0], c[3]]));
const pumps = bs.stations
  .filter((x) => x[4] > 38.68 && x[4] < 39.38 && x[5] > -95 && x[5] < -94.05)
  .map((x) => [x[1], x[2], round(x[4], 4), round(x[5], 4), seen[x[0]] ?? -1]);

// Kestrel: complaints a month for every combination of the three fixes (same formula as the plan board).
const kq = json('kestrel/kestrel.json'), P = kq.plan;
const complaints = (dryer, mold, resin) => {
  let total = 0;
  for (const p in P.now) {
    const n = P.now[p];
    let crack = n.crack, short = n.short;
    if (dryer && p === 'P4') crack = resin ? P.nf_good : P.mix;
    if (resin) crack = Math.min(crack, P.nf_good);
    if (mold && p === 'P5') short = P.short_normal;
    total += n.cc * (crack / n.crack) ** P.slope_crack.slope + n.sc * (short / n.short) ** P.slope_short.slope;
  }
  return round(total, 1);
};
const caps = {
  months: Object.entries(kq.recv_month).filter(([m]) => m < '2026-12'),
  plan: Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((b) => [b, complaints(b & 1, b & 2, b & 4)])), // bits: dryer, mould, resin
};

// Tallpine: price elasticity by unit size.
const storage = json('tallpine/tp_data.json').eps.mid;

// Fernhill: the 1,465 inactive members by outcome, and how often each group came back in the backtest.
const fh = json('fernhill/fh_data.json');
const segName = Object.fromEntries(fh.segments.map((g) => [g.key, g.name]));
const garden = {
  bands: ['gone', 'could go either way', 'between seasons'].map((b) => {
    const list = fh.inactive.filter((r) => r[1] === b);
    const by = {};
    list.forEach((r) => { by[r[0]] = (by[r[0]] ?? 0) + 1; });
    return { n: list.length, rate: fh.backtest.bands.find((x) => x.band === b).rate, top: Object.entries(by).sort((a, c) => c[1] - a[1]).slice(0, 2).map(([k, n]) => [k, n]) };
  }),
};

// Tidewater: per-visitor results of the test, old flow vs new flow (from the case write-up).
const abtest = { signups: [5.84, 7.29], active: [3.52, 3.9], discount: [1.17, 2.7], money: [5.63, 5.07] };

// Larkspur: what happens over two weeks when the plan is baked up or down (same demand model as the planner).
const lk = embedded('larkspur/planner.html');
const outcome = (mu, q) => {
  if (q <= 0) return [0, 0];
  const K = lk.k, p = K / (K + mu);
  let pn = p ** K, cdf = 0, es = 0;
  for (let n = 0; n < q; n++) { es += n * pn; cdf += pn; pn *= ((n + K) / (n + 1)) * (1 - p); }
  const sold = es + q * Math.max(0, 1 - cdf);
  return [sold, q - sold];
};
const bakery = [];
for (let a = -30; a <= 30; a += 2) {
  let sold = 0, left = 0, mu = 0, profit = 0;
  lk.rows.forEach((r) => {
    const q = Math.max(0, Math.round(r[4] * (1 + a / 100)));
    const [so, le] = outcome(r[3], q);
    sold += so; left += le; mu += r[3]; profit += so * r[5] - q * r[6];
  });
  bakery.push([a, Math.round(sold), Math.round(left), Math.round(mu - sold), Math.round(profit)]);
}

// Northgate: the no-show model, and the risk that makes the weekly list of 40 calls.
const ng = embedded('northgate/planner.html');
const weeks = {};
ng.test.rows.forEach((r) => (weeks[r[0]] ??= []).push(r[6]));
const cut = Object.values(weeks).filter((w) => w.length > 60).map((w) => w.sort((a, b) => b - a)[39]);
const m = ng.model;
const vet = { model: { intercept: m.intercept, num: m.num.map((n) => [n.name, n.median, n.mean, n.scale, n.coef]), miss: m.missing_ind.map((x) => [x.mean, x.scale, x.coef]), bin: m.bin.map((b) => [b.name, b.coef]), cat: Object.fromEntries(m.cat.map((c) => [c.name, c.levels])), defaults: m.defaults }, cutoff: round(cut.reduce((a, b) => a + b, 0) / cut.length, 3) };

const out = { triage, club, staffing, books, pumps, caps, storage, garden, abtest, bakery, vet };
fs.writeFileSync(new URL('../src/data/figures.json', import.meta.url), JSON.stringify(out));
console.log(JSON.stringify({ triage, garden, caps, bakery: bakery.filter((_, i) => i % 5 === 0), pumps: pumps.length, cutoff: vet.cutoff, books, club, segName }, null, 0));
