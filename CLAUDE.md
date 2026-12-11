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

## Fase 1 (prevenir · anticipar · calmar · recuperarse)
- Nuevas tiendas en IndexedDB (versión 2): `battery`, `places`, `crises`, `plan`. Se exportan, importan y borran con el resto.
- `js/voice.js`: voz del teléfono (speechSynthesis). Interruptor debajo del texto de cada tarjeta y del pasaporte. Apagado por defecto; se recuerda en `settings.voice` ('off' | 'on').
- `js/soundscape.js`: paisajes de sonido con Web Audio, en un AudioContext propio (no se suspende al cambiar de pantalla). Aviso fijo abajo con botón Detener.
- `js/geo.js`: ubicación solo cuando la persona toca un botón. Nunca en segundo plano. Rutas con enlace a Google Maps.
- Medidor de ruido: solo analiza el nivel; no conecta el micrófono a ningún grabador. Medida aproximada.
- El Modo crisis anota solo la hora de inicio (en el teléfono) para ofrecer "Recuperarme" durante 3 horas.
- Router: cada pantalla recibe un contenedor nuevo (se evita que los eventos se acumulen al volver a una pantalla).

## Fase 2
- `js/learn.js`: conteos y promedios (no IA). Solo sugiere cuando hay datos mínimos (2 crisis anotadas, 5 registros de batería). Anota qué herramientas se abren en los 60 min después de "Estoy en crisis".
- Resumen de hoy en localStorage `ancla:hoy` (`loadSnap/saveSnap/rebuildSnap`): el Inicio se dibuja de una vez, sin esperar IndexedDB y sin saltos. Se rehace al abrir la app.
- IndexedDB v4: tiendas `events` (agenda) y `sounds` (sonidos propios, Blob).
- Recordatorios con archivos .ics: el calendario del teléfono avisa (una web no puede avisar con la app cerrada sin servidor).
- `audio.js`: en los juegos manda `settings.gameSound` (interruptor al empezar cada juego); fuera de los juegos, `settings.sound`.
- La primera pantalla se muestra sin fundido (velocidad en crisis).

## Rediseño tipo app
- Portada estática en `index.html` (aparece al instante, antes del JS). Botones "Entrar" y "Estoy en crisis". No se muestra la primera vez ni si `settings.cover === false`.
- Barra inferior con 5 pestañas fijas: Inicio · Calma · Jugar · Comunicar · Yo (`drawTabs` en app.js). Oculta en crisis, juegos, pantallas inmersivas (`imm`) y modo simple.
- Inicio: botón de crisis + UNA tarjeta "Para hoy" (prioridad: recuperarse > actividad próxima > registrar batería > práctica) + 4 accesos rápidos.
- `screens/hub.js`: pestañas Calma, Comunicar y Yo como listas de opciones grandes con descripción.
- Modo simple (`settings.mode = 'simple'`): crisis + 4 botones grandes con dibujos; Ajustes solo manteniendo presionado 2 s.
- Tarjetas con dibujo grande, en dos grupos ("Lo que siento" / "Lo que necesito", con baño, agua, comida, dolor, cansancio, casa, pausa, sí, no). Selector de dibujo al editar.
- `screens/firstthen.js`: tablero "Primero y después" (estado en localStorage `ancla:primero`).

## Fase 3 (innovación y accesibilidad)
- Textos divididos: `js/i18n/es-CL.js` (lo que se usa al abrir) y `js/i18n/es-CL-extra.js` (se carga en paralelo; las pantallas que se cargan después lo esperan). Un texto nuevo va en el archivo de su pantalla.
- `screens/bubble.js` Mi burbuja: capa negra con una luz que respira, sonido y vibración solo si la persona los eligió (`bubbleSound`, `bubbleVibe`). En crisis, "mucho ruido o luz" entra directo.
- `screens/body.js` Mi cuerpo: mapa del cuerpo (interocepción) → sensación → sugerencias de herramientas.
- `screens/setup.js` Preparar Ancla: lista con pasos que se detectan solos y pasos que se marcan a mano (`ancla:setup`).
- Tarjetas con foto propia (`card.photo` Blob, se exporta como `photoURL`).
- Accesibilidad global en app.js: `sayButtons` (dice el nombre de cada botón) y `noRepeat` (ignora toques a menos de 0,7 s). No aplican dentro de los juegos.
- `manifest.webmanifest` tiene atajos (mantener presionado el ícono en Android): Crisis, Mi burbuja, Respirar, Tarjetas.

## Fase 4 (voz y sensibilidad)
- `voice.js`: `voiceKind` female | male | device | own; `voiceName`; `voiceRate`. El género se deduce por el nombre de la voz (los navegadores no lo informan); si no hay voz de ese tipo, se ajusta el tono. "Mi propia voz": grabación por tarjeta (`card.audio`, máx. 15 s); sin grabación, se usa la voz del teléfono.
- Copia de datos: cualquier Blob en una fila se exporta como `<campo>__url` y se recupera al importar (fotos y grabaciones).
- `screens/sensory.js` Perfil sensorial: 4 preguntas → ajusta sonido, luz (tema oscuro + `softScreen`), movimiento y vibración, y muestra qué cambió.
- Pantalla suave: `html[data-soft]` agrega una capa cálida y más oscura sobre todo (también se aplica en el script del `<head>`, sin destellos).

## Fase 5 (género, voz, fondos, solo mirar)
- Género (`settings.gender`: f | m | n): se pregunta al inicio (bienvenida) y una vez a quien ya usaba la app. Textos con variantes `{{masculino|femenino|neutro}}` (las resuelve `t()` con `gx()`). La voz sigue el género salvo que se haya elegido a mano (`voiceKindSet`). La tarjeta guardada de cansancio se actualiza sola si no fue editada.
- Voz: arreglado el error de Chrome (hablar justo después de cancelar no sonaba); se guarda la frase actual; si en 1,5 s no empieza, se reintenta con la voz por defecto; se prefieren voces sin internet. Botones: "Hablar en voz alta" / "Dejar de hablar" / "Repetir en voz alta".
- Fondos (`settings.bg`): ambiente, liso, aurora, olas, estrellas, burbujas — solo CSS, muy lentos, quietos con "Movimiento: No". El degradado base va en `<html>` para que los fondos se vean.
- `js/scenes.js` + `screens/look.js` "Solo mirar": acuario, gatito durmiendo, luciérnagas, pétalos, nubes, aurora, lámpara de lava y mis fotos (acercamiento lento). Se recuerda la última escena (`lookScene`).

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
