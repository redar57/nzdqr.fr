// nzdqr OS : les recoins de cmd.exe (secret, sl, matrix, ombres, écran bleu, code Konami, dedale.exe)
// S'appuie sur script.js : cmds, fichiers, sortir, tsortie, term, danse, arreter, ouvrir, appliquerFond, fonds.

// --- outils pour les animations du terminal ---
function colonnes() {
  const m = document.createElement('span');
  m.textContent = 'M'.repeat(20);
  m.style.visibility = 'hidden';
  tsortie.appendChild(m);
  const l = m.getBoundingClientRect().width / 20;
  m.remove();
  return Math.max(30, Math.floor((term.clientWidth - 20) / l));
}
// lance une animation dans le terminal ; image(d, n) renvoie false pour s'arrêter
function animer(image, ms, fin) {
  arreter(true);
  const d = document.createElement('div');
  d.className = 'l';
  tsortie.appendChild(d);
  let n = 0;
  const tic = () => {
    if (image(d, n++) === false) { arreter(true); return; }
    term.scrollTop = term.scrollHeight;
  };
  danse = { id: setInterval(tic, ms), fin: () => fin && fin(d) };
  tic();
}

// --- secret : le fichier le plus important du site ---
function secret() {
  setTimeout(() => window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank', 'noopener'), 900);
  return 'Accès accordé.\nDéchiffrement de secret.txt… 100 %\nOuverture dans un nouvel onglet.';
}
cmds.secret = secret;
fichiers['.mot_de_passe'] = secret;

// --- sl : un train passe quand on tape mal ls ---
const TRAIN = [
  '       (  )   ( )    ()                                          ',
  '    ()                                                           ',
  '    _||___                                                       ',
  '   |  __  |___    _______    _______    _______    _______    ____',
  '   | |nz| |   |  |   N   |  |   Z   |  |   D   |  |   Q   |  | R ',
  '  _|_|__|_|___|==|_______|==|_______|==|_______|==|_______|==|____',
  '  \\_o__o___o__/   o     o    o     o    o     o    o     o    o  '
];
const FUMEE = ['       (  )   ( )    ()   ', '     (   )  (  )   ( )    ', '    ()   (    )  ()       '];
cmds.sl = () => {
  const W = colonnes(), L = TRAIN[0].length;
  animer((d, n) => {
    const pos = W - n * 2;
    if (pos < -L) return false;
    const lignes = TRAIN.map((l, i) => i < 2 ? (i === 0 ? FUMEE[Math.floor(n / 3) % 3] : '').padEnd(L) : l);
    d.textContent = lignes.map(l => (pos >= 0 ? ' '.repeat(pos) + l : l.slice(-pos)).slice(0, W)).join('\n');
  }, 50, d => d.remove());
  return null;
};

// --- matrix : il pleut des décimales ---
const PI = '3141592653589793238462643383279502884197169399375105820974944592307816406286208998628034825342117067982148086513282306647';
cmds.matrix = () => {
  const W = colonnes(), H = 16;
  const tetes = Array.from({ length: W }, () => -Math.floor(Math.random() * H * 2));
  const grille = Array.from({ length: H }, () => Array(W).fill(' '));
  const signe = () => Math.random() < 0.7 ? PI[Math.floor(Math.random() * PI.length)] : '+-*/=<>^|~'[Math.floor(Math.random() * 10)];
  animer(d => {
    for (let x = 0; x < W; x++) {
      if (x % 2) continue;
      const t = tetes[x];
      if (t >= 0 && t < H) grille[t][x] = signe();
      const queue = t - 8;
      if (queue >= 0 && queue < H) grille[queue][x] = ' ';
      tetes[x] = t > H + 8 ? -Math.floor(Math.random() * 10) : t + 1;
    }
    d.innerHTML = grille.map((l, y) => l.map((c, x) => tetes[x] - 1 === y ? '<b style="color:#d8ffd8">' + c + '</b>' : c).join('')).join('\n');
  }, 70, d => { d.style.color = ''; });
  tsortie.lastChild.style.color = '#2bd65a';
  return null;
};

// --- ombres.exe : ombres chinoises en ASCII, en noir et blanc ---
// chaque scène est une fonction (x, y, t) → vrai si le point est dans l'ombre ; x, y ∈ [-1, 1]
const scenes = [
  // un point qui devient cercle
  (x, y, t) => x * x + y * y < (t * 0.8) ** 2,
  // le cercle se divise en deux
  (x, y, t) => { const e = t * 0.55; return (x - e) ** 2 + y * y < 0.3 - t * 0.12 || (x + e) ** 2 + y * y < 0.3 - t * 0.12; },
  // un cube qui tourne
  (x, y, t) => {
    const a = t * Math.PI * 1.2, b = t * Math.PI * 0.7, p = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const x1 = i * Math.cos(a) - k * Math.sin(a), z1 = i * Math.sin(a) + k * Math.cos(a);
      const y1 = j * Math.cos(b) - z1 * Math.sin(b);
      p.push([x1 * 0.45, y1 * 0.45]);
    }
    return dansEnveloppe(p, x, y);
  },
  // le triangle de Sierpiński pousse
  (x, y, t) => {
    const u = (y + 1) / 2, v = (x + 1) / 2;
    if (u < 0.08 || u > 0.95 || Math.abs(v - 0.5) > (u - 0.08) * 0.62) return false;
    const n = 1 << Math.min(6, 1 + Math.floor(t * 6));
    const r = Math.floor((u - 0.08) / 0.87 * n), c = Math.floor(((v - 0.5) / ((u - 0.08) * 0.62 + 1e-9) + 1) / 2 * (r + 1));
    return (r & c) === c;
  },
  // une spirale qui s'enroule
  (x, y, t) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); return r < 0.95 && Math.sin(a * 2 + r * 12 - t * 10) > 0.2; },
  // ∎ : le carré de fin rétrécit
  (x, y, t) => Math.abs(x) < 0.5 * (1 - t) + 0.02 && Math.abs(y) < 0.5 * (1 - t) + 0.02
];
function dansEnveloppe(p, x, y) {
  // enveloppe convexe (Andrew), puis test du point
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const h = [];
  for (const s of [p, p.slice().reverse()]) {
    const m = [];
    for (const q of s) { while (m.length >= 2 && c(m[m.length - 2], m[m.length - 1], q) <= 0) m.pop(); m.push(q); }
    m.pop(); h.push(...m);
  }
  for (let i = 0; i < h.length; i++) if (c(h[i], h[(i + 1) % h.length], [x, y]) < 0) return false;
  return true;
}
function ombres() {
  const W = Math.min(colonnes(), 72), H = 18, IMAGES = 50;
  animer((d, n) => {
    const s = Math.floor(n / IMAGES);
    if (s >= scenes.length) return false;
    const t = (n % IMAGES) / IMAGES, inverse = s % 2 === 1;
    let txt = '';
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const x = (i / (W - 1) * 2 - 1) * (W / H) * 0.5, y = j / (H - 1) * 2 - 1;
        txt += scenes[s](x, y, t) !== inverse ? '@' : ' ';
      }
      txt += '\n';
    }
    d.textContent = txt;
  }, 70, d => { d.style.background = ''; d.style.color = ''; });
  const d = tsortie.lastChild;
  d.style.background = '#e8e4d8';
  d.style.color = '#111';
  return null;
}
cmds.ombres = ombres;
fichiers['ombres.exe'] = null;

