// Avviso «DDT già fatto» (dal 29/12).
// Prima di creare un DDT guarda quelli degli ultimi 3 giorni: se lo stesso animale dello stesso
// cliente ne ha già uno, chiede conferma. È solo un avviso: si può sempre andare avanti.
// Senza rete, o se la risposta tarda, il DDT parte come prima.
// (Il rinvio automatico della stessa pagina lo ferma invece lo scenario «App DDT - crea DDT».)
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var F = $('f');
  if (!KEY || !F) return;
  var URL_D = 'https://hook.eu1.make.com/9cfghowmxt1gx07k2gse8cw5kmhyzh7b';
  var ATTESA = 5000;

  function norm(s) {
    s = String(s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    return s.replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // «Rossi Mario» e «Mario Rossi» sono la stessa persona
  function chi(s) { return norm(s).split(' ').sort().join(' '); }
  function tel(s) { s = String(s || '').replace(/\D/g, ''); return s.length >= 8 ? s.slice(-9) : ''; }
  function id(s) { return String(s || '').replace(/-/g, ''); }
  function testo(p) {
    if (!p) return '';
    if (p.phone_number) return p.phone_number;
    return (p.title || p.rich_text || []).map(function (z) { return z.plain_text; }).join('');
  }

  function cerca(R) {
    var n = norm($('n_nome').value), c = chi($('n_cli').value), t = tel($('n_tel').value), cf = norm($('n_cf').value), p = id($('p').value);
    if (!n) return [];
    return R.map(function (r) {
      var q = r.properties || {};
      return { id: id(r.id), num: testo(q['Numero DDT']), nome: testo(q['Nome animale']), cli: testo(q['Cliente']), tel: testo(q['Telefono']), cf: testo(q['Codice fiscale']), t: r.created_time };
    }).filter(function (x) {
      if (x.id == p || norm(x.nome) != n) return false;
      return (c && chi(x.cli) == c) || (t && tel(x.tel) == t) || (cf && norm(x.cf) == cf);
    });
  }

  function leggi() {
    return new Promise(function (ok) {
      var fine = false, via = function (v) { if (!fine) { fine = true; ok(v); } };
      setTimeout(function () { via([]); }, ATTESA);
      try {
        fetch(URL_D + '?k=' + encodeURIComponent(KEY) + '&a=od', { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r.json();
        }).then(function (j) { via(j.results || []); }).catch(function () { via([]); });
      } catch (e) { via([]); }
    });
  }

  F.addEventListener('submit', function (ev) {
    if (ev.defaultPrevented) return;
    ev.preventDefault();
    $('go').disabled = true;
    leggi().then(function (R) {
      var D = [];
      try { D = cerca(R); } catch (e) {}
      if (D.length) {
        var x = D[0];
        if (!confirm('⚠️ ' + x.nome + ' – ' + x.cli + ' ha già il DDT n. ' + x.num + ', fatto negli ultimi giorni.\n\nVuoi crearne davvero un altro?')) {
          $('go').disabled = false;
          $('go').textContent = 'Crea DDT';
          $('err').textContent = 'DDT non creato: c’è già il n. ' + x.num + '. Per correggerlo usa ✏️ Completa / modifica DDT.';
          return;
        }
      }
      F.submit();
    });
  });
})();
