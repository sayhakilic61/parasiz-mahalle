/* Arayüz. Listeden gelen her metin textContent ile basılır; HTML olarak yorumlanmaz. */
(function () {
  'use strict';
  const C = window.Cember, $ = (id) => document.getElementById(id), KEY = 'parasiz-mahalle-v1', NS = 'http://www.w3.org/2000/svg';
  const SAMPLE = `Elif | matematik dersi | musluk tamiri
Hasan usta | musluk tamiri, elektrik | bilgisayar kurulumu
Deniz | bilgisayar kurulumu, fotoğraf çekimi | matematik dersi
Nermin teyze | ev yemeği, örgü dersi | market taşıma
Kerem | market taşıma, köpek gezdirme | saç kesimi
Zeynep | bebek bakımı, İngilizce dersi | perde dikimi
Sevgi | perde dikimi, terzilik | İngilizce dersi
Orhan amca | bahçe bakımı, satranç dersi | telefon öğretme
Mert | telefon öğretme, bisiklet tamiri | gitar dersi
Aslı | gitar dersi, şarkı | bahçe bakımı
Burak | araba ile bırakma | boya badana
Gül | saç kesimi | ev yemeği
Selim | boya badana | satranç dersi, araba ile bırakma
Ayten | Arapça dersi | piyano dersi
Cem | taşınmaya yardım | piyano dersi`;
  let gone = new Set(), last = null;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const sv = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x !== undefined) e.textContent = x; return e; };
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  function wrap(s, n) { const out = ['']; s.split(' ').forEach((w) => { const l = out[out.length - 1]; if (l && (l + ' ' + w).length > n) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w; }); return out.slice(0, 3).map((x) => cut(x, n)); }

  function ring(c, k, people, what) {
    const n = c.length, W = 440, cx = W / 2, cy = 180, R = 104, s = sv('svg', { viewBox: `0 0 ${W} 360`, role: 'img' }), at = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    s.appendChild(sv('title', {}, c.map((u, i) => `${people[u].name}, ${people[c[(i + 1) % n]].name} için: ${what[u][c[(i + 1) % n]]}`).join('; ')));
    s.appendChild(sv('circle', { cx, cy, r: R, class: 'disc' }));
    const path = sv('path', { d: `M${cx} ${cy - R}A${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R}`, class: 'way' }); s.appendChild(path);
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + (2 * Math.PI * i) / n, mid = a0 + Math.PI / n;
      const [ax, ay] = at(mid, R), g = sv('path', { d: 'M-9 -8L7 0L-9 8Z', class: 'arrow', transform: `translate(${ax} ${ay}) rotate(${(mid * 180) / Math.PI + 90})` }); s.appendChild(g);
      const [lx, ly] = at(mid, n === 2 ? 44 : 60), lines = wrap(what[c[i]][c[(i + 1) % n]], n > 3 ? 10 : 12);
      const t = sv('text', { x: lx, y: ly - (lines.length - 1) * 8 + 5, class: 'gift' }); lines.forEach((x, j) => t.appendChild(sv('tspan', { x: lx, dy: j ? 16 : 0 }, x))); s.appendChild(t);
    }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n, [x, y] = at(a, R), [tx, ty] = at(a, R + 24), co = Math.cos(a), nm = cut(people[c[i]].name, 13);
      s.appendChild(sv('circle', { cx: x, cy: y, r: 14, class: 'who' }));
      s.appendChild(sv('text', { x: tx, y: ty + (Math.abs(co) < 0.3 ? (Math.sin(a) < 0 ? -2 : 14) : 6), class: 'name', 'text-anchor': Math.abs(co) < 0.3 ? 'middle' : co > 0 ? 'start' : 'end' }, nm));
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const dot = sv('circle', { r: 6, class: 'dot' }); dot.appendChild(sv('animateMotion', { dur: `${n * 2.2}s`, repeatCount: 'indefinite', path: path.getAttribute('d') })); s.appendChild(dot); }
    const f = el('figure', 'ring c' + (k % 5)); f.append(s);
    const cap = el('figcaption');
    c.forEach((u) => { const b = el('button', '', `${people[u].name} vazgeçti`); b.type = 'button'; b.addEventListener('click', () => { gone.add(C.fold(people[u].name)); run(); }); cap.append(b); });
    const d = el('details'); d.append(el('summary', '', 'Biri vazgeçerse?'), cap); f.append(d); return f;
  }

  function run() {
    let p;
    try { p = C.parse($('src').value); } catch (e) { $('msg').textContent = e.message; return; }
    const L = Number($('len').value), people = p.people.filter((x) => !gone.has(C.fold(x.name)));
    $('len-o').textContent = L;
    const two = C.solve(people, 2), s = C.solve(people, L), w = C.wishes(people, L, s); last = { people, s };
    $('s-two').textContent = two.covered; $('s-ring').textContent = s.covered; $('s-lab').textContent = `kişi, çemberlerle (${people.length} kişilik mahalle)`;
    $('proof').textContent = !people.length ? '' : s.proven ? 'Bu sınırla daha fazla kişiye ulaşmak mümkün değil; bütün ihtimaller elendi.' : `Bulunabilen en iyi sonuç. Kuramsal üst sınır ${s.bound} kişi.`;
    $('rings').replaceChildren(...(s.circles.length ? s.circles.map((c, k) => ring(c, k, people, s.what)) : [el('p', 'soft', 'Henüz çember yok. Listeye yeni kişiler ya da beceriler ekle.')]));
    $('outside').replaceChildren(...(w.outside.length ? w.outside.map((i) => el('li', '', `${people[i].name}: ${people[i].need.join(', ')} arıyor`)) : [el('li', '', 'Herkes bir çemberde.')]));
    $('missing').textContent = w.missing.length ? 'Bunları bilen bir komşu bulun: ' + w.missing.map((m) => (m.n > 1 ? `${m.label} (${m.n} kişi bekliyor)` : m.label)).join(', ') + '.' : 'Aranan her şeyi yapabilen biri var.';
    $('msg').textContent = [p.errors.length ? `${p.errors.join(', ')}. satır okunamadı; "Ad | verir | ister" biçiminde yaz.` : '', gone.size ? `${gone.size} kişi vazgeçti. Örneğe dönersen geri gelir.` : ''].filter(Boolean).join(' ');
    try { localStorage.setItem(KEY, $('src').value.slice(0, 20000)); } catch (e) { /* saklanamazsa da çalışır */ }
  }
  let wait = null;
  $('src').addEventListener('input', () => { gone = new Set(); clearTimeout(wait); wait = setTimeout(run, 350); });
  $('len').addEventListener('input', run);
  $('reset').addEventListener('click', () => { gone = new Set(); $('src').value = SAMPLE; run(); });
  $('copy').addEventListener('click', async () => {
    const { people, s } = last, t = ['Yardım çemberlerimiz:', ...s.circles.map((c, k) => `\n${k + 1}. çember\n` + c.map((u, i) => `- ${people[u].name} → ${people[c[(i + 1) % c.length]].name}: ${s.what[u][c[(i + 1) % c.length]]}`).join('\n'))].join('\n');
    try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Kopyalandı'; } catch (e) { $('copy').textContent = 'Kopyalanamadı'; } setTimeout(() => { $('copy').textContent = 'Sonucu mesaj olarak kopyala'; }, 2000);
  });
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
  $('src').value = saved && saved.trim() ? saved : SAMPLE; run();
})();
