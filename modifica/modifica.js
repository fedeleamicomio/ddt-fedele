// ✏️ Completa / modifica DDT (dal 21/12)
// Elenco: DDT con numero, non ancora pesati al tempio (rotta a=ml di Documenti di viaggio 8569597).
// Salvataggio: rotta a=ms (aggiorna pratica e scheda cliente, rifiuta se già pesata),
// poi la scheda servizio (pag. 2) si rifà con pdf.js e va su Drive con Salva PDF 8471822 (agg=1).
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var HDV = 'https://hook.eu1.make.com/9cfghowmxt1gx07k2gse8cw5kmhyzh7b';   // Documenti di viaggio
  var HDDT = 'https://hook.eu1.make.com/gk4mo6pnv5xwmbv5q35ag8q5g1m8dt3b';  // App DDT (listino urne)
  var HCLI = 'https://hook.eu1.make.com/6igl2kploodc2e7cvb4fm2pkopqk5ek4';  // Cerca cliente
  var HPDF = 'https://hook.eu1.make.com/90m6ou0vmw642sv0rheiqypgt374i96e';  // Salva PDF
  var HCAL = 'https://hook.eu1.make.com/2cjo5581o1llion3u1a3i75rgz64gnj8';  // Calendario
  var HLOGO = 'https://hook.eu1.make.com/nuwnagnolf67xbaxri15bxnamm7str7y';

  var KEY = (function () {
    var k = '';
    try { k = new URLSearchParams(location.search).get('k') || ''; } catch (e) {}
    try { if (k) localStorage.setItem('fk', k); else k = localStorage.getItem('fk') || ''; } catch (e) {}
    return k;
  })();
  var OP = '';
  try { OP = new URLSearchParams(location.search).get('op') || localStorage.getItem('op') || ''; } catch (e) {}
  var ONLYMINE = false;
  try { ONLYMINE = localStorage.getItem('mdMine') == '1'; } catch (e) {}

  if (!KEY) {
    $('lista').innerHTML = "<p>Questo link non è completo.</p><p>Apri la pagina dal <a href='https://fedeleamicomio.com/menu-operatori/'>Menu operatori</a>.</p>";
    return;
  }

  // ---------- lettura delle proprietà Notion ----------
  function pr(r, n) { return (r.properties && r.properties[n]) || null; }
  function tx(r, n) {
    var x = pr(r, n); if (!x) return '';
    var a = x.title || x.rich_text; if (a) return a.map(function (z) { return z.plain_text; }).join('');
    if (x.email) return x.email; if (x.phone_number) return x.phone_number;
    return '';
  }
  function nm(r, n) { var x = pr(r, n); return (x && typeof x.number == 'number') ? x.number : null; }
  function sl(r, n) { var x = pr(r, n); return (x && x.select) ? x.select.name : ''; }
  function st(r, n) { var x = pr(r, n); return (x && x.status) ? x.status.name : ''; }
  function cb(r, n) { var x = pr(r, n); return !!(x && x.checkbox); }
  function dt(r, n) { var x = pr(r, n); return (x && x.date) ? x.date.start : ''; }
  function rl(r, n) { var x = pr(r, n); return (x && x.relation && x.relation.length) ? x.relation[0].id : ''; }
  function ru(r, n) {
    var x = pr(r, n); if (!x || !x.rollup) return '';
    var a = x.rollup.array || []; if (!a.length) return '';
    var y = a[0];
    if (y.rich_text || y.title) return (y.rich_text || y.title).map(function (z) { return z.plain_text; }).join('');
    if (y.select) return y.select.name;
    if (typeof y.number == 'number') return String(y.number);
    return '';
  }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function z2(n) { return ('0' + n).slice(-2); }
  function it(s) { return s ? s.slice(0, 10).split('-').reverse().join('/') : ''; }
  function num(v) { v = String(v == null ? '' : v).replace(',', '.').trim(); return (v !== '' && !isNaN(v)) ? Number(v) : null; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function eu(v) { return (v === null || v === '' || v === undefined) ? '' : String(r2(v)).replace('.', ','); }
  function rt(v) { return [{ text: { content: String(v || '').trim().slice(0, 1990) } }]; }
  function rv(n) { var r = document.querySelector('input[name=' + n + ']:checked'); return r ? r.value : ''; }
  function rs(n, v) { [].slice.call(document.querySelectorAll('input[name=' + n + ']')).forEach(function (r) { r.checked = (r.value == v); }); }
  function sh(i, on) { $(i).classList.toggle('hide', !on); }
  function lt(iso) { if (!iso || iso.length < 11) return ''; var q = new Date(iso); return q.getFullYear() + '-' + z2(q.getMonth() + 1) + '-' + z2(q.getDate()) + 'T' + z2(q.getHours()) + ':' + z2(q.getMinutes()); }
  function fres(via, cap, com, prv) {
    prv = String(prv || '').trim().toUpperCase();
    return [String(via || '').trim(), ([String(cap || '').trim(), String(com || '').trim()].filter(Boolean).join(' ') + (prv ? ' (' + prv + ')' : '')).trim()].filter(Boolean).join(', ');
  }
  function sres(s) {
    s = String(s || '').trim(); var o = { via: '', cap: '', com: '', prv: '' }; if (!s) return o;
    var p = s.split(','), via = p.shift().trim(), rest = p.join(',').trim();
    var m = rest.match(/\b([0-9]{5})\b/); if (m) { o.cap = m[1]; rest = rest.replace(m[0], ' '); }
    var q = rest.match(/\(\s*([A-Za-z]{2})\s*\)/); if (q) { o.prv = q[1].toUpperCase(); rest = rest.replace(q[0], ' '); }
    o.via = via; o.com = rest.replace(/\s+/g, ' ').replace(/^[\s,-]+|[\s,-]+$/g, '');
    return o;
  }

  // ---------- listino urne (stessa copia dell'app DDT) ----------
  var URNE = [], PUS = '';
  function setUrne(L) {
    URNE = L || [];
    var S = $('m_us'), cur = S.value;
    [].slice.call(S.querySelectorAll('option')).forEach(function (o) { if (o.value) S.removeChild(o); });
    URNE.filter(function (u) { return !/ciondol/i.test(u[1]); }).slice().sort(function (a, b) {
      var x = a[2] === '' ? 1e9 : Number(a[2]), y = b[2] === '' ? 1e9 : Number(b[2]); return x - y || String(a[1]).localeCompare(String(b[1]), 'it');
    }).forEach(function (u) {
      var o = document.createElement('option'); o.value = u[0]; o.textContent = u[1] + (u[2] !== '' ? ' – € ' + u[2] : ''); S.appendChild(o);
    });
    if (cur) S.value = cur;
    if (CUR) uLabels();
  }
  function uName(id) { var u = URNE.filter(function (x) { return x[0] == id; })[0]; return u ? u[1] : ''; }
  // cliniche e collaboratori (dal 28/12): prezzo rivenditore o Cavour 15 + IVA, come la formula di Notion
  function price(u) {
    if (!u) return null;
    var lu = CUR ? ru(CUR, 'Listino urne scheda') : '', p = '';
    if (lu == 'Cavour 15') p = u[4] || '';
    if (lu && p === '') p = u[3] || '';
    if (p !== '') return r2(Number(p) * (cb(CUR, 'Ghost') ? 1 : 1.22));
    return u[2] !== '' ? Number(u[2]) : null;
  }
  function uPrice(id) { return price(URNE.filter(function (x) { return x[0] == id; })[0]); }
  function cPrice() { return price(URNE.filter(function (x) { return /ciondol/i.test(x[1]); })[0]); }
  function uLabels() {
    [].slice.call($('m_us').options).forEach(function (o) { if (!o.value) return; var p = uPrice(o.value); o.textContent = uName(o.value) + (p !== null ? ' – € ' + eu(p) : ''); });
  }
  function np(r, k) { var x = r.properties[k]; return (x && typeof x.number == 'number') ? String(x.number) : ''; }
  (function () {
    var c = null, t = 0;
    try { c = JSON.parse(localStorage.getItem('urne2') || 'null'); t = Number(localStorage.getItem('urne2t')) || 0; } catch (e) {}
    if (c && c.length) setUrne(c);
    if (!(c && c.length) || Date.now() - t > 21600000) {
      fetch(HDDT + '?k=' + encodeURIComponent(KEY) + '&u=1').then(function (r) { return r.json(); }).then(function (j) {
        var L = (j.results || []).map(function (r) {
          var p = r.properties['Prezzo listino'], u = r.properties.Urna;
          return [r.id, u ? (u.title || u.rich_text || []).map(function (z) { return z.plain_text; }).join('') : '', (p && typeof p.number == 'number') ? String(p.number) : '', np(r, 'Prezzo rivenditore'), np(r, 'Prezzo Cavour 15')];
        });
        try { localStorage.setItem('urne2', JSON.stringify(L)); localStorage.setItem('urne2t', String(Date.now())); } catch (e) {}
        setUrne(L);
      }).catch(function () {});
    }
  })();

  // ---------- elenco ----------
  var ROWS = [], CUR = null, O = null;
  function opOf(r) { return tx(r, 'Trasportato da') || String(sl(r, 'Operatore DDT')).slice(0, 1); }
  function showList() {
    var R = ROWS.filter(function (r) { return !ONLYMINE || !OP || opOf(r) == OP; });
    $('mine').textContent = ONLYMINE ? 'Mostra tutti i DDT' : 'Solo i miei DDT' + (OP ? ' (' + OP + ')' : '');
    $('st').textContent = R.length ? (R.length + (R.length == 1 ? ' DDT da completare o modificare' : ' DDT da completare o modificare')) : 'Nessun DDT da completare o modificare (quelli già pesati al tempio li modifica l’ufficio in Notion).';
    $('items').innerHTML = R.map(function (r) {
      var nod = cb(r, 'Dati proprietario da completare');
      return "<button type='button' class='it" + (nod ? ' nod' : '') + "' data-id='" + r.id + "'><b>" + (cb(r, 'Ghost') ? '👻 ' : '') + es(tx(r, 'Nome animale')) + '</b> · DDT ' + es(tx(r, 'Numero DDT')) +
        (nod ? "<span class='bd'>👤 dati da completare</span>" : '') + '<br><span>' + es(tx(r, 'Cliente')) + ' · ' + es(sl(r, 'Tipo servizio') || 'servizio ?') + ' · ritiro ' + it(dt(r, 'Ritiro effettivo')) + ' · op. ' + es(opOf(r)) + '</span></button>';
    }).join('');
  }
  function load() {
    $('st').textContent = 'Carico i DDT…'; $('items').innerHTML = '';
    fetch(HDV + '?k=' + encodeURIComponent(KEY) + '&a=ml', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      ROWS = j.results || []; showList();
    }).catch(function () { $('st').textContent = '⚠️ Elenco non caricato: controlla la rete e tocca «Aggiorna».'; });
  }
  $('ref').onclick = load;
  $('mine').onclick = function () { ONLYMINE = !ONLYMINE; try { localStorage.setItem('mdMine', ONLYMINE ? '1' : '0'); } catch (e) {} showList(); };
  $('items').onclick = function (e) { var b = e.target.closest('.it'); if (!b) return; open(ROWS.filter(function (r) { return r.id == b.getAttribute('data-id'); })[0]); };
  $('back').onclick = function () { $('f').classList.add('hide'); $('lista').classList.remove('hide'); $('intro').classList.remove('hide'); load(); window.scrollTo(0, 0); };

  // ---------- apertura di un DDT ----------
  var NEWC = '', NOD = false;
  function open(r) {
    if (!r) return;
    CUR = r; NEWC = '';
    NOD = cb(r, 'Dati proprietario da completare');
    var res = sres(tx(r, 'Indirizzo residenza'));
    O = {
      cli: tx(r, 'Cliente'), prop: tx(r, 'Proprietario animale'), cf: tx(r, 'Codice fiscale'),
      via: res.via, cap: res.cap, com: res.com, prv: res.prv, tel: tx(r, 'Telefono'), mail: tx(r, 'Email cliente'),
      sv: sl(r, 'Tipo servizio'), vd: cb(r, 'Con video'), cer: lt(dt(r, 'Data e ora cerimonia')),
      us: rl(r, 'Urna scelta'), pu: nm(r, 'Prezzo urna applicato'), urna: tx(r, 'Note urna'),
      nc: nm(r, 'N. ciondoli') || 0, pc: nm(r, 'Prezzo ciondoli €'),
      ric: sl(r, 'Modalita riconsegna'), iric: tx(r, 'Indirizzo riconsegna'), rc: '',
      imp: nm(r, 'Importo concordato'), acc: nm(r, 'Acconto'), pag: sl(r, 'Tipologia pagamento')
    };
    var crc = pr(r, 'Consenso ricontatto'); if (crc && crc.checkbox) O.rc = 'Accetta';
    $('hd').innerHTML = '<b>' + (cb(r, 'Ghost') ? '👻 ' : '') + es(tx(r, 'Nome animale')) + '</b> · ' + es(tx(r, 'Tipologia animale')) + ' · DDT ' + es(tx(r, 'Numero DDT')) +
      '<br><span class="cm">Ritiro ' + it(dt(r, 'Ritiro effettivo')) + (tx(r, 'Studio veterinario / Collaboratore') ? ' · da ' + es(tx(r, 'Studio veterinario / Collaboratore')) : '') + '</span>';
    sh('nodbox', NOD);
    $('m_cli').value = NOD ? (O.prop || '') : O.cli;
    $('m_cf').value = NOD ? '' : O.cf;
    $('m_via').value = NOD ? '' : O.via; $('m_cap').value = NOD ? '' : O.cap; $('m_com').value = NOD ? '' : O.com; $('m_prv').value = NOD ? '' : O.prv;
    $('m_tel').value = NOD ? '' : O.tel; $('m_mail').value = NOD ? '' : O.mail;
    sh('cqw', NOD); $('cq').value = ''; $('cr').innerHTML = ''; sh('cs', false);
    rs('sv', O.sv); $('m_vd').checked = O.vd; $('m_cer').value = O.cer;
    uLabels(); PUS = O.us;
    $('m_us').value = O.us; if ($('m_us').selectedIndex < 0) $('m_us').value = '';
    $('m_pu').value = O.pu === null ? '' : eu(O.pu); $('m_urna').value = O.urna;
    $('m_nc').value = O.nc ? String(O.nc) : ''; $('m_pc').value = O.pc ? eu(O.pc) : '';
    $('m_ric').value = O.ric; $('m_iric').value = O.iric; rs('rc', O.rc);
    $('m_imp').value = O.imp === null ? '' : eu(O.imp); $('m_acc').value = O.acc === null ? '' : eu(O.acc); $('m_pag').value = O.pag;
    $('m_nota').value = ''; $('err').textContent = ''; $('res').innerHTML = ''; sh('sum', false);
    $('go').disabled = false; $('go').textContent = '💾 Salva';
    $('lista').classList.add('hide'); $('intro').classList.add('hide'); $('f').classList.remove('hide');
    upd(); window.scrollTo(0, 0);
  }

  // ---------- calcoli e visibilità ----------
  function isVetClient() { return ru(CUR, 'Tipo cliente scheda') == 'Veterinario / Ente'; }
  function V() {
    var sv = rv('sv'), ind = (sv == 'Con Te' || sv == 'Per sempre'), us = ind ? $('m_us').value : '';
    var pu = ind ? num($('m_pu').value) : null, pl = us ? uPrice(us) : null;
    var nc = ind ? (parseInt($('m_nc').value, 10) || 0) : 0, pc = (ind && nc > 0) ? num($('m_pc').value) : null;
    var imp = num($('m_imp').value), acc = num($('m_acc').value);
    var urnaP = ind ? (pu !== null ? pu : (pl !== null ? pl : 0)) : 0;
    var tot = (imp === null && !ind) ? null : r2((imp || 0) + urnaP + (pc || 0));
    return {
      cli: $('m_cli').value.trim(), cf: $('m_cf').value.replace(/\s/g, '').toUpperCase(),
      via: $('m_via').value.trim(), cap: $('m_cap').value.trim(), com: $('m_com').value.trim(), prv: $('m_prv').value.trim().toUpperCase(),
      tel: $('m_tel').value.trim(), mail: $('m_mail').value.trim(),
      sv: sv, ind: ind, vd: sv == 'Con Te' && $('m_vd').checked, cer: sv == 'Per sempre' ? $('m_cer').value : '',
      us: us, pu: pu, urnaP: urnaP, urna: ind ? $('m_urna').value.trim() : '', nc: nc, pc: pc,
      ric: ind ? $('m_ric').value : '', iric: ind ? $('m_iric').value.trim() : '', rc: rv('rc'),
      imp: imp, acc: acc, pag: $('m_pag').value, tot: tot, saldo: (tot === null) ? null : r2(tot - (acc || 0)),
      nota: $('m_nota').value.trim()
    };
  }
  function upd() {
    if (!CUR) return;
    var v = V(), g = cb(CUR, 'Ghost');
    sh('vdw', v.sv == 'Con Te'); sh('cerw', v.sv == 'Per sempre'); sh('indw', v.ind);
    sh('rcw', v.ind && !g && !isVetClient() && (!NOD || !!v.cli));
    var t = $('tt');
    if (v.tot === null) { t.style.display = 'none'; }
    else {
      t.style.display = 'block';
      t.innerHTML = 'TOTALE SERVIZIO: € ' + eu(v.tot) + '<small>' + (v.ind ? 'urna € ' + eu(v.urnaP) + ' + ' : '') + 'cremazione € ' + eu(v.imp || 0) +
        (v.pc ? ' + ciondoli € ' + eu(v.pc) : '') + (v.acc ? ' · saldo € ' + eu(v.saldo) : '') + '</small>';
    }
    var d = diff(v); $('sum').textContent = d.length ? 'Modifiche: ' + d.join('; ') : 'Nessuna modifica.'; sh('sum', true);
  }
  // urna cambiata: se il prezzo scritto era quello di listino dell'urna di prima, si passa al listino della nuova
  $('m_us').addEventListener('change', function () {
    var pu = num($('m_pu').value);
    if (ru(CUR, 'Listino urne scheda') && pu !== null && PUS && pu === uPrice(PUS)) $('m_pu').value = '';
    PUS = $('m_us').value; upd();
  });
  $('f').addEventListener('input', upd);
  $('f').addEventListener('change', function (e) {
    if (e.target.id == 'm_nc') { var lp = cPrice(), n = parseInt($('m_nc').value, 10) || 0; if (lp !== null && n > 0 && !$('m_pc').value) $('m_pc').value = eu(n * lp); }
    upd();
  });

  // ---------- differenze (per la nota e per il riepilogo) ----------
  function diff(v) {
    var D = [];
    function ch(lbl, a, b, f) { f = f || function (x) { return (x === null || x === undefined || x === '') ? '—' : String(x); }; if (f(a) !== f(b)) D.push(lbl + ' ' + f(a) + ' → ' + f(b)); }
    var e = function (x) { return (x === null || x === undefined || x === '') ? '—' : eu(x) + ' €'; };
    if (NOD) { if (v.cli && (v.tel || v.cf)) D.push('dati del proprietario completati (' + v.cli + ')'); }
    else {
      ch('cliente', O.cli, v.cli); ch('codice fiscale', O.cf, v.cf); ch('residenza', fres(O.via, O.cap, O.com, O.prv), fres(v.via, v.cap, v.com, v.prv));
      ch('telefono', O.tel, v.tel); ch('mail', O.mail, v.mail);
    }
    ch('servizio', O.sv, v.sv);
    if (v.sv == 'Con Te') ch('video', O.vd ? 'sì' : 'no', v.vd ? 'sì' : 'no');
    if (v.sv == 'Per sempre' || O.sv == 'Per sempre') ch('cerimonia', O.cer.replace('T', ' '), v.cer.replace('T', ' '));
    ch('urna', uName(O.us) || O.us, uName(v.us) || v.us);
    ch('prezzo urna', O.pu, v.pu, e); ch('note urna', O.urna, v.urna);
    ch('ciondoli', O.nc || 0, v.nc || 0); ch('prezzo ciondoli', O.nc ? O.pc : null, v.nc ? v.pc : null, e);
    ch('riconsegna', O.ric, v.ric); ch('indirizzo riconsegna', O.iric, v.iric);
    if ($('rcw').className.indexOf('hide') < 0) ch('WhatsApp dopo la riconsegna', O.rc, v.rc);
    ch('cremazione', O.imp, v.imp, e); ch('acconto', O.acc, v.acc, e); ch('pagamento', O.pag, v.pag);
    return D;
  }

  // ---------- ricerca in anagrafica (solo per i dati da completare) ----------
  var LR = [], tmq = null, sq = 0;
  $('cq').oninput = function () {
    clearTimeout(tmq);
    var q = $('cq').value.split('"').join(' ').split('\\').join(' ').split('|').join(' ').trim();
    if (q.length < 3) { sq++; $('cr').innerHTML = ''; return; }
    tmq = setTimeout(function () {
      var my = ++sq; $('cr').innerHTML = "<div class='cm'>Ricerca in corso…</div>";
      fetch(HCLI + '?k=' + encodeURIComponent(KEY) + '&q=' + encodeURIComponent(q)).then(function (r) { return r.text(); }).then(function (t) {
        if (my !== sq) return;
        LR = t.split('\n').map(function (l) { return l.split('|'); }).filter(function (a) { return a.length >= 8 && a[0] && a[0] != 'x'; });
        $('cr').innerHTML = LR.length ? LR.map(function (a, i) {
          return "<button type='button' class='ri' data-i='" + i + "'><b>" + es(a[1]) + '</b><br><span>' + es(a[2] || a[7]) + (a[3] ? ' · ' + es(a[3]) : '') + '</span></button>';
        }).join('') : "<div class='cm'>Nessun cliente trovato: la scheda nascerà nuova.</div>";
      }).catch(function () { if (my === sq) $('cr').innerHTML = "<div class='cm'>Ricerca non riuscita: compila a mano.</div>"; });
    }, 400);
  };
  $('cr').onclick = function (e) {
    var b = e.target.closest('.ri'); if (!b) return;
    var a = LR[+b.getAttribute('data-i')];
    NEWC = a[0];
    $('m_cli').value = a[1];
    var cf = String(a[5] || '').replace(/\s/g, '').toUpperCase(); if (!cf && a[8]) cf = ('00000000000' + String(a[8]).replace(/[^0-9]/g, '')).slice(-11);
    if (cf) $('m_cf').value = cf;
    var r = sres(a[9] || a[2] || ''); $('m_via').value = r.via; $('m_cap').value = a[10] ? ('00000' + a[10]).slice(-5) : r.cap; $('m_com').value = a[7] || r.com; $('m_prv').value = (a[11] || r.prv || '').slice(0, 2).toUpperCase();
    if (a[3]) $('m_tel').value = a[3]; if (a[4]) $('m_mail').value = a[4];
    $('cq').value = ''; $('cr').innerHTML = '';
    $('cs').innerHTML = '✓ Cliente in anagrafica: <b>' + es(a[1]) + "</b> <button type='button' class='lk' id='cx'>Cambia</button>"; sh('cs', true); sh('cqw', false);
    upd();
  };
  $('cs').onclick = function (e) { if (e.target.id != 'cx') return; NEWC = ''; sh('cs', false); sh('cqw', true); };

  // ---------- salvataggio ----------
  function now() { var t = new Date(); return { d: z2(t.getDate()) + '/' + z2(t.getMonth() + 1), dy: z2(t.getDate()) + '/' + z2(t.getMonth() + 1) + '/' + t.getFullYear(), h: z2(t.getHours()) + ':' + z2(t.getMinutes()), f: t.getFullYear() + z2(t.getMonth() + 1) + z2(t.getDate()) + '-' + z2(t.getHours()) + z2(t.getMinutes()) }; }
  $('f').onsubmit = function (ev) {
    ev.preventDefault();
    var v = V(), D = diff(v), g = cb(CUR, 'Ghost'), err = '';
    if (!v.sv) err = 'Scegli il servizio.';
    else if (v.cf && !(/^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/.test(v.cf) || /^[0-9]{11}$/.test(v.cf))) err = 'Codice fiscale non valido (16 caratteri o P.IVA di 11 cifre).';
    else if (v.cap && !/^[0-9]{5}$/.test(v.cap)) err = 'Il CAP deve avere 5 cifre.';
    else if (v.nc > 0 && v.pc === null) err = 'Scrivi il prezzo dei ciondoli.';
    else if (!D.length && !v.nota) err = 'Non hai cambiato niente.';
    if (err) { $('err').textContent = err; return; }
    var T = now(), P = {}, op = OP || opOf(CUR) || '';
    var completa = NOD && !!v.cli && !!(v.tel || v.cf);
    if (NOD && v.cli && !completa && !confirm('Per completare i dati del proprietario servono almeno il nome e il telefono (o il codice fiscale). Salvo solo le altre modifiche?')) return;
    function t(k, x) { P[k] = { rich_text: x ? rt(x) : [] }; }
    function n(k, x) { P[k] = { number: x === null ? null : x }; }
    function s(k, x) { P[k] = { select: x ? { name: x } : null }; }
    // proprietario
    if (completa) {
      t('Cliente', v.cli); t('Proprietario animale', v.cli);
      if (!tx(CUR, 'Studio veterinario / Collaboratore')) t('Studio veterinario / Collaboratore', O.cli);
      P['Dati proprietario da completare'] = { checkbox: false };
    } else if (!NOD) {
      if (v.cli !== O.cli && v.cli) t('Cliente', v.cli);
    }
    if (!NOD || completa) {
      if (v.cf !== (NOD ? '' : O.cf)) t('Codice fiscale', v.cf);
      var RES = fres(v.via, v.cap, v.com, v.prv); if (RES !== (NOD ? '' : fres(O.via, O.cap, O.com, O.prv))) t('Indirizzo residenza', RES);
      if (v.tel !== (NOD ? '' : O.tel)) P['Telefono'] = { phone_number: v.tel || null };
      if (v.mail !== (NOD ? '' : O.mail)) P['Email cliente'] = { email: v.mail || null };
    }
    // servizio, urna, prezzi
    if (v.sv !== O.sv) s('Tipo servizio', v.sv);
    if (v.vd !== O.vd) P['Con video'] = { checkbox: v.vd };
    var cerChanged = (v.cer !== O.cer) || ((O.sv == 'Per sempre') !== (v.sv == 'Per sempre'));
    if (v.cer !== O.cer) P['Data e ora cerimonia'] = { date: v.cer ? { start: new Date(v.cer).toISOString() } : null };
    if (v.us !== O.us) P['Urna scelta'] = { relation: v.us ? [{ id: v.us }] : [] };
    if (v.pu !== O.pu) n('Prezzo urna applicato', v.pu);
    if (v.urna !== O.urna) t('Note urna', v.urna);
    if (v.nc !== (O.nc || 0)) n('N. ciondoli', v.nc);
    if ((v.nc ? v.pc : 0) !== (O.nc ? O.pc : 0)) n('Prezzo ciondoli €', v.nc ? v.pc : 0);
    if (v.ric !== O.ric) s('Modalita riconsegna', v.ric);
    if (v.iric !== O.iric) t('Indirizzo riconsegna', v.iric);
    if (!$('rcw').classList.contains('hide') && v.rc && v.rc !== O.rc) { P['Consenso ricontatto'] = { checkbox: v.rc == 'Accetta' }; s('Messaggio ricordo', v.rc == 'Accetta' ? 'Da inviare' : ''); }
    if (v.imp !== O.imp) n('Importo concordato', v.imp);
    if (v.acc !== O.acc) n('Acconto', v.acc);
    if (v.pag !== O.pag) s('Tipologia pagamento', v.pag);
    if (v.saldo !== null) n('Saldo', v.saldo);
    // nota in cima a Note ritiro
    var line = (completa ? '👤 Dati del proprietario completati il ' : '✏️ Modificata il ') + T.d + ' ' + T.h + (op ? ' (op. ' + op + ')' : '') + ': ' +
      (D.length ? D.join('; ') : 'nessun cambio di dati') + (v.nota ? ' – Nota: ' + v.nota : '') + '.';
    var old = tx(CUR, 'Note ritiro');
    t('Note ritiro', line + (old ? '\n' + old : ''));
    // scheda cliente
    var cp = {}, body = { k: KEY, a: 'ms', p: CUR.id };
    function ct(k, x) { if (x) cp[k] = { rich_text: rt(x) }; }
    if (v.cf) { if (/^[0-9]{11}$/.test(v.cf)) cp['Partita IVA'] = { number: Number(v.cf) }; else ct('Codice fiscale', v.cf); }
    ct('Indirizzo completo', v.via); if (v.cap) cp['CAP'] = { number: Number(v.cap) }; ct('Comune', v.com); ct('Provincia', v.prv);
    if (v.tel) cp['Telefono'] = { rich_text: rt(v.tel.replace(/ /g, '')) }; if (v.mail) cp['Email'] = { email: v.mail };
    if (completa && !g) {
      if (NEWC) { P['Anagrafica cliente'] = { relation: [{ id: NEWC }] }; body.c = NEWC; body.bc = JSON.stringify({ properties: cp }); }
      else {
        P['Anagrafica cliente'] = { relation: [] };
        cp['Cliente'] = { title: rt(v.cli) }; cp['Tipo'] = { select: { name: /^[0-9]{11}$/.test(v.cf) ? 'Veterinario / Ente' : 'Privato' } };
        cp['Pratiche'] = { relation: [{ id: CUR.id }] };
        body.nc = JSON.stringify({ parent: { data_source_id: '4149a584-d744-80d4-88e5-000b96d031f7' }, properties: cp });
      }
    } else if (!NOD && rl(CUR, 'Anagrafica cliente') && !isVetClient() && !g && Object.keys(cp).length) {
      if (v.cli !== O.cli && v.cli) cp['Cliente'] = { title: rt(v.cli) };
      body.c = rl(CUR, 'Anagrafica cliente'); body.bc = JSON.stringify({ properties: cp });
    }
    body.b = JSON.stringify({ properties: P });
    $('go').disabled = true; $('go').textContent = 'Salvo…'; $('err').textContent = '';
    fetch(HDV, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body).toString() })
      .then(function (r) { return r.text(); }).then(function (txt) {
        txt = String(txt).trim();
        if (txt == 'pesato') { $('res').innerHTML = "<div class='ko'>L’animale è già stato pesato al tempio: la modifica non è stata salvata. Ora la fa l’ufficio in Notion.</div>"; $('go').textContent = 'Non salvato'; return; }
        if (txt != 'ok') throw new Error(txt.slice(0, 80) || 'risposta vuota');
        $('res').innerHTML = "<div class='ok'>Pratica aggiornata ✓</div><div id='pst' class='cm'>Preparo la scheda servizio aggiornata…</div>";
        $('go').textContent = 'Salvato ✓';
        if (cerChanged && (v.sv == 'Per sempre' || O.sv == 'Per sempre')) { try { fetch(HCAL + '?p=' + encodeURIComponent(CUR.id), { mode: 'no-cors' }); } catch (e) {} }
        scheda(v, T, completa);
      }).catch(function (e) {
        $('go').disabled = false; $('go').textContent = '💾 Salva';
        $('res').innerHTML = "<div class='ko'>⚠️ Non salvato: " + es(e.message) + '. Controlla la rete e riprova.</div>';
      });
  };

  // ---------- scheda servizio aggiornata (pag. 2) ----------
  var LOGO = '';
  try { LOGO = localStorage.getItem('logo1') || ''; } catch (e) {}
  if (!LOGO) fetch(HLOGO).then(function (r) { return r.text(); }).then(function (t) { t = t.trim(); if (t.indexOf('/9j/') == 0) { LOGO = t; try { localStorage.setItem('logo1', t); } catch (e) {} } }).catch(function () {});
  function scheda(v, T, completa) {
    var r = CUR, tp = sl(r, 'Tipo di presa') == 'Consegna in sede' ? 'sede' : 'rit', cs = sl(r, 'Consenso formazione professionale');
    var cer = v.cer;
    window.D = {
      p: r.id, num: tx(r, 'Numero DDT'), dd: it(dt(r, 'Data DDT trasporto') || dt(r, 'Ritiro effettivo')), tp: tp, g: cb(r, 'Ghost') ? 1 : 0,
      op: tx(r, 'Trasportato da'), cli: (NOD && !completa) ? O.cli : (v.cli || O.cli), prop: completa ? '' : O.prop,
      nome: tx(r, 'Nome animale'), cf: v.cf, res: fres(v.via, v.cap, v.com, v.prv), tel: v.tel, mail: v.mail,
      tipo: tx(r, 'Tipologia animale'), raz: tx(r, 'Razza'), chip: tx(r, 'Microchip'), peso: nm(r, 'Peso presunto kg'),
      dmd: it(dt(r, 'Data decesso')), ca: sl(r, 'Causa decesso'), mo: sl(r, 'Ha morsicato negli ultimi 10 giorni'),
      sv: v.sv, cons: cs == 'Presto il consenso' ? 'presto' : (cs == 'Non presto il consenso' ? 'nonpresto' : ''),
      cer: cer, cerg: cer ? it(cer.slice(0, 10)) : '', cero: cer ? cer.slice(11, 16) : '', vd: v.vd ? 1 : 0,
      ric: v.ric, iric: v.iric,
      urna: v.ind ? [uName(v.us), v.urna, v.nc ? v.nc + (v.nc > 1 ? ' ciondoli' : ' ciondolo') + ' (€ ' + eu(v.pc) + ')' : ''].filter(Boolean).join(' – ') : '',
      pu: v.ind ? v.urnaP : '', imp: v.imp === null ? '' : v.imp, tot: v.tot === null ? '' : v.tot, acc: v.acc === null ? '' : v.acc,
      saldo: (v.saldo === null || v.acc === null) ? '' : v.saldo, pag: v.pag,
      pf: sl(r, 'Privacy foto sui social'), pe: sl(r, 'Privacy frase esequie sui social'), pn: sl(r, 'Privacy nome sui social'),
      rc: v.rc, fp: 0, sig: '', sigt: '', nod: (NOD && !completa) ? 1 : 0, agg: T.dy + ' ' + T.h
    };
    window.D.opn = ({ A: 'Fabrizio', B: 'Nicola', C: 'Ufficio', D: 'Marco' })[window.D.op] || '';
    window.D.opf = window.D.opn;
    var doc;
    try {
      window.LG = LOGO;
      doc = window.mk();
      if (doc.getNumberOfPages() > 1) doc.deletePage(1);
    } catch (e) { $('pst').className = 'ko'; $('pst').textContent = 'Scheda non creata (' + e.message + '): la pratica è aggiornata, avvisa l’ufficio.'; return; }
    var fn = 'SCHEDA_' + window.D.num.replace(/[^A-Za-z0-9]+/g, '-') + '_' + String(window.D.nome || '').replace(/[^A-Za-z0-9]+/g, '_') + '_AGG-' + T.f + '.pdf';
    var b64 = doc.output('datauristring').split(',')[1];
    var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'sec'; bt.textContent = 'Apri la scheda aggiornata';
    bt.onclick = function () { doc.save(fn); };
    function sv(n) {
      $('pst').className = 'cm'; $('pst').textContent = 'Salvo la scheda aggiornata su Drive… non chiudere la pagina';
      fetch(HPDF, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'k=' + encodeURIComponent(KEY) + '&p=' + encodeURIComponent(r.id) + '&fn=' + encodeURIComponent(fn) + '&mars=0&agg=1&pdf=' + encodeURIComponent(b64) })
        .then(function (x) { return x.text(); }).then(function (t) {
          if (t.indexOf('ok') < 0) throw new Error('no');
          $('pst').className = 'ok'; $('pst').textContent = 'Scheda servizio aggiornata salvata su Drive e nella pratica ✓ (resta all’ufficio)';
          $('res').appendChild(bt);
        }).catch(function () {
          if (n < 4) { $('pst').textContent = '⚠️ Scheda non ancora salvata: riprovo fra 10 secondi (tentativo ' + n + ' di 4).'; setTimeout(function () { sv(n + 1); }, 10000); }
          else { $('pst').className = 'ko'; $('pst').textContent = '⚠️ Scheda non salvata su Drive. La pratica è aggiornata: avvisa l’ufficio.'; $('res').appendChild(bt); }
        });
    }
    sv(1);
  }

  load();
})();
