/*
 * Parasız Mahalle - yardım çemberi motoru
 * Kişi u, kişi v'nin ihtiyacını karşılayabiliyorsa u -> v oku vardır. Amaç: kimsenin iki çembere girmediği,
 * en çok kişiyi kapsayan kısa çemberleri bulmak. Böbrek değişim programlarındaki problemin aynısıdır.
 * Saf fonksiyonlar: DOM yok, ağ yok, bağımlılık yok.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Cember = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const MAX_PEOPLE = 60, MAX_CYCLES = 40000;
  const TR = { 'ı': 'i', 'İ': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c' };
  const fold = (s) => String(s).replace(/[ıİşŞğĞüÜöÖçÇ]/g, (c) => TR[c]).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const items = (s) => { const seen = new Set(); return String(s).split(',').map((x) => x.replace(/\s+/g, ' ').trim().slice(0, 40)).filter((x) => { const k = fold(x); return k && !seen.has(k) && seen.add(k); }).slice(0, 8); };

  /** Her satır: Ad | verebildikleri | ihtiyaçları (virgülle ayrılmış) */
  function parse(text) {
    const people = [], errors = [];
    String(text).split('\n').forEach((raw, i) => {
      if (!raw.trim()) return;
      const p = raw.split('|').map((x) => x.trim());
      if (p.length !== 3 || !p[0]) { errors.push(i + 1); return; }
      const give = items(p[1]), need = items(p[2]);
      if (!give.length || !need.length) { errors.push(i + 1); return; }
      people.push({ name: p[0].slice(0, 30), give, need });
    });
    if (people.length > MAX_PEOPLE) throw new Error(`En fazla ${MAX_PEOPLE} kişi eklenebilir. Mahalleyi gruplara ayır.`);
    return { people, errors };
  }

  /** what[u][v]: u'nun v'ye verebileceği şeyin adı ya da null */
  function graph(people) {
    const g = people.map((p) => new Map(p.give.map((x) => [fold(x), x])));
    return people.map((_, u) => people.map((q, v) => { if (u === v) return null; const hit = q.need.find((x) => g[u].has(fold(x))); return hit || null; }));
  }

  /** Uzunluğu 2..max olan bütün basit çemberler; her çember en küçük numaralı kişiden başlar, tekrar etmez. */
  function cycles(what, max) {
    const n = what.length, out = []; let full = true;
    const adj = what.map((r) => r.map((x, v) => (x ? v : -1)).filter((v) => v >= 0));
    const used = new Uint8Array(n);
    const walk = (s, u, path) => {
      if (out.length >= MAX_CYCLES) { full = false; return; }
      for (const v of adj[u]) {
        if (v === s && path.length >= 2) out.push(path.slice());
        else if (v > s && !used[v] && path.length < max) { used[v] = 1; path.push(v); walk(s, v, path); path.pop(); used[v] = 0; }
      }
    };
    for (let s = 0; s < n && full; s++) walk(s, s, [s]);
    return { list: out, full };
  }

  /** Çember uzunluğu sınırsızken ulaşılabilecek kişi sayısı: atama problemi (Macar algoritması). Kısa çemberler bunu aşamaz. */
  function upperBound(what) {
    const n = what.length; if (!n) return 0;
    const cost = (i, j) => (i === j ? 1 : what[i][j] ? 0 : 1e6);
    const u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), way = new Int32Array(n + 1);
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0; const minv = new Float64Array(n + 1).fill(Infinity), used = new Uint8Array(n + 1);
      do {
        used[j0] = 1; const i0 = p[j0]; let d = Infinity, j1 = 0;
        for (let j = 1; j <= n; j++) if (!used[j]) { const c = cost(i0 - 1, j - 1) - u[i0] - v[j]; if (c < minv[j]) { minv[j] = c; way[j] = j0; } if (minv[j] < d) { d = minv[j]; j1 = j; } }
        for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else minv[j] -= d;
        j0 = j1;
      } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    let out = 0; for (let j = 1; j <= n; j++) if (p[j] !== j) out++;
    return out;
  }

  /** { circles:[[u,v,w]], covered, bound, proven } */
  function solve(people, max, budget) {
    const what = graph(people), n = people.length, { list, full } = cycles(what, max), bound = max > 2 ? upperBound(what) : n;
    const by = Array.from({ length: n }, () => []);
    list.forEach((c, k) => c.forEach((v) => by[v].push(k)));
    const possible = by.filter((x) => x.length).length, top = Math.min(bound, possible);
    let best = [], bestN = 0, steps = budget || 400000;
    const take = (pick) => { const c = pick.reduce((a, k) => a + list[k].length, 0); if (c > bestN || (c === bestN && pick.length > best.length)) { best = pick.slice(); bestN = c; } };
    // 1) Rastgele açgözlü başlangıçlar: hızlıca iyi bir çözüm
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let t = 0; t < 200 && list.length; t++) {
      const used = new Uint8Array(n), pick = [], order = Array.from({ length: n }, (_, i) => i).sort((a, b) => by[a].length * (0.5 + rnd()) - by[b].length * (0.5 + rnd()));
      for (const v of order) { if (used[v]) continue; const ok = by[v].filter((k) => list[k].every((x) => !used[x])); if (!ok.length) continue; const k = ok[Math.floor(rnd() * ok.length)]; list[k].forEach((x) => { used[x] = 1; }); pick.push(k); }
      take(pick);
    }
    // 2) Dal-sınır: en az seçeneği olan kişiden dallan, daha iyisi imkânsızsa kes
    const state = new Uint8Array(n), pick = [];
    const free = (k) => list[k].every((x) => !state[x]);
    const walk = (cov) => {
      if (bestN >= top || --steps < 0) return;
      let v = -1, opts = null, alive = 0;
      for (let i = 0; i < n; i++) { if (state[i]) continue; const o = by[i].filter(free); if (!o.length) continue; alive++; if (!opts || o.length < opts.length) { v = i; opts = o; } }
      if (cov + alive <= bestN) return;
      if (v < 0) { take(pick); return; }
      opts.sort((a, b) => list[b].length - list[a].length);
      for (const k of opts) { list[k].forEach((x) => { state[x] = 1; }); pick.push(k); walk(cov + list[k].length); pick.pop(); list[k].forEach((x) => { state[x] = 0; }); if (bestN >= top || steps < 0) return; }
      state[v] = 2; take(pick); walk(cov); state[v] = 0; // bu kişi dışarıda kalırsa
    };
    if (list.length) walk(0);
    return { what, circles: best.map((k) => list[k]), covered: bestN, bound: top, proven: full && (bestN >= top || steps >= 0) };
  }

  /** Dışarıda kalanlara: mahallede kim hangi beceriyi eklerse kaç kişi daha kapsanır? */
  function wishes(people, max, base) {
    const have = new Set(people.flatMap((p) => p.give.map(fold))), miss = new Map();
    people.forEach((p) => p.need.forEach((x) => { if (!have.has(fold(x))) miss.set(fold(x), { label: (miss.get(fold(x)) || { label: x }).label, n: (miss.get(fold(x)) || { n: 0 }).n + 1 }); }));
    const inside = new Set(base.circles.flat());
    return { missing: [...miss.values()].sort((a, b) => b.n - a.n).slice(0, 6), outside: people.map((_, i) => i).filter((i) => !inside.has(i)) };
  }
  return { parse, graph, cycles, upperBound, solve, wishes, fold, MAX_PEOPLE };
});
