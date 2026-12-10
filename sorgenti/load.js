// Elenco delle pratiche senza DDT, letto da Make (rotta j=1) a blocchi di 100.
// Resta nel telefono per 90 secondi: ricaricare la pagina subito dopo non consuma crediti.
(function () {
  if (!KEY || typeof window.buildList != 'function') return;
  var CK = 'ddtElenco', TTL = 90000, booted = false, busy = false;
  var ST = document.getElementById('pst'), BT = document.getElementById('pref'), P = document.getElementById('p');

  function show(D, when) {
    document.getElementById('dp').textContent = JSON.stringify(D);
    window.buildList(D);
    if (!booted) { booted = true; if (typeof window.__ddaBoot == 'function') window.__ddaBoot(); }
    else if (typeof window.__ddaS == 'function') window.__ddaS();
    var n = (D.results || []).length, t = new Date(when);
    ST.textContent = n + (n == 1 ? ' pratica' : ' pratiche') + ' senza DDT · aggiornato alle ' +
      ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
  }

  function page(cur, acc) {
    var u = HOOK + '?k=' + encodeURIComponent(KEY) + '&j=1' + (cur ? '&c=' + encodeURIComponent(cur) : '');
    return fetch(u, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      acc = acc.concat(j.results || []);
      if (j.has_more && j.next_cursor && acc.length < 1000) return page(j.next_cursor, acc);
      return acc;
    });
  }

  function load(force) {
    if (busy) return;
    if (!force) {
      try {
        var c = JSON.parse(sessionStorage.getItem(CK) || 'null');
        if (c && c.k == KEY && Date.now() - c.t < TTL) { show(c.D, c.t); return; }
      } catch (e) {}
    }
    busy = true; BT.disabled = true; ST.textContent = 'Carico le pratiche…';
    page('', []).then(function (R) {
      var D = { results: R }, t = Date.now();
      try { sessionStorage.setItem(CK, JSON.stringify({ k: KEY, t: t, D: D })); } catch (e) {}
      show(D, t);
    }).catch(function () {
      ST.textContent = '⚠️ Elenco non caricato: controlla la rete e tocca «Aggiorna elenco pratiche».';
      if (!booted) { booted = true; if (typeof window.__ddaBoot == 'function') window.__ddaBoot(); }
    }).then(function () { busy = false; BT.disabled = false; });
  }

  BT.onclick = function () {
    if (P.value && !confirm('Ricaricando l’elenco perdi i dati già scritti per questa pratica. Continuo?')) return;
    if (P.value) { P.value = ''; P.onchange(); }
    load(true);
  };
  load(false);
})();
