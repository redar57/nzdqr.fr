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
