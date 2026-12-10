# PROMPT PARA CLAUDE CODE — App "Ancla" (juego de anclaje para personas autistas)

> Copia todo lo que está debajo de esta línea y pégalo en Claude Code.

---

## 0. Tu rol

Actúa como un **desarrollador senior de videojuegos y apps web** con experiencia en:
- Diseño accesible y neurodivergente (autismo, sobrecarga sensorial, regulación emocional).
- Progressive Web Apps (PWA) que funcionan sin conexión y se abren desde el navegador del teléfono.
- Juegos calmantes ("cozy / calm games"), sin presión, sin puntajes y sin fallar.

Trabaja con calma, por fases, y **muéstrame un plan antes de escribir código** (usa el modo plan). Al final de cada fase, detente, resume lo que hiciste en lenguaje simple y espera mi confirmación.

---

## 1. La idea del proyecto

Quiero una app-juego llamada **"Ancla"** (nombre provisional) para **personas autistas** (adolescentes y adultos). Sirve como **anclaje**: algo a lo que pueden volver en cualquier momento, sobre todo durante una **crisis** (meltdown, shutdown, sobrecarga sensorial, ansiedad), pero también en momentos tranquilos para practicar.

Requisitos clave:
1. **Se usa desde el teléfono sin descargar nada**: se abre con un link en el navegador (Chrome en Android, Safari en iPhone). Opcionalmente se puede "Agregar a pantalla de inicio" (PWA).
2. **Funciona sin internet** después de la primera visita.
3. **Se abre en menos de 2 segundos** y llega a la ayuda en **1 solo toque**.
4. **Privacidad total**: no hay cuentas, no hay servidor, no hay analytics, no hay publicidad. Todos los datos se guardan solo en el teléfono.
5. Idioma: **español (Chile)**, con textos cortos y literales. Deja la estructura lista para agregar otros idiomas.
6. **Debe funcionar en cualquier teléfono**, incluidos teléfonos antiguos y baratos (Android con 2 GB de RAM, iPhone antiguos), y debe sentirse como **una app de verdad** (pantalla completa, ícono propio, sin barra del navegador, sin cortes ni esperas).
7. **Nunca puede fallar en una crisis**: si algo se rompe (una animación, el almacenamiento, un mini juego), el Modo crisis, Respirar y las Tarjetas para comunicar deben seguir funcionando.

---

## 2. Principios de diseño para personas autistas (OBLIGATORIOS)

Aplica estos principios en TODAS las pantallas. Si una decisión de diseño los contradice, gana este listado.

**Sensorial**
- Colores suaves y de bajo contraste en el fondo (pasteles apagados, beige, azul grisáceo, verde salvia), pero texto con contraste suficiente (WCAG AA mínimo).
- **Nada de** destellos, parpadeos, colores neón, animaciones rápidas, sacudidas de pantalla, confeti ni sorpresas.
- Animaciones lentas y predecibles (mínimo 600 ms, curvas suaves). Respeta `prefers-reduced-motion` y ofrece un interruptor propio "Movimiento: sí / no".
- **Sonido apagado por defecto**. Si se activa: sonidos suaves, sin subidas bruscas de volumen, generados con Web Audio API (sin archivos con derechos de autor). Control de volumen dentro de la app.
- Vibración (háptica) opcional y apagada por defecto. Nota: la Vibration API no funciona en iPhone; la app debe funcionar igual sin ella.
- Modo oscuro y modo claro, y respeta `prefers-color-scheme`.

**Cognitivo y emocional**
- **Sin puntajes, sin tiempo límite, sin perder, sin errores, sin "¡Muy bien!" exagerado**. Nada que juzgue.
- Lenguaje **literal, corto y concreto** (máx. 1 idea por frase). Sin metáforas, sin ironía, sin emojis ambiguos.
- Cada pantalla hace **una sola cosa**. Máximo 3–4 opciones visibles a la vez.
- **Predecible**: los botones siempre están en el mismo lugar. Un botón fijo "Salir / Volver" en la misma esquina en todas las pantallas.
- El usuario **siempre controla**: puede pausar, salir o repetir en cualquier momento. Nada empieza solo sin avisar.
- Botones grandes (mínimo 56×56 px), mucho espacio entre ellos, fáciles de tocar con manos temblorosas.
- Íconos + texto juntos (nunca solo ícono). Pictogramas claros.
- Tipografía muy legible: **Atkinson Hyperlegible** (alojada localmente, no desde Google en tiempo real), tamaño base 18 px, ajustable.