// --- dedale.exe et le faux doom ---
cmds.doom = () => 'doom : fichier introuvable. Essaie dedale.';
cmds.dedale = () => { ouvrir('dedale'); return ''; };
const startAvant = cmds.start;
cmds.start = (a, brut) => {
  const n = (a[0] || '').replace(/\.exe$/, '');
  if (n === 'ombres') return ombres();
  if (n === 'dedale') return cmds.dedale();
  return startAvant(a, brut);
};

// --- écran bleu ---
const bleu = document.getElementById('bleu');
function ecranBleu() {
  bleu.style.display = 'flex';
  const fermer = () => {
    bleu.style.display = 'none';
    document.removeEventListener('keydown', fermer, true);
  };
  bleu.onclick = fermer;
  setTimeout(() => document.addEventListener('keydown', fermer, true), 300);
}
cmds.format = () => { setTimeout(ecranBleu, 600); return 'Formatage de C: en cours…'; };
cmds.del = a => a.join('').includes('*') ? (setTimeout(ecranBleu, 600), 'Suppression de tout…') : 'del : rien n\'est effacé ici.';
cmds.deltree = () => cmds.del(['*']);

// --- code Konami : ↑ ↑ ↓ ↓ ← → ← → B A ---
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let kpos = 0;
document.addEventListener('keydown', e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  kpos = k === KONAMI[kpos] ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
  if (kpos < KONAMI.length) return;
  kpos = 0;
  const noms = Object.keys(fonds), garde = localStorage.getItem('nzdqr-fond') || 'points';
  let i = 0;
  const id = setInterval(() => {
    desk.className = 'wp-' + noms[i++ % noms.length];
    if (i > noms.length * 3) { clearInterval(id); appliquerFond(garde); }
  }, 120);
  ouvrir('konami');
});

