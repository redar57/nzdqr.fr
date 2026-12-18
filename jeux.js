// nzdqr OS : les recoins de cmd.exe (secret, sl, matrix, apple, écran bleu, code Konami, dedale.exe)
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

// --- apple : la vidéo fournie, convertie en ASCII (son/apple.txt), sans le son ---
// apple.txt : « largeur hauteur ips », puis une image par ligne, en plages de 2 caractères base 64
// (2 bits de niveau de gris, 10 bits de longueur)
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const NIVEAUX = [' ', ':', '@'];
let film = null;
function decoder(ligne, W) {
  let s = '', col = 0;
  for (let i = 0; i < ligne.length; i += 2) {
    const c = B64.indexOf(ligne[i]) << 6 | B64.indexOf(ligne[i + 1]);
    const ch = NIVEAUX[c >> 10];
    for (let n = c & 1023; n > 0; n--) { s += ch; if (++col === W) { s += '\n'; col = 0; } }
  }
  return s;
}
async function apple() {
  arreter(true);
  sortir('Chargement…');
  if (!film) {
    const t = await (await fetch('son/apple.txt')).text();
    const [entete, ...images] = t.split('\n');
    const [W, H, IPS] = entete.split(' ').map(Number);
    film = { W, H, IPS, images };
  }
  const debut = performance.now();
  animer(d => {
    const i = Math.floor((performance.now() - debut) / 1000 * film.IPS);
    if (i >= film.images.length) return false;
    d.textContent = decoder(film.images[i], film.W);
  }, 1000 / 30, d => { d.remove(); term.style.height = ''; term.scrollTop = term.scrollHeight; });
  const d = tsortie.lastChild;
  Object.assign(d.style, { background: '#e8e4d8', color: '#111', fontSize: '14px', lineHeight: '14px' });
  term.style.height = (film.H * 14 + 40) + 'px';   // le terminal s'agrandit le temps du film
}
cmds.apple = () => { apple(); return null; };

// --- dedale.exe et le faux doom ---
cmds.doom = () => 'doom : fichier introuvable. Essaie dedale.';
cmds.dedale = () => { ouvrir('dedale'); return ''; };
const startAvant = cmds.start;
cmds.start = (a, brut) => {
  const n = (a[0] || '').replace(/\.exe$/, '');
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

// --- étincelles derrière la souris (réglable dans fond d'écran, gardé dans ce navigateur) ---
const ETINC = ['#ffd84a', '#ff4d6d', '#4dc3ff', '#4dff88', '#b44dff', '#fff'];
const caseEtinc = document.getElementById('etinc');
caseEtinc.checked = localStorage.getItem('nzdqr-etincelles') !== 'non';
caseEtinc.onchange = () => localStorage.setItem('nzdqr-etincelles', caseEtinc.checked ? 'oui' : 'non');
let derniereEtinc = 0;
document.addEventListener('mousemove', e => {
  if (!caseEtinc.checked || e.timeStamp - derniereEtinc < 40) return;
  derniereEtinc = e.timeStamp;
  const s = document.createElement('div');
  s.className = 'etincelle';
  s.style.left = (e.clientX + Math.random() * 10 - 5) + 'px';
  s.style.top = (e.clientY + Math.random() * 10 - 5) + 'px';
  s.style.background = ETINC[Math.floor(Math.random() * ETINC.length)];
  s.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px');
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 800);
});

// --- ping : nzdqr.fr répond depuis ℂ, en temps imaginaires ---
cmds.ping = a => {
  const hote = (a.find(x => !x.startsWith('-')) || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase();
  if (!hote) return 'ping : il faut une adresse';
  const ici = ['localhost', '127.0.0.1', '::1'].includes(hote);
  if (!ici && !['nzdqr.fr', 'www.nzdqr.fr'].includes(hote)) return 'ping : impossible de joindre ' + hote + ' depuis ℝ';
  const temps = [];
  sortir('Envoi d\'une requête ping sur ' + hote + (ici ? ' [ℝ]' : ' [ℂ]') + ' avec 32 octets de données :');
  animer((d, n) => {
    if (n < 4) {
      const t = ici ? 0 : Math.floor(Math.random() * 9) + 1;
      temps.push(t);
      d.textContent += (n ? '\n' : '') + (ici ? 'Réponse de ℝ : octets=32 temps=0 ms TTL=∞' : 'Réponse de ℂ : octets=32 temps=' + t + 'i ms TTL=∞');
      return;
    }
    const moy = temps.reduce((x, y) => x + y, 0) / 4, u = ici ? ' ms' : 'i ms';
    d.textContent += '\n\nStatistiques Ping pour ' + hote + ' :\n' +
      '    Paquets : envoyés = 4, reçus = 4, perdus = 0 (0 % de perte)\n' +
      'Durée approximative des boucles en millisecondes :\n' +
      '    Minimum = ' + Math.min(...temps) + u + ', Maximum = ' + Math.max(...temps) + u + ', Moyenne = ' + String(moy).replace('.', ',') + u +
      (ici ? '' : '\n    (|temps| réel : 0 ms. La réponse est arrivée perpendiculairement.)');
    return false;
  }, 1000);
  return null;
};
