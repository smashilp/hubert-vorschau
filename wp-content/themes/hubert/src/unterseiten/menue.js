// Vollbild-Bildmenü: Der Menü-Verweis der Kopfleiste öffnet ein <dialog> mit
// den großen Bereichsnamen und je einem Bild. Das <dialog> bringt Fokusfalle,
// Escape und die Rückgabe des Fokus selbst mit. Ohne JavaScript führt der
// Verweis zur Fußnavigation, alle Ziele bleiben erreichbar.

export const OFFEN_KLASSE = 'menue-offen';

export function init(element) {
  const schalter = element.querySelector('[data-menue-schalter]');
  const dialog = document.querySelector('[data-bildmenue]');
  if (!schalter || !dialog || typeof dialog.showModal !== 'function') return {};
  const zu = dialog.querySelector('[data-bildmenue-zu]');
  const wurzel = document.documentElement;
  const ursprung = { role: schalter.getAttribute('role') };

  const oeffne = (ereignis) => {
    ereignis.preventDefault();
    if (dialog.open) return;
    dialog.showModal();
    schalter.setAttribute('aria-expanded', 'true');
    wurzel.classList.add(OFFEN_KLASSE);
  };
  const beiTaste = (ereignis) => {
    // Der Verweis verhält sich wie ein Knopf: auch die Leertaste öffnet.
    if (ereignis.key === ' ') oeffne(ereignis);
  };
  const schliesse = () => dialog.close();
  const beiZu = () => {
    schalter.setAttribute('aria-expanded', 'false');
    wurzel.classList.remove(OFFEN_KLASSE);
    schalter.focus();
  };

  // Verlässt der Besuch die Seite über einen Verweis im Menü, legt der Browser sie so in
  // seinen Zwischenspeicher, wie sie gerade ist. Damit sie nach „Zurück“ nicht mit offenem
  // Menü wiederkommt, schließt es beim Verlassen; pageshow ist das Sicherheitsnetz.
  const beiVerlassen = () => {
    if (dialog.open) dialog.close();
  };
  const beiRueckkehr = (ereignis) => {
    if (ereignis.persisted && dialog.open) dialog.close();
  };
  const fensterHoert = typeof window.addEventListener === 'function';

  schalter.setAttribute('role', 'button');
  schalter.setAttribute('aria-haspopup', 'dialog');
  schalter.setAttribute('aria-controls', dialog.id);
  schalter.setAttribute('aria-expanded', 'false');
  schalter.addEventListener('click', oeffne);
  schalter.addEventListener('keydown', beiTaste);
  if (zu) zu.addEventListener('click', schliesse);
  dialog.addEventListener('close', beiZu);
  if (fensterHoert) {
    window.addEventListener('pagehide', beiVerlassen);
    window.addEventListener('pageshow', beiRueckkehr);
  }

  return {
    zerstoere() {
      schalter.removeEventListener('click', oeffne);
      schalter.removeEventListener('keydown', beiTaste);
      if (zu) zu.removeEventListener('click', schliesse);
      dialog.removeEventListener('close', beiZu);
      if (fensterHoert) {
        window.removeEventListener('pagehide', beiVerlassen);
        window.removeEventListener('pageshow', beiRueckkehr);
      }
      if (dialog.open) dialog.close();
      wurzel.classList.remove(OFFEN_KLASSE);
      for (const name of ['aria-haspopup', 'aria-controls', 'aria-expanded']) schalter.removeAttribute(name);
      if (ursprung.role) schalter.setAttribute('role', ursprung.role);
      else schalter.removeAttribute('role');
    },
  };
}
