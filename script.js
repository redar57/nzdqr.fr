// nzdqr OS

// --- citations ---
const citations = [
  ["Les mathématiques sont la reine des sciences.", "C. F. Gauss"],
  ["Lisez Euler, lisez Euler, c'est notre maître à tous.", "P.-S. Laplace"],
  ["Wir müssen wissen, wir werden wissen.", "D. Hilbert"],
  ["Dieu a créé les entiers, tout le reste est l'œuvre de l'homme.", "L. Kronecker"],
  ["Un mathématicien est une machine à transformer le café en théorèmes.", "A. Rényi"],
  ["Il n'est pas certain que tout soit incertain.", "B. Pascal"],
  ["Je n'ai fait celle-ci plus longue que parce que je n'ai pas eu le loisir de la faire plus courte.", "B. Pascal"],
  ["La mathématique est l'art de donner le même nom à des choses différentes.", "H. Poincaré"],
  ["C'est par la logique qu'on démontre, c'est par l'intuition qu'on invente.", "H. Poincaré"],
  ["L'essence des mathématiques réside dans leur liberté.", "G. Cantor"],
  ["Je le vois, mais je ne le crois pas.", "G. Cantor"],
  ["Les nombres sont de libres créations de l'esprit humain.", "R. Dedekind"],
  ["Personne ne nous chassera du paradis que Cantor a créé pour nous.", "D. Hilbert"],
  ["Il n'y a pas de place durable au monde pour des mathématiques laides.", "G. H. Hardy"],
  ["En mathématiques, on ne comprend pas les choses, on s'y habitue.", "J. von Neumann"],
  ["J'en ai trouvé une démonstration merveilleuse, que cette marge est trop étroite pour contenir.", "P. de Fermat"],
  ["Je n'ai pas le temps.", "É. Galois"],
  ["Il n'y a pas de voie royale vers la géométrie.", "Euclide"],
  ["Pauca sed matura.", "C. F. Gauss"],
  ["Méfiez-vous des bugs dans ce code : j'ai seulement prouvé qu'il était correct, je ne l'ai pas essayé.", "D. Knuth"]
];
let derniere = -1;
function nouvelleCitation() {
  let n;
  do { n = Math.floor(Math.random() * citations.length); } while (n === derniere);
  derniere = n;
  document.getElementById('qt').innerHTML =
    '« ' + citations[n][0] + ' »<br><span class="bleu">— ' + citations[n][1] + '</span>';
}
nouvelleCitation();
document.getElementById('qbtn').onclick = nouvelleCitation;

// --- post-it et web ---
// mot-clé (en minuscules, sans accents) → page. Chaque mot apparaît sur le post-it.
// url: null = mot sans page (pour l'instant).
// cadre: false pour les sites qui refusent d'être affichés dans une autre page.
const marque = {
  'sakura': { url: 'web/sakura/index.html', titre: 'Code Sakura' },
  'garden': { url: 'web/garden/index.html', titre: 'Bloom Valley' },
  'love':   { url: 'web/love/index.html',   titre: 'The language of love' },
  'roses':  { url: 'web/roses/index.html',  titre: 'Rose bouquet' },
  'galaxy': { url: 'web/galaxy/index.html', titre: 'Galaxy' }
};

const sansAccent = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const echap = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

document.getElementById('mots').innerHTML =
  Object.keys(marque).map(m => '<div>' + echap(m) + '</div>').join('');

const nadr = document.getElementById('nadr'), npage = document.getElementById('npage');
const ncadre = document.getElementById('ncadre'), nstat = document.getElementById('nstat');
let hist = [], pos = -1;   // entrées : { mot, src } (src = page affichée dans le cadre)
const navW = document.getElementById('w-nav');
const TAILLE = { w: 680, h: 520 };

