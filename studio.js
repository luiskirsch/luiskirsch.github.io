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
  document.querySelectorAll('figure').forEach((frame, i) => {
    frame.dataset.caption = '0' + (i+1) + (lang === 'en' ? ' / COMING SOON' : ' / EM BREVE');
  });
  try { localStorage.setItem('studio-language', lang); } catch {}
}
buttons.forEach(b => b.onclick = () => language(b.lang));
let lang = navigator.language.startsWith('pt') ? 'pt-BR' : 'en';
try { lang = localStorage.getItem('studio-language') || lang; } catch {}
language(lang);

document.querySelectorAll('figure img').forEach((img, i) => {
  function fallback() {
    img.onerror = null;
    if (!i) img.src = '/assets/ostrov-hero.jpg';
    else img.hidden = true;
    if (i) img.parentElement?.classList.add('empty');
  }
  img.onerror = fallback;
  if (img.complete && !img.naturalWidth) fallback();
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    for (const reg of registrations) {
      if (['/sw.js','/staging/sw.js'].includes(new URL(reg.active?.scriptURL || location.href).pathname)) reg.unregister();
    }
  }).catch(() => {});
}
