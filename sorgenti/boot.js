// Chiave e indirizzi: si carica prima dello script principale.
// La chiave arriva dal link (?k=…) e resta salvata in questo telefono, come nel Menu.
var HOOK = 'https://hook.eu1.make.com/gk4mo6pnv5xwmbv5q35ag8q5g1m8dt3b';
var KEY = (function () {
  var k = '';
  try { k = new URLSearchParams(location.search).get('k') || ''; } catch (e) {}
  try {
    if (k) localStorage.setItem('fk', k); else k = localStorage.getItem('fk') || '';
  } catch (e) {}
  return k;
})();
(function () {
  document.getElementById('kk').value = KEY;
  document.getElementById('collab').href =
    'https://hook.eu1.make.com/oxg99ga7ogduboq9jebfxxldlvd541u5?k=' + encodeURIComponent(KEY);
  if (!KEY) {
    // il modulo resta nella pagina (nascosto) così lo script principale non si rompe
    var f = document.getElementById('f'), d = document.createElement('div');
    f.style.display = 'none';
    d.id = 'nokey';
    d.innerHTML = "<p>Questo link non è completo.</p>" +
      "<p>Apri l'app DDT dal <a href='https://fedeleamicomio.com/menu-operatori/'>Menu operatori</a>.</p>";
    f.parentNode.insertBefore(d, f);
  }
})();
