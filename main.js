const root = document.documentElement;
const themeButton = document.querySelector('#theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ?? (systemDark.matches ? 'dark' : 'light')) === 'dark';
const label = () => {
  themeButton.classList.toggle('night', isDark());
  themeButton.setAttribute('aria-label', isDark() ? 'Passer en mode jour' : 'Passer en mode nuit');
};

themeButton.hidden = false;
label();
systemDark.addEventListener('change', label);
themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* choix non mémorisé */ }
  label();
});

// Le paquet du bandeau suit la section affichée.
const packet = document.querySelector('.packet');
const stops = [...document.querySelectorAll('.route a')];
// Sur une page de projet, le paquet reste sur le projet ouvert.
const openPage = stops.findIndex((stop) => stop.getAttribute('aria-current') === 'page');
const sections = openPage < 0 ? stops.map((stop) => document.querySelector(stop.hash)) : [];
let chosen = null; // section demandée par un clic, utile quand la fin de page en montre plusieurs
const follow = () => {
  const atEnd = innerHeight + scrollY >= root.scrollHeight - 4;
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < innerHeight * 0.4) current = i;
  });
  if (atEnd && scrollY > 0) current = chosen ?? stops.length - 1;
  if (openPage >= 0) current = openPage;
  const stop = stops[current];
  packet.style.transform = `translateX(${stop.offsetLeft + (stop.offsetWidth - packet.offsetWidth) / 2}px)`;
  if (openPage >= 0) return;
  stops.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
};
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', follow);
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((type) => addEventListener(type, () => { chosen = null; }, { passive: true }));
follow();

// Navigation interne sans #section, ni dans l'adresse ni au survol des liens.
const goTo = (id) => {
  const target = document.getElementById(id);
  if (!target) return;
  if (id === 'top') scrollTo(0, 0);
  else target.scrollIntoView();
  const index = sections.indexOf(target);
  chosen = index < 0 ? null : index;
  follow();
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
};
document.querySelectorAll('a[href*="#"]').forEach((link) => {
  const id = link.hash.slice(1);
  const samePage = link.pathname === location.pathname;
  link.setAttribute('href', samePage ? './' : link.getAttribute('href').split('#')[0]);
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (samePage) {
      event.preventDefault();
      goTo(id);
    } else {
      try { sessionStorage.setItem('section', id); } catch { /* la page s'ouvre en haut */ }
    }
  });
});
addEventListener('load', () => {
  let id = location.hash.slice(1);
  try {
    id ||= sessionStorage.getItem('section');
    sessionStorage.removeItem('section');
  } catch { /* stockage bloqué */ }
  if (!id) return;
  history.replaceState(null, '', location.pathname + location.search);
  root.classList.add('instant');
  goTo(id);
  root.classList.remove('instant');
});
