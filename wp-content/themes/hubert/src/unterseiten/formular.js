// Kontaktformular in der statischen Vorschau: Es prüft die Pflichtfelder wie
// später, sendet aber nichts. Im WordPress übernimmt das Formular-Plugin den Versand.

export const VORSCHAU_BEREIT = 'Vorschau: Die Pflichtfelder werden wie später geprüft, gesendet wird nichts.';
export const VORSCHAU_MELDUNG = 'Vorschau: Die Nachricht wurde nicht gesendet. Im fertigen WordPress geht sie an Joseph Hubert.';

export function init(element) {
  const knopf = element.querySelector('[data-formular-senden]');
  const status = element.querySelector('[data-formular-status]');
  if (!knopf || !status) return {};
  const ausgang = { text: status.textContent, gesperrt: knopf.disabled };

  const beiSenden = (ereignis) => {
    ereignis.preventDefault();
    status.textContent = VORSCHAU_MELDUNG;
    status.classList.add('formular__status--neu');
  };

  knopf.disabled = false;
  status.textContent = VORSCHAU_BEREIT;
  element.addEventListener('submit', beiSenden);

  return {
    zerstoere() {
      element.removeEventListener('submit', beiSenden);
      knopf.disabled = ausgang.gesperrt;
      status.textContent = ausgang.text;
      status.classList.remove('formular__status--neu');
    },
  };
}