// adapte la fenêtre à la largeur/hauteur du site affiché, sans dépasser l'écran
function ajuster(doc) {
  const el = doc.documentElement, b = doc.body;
  if (!b || doc.querySelector('frameset')) { taille(900, 640); return; }
  // page plein écran (animation 3D, overflow caché) : la fenêtre prend toute la place
  if (getComputedStyle(b).overflow === 'hidden') { taille(Infinity, Infinity); return; }
  const w = Math.max(el.scrollWidth, b.scrollWidth), h = Math.max(el.scrollHeight, b.scrollHeight);
  taille(w + 24, h + 90);
}
function taille(w, h) {
  const W = desk.clientWidth - 16, H = desk.clientHeight - 46;
  w = Math.max(420, Math.min(w, W)); h = Math.max(320, Math.min(h, H));
  navW.style.width = w + 'px'; navW.style.height = h + 'px';
  navW.style.right = 'auto';
  const l = navW.offsetLeft, t = navW.offsetTop;
  if (l + w > W + 8) navW.style.left = Math.max(8, W + 8 - w) + 'px';
  if (t + h > H + 8) navW.style.top = Math.max(8, H + 8 - h) + 'px';
}

function afficher(e) {
  const mot = e.mot, cle = sansAccent(mot);
  const p = marque[cle];
  nadr.value = mot;
  ncadre.style.display = 'none';
  npage.style.display = 'block';
  if (!cle) {
    nadr.value = '';
    npage.innerHTML = '<div class="logo"><span>n</span><span>z</span><span>d</span><span>q</span><span>r</span></div>' +
      '<div class="sous">le moteur de recherche qui ne connaît que quelques mots.</div>';
    nstat.textContent = 'prêt';
  } else if (!p || !p.url) {
    npage.innerHTML = '<div class="err"><h1>Aucun résultat</h1>Rien trouvé pour « ' + echap(mot) + ' ».<br><br>Essaie autre chose.</div>';
    nstat.textContent = '0 résultat';
  } else if (p.cadre === false) {
    npage.innerHTML = '<div class="err"><h1>⚠ Accès refusé</h1>Ce site ne veut pas s\'afficher ici.<br>' +
      'Il a ses raisons.<br><br><a href="' + echap(p.url) + '" target="_blank" rel="noopener">→ ouvrir « ' + echap(p.titre) + ' » dans un nouvel onglet</a></div>';
    nstat.textContent = p.url;
  } else {
    npage.style.display = 'none';
    ncadre.style.display = 'block';
    const src = e.src || new URL(p.url, location.href).href;
    e.src = src;
    if (ncadre.src !== src) ncadre.src = src;
    nstat.textContent = 'chargement…';
    return;
  }
  ncadre.src = 'about:blank';
  taille(TAILLE.w, TAILLE.h);
}

// chaque page chargée dans le cadre (clic sur un lien compris) entre dans l'historique
ncadre.onload = () => {
  if (ncadre.style.display === 'none') return;
  let doc, ici;
  try { doc = ncadre.contentDocument; ici = ncadre.contentWindow.location.href; } catch { return; }
  if (!doc || ici === 'about:blank') return;
  const e = hist[pos];
  if (e && e.src !== ici) {
    hist = hist.slice(0, pos + 1);
    hist.push({ mot: e.mot, src: ici });
    pos++;
  }
  const orig = doc.querySelector('meta[name="nzdqr-original"]');
  nstat.textContent = (doc.title ? doc.title + ' · ' : '') + (orig ? orig.content : ici.replace(location.origin, ''));
  ajuster(doc);
  // un lien vers une autre page se rajuste aussi quand ses images finissent de charger
  doc.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => ajuster(doc), { once: true }); });
};

function aller(mot) {
  hist = hist.slice(0, pos + 1);
  hist.push({ mot, src: null });
  pos = hist.length - 1;
  afficher(hist[pos]);
}
document.getElementById('nform').onsubmit = e => { e.preventDefault(); aller(nadr.value); };
document.getElementById('nacc').onclick = () => aller('');
document.getElementById('nprec').onclick = () => { if (pos > 0) afficher(hist[--pos]); };
document.getElementById('nsuiv').onclick = () => { if (pos < hist.length - 1) afficher(hist[++pos]); };

// --- fenêtres ---
const desk = document.getElementById('desk');
aller('');
let z = 20;

