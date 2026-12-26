'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../src/engine.js');

let seed = 11; const r = (n) => (seed = (seed * 48271) % 2147483647) % n;
const random = (n, k) => Array.from({ length: n }, (_, i) => ({ name: 'K' + i, give: ['b' + r(k), 'b' + r(k)], need: ['b' + r(k)] }));
/** Kaba kuvvet: bütün çember seçimlerini dener */
function brute(people, L) {
  const { list } = C.cycles(C.graph(people), L); let best = 0;
  const go = (i, used, cov) => { best = Math.max(best, cov); for (let k = i; k < list.length; k++) if (list[k].every((v) => !(used >> v & 1))) go(k + 1, list[k].reduce((u, v) => u | 1 << v, used), cov + list[k].length); };
  go(0, 0, 0); return best;
}
function valid(people, s, L) {
  const seen = new Set();
  s.circles.forEach((c) => { assert.ok(c.length >= 2 && c.length <= L); c.forEach((u, i) => { assert.ok(!seen.has(u)); seen.add(u); const v = c[(i + 1) % c.length], x = s.what[u][v]; assert.ok(x); assert.ok(people[u].give.some((g) => C.fold(g) === C.fold(x))); assert.ok(people[v].need.some((g) => C.fold(g) === C.fold(x))); }); });
  assert.equal(seen.size, s.covered);
}

test('okuma: Türkçe harf, büyük küçük ve boşluk farkı eşleşmeyi bozmaz; hatalı satır bildirilir', () => {
  const { people, errors } = C.parse('Ali | Matematik dersi, ÇİÇEK bakımı | musluk tamiri\n\nVeli|Musluk  Tamiri|cicek bakimi\nbozuk satır\nAd | | x');
  assert.equal(people.length, 2); assert.deepEqual(errors, [4, 5]); assert.equal(C.solve(people, 2).covered, 2);
});
test('üç kişilik çember: ikili takas 0 kişi, çember 3 kişi', () => {
  const { people } = C.parse('Ali|ders|yemek\nVeli|tamir|ders\nAyşe|yemek|tamir');
  assert.equal(C.solve(people, 2).covered, 0); const s = C.solve(people, 3); assert.deepEqual(s.circles, [[0, 1, 2]]); valid(people, s, 3);
});
test('en iyi çözüm: 300 rastgele mahallede kaba kuvvetle aynı', () => {
  for (let k = 0; k < 300; k++) { const p = random(5 + r(7), 5 + r(5)), L = 2 + r(3), s = C.solve(p, L); valid(p, s, L); if (s.proven) assert.equal(s.covered, brute(p, L)); else assert.ok(s.covered <= brute(p, L)); }
});
test('üst sınır hiçbir zaman aşılmaz ve sınırsız çemberde tutar', () => {
  for (let k = 0; k < 150; k++) { const p = random(8, 6), b = C.upperBound(C.graph(p)); assert.equal(b, brute(p, 8)); assert.ok(C.solve(p, 3).covered <= b); }
});
test('çember uzadıkça kapsanan kişi azalmaz', () => { for (let k = 0; k < 40; k++) { const p = random(20, 14), a = [2, 3, 4, 5].map((L) => C.solve(p, L)); if (a.every((s) => s.proven)) for (let i = 1; i < 4; i++) assert.ok(a[i].covered >= a[i - 1].covered); } });
test('60 kişi makul sürede biter; fazlası reddedilir', () => {
  const p = random(60, 30), t = Date.now(), s = C.solve(p, 4); valid(p, s, 4); assert.ok(Date.now() - t < 8000);
  assert.throws(() => C.parse(Array(61).fill('a|b|c').join('\n')), /60/);
});
test('eksik beceriler ve dışarıda kalanlar bulunur', () => {
  const { people } = C.parse('A|x|y\nB|y|x\nC|x|piyano\nD|y|Piyano'), w = C.wishes(people, 3, C.solve(people, 3)); assert.deepEqual(w.outside, [2, 3]); assert.deepEqual(w.missing, [{ label: 'piyano', n: 2 }]);
});
test('boş ve tek kişilik mahalle çökmez', () => { assert.equal(C.solve([], 3).covered, 0); assert.equal(C.solve([{ name: 'a', give: ['x'], need: ['x'] }], 3).covered, 0); });
test('güvenlik: ağ yok, dış kaynak yok, HTML enjeksiyon kapısı yok', () => {
  const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), js = ['engine.js', 'app.js'].map((f) => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
  assert.match(html, /default-src 'none'/); assert.match(html, /connect-src 'none'/); assert.doesNotMatch(html, /(src|href)="https?:/);
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
});
