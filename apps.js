// nzdqr OS : applis de bureau (paint, démineur, traceur, crible, hôtel de Hilbert, ℚ dénombrable,
// horloge ℤ/7ℤ, cafe.cam, économiseur d'écran). Chaque appli vit dans son bloc pour ne pas mêler ses noms.
// S'appuie sur script.js : ouvrir, desk, cmds, danse.

const hasard = n => Math.floor(Math.random() * n);
const surOuverture = (id, f) => document.getElementById('w-' + id).addEventListener('ouverte', f);

// --- paint.exe : dessin pixel avec symétries ---
{
  const cv = document.getElementById('pcanvas'), g = cv.getContext('2d');
  const P = 4, NX = cv.width / P, NY = cv.height / P;
  const COUL = ['#000', '#fff', '#808080', '#c0c0c0', '#d62b2b', '#ff4d6d', '#e0a92a', '#ffd84a', '#2b8a3e', '#4dff88', '#2b2bd6', '#4dc3ff', '#b44dff', '#8a5a2b', '#1f7a7a', '#e8e4d8'];
  let coul = '#000', grille;
  const pal = document.getElementById('ppalette');
  COUL.forEach(c => {
    const b = document.createElement('span');
    b.className = 'fond'; b.style.cssText = `width:22px;height:22px;background:${c};display:inline-block;`;
    b.onclick = () => { coul = c; pal.querySelectorAll('.fond').forEach(x => x.classList.toggle('on', x === b)); };
    pal.appendChild(b);
  });
  pal.firstChild.classList.add('on');
  const peindre = (x, y, c) => { if (x < 0 || y < 0 || x >= NX || y >= NY) return; grille[y * NX + x] = c; g.fillStyle = c; g.fillRect(x * P, y * P, P, P); };
  const vider = () => { grille = Array(NX * NY).fill('#fff'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); };
  // tous les points images de (x, y) par la symétrie choisie
  const images = (x, y) => {
    const n = +document.getElementById('psym').value, cx = NX / 2, cy = NY / 2, dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    let pts = [[dx, dy]];
    if (n >= 2) pts.push([-dx, dy]);
    if (n >= 4) pts = pts.concat(pts.map(([a, b]) => [a, -b]));
    if (n >= 8) pts = pts.concat(pts.map(([a, b]) => [b * NX / NY, a * NY / NX]));   // diagonale, à l'échelle du cadre
    return pts.map(([a, b]) => [Math.floor(a + cx), Math.floor(b + cy)]);
  };
  const seau = (x, y) => {
    const cible = grille[y * NX + x];
    if (cible === coul) return;
    const pile = [[x, y]];
    while (pile.length) {
      const [a, b] = pile.pop();
      if (a < 0 || b < 0 || a >= NX || b >= NY || grille[b * NX + a] !== cible) continue;
      peindre(a, b, coul);
      pile.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
    }
  };
  let appui = false, avant = null;
  const point = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) * cv.width / r.width / P), Math.floor((e.clientY - r.top) * cv.height / r.height / P)]; };
  const trait = (a, b) => {
    // ligne de Bresenham pour ne pas laisser de trous quand la souris va vite
    let [x0, y0] = a; const [x1, y1] = b, sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, ex = Math.abs(x1 - x0), ey = -Math.abs(y1 - y0);
    let err = ex + ey;
    const c = document.getElementById('poutil').value === 'gomme' ? '#fff' : coul;
    for (;;) {
      images(x0, y0).forEach(([x, y]) => peindre(x, y, c));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= ey) { err += ey; x0 += sx; }
      if (e2 <= ex) { err += ex; y0 += sy; }
    }
  };
  cv.addEventListener('mousedown', e => {
    const p = point(e);
    if (document.getElementById('poutil').value === 'seau') { images(...p).forEach(q => { if (q[0] >= 0 && q[1] >= 0 && q[0] < NX && q[1] < NY) seau(...q); }); return; }
    appui = true; avant = p; trait(p, p);
  });
  cv.addEventListener('mousemove', e => { if (!appui) return; const p = point(e); trait(avant, p); avant = p; });
  document.addEventListener('mouseup', () => { appui = false; });
  document.getElementById('pvide').onclick = vider;
  document.getElementById('pgarde').onclick = e => { e.currentTarget.href = cv.toDataURL('image/png'); };
  vider();
}

