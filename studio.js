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
  let loaded = false;
  function loadShots() {
    if (loaded || location.hash !== '#galeria') return;
    loaded = true;
    for (const number of ['01','02','03']) {
      const img = new Image();
      img.onload = () => {
        const button = document.createElement('button');
        button.textContent = number;
        button.onclick = () => { gallery.src = img.src; gallery.alt = 'OSTROV ' + number; };
        frames.append(button);
        if (frames.children.length === 1 || number === '01') button.click();
      };
      img.src = '/assets/shot-' + number + '.jpg';
    }
  }
  addEventListener('hashchange', loadShots);
  loadShots();
}