function devant(w) {
  w.style.zIndex = ++z;
  document.querySelectorAll('.win').forEach(x => x.classList.toggle('off', x !== w));
  majTaches();
}
function ouvrir(id) {
  const w = document.getElementById('w-' + id);
  if (!w) return;
  w.classList.add('open');
  devant(w);
  w.dispatchEvent(new Event('ouverte'));
}
function majTaches() {
  const t = document.getElementById('tasks');
  t.innerHTML = '';
  document.querySelectorAll('.win.open').forEach(w => {
    const b = document.createElement('span');
    b.className = 'btn98' + (w.classList.contains('off') ? '' : ' on');
    b.textContent = w.querySelector('.bar span').textContent;
    b.onclick = () => devant(w);
    t.appendChild(b);
  });
}

document.querySelectorAll('.win').forEach(w => {
  const bar = w.querySelector('.bar');
  w.addEventListener('mousedown', () => devant(w));
  w.querySelector('.x').onclick = e => {
    e.stopPropagation();
    w.classList.remove('open');
    majTaches();
  };
  bar.addEventListener('mousedown', e => {
    if (e.target.classList.contains('x')) return;
    const ox = e.clientX - w.offsetLeft, oy = e.clientY - w.offsetTop;
    document.body.classList.add('drag');
    function bouge(ev) {
      w.style.right = 'auto';
      w.style.left = Math.max(0, Math.min(desk.clientWidth - 80, ev.clientX - ox)) + 'px';
      w.style.top = Math.max(0, Math.min(desk.clientHeight - 60, ev.clientY - oy)) + 'px';
    }
    function lache() {
      document.body.classList.remove('drag');
      document.removeEventListener('mousemove', bouge);
      document.removeEventListener('mouseup', lache);
    }
    document.addEventListener('mousemove', bouge);
    document.addEventListener('mouseup', lache);
  });
});

function lancer(el) {
  if (el.dataset.link) window.open(el.dataset.link, '_blank', 'noopener');
  else if (el.dataset.open) ouvrir(el.dataset.open);
}

// --- icônes déplaçables : chaque visiteur garde sa disposition dans son navigateur ---
const CLE_ICONES = 'nzdqr-icones';
const nomIcone = i => i.dataset.open || i.dataset.link;
function placerIcones() {
  const gardees = JSON.parse(localStorage.getItem(CLE_ICONES) || '{}');
  document.querySelectorAll('.ic').forEach(i => {
    const p = gardees[nomIcone(i)];
    if (!p) return;
    // ramène dans l'écran une icône rangée sur un écran plus grand
    i.style.right = i.style.bottom = 'auto';
    i.style.left = Math.min(p[0], desk.clientWidth - 76) + 'px';
    i.style.top = Math.min(p[1], desk.clientHeight - 100) + 'px';
  });
}
placerIcones();
document.querySelectorAll('.ic').forEach(i => {
  i.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    const ox = e.clientX - i.offsetLeft, oy = e.clientY - i.offsetTop, x0 = e.clientX, y0 = e.clientY;
    let bouge = false;
    const suit = ev => {
      if (!bouge && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;   // un simple clic n'est pas un déplacement
      bouge = true;
      i.style.right = i.style.bottom = 'auto';
      i.style.left = Math.max(0, Math.min(desk.clientWidth - 76, ev.clientX - ox)) + 'px';
      i.style.top = Math.max(0, Math.min(desk.clientHeight - 100, ev.clientY - oy)) + 'px';
    };
    const lache = () => {
      document.removeEventListener('mousemove', suit);
      document.removeEventListener('mouseup', lache);
      if (!bouge) return;
      const gardees = JSON.parse(localStorage.getItem(CLE_ICONES) || '{}');
      gardees[nomIcone(i)] = [i.offsetLeft, i.offsetTop];
      localStorage.setItem(CLE_ICONES, JSON.stringify(gardees));
    };
    document.addEventListener('mousemove', suit);
    document.addEventListener('mouseup', lache);
  });
});
document.getElementById('ranger').onclick = e => {
  e.stopPropagation();
  localStorage.removeItem(CLE_ICONES);
  location.reload();
};

// --- icônes ---
document.querySelectorAll('.ic').forEach(i => {
  i.onclick = () => {
    document.querySelectorAll('.ic').forEach(x => x.classList.remove('sel'));
    i.classList.add('sel');
  };
  i.ondblclick = () => lancer(i);
});