// --- démineur.exe : règles classiques, premier clic toujours sûr ---
{
  const zone = document.getElementById('mgrille'), rest = document.getElementById('mrest'), chrono = document.getElementById('mtemps');
  let L, C, N, mines, vu, drapeau, fini, debut, tic;
  const trois = n => String(Math.max(0, Math.min(999, n))).padStart(3, '0');
  const voisins = i => {
    const y = Math.floor(i / C), x = i % C, v = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
      if ((dx || dy) && y + dy >= 0 && y + dy < L && x + dx >= 0 && x + dx < C) v.push((y + dy) * C + x + dx);
    return v;
  };
  const COUL_N = ['', '#2b2bd6', '#2b8a3e', '#d62b2b', '#000080', '#8a1a1a', '#1f7a7a', '#000', '#808080'];
  const nouvelle = () => {
    [L, C, N] = document.getElementById('mniveau').value.split(',').map(Number);
    mines = null; vu = Array(L * C).fill(false); drapeau = Array(L * C).fill(false); fini = false; debut = 0;
    clearInterval(tic); chrono.textContent = '000'; rest.textContent = trois(N);
    document.getElementById('mneuf').textContent = '↻';
    zone.style.cssText = `display:grid;grid-template-columns:repeat(${C},20px);border:3px inset #fff;width:max-content;`;
    zone.innerHTML = '';
    for (let i = 0; i < L * C; i++) {
      const b = document.createElement('div');
      b.style.cssText = 'width:20px;height:20px;border:2px outset #fff;background:#c0c0c0;font:700 15px/16px Silkscreen,monospace;text-align:center;cursor:pointer;';
      b.onmousedown = e => { e.preventDefault(); if (e.button === 2) marquer(i); else if (e.button === 0) devoiler(i); };
      b.oncontextmenu = e => e.preventDefault();
      zone.appendChild(b);
    }
  };
  const poser = sauf => {
    const interdit = new Set([sauf, ...voisins(sauf)]);
    mines = Array(L * C).fill(false);
    let n = 0;
    while (n < N) { const i = hasard(L * C); if (!mines[i] && !interdit.has(i)) { mines[i] = true; n++; } }
    debut = Date.now();
    tic = setInterval(() => { chrono.textContent = trois(Math.floor((Date.now() - debut) / 1000)); }, 250);
  };
  const dessiner = i => {
    const b = zone.children[i];
    if (!vu[i]) { b.textContent = drapeau[i] ? '⚑' : ''; b.style.color = '#d62b2b'; return; }
    b.style.border = '1px solid #999'; b.style.background = '#e8e4d8';
    if (mines[i]) { b.textContent = '✱'; b.style.color = '#000'; return; }
    const n = voisins(i).filter(j => mines[j]).length;
    b.textContent = n || ''; b.style.color = COUL_N[n];
  };
  const marquer = i => {
    if (fini || vu[i]) return;
    drapeau[i] = !drapeau[i]; dessiner(i);
    rest.textContent = trois(N - drapeau.filter(Boolean).length);
  };
  const devoiler = i => {
    if (fini || drapeau[i]) return;
    if (!mines) poser(i);
    if (vu[i]) {
      // clic sur un chiffre déjà ouvert : on ouvre les voisins si le bon nombre de drapeaux est posé
      const v = voisins(i);
      if (v.filter(j => drapeau[j]).length === v.filter(j => mines[j]).length) v.forEach(j => { if (!vu[j] && !drapeau[j]) devoiler(j); });
      return;
    }
    if (mines[i]) {
      fini = true; clearInterval(tic);
      mines.forEach((m, j) => { if (m) { vu[j] = true; dessiner(j); } });
      zone.children[i].style.background = '#d62b2b';
      document.getElementById('mneuf').textContent = '✗';
      return;
    }
    const pile = [i];
    while (pile.length) {
      const j = pile.pop();
      if (vu[j] || drapeau[j]) continue;
      vu[j] = true; dessiner(j);
      if (!voisins(j).some(k => mines[k])) pile.push(...voisins(j));
    }
    if (vu.filter(Boolean).length === L * C - N) {
      fini = true; clearInterval(tic);
      document.getElementById('mneuf').textContent = '✓';
      mines.forEach((m, j) => { if (m && !drapeau[j]) { drapeau[j] = true; dessiner(j); } });
      rest.textContent = '000';
    }
  };
  document.getElementById('mneuf').onclick = nouvelle;
  document.getElementById('mniveau').onchange = nouvelle;
  nouvelle();
}