// --- dedale.exe : un labyrinthe en vue subjective (lancer de rayons) ---
// 1 à 4 = murs (formules différentes), 0 = vide, 9 = sortie
const CARTE = [
  '1111111111111111',
  '1000020000300001',
  '1011020110301101',
  '1010000010000101',
  '1010333010444101',
  '1000300000004001',
  '1220302222204021',
  '1000300000000001',
  '1033300441222201',
  '1000000040000001',
  '1022220040333301',
  '1000020000300001',
  '1044020220302201',
  '1000020000300091',
  '1111111111111111'
].map(l => [...l].map(Number));
const FORMULES = ['e^iπ+1=0', 'a²+b²=c²', 'Σ1/n²=π²/6', 'i²=-1'];
const COULEURS_MUR = ['#2b2bd6', '#d62b2b', '#2b8a3e', '#e0a92a'];
const TX = 64;
const textures = COULEURS_MUR.map((coul, k) => {
  const c = document.createElement('canvas'); c.width = c.height = TX;
  const g = c.getContext('2d');
  g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, TX, TX);
  g.fillStyle = coul; g.fillRect(0, 0, TX, 3); g.fillRect(0, TX - 3, TX, 3);
  g.fillStyle = '#111'; g.font = '10px monospace'; g.textAlign = 'center';
  g.fillText(FORMULES[k], TX / 2, 24); g.fillText(FORMULES[(k + 2) % 4], TX / 2, 46);
  return g.getImageData(0, 0, TX, TX).data;
});
const dc = document.getElementById('dcanvas'), dx = dc.getContext('2d');
const DW = dc.width, DH = dc.height, dimg = dx.createImageData(DW, DH), zbuf = new Float32Array(DW);
const dinfo = document.getElementById('dinfo');
let joueur, esprits, touches = {}, dboucle = null, dpas = 0;

function dedaleDepart() {
  joueur = { x: 1.5, y: 1.5, a: 0 };
  esprits = [{ x: 7.5, y: 7.5, vx: 0.02, vy: 0 }, { x: 12.5, y: 9.5, vx: 0, vy: 0.018 }, { x: 4.5, y: 11.5, vx: 0.017, vy: 0 }];
  dpas = 0;
  dinfo.textContent = 'trouve la sortie · évite les ∞';
}
const mur = (x, y) => { const v = CARTE[Math.floor(y)]?.[Math.floor(x)]; return v === undefined ? 1 : v; };