// --- menu démarrer ---
const menu = document.getElementById('start');
document.getElementById('sbtn').onclick = e => {
  e.stopPropagation();
  menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
};
desk.addEventListener('click', () => { menu.style.display = 'none'; });
menu.querySelectorAll('.it[data-open], .it[data-link]').forEach(i => {
  i.onclick = e => { e.stopPropagation(); menu.style.display = 'none'; lancer(i); };
});
document.getElementById('shut').onclick = e => {
  e.stopPropagation();
  menu.style.display = 'none';
  document.getElementById('off').style.display = 'flex';
};
document.getElementById('off').onclick = () => {
  document.getElementById('off').style.display = 'none';
};

// --- horloge et uptime ---
const debut = Date.now();
const deux = n => String(n).padStart(2, '0');
function tic() {
  const d = new Date();
  document.getElementById('clk').textContent = deux(d.getHours()) + ':' + deux(d.getMinutes());
  const s = Math.floor((Date.now() - debut) / 1000);
  document.getElementById('up').textContent =
    deux(Math.floor(s / 3600)) + ':' + deux(Math.floor(s / 60) % 60) + ':' + deux(s % 60);
}
tic();
setInterval(tic, 1000);

// --- fonds d'écran ---
const fonds = {
  points: 'Points', win95: 'Win 95', unix: 'Unix', macos: 'Mac OS',
  carnet: 'Carnet', ciel: 'Ciel', complexe: 'ℂ'
};
const grille = document.getElementById('fonds');

function appliquerFond(nom) {
  desk.className = 'wp-' + nom;
  desk.style.backgroundImage = '';
  if (nom === 'perso') {
    const img = localStorage.getItem('nzdqr-fond-image');
    if (img) desk.style.backgroundImage = 'url(' + img + ')';
    else { appliquerFond('points'); return; }
  }
  localStorage.setItem('nzdqr-fond', nom);
  grille.querySelectorAll('.fond').forEach(f => f.classList.toggle('on', f.dataset.fond === nom));
}

Object.keys(fonds).forEach(nom => {
  const f = document.createElement('div');
  f.className = 'fond wp-' + nom;
  f.dataset.fond = nom;
  f.title = fonds[nom];
  f.onclick = () => appliquerFond(nom);
  grille.appendChild(f);
});
document.getElementById('fperso').onchange = e => {
  const fichier = e.target.files[0];
  if (!fichier) return;
  const lecteur = new FileReader();
  lecteur.onload = () => {
    try {
      localStorage.setItem('nzdqr-fond-image', lecteur.result);
      appliquerFond('perso');
    } catch {
      alert('Image trop lourde pour être gardée. Essaie une image plus petite.');
    }
  };
  lecteur.readAsDataURL(fichier);
};

appliquerFond(localStorage.getItem('nzdqr-fond') || 'points');
majTaches();