// --- traceur.exe : f(x) tapé par le visiteur, seulement des maths autorisées ---
{
  const cv = document.getElementById('tcanvas'), g = cv.getContext('2d'), err = document.getElementById('terreur');
  const W = cv.width, H = cv.height, COUL = ['#d62b2b', '#2b2bd6', '#2b8a3e', '#b44dff', '#e0a92a'];
  let vue = { x: 0, y: 0, u: 30 }, fonctions = [];   // u = pixels par unité
  const MOTS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'exp', 'log', 'ln', 'sqrt', 'abs', 'floor', 'ceil', 'round', 'sign', 'pi', 'e', 'x', 'min', 'max'];
  const compiler = t => {
    // seuls chiffres, opérateurs et les mots de la liste passent : rien d'autre n'atteint Function
    const mots = t.match(/[a-z]+/gi) || [];
    const inconnu = mots.find(m => !MOTS.includes(m.toLowerCase()));
    if (inconnu) throw new Error('inconnu : ' + inconnu);
    if (/[^0-9a-z+\-*/^().,\s]/i.test(t)) throw new Error('caractère interdit');
    const js = t.toLowerCase().replace(/,/g, '.').replace(/\^/g, '**')
      .replace(/\b(pi|e)\b/g, m => m === 'pi' ? 'Math.PI' : 'Math.E')
      .replace(/\bln\b/g, 'log')
      .replace(/\b(sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|exp|log|sqrt|abs|floor|ceil|round|sign|min|max)\b/g, 'Math.$1')
      .replace(/(\d)\s*(x|Math|\()/g, '$1*$2').replace(/\)\s*(x|\d|\(|Math)/g, ')*$1');
    const f = new Function('x', '"use strict"; return (' + js + ');');
    f(1);
    return f;
  };
  const dessiner = () => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    const versX = x => W / 2 + (x - vue.x) * vue.u, versY = y => H / 2 - (y - vue.y) * vue.u;
    const pas = Math.pow(10, Math.floor(Math.log10(80 / vue.u)));
    g.strokeStyle = '#eee'; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil((vue.x - W / 2 / vue.u) / pas) * pas; x < vue.x + W / 2 / vue.u; x += pas) { g.moveTo(versX(x), 0); g.lineTo(versX(x), H); }
    for (let y = Math.ceil((vue.y - H / 2 / vue.u) / pas) * pas; y < vue.y + H / 2 / vue.u; y += pas) { g.moveTo(0, versY(y)); g.lineTo(W, versY(y)); }
    g.stroke();
    g.strokeStyle = '#888'; g.beginPath(); g.moveTo(versX(0), 0); g.lineTo(versX(0), H); g.moveTo(0, versY(0)); g.lineTo(W, versY(0)); g.stroke();
    fonctions.forEach((f, k) => {
      g.strokeStyle = COUL[k % COUL.length]; g.lineWidth = 2; g.beginPath();
      let levé = true, avant = null;
      for (let px = 0; px <= W; px++) {
        const y = f(vue.x + (px - W / 2) / vue.u), py = versY(y);
        if (!isFinite(y) || (avant !== null && Math.abs(py - avant) > H)) { levé = true; avant = null; continue; }
        if (levé) g.moveTo(px, py); else g.lineTo(px, py);
        levé = false; avant = py;
      }
      g.stroke();
    });
  };
  document.getElementById('tform').onsubmit = e => {
    e.preventDefault();
    try {
      fonctions = document.getElementById('tf').value.split(';').map(t => t.trim()).filter(Boolean).map(compiler);
      err.textContent = '';
    } catch (x) { err.textContent = x.message.startsWith('inconnu') || x.message.startsWith('caract') ? x.message : 'expression illisible'; }
    dessiner();
  };
  cv.addEventListener('wheel', e => { e.preventDefault(); vue.u = Math.min(5000, Math.max(0.5, vue.u * (e.deltaY < 0 ? 1.2 : 1 / 1.2))); dessiner(); });
  let glisse = null;
  cv.addEventListener('mousedown', e => { glisse = [e.clientX, e.clientY, vue.x, vue.y]; });
  document.addEventListener('mousemove', e => { if (!glisse) return; vue.x = glisse[2] - (e.clientX - glisse[0]) / vue.u; vue.y = glisse[3] + (e.clientY - glisse[1]) / vue.u; dessiner(); });
  document.addEventListener('mouseup', () => { glisse = null; });
  surOuverture('traceur', () => document.getElementById('tform').requestSubmit());
}

