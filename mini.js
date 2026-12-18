// nzdqr OS, version de poche : fenêtres et icônes des pages hors de ℝ (ℂ, ℍ, 𝕆, 𝕊)
const desk = document.getElementById('desk');
let z = 20;

function devant(w) {
  w.style.zIndex = ++z;
  document.querySelectorAll('.win').forEach(x => x.classList.toggle('off', x !== w));
}
function ouvrir(id) {
  const w = document.getElementById('w-' + id);
  if (!w) return;
  w.classList.add('open');
  devant(w);
  w.dispatchEvent(new Event('ouverte'));
}

document.querySelectorAll('.win').forEach(w => {
  const bar = w.querySelector('.bar');
  w.addEventListener('mousedown', () => devant(w));
  const x = w.querySelector('.x');
  if (x && !x.getAttribute('href')) x.onclick = e => { e.stopPropagation(); w.classList.remove('open'); };
  bar.addEventListener('mousedown', e => {
    if (e.target.classList.contains('x')) return;
    const ox = e.clientX - w.offsetLeft, oy = e.clientY - w.offsetTop;
    function bouge(ev) {
      w.style.left = Math.max(0, Math.min(desk.clientWidth - 80, ev.clientX - ox)) + 'px';
      w.style.top = Math.max(0, Math.min(desk.clientHeight - 60, ev.clientY - oy)) + 'px';
    }
    function lache() {
      document.removeEventListener('mousemove', bouge);
      document.removeEventListener('mouseup', lache);
    }
    document.addEventListener('mousemove', bouge);
    document.addEventListener('mouseup', lache);
  });
});

document.querySelectorAll('.ic').forEach(i => {
  i.onclick = () => {
    document.querySelectorAll('.ic').forEach(x => x.classList.remove('sel'));
    i.classList.add('sel');
  };
  i.ondblclick = () => {
    if (i.dataset.href) location.href = i.dataset.href;
    else if (i.dataset.open) ouvrir(i.dataset.open);
    i.dispatchEvent(new Event('lance'));
  };
});

// les fenêtres marquées data-centre sont centrées au chargement (sans transform, pour rester déplaçables)
document.querySelectorAll('.win[data-centre]').forEach(w => {
  w.style.left = Math.max(0, (desk.clientWidth - w.offsetWidth) / 2) + 'px';
  w.style.top = Math.max(0, (desk.clientHeight - 30 - w.offsetHeight) * 0.42) + 'px';
});

// --- glitchs : plus on s'éloigne de ℝ, plus le bureau se dérègle ---
// <div id="desk" data-glitch="1|2|3"> : 1 = ℍ (l'ordre se trouble), 2 = 𝕆 (les morceaux se décalent), 3 = 𝕊 (tout lâche)
const niveau = Number(desk.dataset.glitch || 0);
if (niveau) {
  const hasard = n => Math.floor(Math.random() * n);
  const fenetres = () => [...document.querySelectorAll('.win.open')];
  const textes = () => {
    const t = [], it = document.createTreeWalker(desk, NodeFilter.SHOW_TEXT);
    while (it.nextNode()) if (/\S\S/.test(it.currentNode.nodeValue) && !it.currentNode.parentElement.closest('script, .produit')) t.push(it.currentNode);
    return t;
  };

  // une fenêtre sursaute
  function sursaut(force) {
    const w = fenetres()[hasard(fenetres().length)];
    if (!w) return;
    w.style.translate = (hasard(force * 2 + 1) - force) + 'px ' + (hasard(force + 1) - force / 2) + 'px';
    setTimeout(() => w.style.translate = '', 90 + hasard(120));
  }
  // deux lettres voisines échangent leur place (ij devient ji), puis reviennent
  function echange() {
    const t = textes(), n = t[hasard(t.length)];
    if (!n) return;
    const v = n.nodeValue, i = hasard(v.length - 1);
    if (/\s/.test(v[i] + v[i + 1])) return;
    n.nodeValue = v.slice(0, i) + v[i + 1] + v[i] + v.slice(i + 2);
    setTimeout(() => { if (n.nodeValue.length === v.length) n.nodeValue = v; }, 700 + hasard(900));
  }
  // une bande horizontale d'une fenêtre glisse de côté
  function dechirure(force) {
    const w = fenetres()[hasard(fenetres().length)];
    if (!w) return;
    for (let k = 0; k < Math.ceil(force / 4); k++) {
      const c = w.cloneNode(true), h = w.offsetHeight, y = hasard(h), b = 4 + hasard(10 + force * 2);
      c.removeAttribute('id');
      Object.assign(c.style, {
        left: w.offsetLeft + (hasard(force * 2 + 1) - force) + 'px', top: w.offsetTop + 'px', width: w.offsetWidth + 'px',
        clipPath: `inset(${y}px 0 ${Math.max(0, h - y - b)}px 0)`, pointerEvents: 'none', zIndex: 800
      });
      desk.appendChild(c);
      setTimeout(() => c.remove(), 80 + hasard(140));
    }
  }
  // l'écran entier vacille
  function flash(filtre) {
    desk.style.filter = filtre;
    setTimeout(() => desk.style.filter = '', 60 + hasard(80));
  }
  // une icône dérive un peu, et ne revient pas toujours
  function derive() {
    const ics = document.querySelectorAll('.ic');
    const ic = ics[hasard(ics.length)];
    if (!ic || ic.style.display === 'none') return;
    ic.style.translate = (hasard(9) - 4) + 'px ' + (hasard(9) - 4) + 'px';
  }

  const effets = [
    null,
    () => { const r = Math.random(); if (r < 0.5) echange(); else if (r < 0.85) sursaut(2); else dechirure(2); },
    () => {
      const r = Math.random();
      if (r < 0.3) echange(); else if (r < 0.55) dechirure(6); else if (r < 0.75) sursaut(4);
      else if (r < 0.88) derive(); else flash('invert(1)');
    },
    () => {
      const r = Math.random();
      if (r < 0.3) dechirure(14); else if (r < 0.5) sursaut(8); else if (r < 0.65) echange();
      else if (r < 0.78) derive(); else if (r < 0.9) flash('invert(1) hue-rotate(' + hasard(360) + 'deg)'); else flash('hue-rotate(' + hasard(360) + 'deg) saturate(4)');
    }
  ];
  const rythme = [0, 3200, 1300, 450][niveau];
  (function boucle() {
    effets[niveau]();
    if (niveau === 3 && Math.random() < 0.4) effets[3]();
    setTimeout(boucle, rythme * (0.4 + Math.random()));
  })();
  if (niveau >= 2) desk.classList.add('glitch' + niveau);
}
