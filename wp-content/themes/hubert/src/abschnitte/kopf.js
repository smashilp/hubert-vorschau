// Kopfleiste: auf dem Handy klappt das Menü auf. Ohne JavaScript führt der
// Menü-Verweis zur Fußnavigation, alle Ziele bleiben erreichbar.

export function init(element) {
  const schalter = element.querySelector('[data-kopf-schalter]');
  const menue = element.querySelector('[data-kopf-menue]');
  if (!schalter || !menue) return {};

  const ursprung = { href: schalter.getAttribute('href'), role: schalter.getAttribute('role') };

  function setze(offen) {
    element.classList.toggle('kopf--offen', offen);
    schalter.setAttribute('aria-expanded', String(offen));
    schalter.textContent = offen ? 'Schließen' : 'Menü';
  }

  const beiKlick = (ereignis) => {
    ereignis.preventDefault();
    setze(schalter.getAttribute('aria-expanded') !== 'true');
  };
  const beiTaste = (ereignis) => {
    if (ereignis.key === ' ' && ereignis.target === schalter) beiKlick(ereignis);
    if (ereignis.key === 'Escape' && schalter.getAttribute('aria-expanded') === 'true') {
      setze(false);
      schalter.focus();
    }
  };
  const beiMenueKlick = (ereignis) => {
    if (ereignis.target.closest('a')) setze(false);
  };

  schalter.setAttribute('role', 'button');
  schalter.setAttribute('aria-controls', menue.id);
  setze(false);
  schalter.addEventListener('click', beiKlick);
  element.addEventListener('keydown', beiTaste);
  menue.addEventListener('click', beiMenueKlick);

  return {
    zerstoere() {
      schalter.removeEventListener('click', beiKlick);
      element.removeEventListener('keydown', beiTaste);
      menue.removeEventListener('click', beiMenueKlick);
      element.classList.remove('kopf--offen');
      schalter.removeAttribute('aria-expanded');
      schalter.removeAttribute('aria-controls');
      if (ursprung.role) schalter.setAttribute('role', ursprung.role);
      else schalter.removeAttribute('role');
      schalter.textContent = 'Menü';
    },
  };
}