// --- corbeille : de fausses démonstrations, à toi de trouver l'erreur ---
const preuves = {
  'un_egale_deux.txt': {
    texte: 'Soit a = b.<br>Alors a² = ab, donc a² − b² = ab − b²,<br>soit (a + b)(a − b) = b(a − b).<br>On simplifie par (a − b) : a + b = b,<br>donc 2b = b, et 2 = 1.',
    erreur: 'On a divisé par a − b, qui vaut 0.'
  },
  'moins_un.txt': {
    texte: '−1 = i · i = √−1 · √−1 = √((−1)(−1)) = √1 = 1.',
    erreur: 'La règle √a · √b = √(ab) n\'est vraie que pour a, b ≥ 0.'
  },
  'grandi.txt': {
    texte: 'S = 1 − 1 + 1 − 1 + …<br>= (1 − 1) + (1 − 1) + … = 0<br>= 1 + (−1 + 1) + (−1 + 1) + … = 1.<br>Donc 0 = 1.',
    erreur: 'La série diverge : S n\'existe pas, et regrouper les termes d\'une série divergente ne veut rien dire.'
  },
  'chevaux.txt': {
    texte: 'Tous les chevaux ont la même couleur. Récurrence sur n :<br>un cheval seul a sa couleur. Pour n + 1 chevaux, les n premiers ont la même couleur, les n derniers aussi ; les deux groupes se chevauchent, donc tous ont la même.',
    erreur: 'Pour passer de 1 à 2 chevaux, les deux groupes d\'un cheval ne se chevauchent pas.'
  },
  'derivee.txt': {
    texte: 'x² = x + x + … + x (x fois).<br>On dérive : 2x = 1 + 1 + … + 1 (x fois) = x.<br>Donc 2 = 1.',
    erreur: 'Le nombre de termes dépend de x : on ne peut pas dériver terme à terme (et l\'écriture n\'a de sens que pour x entier).'
  },
  'demo_fermat.txt': { texte: '<i>(fichier vide : la marge était trop petite)</i>', erreur: null }
};
const tliste = document.getElementById('tliste'), tvue = document.getElementById('tvue');
function corbeille() {
  tvue.innerHTML = '';
  tliste.innerHTML = Object.keys(preuves).map(f => '<div class="fichier">· ' + f + '</div>').join('') +
    '<div style="font-size:16px;color:#555;margin-top:6px;">Toutes fausses. Où est l\'erreur ?</div>';
  tliste.querySelectorAll('.fichier').forEach((el, i) => el.onclick = () => montrer(Object.keys(preuves)[i]));
}
function montrer(nom) {
  const p = preuves[nom];
  tvue.innerHTML = '<div class="preuve"><b>' + nom + '</b><br><br>' + p.texte + '</div>' +
    (p.erreur ? '<div class="rangee"><button class="btn98" id="terr">voir l\'erreur</button></div><div class="erreur" id="tmsg"></div>' : '');
  if (p.erreur) document.getElementById('terr').onclick = () => { document.getElementById('tmsg').textContent = p.erreur; };
}
corbeille();

// --- cmd.exe ---
const tsortie = document.getElementById('tsortie'), tentree = document.getElementById('tentree');
const term = document.getElementById('term');
const INVITE = 'C:\\NZDQR> ';
document.getElementById('tinvite').textContent = INVITE;
const fichiers = {
  'about.txt': () => 'Lemme. Tout ce qui est caché ici finit par être trouvé.\nRemarque. La réciproque est fausse.',
  'post-it.txt': () => Object.keys(marque).join('\n'),
  'citation.exe': null, 'vie.exe': null, 'web.exe': null,
  'corbeille': 'dossier',
  '.indice': () => 'ℂ n\'est pas la fin.\nDans ℂ, une fenêtre cache quelque chose. Déplace-la.'
};
const apps = { 'citation.exe': 'quote', 'vie.exe': 'vie', 'web.exe': 'nav', 'about.txt': 'about' };
let thist = [], tpos = 0;