// --- crible.exe : Ératosthène sur 1…200 ---
{
  const N = 200, zone = document.getElementById('cgrille'), info = document.getElementById('cinfo');
  let etat, minuteur = null;
  const COUL = ['#d62b2b', '#e0a92a', '#2b8a3e', '#1f7a7a', '#b44dff', '#ff4d6d'];
  const remettre = () => {
    clearInterval(minuteur); minuteur = null; etat = Array(N + 1).fill(0);
    zone.innerHTML = '';
    for (let n = 1; n <= N; n++) {
      const c = document.createElement('div');
      c.textContent = n; c.style.cssText = 'background:#fff;border:1px solid #ccc;padding:1px 0;';
      zone.appendChild(c);
    }
    zone.children[0].style.color = '#aaa';
    info.textContent = '1 n\'est pas premier';
    document.getElementById('cgo').textContent = '▶ cribler';
  };
  const lancer = () => {
    if (minuteur) return;
    let p = 2, m = 4, k = 0;
    document.getElementById('cgo').textContent = '…';
    minuteur = setInterval(() => {
      if (p * p > N) {
        // tout ce qui reste est premier
        let n = 0;
        for (let i = 2; i <= N; i++) if (!etat[i]) { zone.children[i - 1].style.background = '#2b2bd6'; zone.children[i - 1].style.color = '#fff'; n++; }
        info.textContent = n + ' nombres premiers ≤ ' + N + '. On s\'arrête à √' + N + ' ≈ 14.';
        clearInterval(minuteur); minuteur = null; document.getElementById('cgo').textContent = '▶ cribler';
        return;
      }
      if (m === p * p) { zone.children[p - 1].style.background = '#2b2bd6'; zone.children[p - 1].style.color = '#fff'; info.textContent = p + ' est premier : on barre ses multiples'; }
      if (m <= N) {
        if (!etat[m]) { etat[m] = p; const c = zone.children[m - 1]; c.style.background = COUL[k % COUL.length]; c.style.color = '#fff'; c.style.textDecoration = 'line-through'; }
        m += p;
      } else {
        do p++; while (etat[p]);
        m = p * p; k++;
      }
    }, 25);
  };
  document.getElementById('cgo').onclick = lancer;
  document.getElementById('czero').onclick = remettre;
  remettre();
}

