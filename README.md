# Control de bàsquet — 0.9.0
PWA: https://ebota.github.io/Encerts/

## Partits
La pantalla inicial mostra Nou partit i tots els partits desats, amb data d'inici, noms, puntuacions i percentatges. Toca una targeta per reprendre-la, sense estats de partit. El registre conserva el disseny anterior. La primera activitat (nom d'equip, tir o cronòmetre) crea el registre; obrir i sortir d'un partit buit no el desa. El quart seleccionat, tirs, temps i esdeveniments es desen automàticament. Tornar al llistat atura el cronòmetre; un tancament directe conserva el temps en marxa, com abans.

## Gestió
Obre ⋯ per veure els checkboxes, icona d’eliminació individual, importació, cerca, ordre i accions massives. Marca un, diversos o tots els visibles i prem Exportar o Eliminar. Les accions estan desactivades sense selecció. L’eliminació individual o múltiple és definitiva i requereix confirmació. La selecció s’elimina en una única transacció. No hi ha paperera. Els registres que ja havien estat enviats a la paperera en versions anteriors continuen ocults, sense esborrar-los automàticament; es poden reimportar des d’una còpia JSON. PDF i visor HTML continuen al partit.

## Dades i còpies
IndexedDB per partit amb revisió, transaccions i diari local síncron per als desaments pendents. L'HTML independent pot usar localStorage si IndexedDB no està disponible amb file://. Importar JSON afegeix partits nous i ignora duplicats o conflictes sense sobreescriure. Compatible amb encerts-backup-1; no restaura preferències d'una còpia antiga. El cronòmetre importat queda en pausa. La migració conserva una còpia del registre antic; no s'esborren les claus originals. No hi ha sincronització entre dispositius. Exporta periòdicament tots els partits seleccionant-los; no esborris les dades del navegador sense còpia.

## Instal·lació i publicació
Obre l'URL i instal·la des d'Ajustos o Info. L'aplicació funciona sense Internet quan la memòria cau està preparada. El fitxer control_basquet_0.9.0.html és independent. Actualitza index.html, HTML independent i sw.js conjuntament; executa node tests/check.mjs i node tests/browser.mjs (requereix Playwright i Chromium). GitHub Actions comprova i publica main. No reutilitzis una versió de cache.

## Fases integrades
0.7.0: motor i migració; 0.7.1: intercanvi JSON; 0.7.2: CRUD i paperera; 0.7.3: consolidació. Es publiquen conjuntament com a 0.7.3.

## Model 0.7.4
Cada quart desa només events i clock. Els tirs són events de tipus shot amb team, p, hit, at i gameMs. El visor i el motor SVG consulten els esdeveniments directament; els JSON nous utilitzen encerts-partits-2. La migració converteix els tirs antics a events sense duplicar-los, mantenint el marcador anterior com a font de veritat. S'importen també encerts-partits-1 i encerts-backup-1. Els visors HTML antics són autònoms.

## Càrrega inicial 0.7.6
IndexedDB v2 recupera només els deu partits més recents amb un índex de data i un recompte, sense resums duplicats. Carregar tots els partits o obrir ⋯ recupera l'històric complet. Tornar al llistat o recarregar restableix els deu recents. Obrir un partit accedeix directament al seu identificador; els cronòmetres actius es consulten per índex. Les claus tècniques d'índex no s'exporten. L'HTML local amb fallback localStorage ha de llegir les dades per ordenar-les.

## Idiomes 0.8.3
Català, castellà i anglès. Automàtic segons navigator.languages, amb català de reserva. Ajustos → Idioma permet canviar en calent; la preferència es desa localment. Els noms escrits i els JSON no es tradueixen. El visor HTML detecta l'idioma del receptor i inclou selector; el PDF usa l'idioma de l'aplicació. Edició de textos: i18n/messages.json (claus catalanes, traduccions es/en), node scripts/sync-i18n.mjs per integrar el diccionari a l'HTML. No hi ha dependències ni peticions addicionals. El manifest conserva el nom i identificador originals.

## Domini i ratxes 0.9.0
Marcador ampliat → Anàlisi. Consulta el partit complet o qualsevol quart (també els buits). Comptem tirs de camp (2P/3P), encertats o fallats, domini i diferencial, alternança, longitud màxima i mitjana, freqüència exacta de ratxes, ratxes de 3 o més, durada observada entre el primer i l'últim tir i transicions després d'encert/error. Els tirs lliures es compten separadament: s'ignoren en les ratxes de camp, però exclouen la comparació després d'encert/error si són intermedis. No s'uneixen ratxes de quarts diferents. Els percentatges globals es recalculen a partir dels recomptes. Sense llindar temporal ni estimació de possessions, rebots o recuperacions. Disponible també al visor HTML i com a apèndix resumit al PDF. Sense canvis al format de dades.