**Seguridad**
- Esto **no es un dispositivo médico ni reemplaza a profesionales**. Muéstralo una vez en la bienvenida, con lenguaje amable.
- Botón "Necesito ayuda de una persona" siempre accesible (ver pantalla 9).

---

## 3. Stack técnico (simple a propósito)

- **HTML + CSS + JavaScript puro** (módulos ES), **sin frameworks y sin paso de build**, para que sea liviano, rápido y fácil de mantener por alguien que no es experto.
- Si consideras que un bundler (por ejemplo Vite) es realmente necesario, explícame por qué antes de usarlo.
- **PWA**: `manifest.webmanifest` + `service-worker.js` con estrategia cache-first para funcionar offline.
- **Almacenamiento**: `localStorage` para ajustes simples; **IndexedDB** para fotos y datos más pesados (usa una mini librería propia o `idb-keyval` si hace falta, copiada localmente).
- **Animaciones**: CSS + `<canvas>` / `requestAnimationFrame`. Sin librerías pesadas.
- **Hosting gratuito**: GitHub Pages (preferido) o Netlify. Debe servirse por **HTTPS** (requisito de PWA).
- Pruebas: Lighthouse (PWA, Accesibilidad, Rendimiento), axe-core y Playwright para pruebas en tamaño móvil.

### Estructura de carpetas esperada

```
ancla/
├── index.html
├── manifest.webmanifest
├── service-worker.js
├── CLAUDE.md                 # notas del proyecto para futuras sesiones
├── .claude/
│   └── agents/               # agentes especializados (ver sección 7.1)
├── README.md                 # cómo correr, probar y publicar (en español simple)
├── assets/
│   ├── fonts/                # Atkinson Hyperlegible (local)
│   ├── icons/                # íconos de la app (192, 512, maskable)
│   └── pictos/               # pictogramas (ver sección 6)
├── css/
│   ├── base.css              # variables, tipografía, colores, temas
│   └── components.css
├── js/
│   ├── app.js                # arranque y router simple (hash routing)
│   ├── storage.js            # TODO acceso a datos pasa por aquí
│   ├── settings.js
│   ├── audio.js              # sonidos generados con Web Audio API
│   ├── i18n/es-CL.json       # TODOS los textos de la app
│   └── screens/              # un archivo por pantalla
└── tests/
```

---

## 3.1 Velocidad y compatibilidad (OBLIGATORIO)

Una persona en crisis no puede esperar. Estas metas son reglas, no sugerencias.

**Presupuesto de rendimiento**
- Carga inicial (HTML + CSS + JS críticos): **< 60 KB comprimidos (gzip)**.
- Cada mini juego se carga **solo cuando se abre** (`import()` dinámico), nunca al inicio.
- Primera pantalla visible (LCP) **< 1,5 s** en un teléfono de gama baja con 4G lento (simular en Chrome DevTools: "Slow 4G" + CPU 4× más lenta).
- Desde la segunda visita (con service worker): apertura **< 0,5 s**, incluso en modo avión.
- Animaciones a 60 fps. Si los fps bajan de 45, la app reduce sola la cantidad de partículas o efectos (modo liviano automático).
- En `<canvas>`, limitar `devicePixelRatio` a máximo 2 para no saturar teléfonos con pantallas de alta resolución.
- Pausar todas las animaciones y sonidos cuando la app pasa a segundo plano (`visibilitychange`) para ahorrar batería.
- Imágenes en formato WebP con respaldo PNG; íconos en SVG.

**La ruta de crisis es sagrada**
- El Inicio, el Modo crisis, Respirar y las Tarjetas para comunicar van en el **paquete crítico**: se cargan primero y se precargan en el service worker en la instalación.
- El Modo crisis y Respirar deben funcionar **aunque falle IndexedDB o localStorage** (por ejemplo, Safari en modo privado): usa valores por defecto en memoria y envuelve todo acceso a datos en `try/catch`.
- Si un mini juego da error, muestra un mensaje tranquilo ("Esto no se pudo abrir. Volvamos al inicio.") y vuelve al Inicio sin pantallas de error técnicas.