// --- hotel_hilbert.exe : on loge toujours tout le monde ---
{
  const VUES = 16, zone = document.getElementById('hchambres'), log = document.getElementById('hlog');
  let chambres;   // chambres[n] = client de la chambre n + 1 (seulement les 200 premières : le reste suit la même règle)
  const client = (c, t) => ({ c, t });
  const remettre = () => {
    chambres = Array.from({ length: 200 }, (_, n) => client('#2b2bd6', String(n + 1)));
    log.textContent = 'Les clients d\'origine sont en bleu, numérotés par leur chambre.';
    afficher();
  };
  const afficher = (bouge) => {
    zone.innerHTML = '';
    for (let n = 0; n < VUES; n++) {
      const d = document.createElement('div'), g = chambres[n];
      d.style.cssText = `flex:0 0 28px;height:52px;border:2px solid #000;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-size:13px;transition:transform .35s;`;
      d.innerHTML = `<span style="color:#555;">${n + 1}</span><span style="background:${g.c};color:#fff;width:20px;text-align:center;font-size:12px;">${g.t}</span>`;
      if (bouge) d.style.transform = 'translateY(-6px)';
      zone.appendChild(d);
    }
    zone.insertAdjacentHTML('beforeend', '<div style="align-self:center;font-size:20px;">…</div>');
    if (bouge) requestAnimationFrame(() => requestAnimationFrame(() => zone.querySelectorAll('div[style*="translateY"]').forEach(d => d.style.transform = '')));
  };
  document.getElementById('h1').onclick = () => {
    chambres = [client('#d62b2b', 'N'), ...chambres].slice(0, 200);
    log.textContent = 'Chacun passe de la chambre n à la chambre n + 1. La chambre 1 est libre : le nouveau client (N) s\'y installe.';
    afficher(true);
  };
  document.getElementById('hcar').onclick = () => {
    const neuf = Array(200);
    for (let n = 0; n < 100; n++) { neuf[2 * n + 1] = chambres[n]; neuf[2 * n] = client('#2b8a3e', 'c' + (n + 1)); }
    chambres = neuf;
    log.textContent = 'Chacun passe de la chambre n à la chambre 2n. Les chambres impaires sont libres : les passagers c1, c2, c3… du car s\'y installent.';
    afficher(true);
  };
  document.getElementById('hinf').onclick = () => {
    log.textContent = 'Les clients déjà là vont en 2ⁿ. Le passager n du car k (k = 1, 2, …) va en pⁿ, où p est le (k+1)-ième nombre premier : 3ⁿ, 5ⁿ, 7ⁿ… Deux personnes n\'ont jamais la même chambre (unicité de la décomposition en facteurs premiers), et il reste même des chambres vides : 6, 10, 12…';
    const neuf = Array(200).fill(null).map(() => client('#c0c0c0', '·')), P = [2, 3, 5, 7, 11, 13];
    for (let k = 0; k < P.length; k++) for (let n = 1, r = P[k]; r <= 200; n++, r *= P[k]) neuf[r - 1] = k === 0 ? chambres[n - 1] : client(['#2b2bd6', '#d62b2b', '#2b8a3e', '#b44dff', '#e0a92a', '#1f7a7a'][k], k + '.' + n);
    chambres = neuf;
    afficher(true);
  };
  document.getElementById('hzero').onclick = remettre;
  remettre();
}

