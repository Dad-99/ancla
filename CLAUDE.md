# CLAUDE.md — Ancla

Notas para seguir trabajando en el proyecto con Claude Code. El documento de requisitos es `prompt_claude_code_app_anclaje_autismo.md`.

## Regla principal
La persona que usa esta app puede estar en su peor momento. Todo debe ser calmado, simple y predecible.
Nada de puntajes, tiempos límite, errores, destellos, sonidos inesperados o animaciones rápidas.

## Cómo está hecha
- HTML + CSS + JavaScript puro (módulos ES), sin frameworks y sin paso de build.
- Rutas con `#nombre` (sin barras), por ejemplo `#crisis` o `#juego-burbujas`. Están definidas en `js/app.js`.
- **Ruta de crisis** (se carga al inicio): `home`, `crisis`, `breathe`, `cards`, `help`, `look` (+ `games/lava.js`). Todo lo demás se carga con `import()` al abrirlo.
- Cada pantalla es una función `(main, ctx) => { stop, pause, resume }`. Cada juego cumple la misma interfaz.
- Todos los textos están en `js/i18n/es-CL.js`. No escribir textos directo en el código.
- Todo acceso a datos pasa por `js/storage.js`: ajustes en localStorage (`ancla:settings`); fotos, tarjetas, ánimo y frases en IndexedDB (`ancla-db`). Si el almacenamiento falla, todo sigue en memoria.
- Sonidos generados con Web Audio API (`js/audio.js`), apagados por defecto y con volumen tope bajo.
- `service-worker.js`: precarga todo, cache-first. Sin `skipWaiting()`, así las actualizaciones se aplican la próxima vez que se abre la app. **Subir `VERSION` en cada cambio** y agregar los archivos nuevos a `FILES`.

## Juegos con etapas
- Interfaz: el módulo exporta `stages` y `start(el, etapa, terminar)`. El contenedor (`js/screens/game.js`) muestra el camino de etapas, la etapa y la pantalla de "etapa completa".
- Progreso en localStorage `ancla:progress` ({ juego: etapas completas }), incluido en exportar/importar/borrar.
- No se puede perder, no hay tiempo, no hay puntajes. Cada etapa completa = una flor en "Mi jardín".
- Si agregas un juego con etapas: regístralo en `STAGED` y `STAGE_COUNT` (game.js), en `GAMES`/`GAME_TITLES` (app.js) y en `FILES` del service worker.

## Colores
- 3 paletas (`data-pal`: mar, bosque, atardecer) × claro/oscuro (`data-mode`). `data-dim="1"` atenúa en el modo crisis.
- Los acentos `--a1`…`--a6` se usan en íconos, juegos y jardín. Los juegos de canvas leen los colores con `cssVar()`.
- Un script corto en `<head>` pone la paleta antes de dibujar, para que no haya destellos de color.
- Nunito (títulos) usa `font-display: optional`: nunca hay un salto de letra en pantalla.

## Decisiones tomadas
- Ajustes con botones "Sí / No" escritos en vez de interruptores: más literal y mejor para lectores de pantalla.
- Si la persona elige un anclaje preferido, "Estoy en crisis" va directo ahí (sin dejar historial, para que "Volver" no vuelva a entrar al modo crisis).
- "Volver" siempre lleva a una pantalla fija (la "parent" de cada ruta), no al historial del navegador: es predecible.
- La bienvenida también muestra "Estoy en crisis", para que nadie tenga que leerla durante una crisis.
- El canvas limita `devicePixelRatio` a 2. Si los fps bajan de 45, los juegos pasan solos a modo liviano.
- El número de emergencia de Chile (131) es solo una sugerencia editable. VERIFICAR números oficiales vigentes antes de publicar.
- Íconos dibujados a mano en `js/icons.js` (SVG de línea).

## Mediciones (Chrome, 360×740)
- Paquete crítico: ~24 KB gzip (presupuesto: 60 KB). Los módulos críticos se precargan en paralelo (`modulepreload`).
- LCP primera visita con Slow 4G + CPU 4×: ~1,0 s (meta: < 1,5 s).
- Segunda apertura sin internet: ~0,2 s hasta el botón de crisis.
- axe-core (WCAG 2.2 AA): sin errores en modo claro y oscuro.

## Pendiente
- Pictogramas de ARASAAC (licencia CC BY-NC-SA, uso gratuito aprobado): descargarlos a `assets/pictos/`, agregarlos a las tarjetas y a los créditos.
- Probar en un iPhone real (Safari) y en un Android antiguo real.
- Probar con personas autistas y ajustar según lo que digan.
