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
const sections = stops.map((stop) => document.querySelector(stop.hash));
const follow = () => {
  const atEnd = innerHeight + scrollY >= root.scrollHeight - 4;
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < innerHeight * 0.4) current = i;
  });
  if (atEnd && scrollY > 0) current = stops.length - 1;
  const stop = stops[current];
  packet.style.transform = `translateX(${stop.offsetLeft + (stop.offsetWidth - packet.offsetWidth) / 2}px)`;
  stops.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
};
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', follow);
follow();

// Navigation interne sans ajouter #section à l'adresse.
const cleanUrl = () => history.replaceState(null, '', location.pathname + location.search);
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const target = document.querySelector(link.hash);
    if (link.hash === '#top') scrollTo(0, 0);
    else target.scrollIntoView();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
});
addEventListener('load', () => { if (location.hash) cleanUrl(); });
