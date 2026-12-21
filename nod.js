// Ritiro da una struttura veterinaria senza i dati del proprietario (dal 21/12).
// La clinica firma e riceve solo la pagina 1; la scheda servizio (pagina 2) resta
// «da completare» e si completa dopo da ✏️ Completa / modifica DDT.
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var AEQ = $('a_eq'), F = $('f');
  if (!AEQ || !F) return;

  var W = document.createElement('div');
  W.id = 'nodw';
  W.style.cssText = 'display:none;margin-top:10px;padding:10px 12px;border:1px solid #c9a227;border-radius:12px;background:#fbf6e6';
  W.innerHTML = "<label class='chk' style='margin:0'><input type='checkbox' id='n_nod'>👤 Dati del proprietario non ancora disponibili</label>" +
    "<div class='cm' id='nodh'>Il DDT si fa lo stesso: numero, specie, colli e peso stimato, firma della struttura. " +
    "Alla struttura va solo il documento di trasporto. I dati del proprietario li inserisci dopo da ✏️ Completa / modifica DDT.</div>";
  AEQ.parentNode.parentNode.insertBefore(W, AEQ.parentNode);

  function lr() { var r = document.querySelector('input[name=lr]:checked'); return r ? r.value : ''; }
  function vis() { return $('tp').value == 'rit' && lr() == 'vet'; }
  window.NOD = function () { return vis() && $('n_nod').checked; };

  function sync() {
    var on = vis();
    W.style.display = on ? 'block' : 'none';
    if (!on) $('n_nod').checked = false;
    if (window.NOD()) {
      AEQ.checked = false; // firma la struttura, non il proprietario
      AEQ.disabled = true;
    } else {
      AEQ.disabled = false;
    }
  }
  $('n_nod').addEventListener('change', function () { sync(); if (typeof upd == 'function') upd(); });
  document.addEventListener('change', function (e) { if (e.target && e.target.id != 'n_nod') setTimeout(sync, 0); });
  $('p').addEventListener('change', function () { $('n_nod').checked = false; setTimeout(sync, 0); });

  F.addEventListener('submit', function (ev) {
    if (ev.defaultPrevented || !window.NOD()) return;
    try {
      var nb = JSON.parse($('nb').value), Q = nb.properties;
      var o = $('p').options[$('p').selectedIndex], old = o ? (o.getAttribute('data-note') || '') : '';
      var d = String($('d').value || '').split('-').reverse().slice(0, 2).join('/');
      var who = String($('n_cli').value || '').trim();
      var line = '👤 Dati del proprietario da completare (animale affidato da ' + who + ' il ' + d + ').';
      if (Q['Note ritiro'] && Q['Note ritiro'].rich_text) old = Q['Note ritiro'].rich_text.map(function (z) { return z.text.content; }).join('');
      Q['Note ritiro'] = { rich_text: [{ text: { content: (line + (old ? '\n' + old : '')).slice(0, 1990) } }] };
      Q['Dati proprietario da completare'] = { checkbox: true };
      Q['Firma cliente ottenuta'] = { checkbox: false };
      $('nb').value = JSON.stringify(nb);
      var J = JSON.parse($('pj').value);
      J.nod = 1; J.fp = 0;
      $('pj').value = JSON.stringify(J);
      $('fm').value = '1';
    } catch (x) {}
  });
  sync();
  try { var ML = $('modl'); if (ML) ML.href = 'modifica/?k=' + encodeURIComponent(KEY) + (localStorage.getItem('op') ? '&op=' + localStorage.getItem('op') : ''); } catch (e) {}
})();
