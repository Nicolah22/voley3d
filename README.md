# Voley 3D

Juego de voleibol 3D para celular y PC (Three.js + PeerJS). Jugar: https://nicolah22.github.io/voley3d/

## Mapa del código

Todos los `js/*.js` son scripts clásicos que comparten el mismo ámbito global, y se cargan en este orden desde `index.html`, porque ese orden importa:

| Archivo | Qué hay ahí |
|---|---|
| `index.html` | Solo la estructura de la página (menús, HUD, sala, botones) |
| `css/main.css` | Todos los estilos |
| `js/core.js` | Constantes base, utilidades |
| `js/escena.js` | Renderer, cámara, luces, cancha, red; modos (`GCFG`) y mundo escalable `W` para canchas grandes |
| `js/publico.js` | Gradas y público animado de la cancha |
| `js/escenarios.js` | Escenarios: coliseo, gimnasio, noche, azotea, playa y atardecer |
| `js/personajes.js` | Personajes chibi: cuerpo, brazos, cara, peinados, ropa, accesorios, celebraciones |
| `js/balon-efectos.js` | Balón, trayectorias (`launch`, `clearPeak`), sombra |
| `js/estado.js` | Estado de la partida, humanos (`HU`, `lobby`), equipos |
| `js/fx.js` | Partículas, mensajes en pantalla, vibración |
| `js/sonido.js` | Sonidos generados por código: golpes, silbato, público, música del menú |
| `js/reglas.js` | Saque, recepción, colocación, remate, bloqueo, puntos, sets, IA |
| `js/controles.js` | Joysticks y botones táctiles |
| `js/tutorial.js` | Lecciones del tutorial |
| `js/movimiento.js` | Movimiento de jugadores, dash, formaciones |
| `js/repeticion.js` | Repetición corta del punto |
| `js/simulacion.js` | Paso de simulación por frame |
| `js/vista.js` | Cámara y HUD por frame |
| `js/render.js` | Bucle principal (`loop`) |
| `js/menu.js` | Pantallas del menú, opciones, pausa |
| `js/balones.js` | Balones personalizados (texturas, miniaturas); en el partido se usa el del que saca |
| `js/potencia.js` | Efecto del remate cargado: aura, rayo, pausa de impacto |
| `js/ambiente.js` | Clima (lluvia, viento) y comentarista |
| `js/modos.js` | Pantalla ¡A JUGAR! con tarjetas de modo (fotos de cada cancha) |
| `js/torneo.js` | Torneo de 3 rondas (solo o con amigos en línea) y entrenamiento libre (usa el motor del tutorial) |
| `js/personalizar.js` | Pantalla Personalizar: pestañas, tarjetas con foto, podio |
| `js/online.js` | Multijugador: sala, código, partida rápida, snapshots, reconexión |
| `js/entrada.js` | Teclado y controles configurables |
| `js/ajustes.js` | Ajustes de controles táctiles: tamaño, opacidad, sensibilidad, zurdo y editor para mover botones |
| `js/progreso.js` | Nivel, XP, monedas, desbloqueos con precio/nivel, misiones diarias y logros |
| `js/liga.js` | Liga de 5 fechas (tabla, resultados simulados, campeón) y pantalla de Carrera |
| `js/decorado.js` | Decorado extra: árbitro, bancas, marcadores con el puntaje, luces, banderines, estrellas, guirnaldas, sombrillas, gaviotas, nubes y sol |
| `js/modelos.js` | Lector mínimo de modelos .glb y reemplazo de las palmeras de la playa |
| `js/main.js` | Arranque |

## Dónde tocar
- **Sonidos** → `js/sonido.js` (se disparan con `fx('s', nombre)`)
- **Balance de golpes / IA** → `reglas.js`
- **Golpe especial (meteoro)** → `specAdd` y `spike` en `reglas.js`
- **Red / lag** → `online.js`
- **Botones y pantallas** → `index.html` + `menu.js` + `css/main.css`

## App de Android (APK)
- Descarga: https://github.com/Nicolah22/voley3d/releases/tag/app-android (archivo **Voley3D.apk**).
- La app carga el juego desde GitHub Pages: cada cambio del juego llega solo, sin reinstalar. Necesita internet.
- Se construye sola con GitHub Actions (`.github/workflows/apk.yml`) cuando cambia algo en `app/`, o a mano desde la pestaña Actions → "APK Android" → Run workflow.
- Configuración en `app/` (Capacitor): `capacitor.config.json`, pantalla de "sin internet" en `app/www/error.html`, pantalla completa en `app/android-extra/MainActivity.java`.

## Sin internet
`sw.js` guarda el juego la primera vez que se abre con internet. Después se puede jugar contra la CPU, el torneo, entrenar y el tutorial sin conexión (en el navegador y en la app). Con internet siempre carga la versión nueva.

## Créditos de modelos 3D
- `assets/modelos/palmera.glb`: Palm Tree de **Quaternius** (licencia CC0, uso libre). Se carga con `js/modelos.js`.
- `assets/modelos/ciudad/*.glb`: City Builder Bits de **KayKit** (Kay Lousberg, licencia CC0). Se usan en la cancha de noche y se descargan solo al usar ese escenario.
- `assets/modelos/acantilado.glb`: "Little Private Beach" de **Carson Lam** (Poly Pizza, licencia CC-BY: requiere dar crédito). Solo se usan las rocas y la vegetación como acantilados de la playa.
