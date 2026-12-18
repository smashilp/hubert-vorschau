// Nur für die statische Vorschau, nicht Teil des Themes.
//   ?folge=<pfad zu manifest.json>  andere Bildfolge (Format hubert-bildfolge/1)
//   ?claim=bild                     HTML-Claim zurücknehmen (für Folgen mit Claim im Bild)
// Läuft vor dem Theme-Modul, damit der Scrollfilm gleich das richtige Manifest liest.
//
// Verweise: Im Markup stehen die echten Adressen der Website (/unternehmen/ …).
// In dieser Vorschau liegen die Seiten unter seiten/<adresse>/, deshalb werden
// die Verweise hier umgeschrieben. Dieselbe Regel nutzt der Generator in
// scripts/seiten/adressen.mjs; im WordPress entfällt beides.
(function () {
  'use strict';

  var verweise = document.querySelectorAll('a[href^="/"]');
  for (var i = 0; i < verweise.length; i += 1) {
    var ziel = verweise[i].getAttribute('href');
    if (ziel.indexOf('//') === 0) continue;
    verweise[i].setAttribute('href', ziel === '/' ? './' : 'seiten' + ziel);
  }
})();

(function () {
  'use strict';

  // Prüfansicht (E20), wie hubert.js auf den Unterseiten: ?pruefen zeigt jede <template class="pruefnotiz"> als Kasten.
  if (new URLSearchParams(window.location.search).has('pruefen')) {
    document.documentElement.classList.add('pruefen');
    Array.prototype.forEach.call(document.querySelectorAll('template.pruefnotiz'), function (notiz) {
      var kasten = document.createElement('span');
      kasten.className = 'pruefkasten';
      kasten.setAttribute('role', 'note');
      kasten.style.cssText = 'display:block;width:fit-content;max-width:min(100%,62ch);margin:.5rem 0;padding:.5rem .75rem;border:2px dashed #14161a;background:#ffd60a;color:#14161a;font:600 .9375rem/1.4 sans-serif;text-transform:none;position:relative;z-index:5';
      var marke = document.createElement('b');
      marke.textContent = 'Prüfnotiz: ';
      kasten.appendChild(marke);
      kasten.appendChild(document.createTextNode(notiz.content.textContent.trim()));
      notiz.parentNode.insertBefore(kasten, notiz.nextSibling);
    });
  }

  var film = document.querySelector('[data-hubert-abschnitt="scrollfilm"]');
  if (!film) return;

  var parameter = new URLSearchParams(window.location.search);
  var folge = parameter.get('folge');

  if (folge) {
    var marke = film.querySelector('.film__fahrt .film__marke');
    var ziel = null;
    try {
      ziel = new URL(folge, window.location.href);
    } catch (fehler) {
      ziel = null;
    }
    // Nur Manifeste dieser Seite: fremde Hosts, data: und blob: werden nicht geladen.
    var erlaubt = ziel && (ziel.protocol === 'http:' || ziel.protocol === 'https:') && ziel.origin === window.location.origin;
    if (erlaubt) {
      film.dataset.folge = ziel.href;
      if (marke) marke.textContent = 'Bildfolge aus ?folge=' + ziel.pathname;
    } else if (marke) {
      marke.textContent = 'Platzhalter: ?folge= abgelehnt (nur Adressen dieser Seite), Standardfolge läuft';
    }
  }
  if (parameter.get('claim') === 'bild') film.dataset.claim = 'zurueck';
})();
