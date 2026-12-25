// Chargé avant l'affichage pour éviter un flash de la mauvaise couleur
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
} catch { /* stockage bloqué : on garde le réglage du système */ }