function sortir(t) {
  const d = document.createElement('div');
  d.className = 'l';
  d.textContent = t;
  tsortie.appendChild(d);
}
function premier(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
function entier(a) {
  const n = Number(a);
  if (!Number.isSafeInteger(n) || n < 1) return null;
  return n;
}
const LIMITE = 1e14;

const cmds = {
  help: () => 'Commandes : help, ls, cat, cd, cls, echo, date, ver, factor, isprime, collatz, start, exit.\nIl y en a d\'autres.',
  ls: a => Object.keys(fichiers).filter(f => a[0] === '-a' || !f.startsWith('.')).map(f => fichiers[f] === 'dossier' ? f + '/' : f).join('   '),
  dir: a => cmds.ls(a),
  cat: a => {
    if (!a[0]) return 'cat : quel fichier ?';
    if (a[0].startsWith('corbeille/')) {
      const p = preuves[a[0].slice(10)];
      return p ? p.texte.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '') : 'cat : ' + a[0] + ' : introuvable';
    }
    const f = fichiers[a[0]];
    if (f === undefined) return 'cat : ' + a[0] + ' : introuvable';
    if (f === 'dossier') return 'cat : ' + a[0] + ' est un dossier';
    if (f === null) return 'cat : fichier binaire. Essaie « start ' + a[0] + ' ».';
    return f();
  },
  type: a => cmds.cat(a),
  cd: a => {
    const d = (a[0] || '').replace(/^\/|\/$/g, '');
    if (!d || d === '~') return '';
    if (d === 'ℂ' || d === 'C') { setTimeout(() => location.href = '/ℂ/', 400); return 'Sortie de ℝ…'; }
    if (d === 'ℍ' || d === 'H' || d === '𝕆' || d === 'O' || d === '𝕊' || d === 'S') return 'cd : ' + d + ' : inaccessible depuis ℝ. Passe par ℂ.';
    if (d === '..') return 'Tu es déjà à la racine de ℝ.';
    if (d === 'corbeille') return Object.keys(preuves).join('   ') + '\n(on ne s\'installe pas dans une corbeille : cat corbeille/<fichier>)';
    return 'cd : ' + d + ' : aucun dossier de ce nom';
  },
  pwd: () => '/ℝ/nzdqr',
  cls: () => { tsortie.innerHTML = ''; return null; },
  clear: () => cmds.cls(),
  echo: (a, brut) => brut.replace(/^\S+\s?/, ''),
  date: () => new Date().toLocaleString('fr-FR'),
  ver: () => 'nzdqr OS [version 1843]',
  whoami: () => 'un visiteur curieux',
  factor: a => {
    const n = entier(a[0]);
    if (n === null) return 'factor : il faut un entier positif';
    if (n > LIMITE) return 'factor : trop grand pour moi (max 10¹⁴)';
    const f = []; let m = n;
    for (let d = 2; d * d <= m; d++) while (m % d === 0) { f.push(d); m /= d; }
    if (m > 1) f.push(m);
    return n + ' = ' + (f.length ? f.join(' × ') : '1');
  },
  isprime: a => {
    const n = entier(a[0]);
    if (n === null) return 'isprime : il faut un entier positif';
    if (n > LIMITE) return 'isprime : trop grand pour moi (max 10¹⁴)';
    return n + (premier(n) ? ' est premier.' : ' n\'est pas premier.');
  },
  collatz: a => {
    let n = entier(a[0]);
    if (n === null || n > 1e12) return 'collatz : il faut un entier entre 1 et 10¹²';
    const s = [n];
    while (n !== 1 && s.length < 1000) { n = n % 2 ? 3 * n + 1 : n / 2; s.push(n); }
    return s.join(' → ') + '\n(' + (s.length - 1) + ' étapes. Personne ne sait prouver que ça finit toujours.)';
  },
  start: a => {
    const id = apps[a[0]] || ({ citation: 'quote', vie: 'vie', web: 'nav', about: 'about', postit: 'pense', 'post-it': 'pense', corbeille: 'trash' })[a[0]];
    if (!id) return 'start : ' + (a[0] || '?') + ' : introuvable';
    ouvrir(id); return '';
  },
  open: a => cmds.start(a),
  exit: () => { arreter(); document.getElementById('w-cmd').classList.remove('open'); majTaches(); return null; },
  history: () => thist.map((c, i) => (i + 1) + '  ' + c).join('\n'),
  // non documentées
  sudo: () => 'visiteur n\'est pas dans le fichier sudoers. Cet incident sera signalé à Gauss.',
  rm: a => a.join(' ').includes('-rf') ? 'rm : refusé. ℕ ne se laisse pas effacer.' : 'rm : non. Tout ce qui est ici reste ici.',
  xyzzy: () => 'Rien ne se passe.',
  '42': () => { new Audio('son/42.mp3').play().catch(() => {}); return 'C\'est la réponse. Mais quelle était la question ?'; },
  i: () => 'i² = −1',
  pi: () => '3,14159265358979323846264338327950288419716939937510…',
  e: () => '2,71828182845904523536028747135266249775724709369995…',
  euler: () => 'e^(iπ) + 1 = 0',
  fermat: () => 'J\'ai une démonstration merveilleuse, mais ce terminal est trop étroit pour la contenir.',
  gauss: () => '1 + 2 + … + 100 = 5050.',
  hamilton: () => 'i² = j² = k² = ijk = −1. Le pont de Brougham s\'en souvient.',
  bonjour: () => 'Bonjour.',
  hello: () => 'Bonjour.',
  curl: a => {
    const url = (a.find(x => !x.startsWith('-')) || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase();
    if (!url) return 'curl : il faut une adresse';
    if (url === 'parrot.live') { danser(); return null; }
    if (url === 'nzdqr.fr' || url === 'www.nzdqr.fr') return 'NZDQR\n\nN ⊂ Z ⊂ D ⊂ Q ⊂ R, et la suite est cachée.';
    return 'curl : (6) impossible de joindre ' + url + ' depuis ℝ';
  }
};

// curl parrot.live : un oiseau maison danse jusqu'à Ctrl+C (ou Échap, ou une touche)
const OISEAU = [
  '     .--.     ',
  '    / o  \\__  ',
  '   |      __> ',
  '    \\    /    ',
  '    /    \\    ',
  '   /_/  \\_\\   '
];
const PAS_DANSE = [[0, 0], [1, 0], [2, 1], [3, 1], [2, 1], [1, 0]];   // décalage de la tête, du corps
const COULEURS = ['#ff4d6d', '#ffd84a', '#4dff88', '#4dc3ff', '#2b2bd6', '#b44dff'];
let danse = null;
function danser() {
  arreter();
  const d = document.createElement('div');
  d.className = 'l';
  tsortie.appendChild(d);
  let n = 0;
  const image = () => {
    const [t, c] = PAS_DANSE[n % PAS_DANSE.length];
    d.textContent = OISEAU.map((l, i) => ' '.repeat(i < 3 ? t : c) + l).join('\n');
    d.style.color = COULEURS[n % COULEURS.length];
    term.scrollTop = term.scrollHeight;
    n++;
  };
  image();
  danse = { d, id: setInterval(image, 90) };
}
function arreter(silence) {
  if (!danse) return false;
  clearInterval(danse.id);
  const fin = danse.fin;
  danse = null;
  if (fin) fin();
  if (!silence) sortir('^C');
  return true;
}

function executer(ligne) {
  sortir(INVITE + ligne);
  const brut = ligne.trim();
  if (!brut) return;
  thist.push(brut); tpos = thist.length;
  const [c, ...a] = brut.split(/\s+/);
  const f = Object.hasOwn(cmds, c.toLowerCase()) ? cmds[c.toLowerCase()] : null;
  const r = f ? f(a, brut) : '« ' + c + ' » n\'est pas reconnu comme une commande. Tape help.';
  if (r) sortir(r);
}
tentree.addEventListener('keydown', e => {
  if (danse && (e.key === 'Escape' || (e.ctrlKey && e.key === 'c') || e.key === 'Enter')) { arreter(); tentree.value = ''; e.preventDefault(); return; }
  if (e.key === 'Enter') { executer(tentree.value); tentree.value = ''; term.scrollTop = term.scrollHeight; }
  else if (e.key === 'ArrowUp' && tpos > 0) { tentree.value = thist[--tpos]; e.preventDefault(); }
  else if (e.key === 'ArrowDown') { tpos = Math.min(thist.length, tpos + 1); tentree.value = thist[tpos] || ''; e.preventDefault(); }
});
term.addEventListener('mouseup', () => { if (!getSelection().toString()) tentree.focus(); });
document.getElementById('w-cmd').addEventListener('ouverte', () => setTimeout(() => tentree.focus(), 0));
sortir('nzdqr OS [version 1843]\nTape help.\n');

// --- vie.exe : le jeu de la vie de Conway ---
const vc = document.getElementById('vcanvas'), vx = vc.getContext('2d');
const T = 8, NX = vc.width / T, NY = vc.height / T;
let grille2 = new Uint8Array(NX * NY), gen = 0, vtimer = null;
const vinfo = document.getElementById('vinfo'), vgo = document.getElementById('vgo');

function vdessiner() {
  vx.fillStyle = '#fff'; vx.fillRect(0, 0, vc.width, vc.height);
  vx.fillStyle = '#e8e4d8';
  for (let x = 0; x <= NX; x++) vx.fillRect(x * T, 0, 1, vc.height);
  for (let y = 0; y <= NY; y++) vx.fillRect(0, y * T, vc.width, 1);
  vx.fillStyle = '#2b2bd6';
  let n = 0;
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++)
    if (grille2[y * NX + x]) { vx.fillRect(x * T + 1, y * T + 1, T - 1, T - 1); n++; }
  vinfo.textContent = 'génération ' + gen + ' · ' + n + ' cellule' + (n > 1 ? 's' : '');
}
function vpas() {
  const g = new Uint8Array(NX * NY);
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    let v = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
      if (dx || dy) v += grille2[((y + dy + NY) % NY) * NX + (x + dx + NX) % NX];
    const c = grille2[y * NX + x];
    g[y * NX + x] = (v === 3 || (c && v === 2)) ? 1 : 0;
  }
  grille2 = g; gen++; vdessiner();
}
function vvitesse() { return 1000 / document.getElementById('vvit').value; }
function vstop() { clearInterval(vtimer); vtimer = null; vgo.textContent = '▶ lancer'; vgo.classList.remove('on'); }
vgo.onclick = () => {
  if (vtimer) { vstop(); return; }
  vtimer = setInterval(vpas, vvitesse()); vgo.textContent = '⏸ pause'; vgo.classList.add('on');
};
document.getElementById('vvit').oninput = () => { if (vtimer) { clearInterval(vtimer); vtimer = setInterval(vpas, vvitesse()); } };
document.getElementById('vpas').onclick = () => { vstop(); vpas(); };
document.getElementById('vvide').onclick = () => { vstop(); grille2.fill(0); gen = 0; vdessiner(); };
document.getElementById('vhasard').onclick = () => { grille2 = grille2.map(() => Math.random() < 0.22 ? 1 : 0); gen = 0; vdessiner(); };

