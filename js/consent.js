/* ═══════════════════════════════════════════
   NUMEN — Consentimiento de cookies
   - Nada de analítica ni contenido externo se carga antes de aceptar.
   - "Aceptar" y "Rechazar" tienen el mismo peso visual.
   - La decisión se guarda 12 meses y se puede cambiar desde el pie de página.
═══════════════════════════════════════════ */
(function () {
  var KEY = 'numen_consent_v1';
  var GA_ID = 'G-9DQ3HTP6N4';
  var MAX_AGE = 365 * 24 * 3600 * 1000;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && typeof v.ts === 'number' && Date.now() - v.ts < MAX_AGE) return v;
    } catch (e) {}
    return null;
  }
  function write(c) {
    c.ts = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }

  /* ── Analítica (Google Analytics 4) ── */
  function loadAnalytics() {
    if (window.__numenGA) return;
    window.__numenGA = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
  }
  function clearAnalyticsCookies() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid' || n.indexOf('_gat') === 0) {
        var host = location.hostname.split('.');
        var domains = [location.hostname, '.' + location.hostname];
        if (host.length > 2) domains.push('.' + host.slice(-2).join('.'));
        domains.forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
        });
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  /* ── Contenido externo (Google Maps) ── */
  function toggleEmbeds(on) {
    document.querySelectorAll('iframe[data-consent-src]').forEach(function (f) {
      if (on) { if (!f.src) f.src = f.getAttribute('data-consent-src'); f.hidden = false; }
      else { f.removeAttribute('src'); f.hidden = true; }
    });
    document.querySelectorAll('.consent-placeholder').forEach(function (p) { p.hidden = on; });
  }

  function apply(c) {
    if (c.analytics) loadAnalytics(); else clearAnalyticsCookies();
    toggleEmbeds(!!c.external);
  }

  /* ── Interfaz ── */
  var root, banner, panel;

  function build() {
    root = document.createElement('div');
    root.className = 'cc';
    root.hidden = true;
    root.innerHTML =
      '<div class="cc__box" role="dialog" aria-modal="false" aria-labelledby="cc-title" tabindex="-1">' +
        '<div class="cc__main">' +
          '<h2 class="cc__title" id="cc-title">Tu privacidad</h2>' +
          '<p class="cc__text">Usamos cookies propias y de terceros para que la web funcione y, si nos lo permites, para medir cómo se usa y mostrar mapas y publicaciones de Instagram. ' +
          'Puedes aceptarlas, rechazarlas o elegir cuáles. Más información en la <a href="cookies.html">Política de Cookies</a>.</p>' +
          '<div class="cc__actions">' +
            '<button type="button" class="cc__btn" data-cc="reject">Rechazar</button>' +
            '<button type="button" class="cc__btn" data-cc="accept">Aceptar todas</button>' +
          '</div>' +
          '<button type="button" class="cc__link" data-cc="config">Configurar</button>' +
        '</div>' +
        '<div class="cc__panel" hidden>' +
          '<h2 class="cc__title">Configurar cookies</h2>' +
          '<label class="cc__row"><span><strong>Necesarias</strong><em>Imprescindibles para recordar tu decisión. Siempre activas.</em></span><input type="checkbox" checked disabled></label>' +
          '<label class="cc__row"><span><strong>Analítica</strong><em>Google Analytics: nos ayuda a saber qué páginas se visitan. Datos agregados.</em></span><input type="checkbox" id="cc-an"></label>' +
          '<label class="cc__row"><span><strong>Contenido externo</strong><em>Mapa de Google Maps (contacto) y publicaciones de Instagram (inicio).</em></span><input type="checkbox" id="cc-ex"></label>' +
          '<div class="cc__actions">' +
            '<button type="button" class="cc__btn" data-cc="save">Guardar selección</button>' +
            '<button type="button" class="cc__btn" data-cc="back">Volver</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    banner = root.querySelector('.cc__main');
    panel = root.querySelector('.cc__panel');

    root.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-cc');
      if (!a) return;
      if (a === 'accept') decide({ analytics: true, external: true });
      else if (a === 'reject') decide({ analytics: false, external: false });
      else if (a === 'config') { banner.hidden = true; panel.hidden = false; }
      else if (a === 'back') { panel.hidden = true; banner.hidden = false; }
      else if (a === 'save') decide({ analytics: root.querySelector('#cc-an').checked, external: root.querySelector('#cc-ex').checked });
    });
  }

  function decide(c) { write(c); apply(c); root.hidden = true; }

  function open() {
    if (!root) build();
    var c = read() || { analytics: false, external: false };
    root.querySelector('#cc-an').checked = !!c.analytics;
    root.querySelector('#cc-ex').checked = !!c.external;
    banner.hidden = false; panel.hidden = true;
    root.hidden = false;
    root.querySelector('.cc__box').focus({ preventScroll: true });
  }
  window.numenConsent = { open: open };

  function init() {
    var c = read();
    if (c) apply(c); else { toggleEmbeds(false); open(); }
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (t) { e.preventDefault(); open(); }
      var m = e.target.closest && e.target.closest('[data-consent-accept-external]');
      if (m) {
        e.preventDefault();
        var cur = read() || { analytics: false, external: false };
        cur.external = true; write(cur); apply(cur);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