function dedaleImage() {
  // mouvement
  const v = 0.06, r = 0.045;
  if (touches.ArrowLeft || touches.q || touches.a) joueur.a -= r;
  if (touches.ArrowRight || touches.d) joueur.a += r;
  let m = 0;
  if (touches.ArrowUp || touches.z || touches.w) m = v;
  if (touches.ArrowDown || touches.s) m = -v;
  if (m) {
    const nx = joueur.x + Math.cos(joueur.a) * m, ny = joueur.y + Math.sin(joueur.a) * m;
    if ([0, 9].includes(mur(nx, joueur.y))) joueur.x = nx;
    if ([0, 9].includes(mur(joueur.x, ny))) joueur.y = ny;
    dpas++;
  }
  if (mur(joueur.x, joueur.y) === 9) return dedaleFin();
  // les esprits ∞ font des allers-retours
  for (const e of esprits) {
    if (mur(e.x + e.vx * 10, e.y + e.vy * 10) !== 0) { e.vx = -e.vx; e.vy = -e.vy; }
    e.x += e.vx; e.y += e.vy;
    if (Math.hypot(e.x - joueur.x, e.y - joueur.y) < 0.4) {
      dedaleDepart(); dinfo.textContent = 'tu as touché l\'infini. retour au départ.'; return;
    }
  }
  // murs
  const px = dimg.data, FOV = 0.66;
  const dirx = Math.cos(joueur.a), diry = Math.sin(joueur.a), plx = -diry * FOV, ply = dirx * FOV;
  for (let i = 0; i < DW * DH; i++) {
    const y = Math.floor(i / DW), o = i * 4, ciel = y < DH / 2;
    px[o] = ciel ? 22 : 60; px[o + 1] = ciel ? 35 : 56; px[o + 2] = ciel ? 61 : 50; px[o + 3] = 255;
  }
  for (let x = 0; x < DW; x++) {
    const cam = 2 * x / DW - 1, rx = dirx + plx * cam, ry = diry + ply * cam;
    let mx = Math.floor(joueur.x), my = Math.floor(joueur.y);
    const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry);
    const sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1;
    let sdx = (rx < 0 ? joueur.x - mx : mx + 1 - joueur.x) * ddx, sdy = (ry < 0 ? joueur.y - my : my + 1 - joueur.y) * ddy;
    let cote = 0, t = 0;
    for (let k = 0; k < 64 && !t; k++) {
      if (sdx < sdy) { sdx += ddx; mx += sx; cote = 0; } else { sdy += ddy; my += sy; cote = 1; }
      t = CARTE[my]?.[mx] ?? 1;
    }
    const dist = cote === 0 ? sdx - ddx : sdy - ddy;
    zbuf[x] = dist;
    const h = Math.floor(DH / dist), y0 = Math.max(0, (DH - h) >> 1), y1 = Math.min(DH, (DH + h) >> 1);
    let wx = cote === 0 ? joueur.y + dist * ry : joueur.x + dist * rx;
    wx -= Math.floor(wx);
    let tx = Math.floor(wx * TX);
    if ((cote === 0 && rx < 0) || (cote === 1 && ry > 0)) tx = TX - 1 - tx;   // le texte se lit à l'endroit
    const sombre = cote ? 0.75 : 1, tex = textures[(t - 1) % 4];
    for (let y = y0; y < y1; y++) {
      const o = (y * DW + x) * 4;
      if (t === 9) { px[o] = 255; px[o + 1] = 255; px[o + 2] = 255; continue; }
      const ty = Math.floor((y - (DH - h) / 2) / h * TX) & (TX - 1), s = (ty * TX + tx) * 4;
      px[o] = tex[s] * sombre; px[o + 1] = tex[s + 1] * sombre; px[o + 2] = tex[s + 2] * sombre;
    }
  }
  // esprits (sprites) : un ∞ violet qui flotte
  for (const e of esprits) {
    const ex = e.x - joueur.x, ey = e.y - joueur.y, inv = 1 / (plx * diry - dirx * ply);
    const tx = inv * (diry * ex - dirx * ey), ty = inv * (-ply * ex + plx * ey);
    if (ty <= 0.1) continue;
    const cx = Math.floor(DW / 2 * (1 + tx / ty)), taille = Math.floor(DH / ty * 0.5);
    for (let x = cx - taille; x < cx + taille; x++) {
      if (x < 0 || x >= DW || ty >= zbuf[x]) continue;
      for (let y = (DH >> 1) - taille; y < (DH >> 1) + taille; y++) {
        if (y < 0 || y >= DH) continue;
        const u = (x - cx) / taille, w = (y - DH / 2) / taille * 1.6;
        const r1 = Math.hypot(u + 0.45, w), r2 = Math.hypot(u - 0.45, w);   // deux anneaux : ∞
        if (Math.abs(r1 - 0.35) < 0.12 || Math.abs(r2 - 0.35) < 0.12) {
          const o = (y * DW + x) * 4; px[o] = 180; px[o + 1] = 77; px[o + 2] = 255;
        }
      }
    }
  }
  dx.putImageData(dimg, 0, 0);
}
function dedaleFin() {
  dedaleStop();
  dx.fillStyle = 'rgba(0,0,0,.75)'; dx.fillRect(0, 0, DW, DH);
  dx.fillStyle = '#fff'; dx.font = '16px monospace'; dx.textAlign = 'center';
  dx.fillText('Sortie trouvée en ' + dpas + ' pas.', DW / 2, DH / 2 - 10);
  dx.fillText('Elle donne hors de ℝ.', DW / 2, DH / 2 + 14);
  dinfo.innerHTML = '<a href="/ℂ/">→ sortir dans ℂ</a> · <a href="#" id="drejouer">rejouer</a>';
  document.getElementById('drejouer').onclick = e => { e.preventDefault(); dedaleLancer(); };
}
function dedaleLancer() { dedaleStop(); dedaleDepart(); dboucle = setInterval(dedaleImage, 1000 / 30); }
function dedaleStop() { clearInterval(dboucle); dboucle = null; }
const wd = document.getElementById('w-dedale');
wd.addEventListener('ouverte', () => { if (!dboucle) dedaleLancer(); });
wd.querySelector('.x').addEventListener('click', dedaleStop);
document.addEventListener('keydown', e => {
  if (!dboucle || wd.classList.contains('off') || !wd.classList.contains('open')) return;
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  touches[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true;
  if (e.key.startsWith('Arrow')) e.preventDefault();
});
document.addEventListener('keyup', e => { touches[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