**Compatibilidad mínima**
- Android 8+ con Chrome, Samsung Internet y Firefox.
- iPhone con iOS 15+ (Safari).
- Pantallas desde 320 px de ancho hasta tablets.
- Sin funciones de JavaScript que no estén soportadas en esos navegadores (revisar en https://caniuse.com/). Si usas algo moderno, agrega un respaldo.

**Que se sienta como una app de verdad**
- `display: "standalone"`, `theme_color` y `background_color` calmados, íconos *maskable* (192 y 512 px) y `apple-touch-icon` para iPhone.
- Pantalla de bienvenida (splash) del mismo color que la app, sin animación.
- Respetar el notch y los bordes del teléfono (`env(safe-area-inset-*)`).
- Evitar recargas accidentales al deslizar hacia abajo (`overscroll-behavior: none`) y la selección de texto accidental en los juegos.
- **No bloquear el zoom** del usuario (es una regla de accesibilidad).
- Botón amable "Agregar a pantalla de inicio" con instrucciones específicas para Android y para iPhone (en iPhone se hace desde el botón Compartir).
- **Actualizaciones silenciosas**: una nueva versión nunca debe cambiar la app mientras alguien la está usando. Se aplica solo la próxima vez que se abre.

**Que los datos no se pierdan**
- Llamar a `navigator.storage.persist()` para pedir almacenamiento persistente.
- En iPhone, Safari puede borrar los datos de sitios web que no se usan por varios días si la app no está agregada a la pantalla de inicio. Explícalo al usuario con lenguaje simple y recomiéndale agregarla a la pantalla de inicio y usar "Exportar mis datos".

---

## 4. Pantallas de la app (qué hace cada una)

### Pantalla 1 — Inicio (la "casa")
- Fondo calmado, sin nada moviéndose rápido.
- **Botón enorme arriba: "Estoy en crisis"** → lleva directo a la Pantalla 2.
- Debajo, 3–4 botones grandes: "Respirar", "Jugar tranquilo", "Mis cosas", "Tarjetas para comunicar".
- Ícono pequeño de engranaje para Ajustes.

### Pantalla 2 — Modo crisis (lo más importante)
- Pantalla casi vacía. Fondo de un solo color suave. Pantalla siempre encendida (Wake Lock API si está disponible).
- Pregunta UNA cosa, con 3 botones grandes con pictograma:
  - "Hay mucho ruido / mucha luz" → abre la actividad sensorial favorita del usuario (o "Respirar" por defecto) con la pantalla aún más oscura.
  - "No puedo hablar" → abre Tarjetas para comunicar (Pantalla 7).
  - "Solo quiero algo para mirar" → abre "Mirar" (animación lenta y repetitiva, sin interacción obligatoria).
- Si el usuario no toca nada en 20 s, **no pasa nada** (no hay alertas ni sonidos). Solo se muestra un texto pequeño: "Estoy aquí. Toca cuando quieras."
- El usuario puede configurar en Ajustes cuál es su "anclaje preferido" para que el botón de crisis vaya directo ahí.

### Pantalla 3 — Respirar
- Un círculo/burbuja que crece (inhalar) y se achica (exhalar). Ritmo por defecto 4 s inhalar – 6 s exhalar, ajustable.
- Texto mínimo: "Inhala" / "Exhala". Opción de ocultar el texto.
- Opción de vibración suave sincronizada (si el teléfono lo soporta) y sonido suave opcional.
- Sin contador de "rondas completadas" visible por defecto.

### Pantalla 4 — Juegos tranquilos (mini actividades de anclaje)
Cada mini juego: sin metas, sin final obligatorio, se sale cuando quiero. Implementa al menos estos 6:
1. **Plástico de burbujas**: tocar burbujas que se revientan con un "pop" suave; al terminar, se llenan de nuevo lentamente.
2. **Cuentas en un hilo**: deslizar cuentas de colores de un lado a otro con el dedo (como un ábaco).
3. **Arena / partículas**: tocar y arrastrar deja un rastro de partículas que se desvanece lento.
4. **Ordenar colores**: arrastrar fichas a su color. No hay error: si se suelta en el lugar equivocado, la ficha vuelve suavemente.
5. **Lámpara de lava / Mirar**: formas que se mueven muy lento; no requiere tocar nada.
6. **5-4-3-2-1 (sentidos)**: guía paso a paso: "Nombra 5 cosas que ves", "4 que puedes tocar", etc. Un paso por pantalla, botón "Siguiente" grande, opción de saltar.

Deja la arquitectura lista para agregar más mini juegos fácilmente (un archivo por juego con una interfaz común: `start()`, `pause()`, `stop()`).

### Pantalla 5 — Mis cosas (anclaje personal)
- El usuario puede guardar cosas que lo calman: fotos (mascota, lugar seguro, persona), frases propias, una lista de "cosas que me ayudan".
- Las fotos se guardan **solo en el teléfono** (IndexedDB), comprimidas.
- Modo "Mi lugar seguro": muestra las fotos una por una, lento, con transición suave.

### Pantalla 6 — Cómo me siento (opcional, nunca obligatorio)
- Escala visual simple de 5 niveles con colores y pictogramas (tranquilo → muy sobrecargado).
- Si marca nivel alto, sugiere suavemente (sin presionar) ir a Modo crisis.
- Historial privado y simple (un calendario de colores). Botón para borrar todo.

### Pantalla 7 — Tarjetas para comunicar (para cuando no puedo hablar)
- Tarjetas grandes de pantalla completa para **mostrar a otras personas**, con texto grande y pictograma:
  - "No puedo hablar ahora."
  - "Necesito silencio."
  - "Por favor no me toques."
  - "Necesito un lugar tranquilo."
  - "Estoy bien, solo necesito tiempo."
  - "Soy autista. Necesito ayuda." (con un texto breve opcional para desconocidos)
- El usuario puede **crear, editar, ordenar y borrar** sus propias tarjetas.
- Al mostrar una tarjeta: pantalla completa, brillo alto opcional, texto enorme.

### Pantalla 8 — Ajustes
- Sonido (on/off, volumen), vibración, movimiento, tema claro/oscuro, tamaño de letra, velocidad de respiración, anclaje preferido para el modo crisis, idioma.
- Contacto de confianza (nombre + teléfono) para la Pantalla 9.
- **Exportar mis datos** (archivo JSON) e **Importar** (para cambiar de teléfono).
- **Borrar todos mis datos** (con confirmación clara y tranquila).

### Pantalla 9 — Necesito ayuda de una persona
- Botón para llamar al contacto de confianza (`tel:`) y botón para enviarle un mensaje predefinido (`sms:`), editable por el usuario.
- Números de emergencia **configurables** (no los dejes fijos en el código). Para Chile, deja como sugerencia editable: Emergencias / ambulancia **131**. Agrega un comentario en el código: `// VERIFICAR números oficiales vigentes antes de publicar`.

### Pantalla 10 — Bienvenida (solo la primera vez)
- 3 pantallas cortas máximo: qué es la app, que todo se guarda en el teléfono, y que no reemplaza ayuda profesional.
- Botón "Saltar" visible. Nunca vuelve a aparecer salvo que el usuario la abra desde Ajustes.

---

## 5. Dónde y cómo se guardan los datos

- **Nada sale del teléfono.** Sin backend, sin cookies de terceros, sin Google Analytics, sin fuentes cargadas desde servidores externos.
- `localStorage` (clave `ancla:settings`): ajustes.
- `IndexedDB` (base `ancla-db`):
  - `photos` — fotos de "Mis cosas" (Blob comprimido, máx. ~1280 px).
  - `cards` — tarjetas de comunicación.
  - `moods` — registros de "Cómo me siento" (fecha + nivel).
  - `items` — frases y lista de "cosas que me ayudan".
- Todo el acceso a datos pasa por `js/storage.js` (una sola puerta de entrada).
- Exportar/Importar en JSON (las fotos en base64 dentro del JSON).
- Incluye un número de versión del esquema de datos y una función de migración.

---

## 6. Fuentes de información que debes consultar y respetar

Usa estas páginas como referencia para las decisiones de diseño y técnicas. Cuando tomes una decisión basada en una de ellas, déjalo anotado en `CLAUDE.md`.

**Accesibilidad y diseño para autismo / neurodivergencia**
- WCAG 2.2 (W3C): https://www.w3.org/TR/WCAG22/
- W3C — Making Content Usable for People with Cognitive and Learning Disabilities: https://www.w3.org/TR/coga-usable/
- Gobierno del Reino Unido — Dos and don'ts on designing for accessibility (incluye póster de diseño para usuarios autistas): https://accessibility.blog.gov.uk/2016/09/02/dos-and-donts-on-designing-for-accessibility/
- National Autistic Society (Reino Unido): https://www.autism.org.uk/
- Autistic Self Advocacy Network: https://autisticadvocacy.org/
- Autismo España: https://autismo.org.es/

**Pictogramas**
- ARASAAC (pictogramas libres, Gobierno de Aragón): https://arasaac.org/ — Revisa y respeta su licencia (Creative Commons BY-NC-SA, con atribución). Descarga los pictogramas necesarios y guárdalos en `assets/pictos/` (no los cargues en tiempo real). Agrega la atribución en Ajustes → "Créditos".

**Tipografía**
- Atkinson Hyperlegible (Braille Institute): https://www.brailleinstitute.org/freefont/ — alojar localmente.

**PWA y APIs web**
- MDN — Progressive Web Apps: https://developer.mozilla.org/es/docs/Web/Progressive_web_apps
- web.dev — Learn PWA: https://web.dev/learn/pwa/
- MDN — Service Worker API: https://developer.mozilla.org/es/docs/Web/API/Service_Worker_API
- MDN — IndexedDB: https://developer.mozilla.org/es/docs/Web/API/IndexedDB_API
- MDN — Web Audio API: https://developer.mozilla.org/es/docs/Web/API/Web_Audio_API
- MDN — Vibration API: https://developer.mozilla.org/es/docs/Web/API/Vibration_API
- MDN — Screen Wake Lock API: https://developer.mozilla.org/es/docs/Web/API/Screen_Wake_Lock_API
- MDN — prefers-reduced-motion: https://developer.mozilla.org/es/docs/Web/CSS/@media/prefers-reduced-motion

**Publicación**
- GitHub Pages: https://pages.github.com/

---

## 7. Plan de trabajo por fases

Trabaja en este orden. Al final de cada fase: corre las pruebas, **llama a los agentes revisores (sección 7.1)**, corrige lo que encuentren, haz un commit con un mensaje claro, y explícame en 3–5 líneas simples qué hiciste, qué encontraron los agentes y qué puedo probar en mi teléfono.

0. **Fase 0 — Equipo de agentes**: inicializa git y crea los 5 agentes de la sección 7.1 en `.claude/agents/`. Muéstrame la lista y espera mi confirmación.
1. **Fase 1 — Base**: estructura de carpetas, `CLAUDE.md`, `README.md`, estilos base (colores, tipografía, temas), router simple, Pantalla 1 (Inicio) y Pantalla 8 (Ajustes básicos).
2. **Fase 2 — PWA**: manifest, íconos, service worker, funcionamiento offline. Probar con Lighthouse.
3. **Fase 3 — Lo esencial para crisis**: Pantalla 2 (Modo crisis), Pantalla 3 (Respirar), Pantalla 7 (Tarjetas), Pantalla 9 (Ayuda).
4. **Fase 4 — Juegos tranquilos**: los 6 mini juegos de la Pantalla 4.
5. **Fase 5 — Personal**: Pantalla 5 (Mis cosas), Pantalla 6 (Cómo me siento), exportar/importar/borrar.
6. **Fase 6 — Pulido y pruebas**: Bienvenida, revisión completa de accesibilidad, pruebas en tamaño móvil (360×740 y 390×844), modo avión, iPhone/Safari.
7. **Fase 7 — Publicación**: instrucciones paso a paso (en español simple) para publicar en GitHub Pages y obtener el link para compartir.

---

## 7.1 Equipo de agentes (subagentes de Claude Code)

Crea estos 5 subagentes como archivos Markdown en `.claude/agents/`. Cada archivo lleva un encabezado YAML con `name`, `description` y `tools`, y debajo las instrucciones del agente. Los revisores **solo leen y prueban; no editan código**. Ellos entregan un informe corto con problemas ordenados por gravedad, y tú (el agente principal) haces las correcciones.

Al final de cada fase, lanza los revisores que correspondan **en paralelo**.

1. **`autism-ux-reviewer`** — Experto en diseño para personas autistas y neurodivergentes.
   - Revisa cada pantalla contra la sección 2 de este prompt y las fuentes de la sección 6.
   - Busca: textos largos o ambiguos, metáforas, animaciones rápidas, sonidos inesperados, demasiadas opciones, cualquier cosa que juzgue o presione (puntajes, tiempo, "error"), botones que cambian de lugar.
   - Pregunta clave: *"¿Esto podría aumentar la sobrecarga de alguien que está en crisis?"*
   - Herramientas: Read, Grep, Glob.

2. **`accessibility-auditor`** — Auditor de accesibilidad WCAG 2.2 AA.
   - Corre axe-core con Playwright en viewport móvil, revisa el contraste, el tamaño de los botones, las etiquetas ARIA, el orden del foco, el soporte para lector de pantalla (TalkBack / VoiceOver), `prefers-reduced-motion` y el zoom.
   - Herramientas: Read, Grep, Glob, Bash.

3. **`performance-guardian`** — Guardián de la velocidad.
   - Mide el peso del paquete crítico (gzip) contra el presupuesto de la sección 3.1, corre Lighthouse en modo móvil con CPU lenta, detecta dependencias innecesarias, código no usado y animaciones que bajan de 60 fps.
   - Si algo pasa del presupuesto, la fase **no** se considera terminada.
   - Herramientas: Read, Grep, Glob, Bash.

4. **`pwa-offline-specialist`** — Especialista en PWA y modo sin conexión.
   - Verifica el manifest, los íconos, el service worker (precarga de la ruta de crisis, versión del caché, actualizaciones silenciosas), el funcionamiento en modo avión, la instalación en Android e iPhone y `navigator.storage.persist()`.
   - Herramientas: Read, Grep, Glob, Bash.

5. **`mobile-qa-tester`** — Probador de teléfonos y de casos difíciles.
   - Con Playwright, prueba en tamaños 320×568, 360×740 y 390×844, en Chromium y WebKit (Safari).
   - Casos obligatorios: modo avión, almacenamiento bloqueado (modo privado), toques rápidos repetidos, girar la pantalla, salir y volver a la app a mitad de un juego, letra al 200 %, modo oscuro, sin vibración (iPhone).
   - Confirma que la ruta Inicio → Modo crisis → Respirar / Tarjetas **siempre** funciona.
   - Herramientas: Read, Grep, Glob, Bash.

Escribe las instrucciones de cada agente en español, con lenguaje claro, y agrega al final de cada una el formato del informe:
```
## Resultado: APROBADO / CON OBSERVACIONES / BLOQUEANTE
- [Gravedad alta/media/baja] Problema — dónde — cómo arreglarlo
```

---

## 8. Criterios de aceptación (checklist final)

- [ ] Desde que se abre el link hasta el Modo crisis: **1 toque**.
- [ ] Lighthouse: Accesibilidad ≥ 95, Rendimiento ≥ 90, PWA instalable.
- [ ] axe-core sin errores críticos.
- [ ] Funciona en modo avión después de la primera visita.
- [ ] Funciona en Chrome Android y Safari iOS (sin vibración en iOS, sin errores).
- [ ] Sin sonidos ni animaciones bruscas en ninguna pantalla. Con "Movimiento: no", nada se anima.
- [ ] Ningún texto supera 2 líneas en móvil sin necesidad.
- [ ] Ninguna petición de red a servidores externos (verificar en la pestaña Network).
- [ ] Todos los textos están en `js/i18n/es-CL.json`, ninguno escrito directo en el código.
- [ ] Botón "Volver/Salir" en el mismo lugar en todas las pantallas.
- [ ] Peso total de la app (sin fotos del usuario) < 2 MB.
- [ ] Paquete crítico < 60 KB gzip; LCP < 1,5 s con "Slow 4G" + CPU 4× más lenta.
- [ ] Segunda apertura < 0,5 s, también en modo avión.
- [ ] Probado en Chromium y WebKit, en 320, 360 y 390 px de ancho.
- [ ] Modo crisis, Respirar y Tarjetas funcionan aunque el almacenamiento esté bloqueado.
- [ ] Se instala en la pantalla de inicio y se abre a pantalla completa, sin barra del navegador.
- [ ] Los 5 agentes revisores dieron "APROBADO" en la última fase.

---

## 9. Reglas para ti, Claude Code

- Explícame tus decisiones en **lenguaje simple**, en primera persona ("decidí usar X porque…").
- Comenta el código de forma breve, solo donde aporta.
- Si algo de este prompt es ambiguo o contradictorio, **pregúntame antes** de decidir.
- No agregues dependencias externas sin justificarlo.
- No agregues funciones que no pedí (especialmente nada de puntajes, logros, rachas, notificaciones push o redes sociales).
- Mantén `CLAUDE.md` actualizado con: decisiones tomadas, fuentes usadas, cómo correr el proyecto y qué falta.
- Recuerda siempre: **la persona que usa esta app puede estar en su peor momento. Todo debe ser calmado, simple y predecible.**

Empieza ahora con el **plan de la Fase 0 y la Fase 1** y espera mi confirmación.
