# App DDT – Fedele Amico Mio

Pagina dell'app DDT per gli operatori (ritiro con DDT, consegna in sede n/T).
La pagina è statica: Make serve solo i dati e crea il documento.

- `index.html` – campi del modulo
- `app.css` – grafica
- `boot.js` – chiave dell'operatore (dal link `?k=…`, poi salvata nel telefono)
- `app.js` – logica del modulo (come la pagina che stava in Make, scenario 8470442 modulo 7)
- `extra.js` – aggiunte che stavano nello script esterno 8898286 `s=ddt` (anagrafica, proprietario, video, riconsegna, ciondoli, codice fiscale a caselle)
- `listino.js` – prezzi concordati di cliniche e collaboratori (cremazione dal 🤝 Listino, urne dal prezzo rivenditore o Cavour 15), letti dalla rotta `l=1` di 8539317
- `load.js` – elenco delle pratiche da Make (rotta `j=1`, a blocchi di 100, tenuto 90 secondi nel telefono)

Nessuna chiave è scritta nei file: senza `?k=` la pagina non mostra nulla e Make non risponde con dati.

Link per gli operatori: `https://fedeleamicomio.github.io/ddt-fedele/?k=<chiave operatore>`

Per tornare a una versione precedente: GitHub → Commits → scegliere la versione → Revert.
