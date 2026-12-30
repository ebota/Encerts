# Control de bàsquet
- Interfície en català, HTML independent i PWA sense dependències externes. Conserva el visor compartit i PDF.
- SemVer; actualitza versió i data real de generació a l'app i al visor. Info: data, versió, descripció, autor Ermengol Bota Arqué, URL https://github.com/ebota/Encerts i ús sense Internet; no notes de versió.
- Quarts dinàmics, mínim 1, inicialment 4, conserva nombre en reset. No eliminis quarts amb dades. Selector a ajustos; botons principals ocupen amplada.
- Cronòmetre persistent amb instant d'inici; tirs de 2/3 l'activen, tirs d'1 no. Bloqueja edició de noms mentre corre amb toast de 3 s. Desfer i ressaltat últim tir només del quart actual. Historial amb temps del quart, pilota per encert i creu per error.
- Mantén colors local blau i visitant taronja, botons de tir grans, vibració i efecte visual configurables, marcador ampliat amb punts dominants i percentatges discrets. Ajustos i Info es tanquen clicant fora.
- Motor SVG compartit, gràfics globals i per quart, omet quarts buits. Comparteix visor HTML i PDF; preserva noms i dates.
- No canviïs claus de localStorage sense migració. No interrompis un partit amb actualitzacions; espera reset o partit buit. Mantén còpies de seguretat.
- Cada versió PWA ha de canviar VERSION de sw.js i meta encerts-version de index.html alhora. Conserva HTML independent. Prova sintaxi, offline, persistència, restauració i actualitzacions en Android i escriptori.
- Treballa en branca i pull request; no publiquis main sense aprovació.
