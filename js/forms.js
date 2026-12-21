/* ═══════════════════════════════════════════
   NUMEN — Formularios seguros
   - Límites de longitud y formato en todos los campos.
   - Trampa anti-spam (campo oculto _gotcha) y tiempo mínimo de rellenado.
   - Envío sin salir de la página, con el botón bloqueado mientras se envía
     para evitar envíos dobles.
   - Solo se envía a Formspree; cualquier otro destino se ignora.
═══════════════════════════════════════════ */
(function () {
  var ENDPOINT = 'https://formspree.io/f/';
  var MIN_MS = 3000;          // un humano tarda más de 3 s en rellenar un formulario
  var COOLDOWN_MS = 30000;    // evita reenvíos seguidos del mismo formulario
  var LIMITS = { text: 80, email: 120, tel: 20, textarea: 1000 };
  var start = Date.now();

  function status(form) {
    var s = form.querySelector('.form-status');
    if (!s) {
      s = document.createElement('p');
      s.className = 'form-status';
      s.setAttribute('role', 'status');
      s.setAttribute('aria-live', 'polite');
      form.appendChild(s);
    }
    return s;
  }
  function say(form, msg, ok) {
    var s = status(form);
    s.textContent = msg;
    s.classList.toggle('form-status--ok', !!ok);
    s.classList.toggle('form-status--err', !ok);
  }

  function harden(form) {
    form.setAttribute('autocomplete', form.getAttribute('autocomplete') || 'on');
    form.querySelectorAll('input, textarea').forEach(function (el) {
      var t = el.tagName === 'TEXTAREA' ? 'textarea' : (el.getAttribute('type') || 'text');
      if (LIMITS[t] && !el.hasAttribute('maxlength')) el.setAttribute('maxlength', LIMITS[t]);
      if (t === 'tel' && !el.hasAttribute('pattern')) {
        el.setAttribute('pattern', '[0-9+()\\s.\\-]{9,20}');
        el.setAttribute('inputmode', 'tel');
        if (!el.title) el.title = 'Escribe un teléfono válido (solo números)';
      }
      if (t === 'email') el.setAttribute('spellcheck', 'false');
    });
    var tipo = form.querySelector('input[name="tipo"]');
    if (tipo && !form.querySelector('input[name="_subject"]')) {
      var subj = document.createElement('input');
      subj.type = 'hidden'; subj.name = '_subject';
      subj.value = 'Web Numen · ' + tipo.value;
      form.appendChild(subj);
    }
  }

  function onSubmit(e) {
    var form = e.target;
    var action = form.getAttribute('action') || '';
    if (action.indexOf(ENDPOINT) !== 0) return;
    e.preventDefault();

    var hp = form.querySelector('input[name="_gotcha"]');
    if (hp && hp.value) { form.reset(); say(form, 'Gracias, hemos recibido tu mensaje.', true); return; }
    if (Date.now() - start < MIN_MS) { say(form, 'Un segundo... revisa los datos y vuelve a enviarlo.', false); return; }
    var last = Number(form.getAttribute('data-sent') || 0);
    if (last && Date.now() - last < COOLDOWN_MS) { say(form, 'Ya lo hemos recibido. Si quieres añadir algo, espera unos segundos.', true); return; }
    if (!form.checkValidity()) { form.reportValidity(); return; }

    var data = new FormData(form);
    data.forEach(function (v, k) { if (typeof v === 'string') data.set(k, v.trim()); });

    var btn = form.querySelector('[type="submit"]');
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
    say(form, 'Enviando…', true);

    fetch(action, { method: 'POST', body: data, headers: { 'Accept': 'application/json' }, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        form.setAttribute('data-sent', String(Date.now()));
        say(form, '¡Gracias! Lo hemos recibido y te responderemos muy pronto.', true);
      })
      .catch(function () {
        say(form, 'No se ha podido enviar. Prueba de nuevo o escríbenos por WhatsApp al 746 062 783.', false);
      })
      .then(function () { if (btn) { btn.disabled = false; btn.textContent = label; } });
  }

  document.querySelectorAll('form').forEach(harden);
  document.addEventListener('submit', onSubmit);

  /* Botones de bono: preseleccionan el bono en el formulario de Regala */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-bono]');
    if (!a) return;
    var sel = document.querySelector('select[name="bono"]');
    if (!sel) return;
    var v = a.getAttribute('data-bono');
    for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === v) sel.selectedIndex = i;
  });
})();
