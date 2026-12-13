"""Costruisce i file della pagina DDT esterna a partire dalla pagina servita oggi da Make.

Uso: python3 -I build.py <cartella_di_uscita> <versione>
Parte sempre da orig_page.html (modulo 7 di 8470442) e orig_sddt.js (rotta s=ddt di 8898286),
così le funzioni restano identiche e le modifiche sono solo quelle elencate qui sotto.
"""
import os
import sys

OUT, VER = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(HERE, 'orig_page.html'), encoding='utf-8').read()
sddt = open(os.path.join(HERE, 'orig_sddt.js'), encoding='utf-8').read()


def one(s, old, new):
    """Sostituzione controllata: old deve comparire una volta sola."""
    n = s.count(old)
    if n != 1:
        raise SystemExit('Trovato %d volte: %r' % (n, old[:80]))
    return s.replace(old, new)


# --- divisione della pagina -------------------------------------------------
i, j = page.index('<style>'), page.index('</style>')
css = page[i + len('<style>'):j]
head = page[:i]
k = page.index("<script type='application/json' id='dp'>")
body = page[j + len('</style></head>'):k]          # <body><main>…</main>
m = page.index('<script>', k)
main_js = page[m + len('<script>'):page.index('</script>', m)]

# --- markup -----------------------------------------------------------------
body = one(body, "href='https://hook.eu1.make.com/oxg99ga7ogduboq9jebfxxldlvd541u5?k={{1.k}}'",
           "id='collab' href='#'")
body = one(body, "<input type='hidden' name='k' value='{{1.k}}'>", "<input type='hidden' name='k' id='kk' value=''>")
# elenco pratiche: riga di stato e pulsante per ricaricarlo
body = one(body, "<div id='gh' class='note hide'>",
           "<div id='pst' class='cm'>Carico le pratiche…</div>"
           "<button type='button' class='sec' id='pref'>↻ Aggiorna elenco pratiche</button>"
           "<div id='gh' class='note hide'>")
# pulsante Menu (sito, 0 crediti) e versione in fondo
body = one(body, "</form></main>",
           "</form><a class='mn' href='https://fedeleamicomio.com/menu-operatori/'>🏠 Menu</a>"
           "<p class='ver'>App DDT · versione " + VER + "</p></main>")
css += ("a.mn{display:block;margin-top:18px;padding:14px;border-radius:14px;background:#e9e4da;color:#2b2a28;"
        "text-align:center;text-decoration:none;font-weight:600}.ver{margin-top:14px;text-align:center;"
        "color:#9a948a;font-size:12px}#nokey{max-width:560px;margin:40px auto;padding:0 16px;text-align:center}")

# --- script principale --------------------------------------------------------
main_js = one(main_js, "'https://hook.eu1.make.com/6igl2kploodc2e7cvb4fm2pkopqk5ek4?k={{1.k}}&q='",
              "'https://hook.eu1.make.com/6igl2kploodc2e7cvb4fm2pkopqk5ek4?k='+encodeURIComponent(KEY)+'&q='")
# l'elenco non arriva più dentro la pagina: diventa una funzione chiamata dopo il caricamento
main_js = one(main_js, "(function(){var D=new Object();try{D=JSON.parse($('dp').textContent)}catch(e){}",
              "window.buildList=function(D){D=D||new Object();"
              "[].slice.call(P.querySelectorAll('option')).forEach(function(o){if(o.value&&o.value!='nuova')P.removeChild(o)});")
main_js = one(main_js, "P.appendChild(o)})})();var KK=", "P.appendChild(o)})};var KK=")
main_js = one(main_js, "fetch(location.pathname+'?k='", "fetch(HOOK+'?k='")
# listino urne (13/12): in ordine di prezzo (standard a 0 € in cima), scelta mantenuta quando arriva il listino
# nuovo, e copia nel telefono rinnovata da sola se ha più di 6 ore (prima restava finché non si toccava «Aggiorna»)
main_js = one(main_js, "function UL(L){[].slice.call(US.querySelectorAll('option'))",
              "function UL(L){var cu=US.value;L=L.slice().sort(function(a,b){var x=a[2]===''?1e9:Number(a[2]),y=b[2]===''?1e9:Number(b[2]);"
              "return x-y||String(a[1]).localeCompare(String(b[1]),'it')});[].slice.call(US.querySelectorAll('option'))")
main_js = one(main_js, "if(!$('n_pu').value)$('n_pu').value=up()}}function LF(",
              "if(!$('n_pu').value)$('n_pu').value=up()}if(cu&&US.value!=cu){US.value=cu;if(US.selectedIndex<0)US.selectedIndex=0}}function LF(")
main_js = one(main_js, "try{localStorage.setItem(k,JSON.stringify(L))}catch(e){}",
              "try{localStorage.setItem(k,JSON.stringify(L));localStorage.setItem(k+'t',String(Date.now()))}catch(e){}")
main_js = one(main_js, "var UC=null;try{UC=JSON.parse(localStorage.getItem(UK)||'null')}catch(e){}if(UC&&UC.length){UL(UC)}else{UF()}",
              "var UC=null,UT=0;try{UC=JSON.parse(localStorage.getItem(UK)||'null');UT=Number(localStorage.getItem(UK+'t'))||0}catch(e){}"
              "if(UC&&UC.length){UL(UC)}if(!(UC&&UC.length)||Date.now()-UT>21600000){UF()}")

boot = open(os.path.join(HERE, 'boot.js'), encoding='utf-8').read()
load = open(os.path.join(HERE, 'load.js'), encoding='utf-8').read()

# --- script s=ddt: si avvia dopo il primo caricamento dei dati ---------------------
sddt = one(sddt, "try{(JSON.parse($('dp').textContent).results||[]).forEach(function(r){",
           "function bS(){S=new Object();try{(JSON.parse($('dp').textContent).results||[]).forEach(function(r){")
sddt = one(sddt, "nc: ro(p,'N. ciondoli'), pc: ro(p,'Prezzo ciondoli €') }})}catch(e){}",
           "nc: ro(p,'N. ciondoli'), pc: ro(p,'Prezzo ciondoli €') }})}catch(e){}}bS();window.__ddaS=bS;")
sddt = 'window.__ddaBoot=function(){' + sddt + '};\n'

# --- scrittura -------------------------------------------------------------------
head = one(head, "<title>Nuovo DDT</title>",
           "<title>Nuovo DDT</title><meta name='robots' content='noindex'>"
           "<link rel='apple-touch-icon' href='https://fedeleamicomio.com/menu-operatori/logo.png'>"
           "<link rel='stylesheet' href='app.css?v=" + VER + "'>")
html = (head + "</head>" + body
        + "<script type='application/json' id='dp'>{}</script>"
        + "<script src='boot.js?v=" + VER + "'></script>"
        + "<script src='app.js?v=" + VER + "'></script>"
        + "<script src='extra.js?v=" + VER + "'></script>"
        + "<script src='load.js?v=" + VER + "'></script></body></html>\n")

os.makedirs(OUT, exist_ok=True)
for name, txt in [('index.html', html), ('app.css', css + '\n'), ('boot.js', boot),
                  ('app.js', main_js + '\n'), ('extra.js', sddt), ('load.js', load)]:
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(txt)
    print(name, len(txt))
