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
  const figure = document.querySelector('figure');
  const frames = document.querySelector('#frames');
  const shots = [
    ['shot-01', 'Mesa de vigilância', 'Watch desk'],
    ['shot-02', 'Contato na neblina', 'Contact in the fog'],
    ['shot-03', 'Escada do farol', 'Lighthouse stairs']
  ];
  let index = 0;
  let target = 0;
  let request = 0;
  function caption() {
    const english = document.documentElement.lang === 'en';
    const gallery = figure.querySelector('img');
    gallery.alt = shots[index][english ? 2 : 1];
    frames.querySelector('output').textContent = '0' + (index + 1) + ' / 0' + shots.length + '  ·  ' + gallery.alt;
    frames.querySelector('#prev').ariaLabel = english ? 'Previous' : 'Anterior';
    frames.querySelector('#next').ariaLabel = english ? 'Next' : 'Próxima';
  }
  async function displayShot(step) {
    const id = ++request;
    target = (target + step + shots.length) % shots.length;
    const path = '/assets/' + shots[target][0] + '.jpg';
    figure.setAttribute('aria-busy', 'true');
    for (const url of [path + (shots[target][0] === 'shot-01' ? '?v=D86461A574' : '?v=10b4cee'), path + '?retry=' + Date.now()]) {
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
      } catch {
        if (id !== request) return;
        continue;
      }
      if (id !== request) return;
      index = target;
      figure.replaceChildren(image);
      figure.removeAttribute('aria-busy');
      caption();
      return;
    }
    figure.removeAttribute('aria-busy');
    frames.querySelector('output').textContent = document.documentElement.lang === 'en'
      ? 'Image unavailable' : 'Imagem indisponível';
  }
  caption();
  buttons.forEach(button => button.addEventListener('click', caption));
  frames.querySelector('#prev').onclick = () => displayShot(-1);
  frames.querySelector('#next').onclick = () => displayShot(1);
  addEventListener('keydown', event => {
    if (location.hash !== '#galeria' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') displayShot(-1);
    if (event.key === 'ArrowRight') displayShot(1);
  });
  let start;
  figure.addEventListener('touchstart', e => { start = e.touches[0].clientX; });
  figure.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - start;
    if (Math.abs(delta) > 45) displayShot(delta < 0 ? 1 : -1);
  });
}

const sound = document.querySelector('#sound');
if (sound) {
  const music = document.querySelector('#music');
  let context, gain, attempt = 0;

  function describeSound() {
    const english = document.documentElement.lang === 'en';
    sound.setAttribute('aria-label', english ? 'Soundtrack' : 'Trilha sonora');
    sound.title = english ? 'Soundtrack' : 'Trilha sonora';
  }
  describeSound();
  buttons.forEach(button => button.addEventListener('click', describeSound));

  function silence() {
    attempt++;
    music.muted = true;
    music.pause();
    sound.setAttribute('aria-pressed', 'false');
    sound.removeAttribute('aria-busy');
  }

  sound.onclick = async () => {
    if (!music.muted) return silence();
    const current = ++attempt;
    try {
      if (!context) {
        context = new AudioContext();
        gain = context.createGain();
        context.createMediaElementSource(music).connect(gain).connect(context.destination);
        music.src = music.dataset.src;
      }
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setValueAtTime(0, context.currentTime);
      music.muted = false;
      sound.setAttribute('aria-busy', 'true');
      await Promise.all([context.resume(), music.play()]);
      if (current !== attempt) return;
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.38, now + 2);
      sound.setAttribute('aria-pressed', 'true');
      sound.removeAttribute('aria-busy');
      describeSound();
    } catch {
      if (current !== attempt) return;
      silence();
      sound.title = document.documentElement.lang === 'en' ? 'Retry audio' : 'Tentar novamente';
      music.load();
    }
  };
  addEventListener('pagehide', silence);
}
