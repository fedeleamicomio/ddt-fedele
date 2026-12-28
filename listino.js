// Listino delle cliniche e dei collaboratori (dal 28/12).
// Quando il cliente del DDT è una scheda «Veterinario / Ente» con un listino in Notion,
// propone cremazione e urna concordate. Le cifre proposte si possono sempre cambiare.
// I prezzi arrivano dalla rotta l=1 della Consegna collaboratore (8539317) e restano
// nel telefono per 6 ore. Senza rete o senza listino l'app si comporta come prima.
(function () {
  var $ = function (i) { return document.getElementById(i); };
  if (!KEY || !$('n_imp') || !$('n_us')) return;
  var URL_L = 'https://hook.eu1.make.com/oxg99ga7ogduboq9jebfxxldlvd541u5';
  var TTL = 21600000;
  var CID = '', LST = [], LU = '', seq = 0;       // cliente, righe del listino, listino urne
  var lastImp = null, lastPu = null, lastG = false, incl = false; // ultime cifre proposte; urna già compresa nella cremazione

  var H = document.createElement('div');
  H.id = 'lsh';
  H.style.cssText = 'display:none;margin-top:10px;padding:10px 12px;border:1px solid #8aa67a;border-radius:12px;background:#eff5ea;font-size:14px;line-height:1.4;white-space:pre-line';
  var TT0 = $('tt');
  TT0.parentNode.insertBefore(H, TT0);

  // freezer con due prezzi (solo svuotamento / insieme a una singola): si sceglie con un tocco
  var FZ = '';
  var B = document.createElement('div');
  B.id = 'lsb';
  B.style.cssText = 'display:none;gap:8px;margin-top:8px';
  [['solo', 'Solo svuotamento'], ['sing', 'Insieme a una singola']].forEach(function (x) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sec'; b.setAttribute('data-fz', x[0]); b.setAttribute('data-t', x[1]);
    b.style.cssText = 'flex:1;width:auto;margin:0;padding:10px 6px';
    b.onclick = function () {
      FZ = x[0];
      // toccare un pulsante è una scelta esplicita: sostituisce la cifra già scritta
      // (se il prezzo non è concordato, quella scritta a mano resta)
      var d = due();
      if (d && d[FZ].pr !== null) lastImp = $('n_imp').value.trim();
      apply();
    };
    B.appendChild(b);
  });
  TT0.parentNode.insertBefore(B, TT0);
  function isFz() { return $('n_nome').value.trim().toLowerCase() == 'freezer'; }
  // le due righe del freezer: una a zero e una a pagamento (o senza prezzo concordato); altrimenti null
  function due() {
    var R = LST.filter(function (r) { return r.sv == 'Svuotamento freezer'; });
    if (R.length != 2) return null;
    var z = R.filter(function (r) { return r.pr === 0; }), p = R.filter(function (r) { return r.pr !== 0; });
    return (z.length == 1 && p.length == 1) ? { solo: p[0], sing: z[0] } : null;
  }
  function buttons(on) {
    var d = on && isFz() && sv() ? due() : null;
    B.style.display = d ? 'flex' : 'none';
    if (!d) return;
    [].slice.call(B.children).forEach(function (b) {
      var k = b.getAttribute('data-fz'), sel = k == FZ;
      b.textContent = (sel ? '✓ ' : '') + b.getAttribute('data-t') + ' – ' + (d[k].pr === null ? 'prezzo a mano' : d[k].pr ? eu(d[k].pr) : 'gratis');
      b.setAttribute('aria-pressed', sel ? 'true' : 'false');
      b.style.outline = sel ? '2px solid #5c7a4b' : 'none';
    });
  }

  function r2x(v) { return Math.round(v * 100) / 100; }
  function eu(v) { return '€ ' + r2x(v).toFixed(2).replace('.', ','); }
  function n0(v) { v = String(v == null ? '' : v).replace(',', '.').trim(); return (v !== '' && !isNaN(v)) ? Number(v) : null; }
  function flat(s) { return String(s || '').toLowerCase().replace(/\s/g, ''); }
  function ghost() { return $('n_g').checked; }
  function sv() { return rv('sv'); }
  function np(s) { return String(s || '').replace(/\+/g, ''); }
  // prezzo dell'urna già concordato e scritto nella pratica: non si tocca
  function fixed() { var o = P.options[P.selectedIndex]; return !!(o && o.getAttribute('data-pua')); }

  // ---------- prezzo delle urne ----------
  // rivenditore e Cavour 15 sono IVA esclusa: l'app lavora sempre con il prezzo finale
  window.urnPr = function (o) {
    if (!o) return '';
    var pub = o.getAttribute('data-pr') || '', p = '';
    if (LU == 'Cavour 15') p = o.getAttribute('data-pc') || '';
    if (LU && p === '') p = o.getAttribute('data-pv') || '';
    return p === '' ? pub : String(r2x(Number(p) * (ghost() ? 1 : 1.22)));
  };
  up = function () {
    if (!(US.selectedIndex > 0)) return '';
    return incl ? '0' : window.urnPr(US.options[US.selectedIndex]);
  };
  function labels() {
    [].slice.call(US.options).forEach(function (o) {
      if (!o.value) return;
      var p = window.urnPr(o), t = o.getAttribute('data-n') + (p !== '' ? ' – € ' + p.replace('.', ',') : '');
      if (o.textContent != t) o.textContent = t;
    });
  }
  function urna() {
    var want = up(), cur = $('n_pu').value, o = US.options[US.selectedIndex];
    var pub = (o && o.getAttribute('data-pr')) || '';
    if (US.selectedIndex > 0 && (cur === '' || cur === want || cur === lastPu || (lastPu === null && !fixed() && (LU || incl) && cur === pub))) {
      if (cur !== want) $('n_pu').value = want;
      lastPu = want;
    }
  }

  // ---------- prezzo della cremazione ----------
  function rows(s) { return LST.filter(function (r) { return r.sv == s && r.pr !== null; }); }
  function pick(s, kg, un) {
    var R = rows(s); if (!R.length) return null;
    var W = R.filter(function (r) { return r.da !== null || r.a !== null; });
    if (!W.length) return R.length == 1 ? R[0] : { many: R };
    if (kg === null) return 'kg';
    W.sort(function (a, b) { return (a.da || 0) - (b.da || 0); });
    var f = W.filter(function (r) { return (r.da || 0) <= kg; }), da = (f.length ? f[f.length - 1] : W[0]).da || 0;
    var S = W.filter(function (r) { return (r.da || 0) == da; });
    if (S.length == 1) return S[0];
    // stesso peso, prezzo diverso secondo l'urna (Alto Vergante): l'urna è già compresa
    if (!un) return 'urna';
    var m = S.filter(function (r) { return r.ur && flat(un).indexOf(flat(r.ur)) > -1; })[0];
    if (!m) return 'manca';
    return { sv: m.sv, pr: m.pr, un: m.un, det: m.det, ur: m.ur, nt: m.nt, fa: m.fa, incl: true };
  }
  // → { net, txt } oppure { msg }
  function calc() {
    var s = sv(), kg = n0($('n_peso').value), fz = isFz(), d2 = fz ? due() : null;
    if (!s) return { msg: 'Scegli il servizio per vedere il prezzo.' };
    var un1 = US.selectedIndex > 0 ? US.options[US.selectedIndex].getAttribute('data-n') || '' : '';
    if (d2 && !FZ) return { msg: 'Tocca qui sotto: è solo uno svuotamento o c’è anche una singola?' };
    if (d2 && d2[FZ].pr === null) return { msg: 'Senza singola il prezzo non è concordato: scrivilo a mano.' };
    var r = d2 ? d2[FZ] : pick(fz ? 'Svuotamento freezer' : (s == 'Insieme' ? 'Cremazione collettiva' : 'Cremazione singola'), kg, un1);
    if (!r) return { msg: (fz ? 'Lo svuotamento freezer' : (s == 'Insieme' ? 'La collettiva' : 'La singola')) + ' non è nel listino: scrivi il prezzo a mano.' };
    if (r === 'kg') return { msg: 'Scrivi il peso presunto: il prezzo dipende dalla fascia.' };
    if (r === 'urna') return { msg: 'Scegli l’urna: in questo listino è compresa nel prezzo.' };
    if (r === 'manca') return { msg: 'Questa urna non è nel listino della clinica: scrivi il prezzo a mano.' };
    if (r.many) return { msg: 'Scegli il prezzo giusto e scrivilo a mano:\n' + r.many.map(function (x) { return '• ' + eu(x.pr) + ' – ' + (x.nt || x.vo); }).join('\n') };
    if (r.un == 'al mese') return { msg: 'Canone di ' + eu(r.pr) + ' al mese: non scrivere un prezzo su questo DDT.' };
    var b = r.pr, d = [];
    if (r.un == 'al kg' || r.un == 'fisso + al kg') {
      if (kg === null) return { msg: 'Scrivi il peso: il listino è al kg.' };
      if (r.un == 'al kg') { b = r.pr * kg; d.push(eu(r.pr) + ' al kg × ' + String(kg).replace('.', ',')); }
      else {
        var m = /([0-9]+(?:[.,][0-9]+)?) al kg/.exec(r.nt), pk = m ? Number(m[1].replace(',', '.')) : 1;
        b = r.pr + pk * kg; d.push(eu(r.pr) + ' + ' + eu(pk) + ' al kg × ' + String(kg).replace('.', ','));
      }
    } else d.push((r.fa ? 'fascia ' + r.fa + ': ' : '') + eu(r.pr) + (r.incl ? ' (urna ' + r.ur + ' compresa)' : ''));
    if (r.det) { b -= r.det; d.push('− ' + eu(r.det)); }
    if (!fz && s == 'Per sempre') { var x1 = rows('Assistere alla cremazione')[0]; if (x1 && x1.pr) { b += x1.pr; d.push('+ assistere ' + eu(x1.pr)); } }
    if (!fz && s == 'Con Te' && $('n_vd') && $('n_vd').checked) { var x2 = rows('Video')[0]; if (x2 && x2.pr) { b += x2.pr; d.push('+ video ' + eu(x2.pr)); } }
    return { net: r2x(b), txt: d.join(' '), incl: !!r.incl };
  }
  // costi di ritiro o trasporto: solo un promemoria, li decide l'operatore
  function extra() {
    if ($('tp').value != 'rit') return '';
    var lr = rv('lr'), R = rows('Trasporto').concat((lr == 'dom' || lr == 'alt') ? rows('Ritiro salma') : []).filter(function (r) { return r.pr > 0; });
    if (!R.length) return '';
    return '\nDa aggiungere a mano, se serve: ' + R.map(function (r) { return (r.sv == 'Trasporto' ? 'trasporto ' : 'ritiro ') + eu(r.pr) + (r.nt ? ' (' + r.nt.toLowerCase() + ')' : ''); }).join('; ') + '.';
  }

  function sconto(on) {
    [].slice.call(document.querySelectorAll('input[name=sc]')).forEach(function (r) { r.disabled = on && r.value != '0'; });
    if (on) { rs('sc', '0'); $('sc_ok').checked = false; }
  }

  function apply() {
    // chi ha concordato solo il freezer (Conti) per il resto segue listino privati e sconto
    var part = LST.length > 0 && LST.every(function (r) { return r.sv == 'Svuotamento freezer'; });
    var on = LST.length > 0 && (!part || isFz());
    if (!isFz()) FZ = '';
    buttons(on);
    if (!on && part) {
      if (H.style.display == 'block') { H.style.display = 'none'; H.textContent = ''; }
      if (document.querySelector('input[name=sc]:disabled')) { sconto(false); rs('sc', ''); }
      if (lastImp !== null && $('n_imp').value.trim() === lastImp) $('n_imp').value = '';
      lastImp = null;
    }
    if (!on) { incl = false; if (LU || lastPu !== null) { labels(); urna(); } else labels(); upd(); return; }
    var c = calc(), was = incl;
    incl = !!c.incl;
    labels();
    if (was != incl && lastPu === null && !fixed()) lastPu = $('n_pu').value;
    urna();
    var im = $('n_imp'), cur = im.value.trim(), t = '📋 ';
    if (c.msg) {
      // la cifra proposta prima non vale più
      if (lastImp !== null && cur === lastImp) im.value = '';
      lastImp = null;
      t += c.msg;
    } else {
      var g = ghost(), want = String(c.net).replace('.', ',') + (g ? '' : '+');
      // 999 è il segnaposto usato finora quando il prezzo non si sapeva
      // passando a Ghost (o tornando indietro) l'app toglie il «+»: la cifra proposta va rifatta
      var mine = lastImp !== null && (cur === lastImp || (g !== lastG && np(cur) === np(lastImp)));
      lastG = g;
      if (cur === '' || mine || (lastImp === null && /^999\+?$/.test(cur))) { im.value = want; lastImp = want; }
      t += 'Listino: ' + c.txt + ' = ' + eu(c.net) + (g ? ' (Ghost, senza IVA)' : ' + IVA = ' + eu(c.net * 1.22));
      if (im.value.trim() !== want) t += '\nNel DDT resta il prezzo già scritto.';
    }
    t += extra() + '\nSconto al veterinario: non si applica, il listino lo sostituisce.';
    H.textContent = t;
    H.style.display = 'block';
    sconto(true);
    upd();
  }

  // ---------- lettura del listino ----------
  function parse(j) {
    return (j.results || []).map(function (x) {
      var p = x.properties || {};
      function n(k) { return (p[k] && typeof p[k].number == 'number') ? p[k].number : null; }
      function s(k) { return (p[k] && p[k].select) ? p[k].select.name : ''; }
      function t(k) { return ((p[k] && (p[k].rich_text || p[k].title)) || []).map(function (y) { return y.plain_text; }).join(''); }
      var ro = p['Listino urne'] && p['Listino urne'].rollup && p['Listino urne'].rollup.array || [];
      return {
        sv: s('Servizio'), da: n('Peso da (kg)'), a: n('Peso a (kg)'), pr: n('Prezzo'), un: s('Unità'),
        det: n('Detrazione singola €') || 0, ur: t('Urna'), nt: t('Note'), fa: t('Fascia di peso'), vo: t('Voce'),
        lu: (ro[0] && ro[0].select) ? ro[0].select.name : ''
      };
    });
  }
  function use(L) { LST = L; LU = L.length ? L[0].lu : ''; apply(); if (L.length) document.body.dispatchEvent(new Event('change', { bubbles: true })); }
  function reset() {
    seq++; CID = ''; LST = []; LU = ''; incl = false; lastImp = null; lastPu = null; FZ = '';
    B.style.display = 'none';
    H.style.display = 'none'; H.textContent = ''; sconto(false); labels();
  }
  function load(cid) {
    var my = ++seq, k = 'lst2_' + cid, c = null;
    CID = cid;
    try { c = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
    if (c && Date.now() - c.t < TTL) { use(c.L); return; }
    H.style.display = 'block'; H.textContent = '📋 Cerco il listino della clinica…';
    fetch(URL_L + '?k=' + encodeURIComponent(KEY) + '&l=1&cid=' + encodeURIComponent(cid)).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      if (my !== seq) return;
      if (!j.results) throw new Error('risposta');
      var L = parse(j);
      try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), L: L })); } catch (e) {}
      if (!L.length) H.style.display = 'none';
      use(L);
    }).catch(function () {
      if (my !== seq) return;
      if (c && c.L.length) { use(c.L); H.textContent += '\n⚠️ Rete assente: listino salvato in precedenza.'; }
      else { H.style.display = 'block'; H.textContent = '⚠️ Listino non caricato: scrivi i prezzi a mano.'; }
    });
  }
  function check() {
    var cid = document.body.classList.contains('vet') ? $('cid').value : '';
    if (cid !== CID) {
      var li = lastImp, lp = lastPu;
      reset();
      // il cliente è cambiato: via le cifre proposte per quello di prima
      if (li !== null && $('n_imp').value.trim() === li) $('n_imp').value = '';
      if (lp !== null && $('n_pu').value === lp) $('n_pu').value = up();
      upd();
      if (cid) load(cid);
      return;
    }
    if (LST.length) apply();
  }

  // cambio di pratica: si azzera tutto prima che l'app riempia i campi nuovi
  document.addEventListener('change', function (e) { if (e.target === P) reset(); }, true);
  document.addEventListener('change', function () { setTimeout(check, 0); });
  // in fase di cattura: il pulsante del cliente sparisce appena toccato
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#cr,#cs,#fzb')) setTimeout(check, 0); }, true);
  document.addEventListener('input', function (e) {
    var i = e.target && e.target.id;
    if (i == 'n_peso' || i == 'n_nome') setTimeout(check, 0);
  });
  try { new MutationObserver(function () { labels(); if (LST.length) setTimeout(check, 0); }).observe(US, { childList: true }); } catch (e) {}

  // con il listino il prezzo dell'urna si scrive sempre nella pratica: resta quello firmato
  // (e per i Ghost, che non hanno scheda collegata, è l'unico modo per averlo in Notion)
  $('f').addEventListener('submit', function (ev) {
    if (ev.defaultPrevented || !LST.length || !(LU || incl)) return;
    var s = sv(), pu = n0($('n_pu').value);
    if (!(s == 'Con Te' || s == 'Per sempre') || !US.value || pu === null) return;
    try {
      var nb = JSON.parse($('nb').value);
      nb.properties['Prezzo urna applicato'] = { number: pu };
      $('nb').value = JSON.stringify(nb);
    } catch (x) {}
  });
})();