// --- denombre.exe : le zigzag de Cantor sur ℚ, puis la diagonale qui casse ℝ ---
{
  const cv = document.getElementById('qcanvas'), g = cv.getContext('2d'), liste = document.getElementById('qliste');
  const N = 8, CX = cv.width / N, CY = cv.height / N;
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
  let minuteur = null;
  const fond = () => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.font = '15px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let p = 1; p <= N; p++) for (let q = 1; q <= N; q++) { g.fillStyle = pgcd(p, q) === 1 ? '#111' : '#bbb'; g.fillText(p + '/' + q, (q - 0.5) * CX, (p - 0.5) * CY); }
  };
  const zigzag = () => {
    const ch = [];
    for (let s = 2; s <= N + 1; s++) {
      const diag = [];
      for (let p = 1; p < s; p++) if (p <= N && s - p <= N) diag.push([p, s - p]);
      ch.push(...(s % 2 ? diag : diag.reverse()));
    }
    return ch;
  };
  document.getElementById('qgo').onclick = () => {
    clearInterval(minuteur); fond();
    const ch = zigzag(); let i = 0, rang = 0, texte = [];
    g.strokeStyle = '#2b2bd6'; g.lineWidth = 2;
    minuteur = setInterval(() => {
      if (i >= ch.length) { clearInterval(minuteur); texte.push('…'); liste.textContent = texte.join(', '); return; }
      const [p, q] = ch[i], x = (q - 0.5) * CX, y = (p - 0.5) * CY;
      if (i) { const [p0, q0] = ch[i - 1]; g.beginPath(); g.moveTo((q0 - 0.5) * CX, (p0 - 0.5) * CY); g.lineTo(x, y); g.stroke(); }
      if (pgcd(p, q) === 1) {
        rang++;
        texte.push(rang + ':' + (q === 1 ? p : p + '/' + q));
        g.fillStyle = 'rgba(43,43,214,.15)'; g.fillRect(x - CX / 2 + 2, y - CY / 2 + 2, CX - 4, CY - 4);
      }
      liste.textContent = texte.join(', ');
      liste.scrollTop = liste.scrollHeight;
      i++;
    }, 160);
  };
  document.getElementById('qreel').onclick = () => {
    clearInterval(minuteur);
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.font = '20px VT323, monospace'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const nombres = Array.from({ length: 7 }, () => '0,' + Array.from({ length: 9 }, () => hasard(10)).join(''));
    let neuf = '0,';
    nombres.forEach((n, k) => {
      g.fillStyle = '#111'; g.fillText((k + 1) + '  ' + n, 20, 22 + k * 28);
      g.fillStyle = '#d62b2b'; g.fillText(n[k + 2], 20 + g.measureText((k + 1) + '  ' + n.slice(0, k + 2)).width, 22 + k * 28);
      neuf += (+n[k + 2] + 5) % 10;
    });
    g.fillStyle = '#2b2bd6'; g.fillText('x  = ' + neuf + '…', 20, 22 + 7 * 28 + 4);
    liste.textContent = 'Supposons ℝ numéroté. On prend x en changeant le k-ième chiffre du k-ième nombre (+5). x diffère de chaque nombre de la liste : il n\'y est pas. ℝ n\'est pas dénombrable.';
  };
  fond();
}

// --- horloge ℤ/7ℤ : cliquer sept fois sur l'horloge de la barre des tâches ---
{
  const cv = document.getElementById('hcanvas'), g = cv.getContext('2d'), res = document.getElementById('mres');
  const A = document.getElementById('ma'), B = document.getElementById('mb'), OP = document.getElementById('mop');
  for (let i = 0; i < 7; i++) { A.add(new Option(i)); B.add(new Option(i)); }
  A.value = 5; B.value = 4;
  const inv = b => [0, 1, 4, 5, 2, 3, 6][b];   // inverses dans ℤ/7ℤ : 2·4 = 3·5 = 6·6 = 1
  const tracer = r => {
    g.clearRect(0, 0, 160, 160);
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3;
    g.beginPath(); g.arc(80, 80, 72, 0, 2 * Math.PI); g.fill(); g.stroke();
    g.fillStyle = '#111'; g.font = '22px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * Math.PI - Math.PI / 2; g.fillText(i, 80 + Math.cos(a) * 56, 80 + Math.sin(a) * 56); }
    if (r === null) return;
    const a = r / 7 * 2 * Math.PI - Math.PI / 2;
    g.strokeStyle = '#d62b2b'; g.beginPath(); g.moveTo(80, 80); g.lineTo(80 + Math.cos(a) * 40, 80 + Math.sin(a) * 40); g.stroke();
  };
  const calculer = () => {
    const a = +A.value, b = +B.value, op = OP.value;
    if (op === '÷' && b === 0) { res.textContent = 'on ne divise pas par 0, même ici'; tracer(null); return; }
    const r = op === '+' ? (a + b) % 7 : op === '×' ? a * b % 7 : op === '−' ? (a - b + 7) % 7 : a * inv(b) % 7;
    res.textContent = a + ' ' + op + ' ' + b + ' = ' + r + '  (mod 7)';
    tracer(r);
  };
  [A, B, OP].forEach(s => s.onchange = calculer);
  calculer();
  let clics = 0, dernier = 0;
  document.getElementById('clk').addEventListener('click', () => {
    const t = Date.now();
    clics = t - dernier < 800 ? clics + 1 : 1; dernier = t;
    if (clics === 7) { clics = 0; ouvrir('mod7'); }
  });
}