const motifs = {
  planeur: ['.#.', '..#', '###'],
  lwss: ['.#..#', '#....', '#...#', '####.'],
  rpento: ['.##', '##.', '.#.'],
  pulsar: ['..###...###..', '.............', '#....#.#....#', '#....#.#....#', '#....#.#....#', '..###...###..', '.............', '..###...###..', '#....#.#....#', '#....#.#....#', '#....#.#....#', '.............', '..###...###..'],
  canon: ['........................#...........', '......................#.#...........', '............##......##............##', '...........#...#....##............##', '##........#.....#...##..............', '##........#...#.##....#.#...........', '..........#.....#.......#...........', '...........#...#....................', '............##......................']
};
function placer(nom) {
  const m = motifs[nom];
  if (!m) return;
  vstop(); grille2.fill(0); gen = 0;
  // le canon se met dans un coin pour laisser filer ses planeurs, les autres au centre
  const ox = nom === 'canon' ? 2 : Math.floor((NX - m[0].length) / 2);
  const oy = nom === 'canon' ? 2 : Math.floor((NY - m.length) / 2);
  m.forEach((l, y) => [...l].forEach((c, x) => { if (c === '#') grille2[(oy + y) * NX + ox + x] = 1; }));
  vdessiner();
}
document.getElementById('vmotif').onchange = e => { placer(e.target.value); e.target.value = ''; };
let vpeint = -1;
function vcase(e) {
  const r = vc.getBoundingClientRect();
  const x = Math.floor((e.clientX - r.left) * vc.width / r.width / T), y = Math.floor((e.clientY - r.top) * vc.height / r.height / T);
  return x >= 0 && x < NX && y >= 0 && y < NY ? y * NX + x : -1;
}
vc.addEventListener('mousedown', e => {
  const i = vcase(e); if (i < 0) return;
  vpeint = grille2[i] ? 0 : 1; grille2[i] = vpeint; vdessiner();
});
vc.addEventListener('mousemove', e => {
  if (vpeint < 0) return;
  const i = vcase(e); if (i >= 0 && grille2[i] !== vpeint) { grille2[i] = vpeint; vdessiner(); }
});
document.addEventListener('mouseup', () => { vpeint = -1; });
document.getElementById('w-vie').addEventListener('ouverte', () => {
  if (gen === 0 && !grille2.some(v => v)) placer('canon');
});
vdessiner();
