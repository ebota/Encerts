# Control de bàsquet
PWA candidata 0.6.10. Producció prevista: https://ebota.github.io/Encerts/
 
## Instal·lació
Quan es publiqui a GitHub Pages, obre l'URL amb Chrome o Edge i selecciona Instal·lar aplicació o Afegeix a la pantalla d'inici. Espera que Ajustos indiqui disponibilitat sense Internet. La compatibilitat depèn del navegador. L'HTML independent control_basquet_0.6.10.html no requereix servidor.

## Publicació
Treballa en branca i PR. Actualitza index.html, HTML independent, versió del service worker i data de l'app i visor conjuntament. Executa node tests/check.mjs. Després de validar, fusiona a main i comprova GitHub Pages. No reutilitzis una versió de cache per contingut diferent.
 
## Proves manuals abans de publicar
1. Serveix la branca per HTTP local (localhost) o HTTPS; no obris index.html amb file:// per provar PWA.
2. Instal·la, espera disponibilitat offline, activa mode avió, tanca i reobre. Registra tirs i recarrega amb cronòmetre en marxa.
3. Prova reset, quarts, desfer, marcador, gràfics, PDF i visor.
4. Exporta una còpia JSON, modifica dades i restaura-la. Prova un fitxer incorrecte.
5. Publica una versió de prova amb número de cache diferent. Comprova que no hi ha diàlegs automàtics ni recàrrega forçada. Actualitza des d’Ajustos amb dades i cronòmetre en marxa, sense reset; comprova preferències, temps i versió. Repeteix amb dues pestanyes obertes.
6. Prova dues finestres, connexió interrompuda i instal·lació Android/iOS. No fusionis fins a validar.
 
## Dades
LocalStorage, sense sincronització. Les versions web del mateix origen poden compartir dades; un HTML local o un altre navegador no les comparteix necessàriament. Exporta una còpia abans de migrar. Elimina dades del navegador només si tens còpia.

### Navegació de consulta (0.6.6–0.6.7)
Toca el marcador de la pantalla principal per obrir el resum. Des d’allà pots obrir el gràfic o compartir el partit. Al gràfic, «Marcador» torna al resum i × torna al registre. Les fletxes laterals continuen canviant de quart del gràfic. Els accessos originals de la pantalla principal es mantenen. Prova també el botó Enrere, el cronòmetre actiu, la cancel·lació de compartir i les dues orientacions.

### Actualitzacions (0.6.8)
Ajustos comprova i aplica noves versions amb un únic botó, sense reset ni tancar altres pestanyes. Només es recarrega voluntàriament la finestra que ho demana. No registris el mateix partit en dues finestres alhora: comparteixen localStorage i no hi ha sincronització. Si una versió antiga bloqueja l’actualització, obre https://ebota.github.io/Encerts/actualitza.html i prem Actualitza i obre l’aplicació.