// --- cafe.cam : une webcam qui filme la cafetière du labo, rafraîchie toutes les 2 s ---
{
  const cv = document.getElementById('kcanvas'), g = cv.getContext('2d'), info = document.getElementById('kinfo');
  const DUREE = 10 * 60 * 1000;   // la cafetière se vide en 10 minutes de visite
  let plein = Date.now(), minuteur = null;
  const image = () => {
    const niveau = Math.max(0, 1 - (Date.now() - plein) / DUREE);
    g.fillStyle = '#3a3a32'; g.fillRect(0, 0, 160, 120);           // mur
    g.fillStyle = '#5a4a3a'; g.fillRect(0, 92, 160, 28);           // plan de travail
    g.fillStyle = '#222'; g.fillRect(48, 20, 64, 14); g.fillRect(100, 34, 12, 60); g.fillRect(44, 88, 72, 8);   // machine
    g.fillStyle = niveau > 0 ? '#d62b2b' : '#400'; g.fillRect(52, 24, 4, 4);   // voyant
    g.fillStyle = 'rgba(200,220,230,.35)'; g.fillRect(56, 44, 40, 44);         // verseuse
    const h = Math.round(40 * niveau);
    g.fillStyle = '#3b1f0e'; g.fillRect(58, 86 - h, 36, h);
    g.fillStyle = '#111'; g.fillRect(96, 52, 6, 4); g.fillRect(100, 52, 4, 24); g.fillRect(96, 72, 6, 4);
    if (niveau > 0.05) { g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 3; i++) g.fillRect(62 + i * 10 + hasard(3), 36 - hasard(10), 2, 6); }
    // grain de vieille webcam
    const d = g.getImageData(0, 0, 160, 120);
    for (let i = 0; i < d.data.length; i += 4) { const b = hasard(28) - 14; d.data[i] += b; d.data[i + 1] += b; d.data[i + 2] += b; }
    g.putImageData(d, 0, 0);
    const t = new Date();
    g.fillStyle = '#ff0'; g.font = '9px monospace'; g.fillText(t.toLocaleTimeString('fr-FR') + '  LABO ℝ', 4, 116);
    info.textContent = niveau > 0 ? Math.round(niveau * 100) + ' % de café' : 'vide. plus de théorèmes.';
  };
  document.getElementById('kplein').onclick = () => { plein = Date.now(); image(); };
  const wk = document.getElementById('w-cafe');
  wk.addEventListener('ouverte', () => { image(); clearInterval(minuteur); minuteur = setInterval(() => { if (wk.classList.contains('open')) image(); }, 2000); });
}

// --- économiseur d'écran : le logo rebondit après une minute sans bouger ---
{
  const cv = document.getElementById('veille'), g = cv.getContext('2d');
  const COUL = ['#2b2bd6', '#d62b2b', '#e0a92a', '#2b8a3e', '#b44dff', '#4dc3ff'];
  let calme = Date.now(), actif = false, x, y, vx, vy, k, anim;
  const reveil = () => {
    calme = Date.now();
    if (!actif) return;
    actif = false; cancelAnimationFrame(anim); cv.style.display = 'none';
  };
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, reveil, true));
  const image = () => {
    const W = cv.width, H = cv.height, LW = 190, LH = 56;
    x += vx; y += vy;
    let bord = 0;
    if (x <= 0 || x + LW >= W) { vx = -vx; x = Math.max(0, Math.min(W - LW, x)); bord++; k++; }
    if (y <= 0 || y + LH >= H) { vy = -vy; y = Math.max(0, Math.min(H - LH, y)); bord++; k++; }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.font = '600 52px "Pixelify Sans", sans-serif'; g.textBaseline = 'top';
    g.fillStyle = COUL[k % COUL.length]; g.fillText('nzdqr', x, y);
    if (bord === 2) { g.fillStyle = '#fff'; g.font = '28px VT323, monospace'; g.fillText('PILE DANS LE COIN.', W / 2 - 100, H / 2); }
    anim = requestAnimationFrame(image);
  };
  setInterval(() => {
    const occupe = typeof danse !== 'undefined' && danse;   // pas pendant une animation de cmd.exe
    if (actif || occupe || Date.now() - calme < 60000) return;
    actif = true;
    cv.width = desk.clientWidth; cv.height = desk.clientHeight; cv.style.display = 'block';
    x = hasard(cv.width - 200); y = hasard(cv.height - 60); vx = 2; vy = 1.6; k = 0;
    image();
  }, 1000);
}

