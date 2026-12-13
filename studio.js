const steam = document.querySelector('meta[name=steam]')?.content;
if (steam) {
  document.querySelectorAll('.steam').forEach(link => {
    link.href = steam;
    link.querySelector('span').textContent = 'Lista de desejos na Steam';
    link.querySelector('span').dataset.en = 'Wishlist on Steam';
  });
}

const buttons = document.querySelectorAll('.lang button');
const labels = document.querySelectorAll('[data-en]');
labels.forEach(el => el.dataset.pt = el.textContent);
function language(lang) {
  document.documentElement.lang = lang;
  buttons.forEach(b => b.setAttribute('aria-pressed', b.lang === lang));
  labels.forEach(el => el.textContent = lang === 'en' ? el.dataset.en : el.dataset.pt);
  try { localStorage.setItem('studio-language', lang); } catch {}
}
buttons.forEach(b => b.onclick = () => language(b.lang));
let lang = navigator.language.startsWith('pt') ? 'pt-BR' : 'en';
try { lang = localStorage.getItem('studio-language') || lang; } catch {}
language(lang);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    for (const reg of registrations) {
      if (['/sw.js','/staging/sw.js'].includes(new URL(reg.active?.scriptURL || location.href).pathname)) reg.unregister();
    }
  }).catch(() => {});
}

const panels = [...document.querySelectorAll('main section')];
function showPanel() {
  const current = panels.find(el => '#' + el.id === location.hash) || panels[0];
  panels.forEach(el => el.hidden = el !== current);
  document.querySelectorAll('nav a, footer a').forEach(link => {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
if (panels.length) {
  showPanel();
  addEventListener('hashchange', showPanel);
  addEventListener('keydown', e => { if (e.key === 'Escape') location.hash = 'jogos'; });
  const gallery = document.querySelector('figure img');
  const frames = document.querySelector('#frames');
  const shots = [
    ['ostrov-hero', 'Posto Severny', 'Severny Outpost'],
    ['shot-01', 'Mesa de vigilância', 'Watch desk'],
    ['shot-02', 'Contato na neblina', 'Contact in the fog'],
    ['shot-03', 'Escada do farol', 'Lighthouse stairs']
  ];
  let index = 0;
  function displayShot(step = 0) {
    index = (index + step + shots.length) % shots.length;
    const english = document.documentElement.lang === 'en';
    const shot = shots[index];
    gallery.src = '/assets/' + shot[0] + '.jpg';
    gallery.alt = shot[english ? 2 : 1];
    frames.querySelector('output').textContent = '0' + (index + 1) + ' / 04  ·  ' + gallery.alt;
    frames.querySelector('#prev').ariaLabel = english ? 'Previous' : 'Anterior';
    frames.querySelector('#next').ariaLabel = english ? 'Next' : 'Próxima';
  }
  displayShot();
  buttons.forEach(button => button.addEventListener('click', () => displayShot()));
  frames.querySelector('#prev').onclick = () => displayShot(-1);
  frames.querySelector('#next').onclick = () => displayShot(1);
  addEventListener('keydown', event => {
    if (location.hash !== '#galeria' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') displayShot(-1);
    if (event.key === 'ArrowRight') displayShot(1);
  });
  let start;
  gallery.addEventListener('touchstart', e => { start = e.touches[0].clientX; });
  gallery.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - start;
    if (Math.abs(delta) > 45) displayShot(delta < 0 ? 1 : -1);
  });
}