// --- cmd.exe : hibousay, tree, et les portes de l'hôtel et de Cantor ---
{
  const HIBOU = [
    '        \\',
    '         \\   ,_,',
    '            (º v º)',
    '            /)~~~(\\',
    '           ( (   ) )',
    '            "-"-"-"'
  ].join('\n');
  cmds.hibousay = (a, brut) => {
    let t = brut.replace(/^\S+\s*/, '');
    if (!t) { const c = citations[hasard(citations.length)]; t = c[0] + ' (' + c[1] + ')'; }
    // découpe en lignes de 40 caractères au plus, comme une bulle de bande dessinée
    const lignes = [];
    t.split(/\s+/).forEach(m => { const l = lignes[lignes.length - 1]; if (l !== undefined && (l + ' ' + m).length <= 40) lignes[lignes.length - 1] = l + ' ' + m; else lignes.push(m); });
    const L = Math.max(...lignes.map(l => l.length));
    const bord = (g, d, i) => lignes.length === 1 ? ['<', '>'] : i === 0 ? ['/', '\\'] : i === lignes.length - 1 ? ['\\', '/'] : ['|', '|'];
    return ' ' + '_'.repeat(L + 2) + '\n' + lignes.map((l, i) => { const [g, d] = bord(0, 0, i); return g + ' ' + l.padEnd(L) + ' ' + d; }).join('\n') + '\n ' + '-'.repeat(L + 2) + '\n' + HIBOU;
  };
  cmds.cowsay = () => 'cowsay : pas de vache dans ℝ. Essaie hibousay.';
  cmds.tree = a => {
    const tout = a[0] === '-a';
    const L = ['C:\\NZDQR',
      '├── about.txt', '├── citation.exe', '├── post-it.txt', '├── vie.exe', '├── web.exe',
      '├── corbeille', ...Object.keys(preuves).map((f, i, t) => '│   ' + (i === t.length - 1 ? '└── ' : '├── ') + f)];
    if (tout) L.push('├── .indice', '├── .mot_de_passe', '├── .hotel_hilbert.exe', '├── .denombre.exe');
    L.push('└── hors_de_R', '    └── ℂ', '        └── ?  (accès refusé depuis ℝ)');
    return L.join('\n') + '\n\n' + (tout ? '' : '(certains fichiers sont cachés : tree -a)');
  };
  cmds.hilbert = () => { ouvrir('hotel'); return ''; };
  cmds.hotel = cmds.hilbert;
  cmds.cantor = () => { ouvrir('cantor'); return ''; };
  const startAvant2 = cmds.start;
  cmds.start = (a, brut) => {
    const n = (a[0] || '').replace(/^\./, '').replace(/\.exe$/, '');
    if (n === 'hotel_hilbert' || n === 'hotel') return cmds.hilbert();
    if (n === 'denombre' || n === 'cantor') return cmds.cantor();
    if (['paint', 'demineur', 'traceur', 'crible'].includes(n)) { ouvrir(n === 'demineur' ? 'mines' : n); return ''; }
    return startAvant2(a, brut);
  };
}
