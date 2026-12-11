# Ancla

Ancla es una app web tranquila para personas autistas. Sirve como anclaje en una crisis o en cualquier momento.
Se abre desde el teléfono con un link, sin descargar nada, y funciona sin internet después de la primera visita.

## Qué tiene

- **Botón grande "Estoy en crisis"** en el Inicio. Llega a la ayuda en 1 toque.
- **Modo crisis** con 3 opciones: mucho ruido o luz, no puedo hablar, solo quiero mirar.
- **Respirar**: un círculo que crece y se achica (4 s inhalar, 6 s exhalar; se puede cambiar).
- **Juegos con etapas** (sin perder y sin tiempo): Memoria (12), Mandala (10), Laberinto (12), Rompecabezas (10) y Ordenar colores (10).
- **Mi jardín**: cada etapa completa planta una flor. Así se ve el avance sin puntajes.
- **Juegos libres**: burbujas, cuentas, arena, mirar y 5 sentidos.
- **3 ambientes de colores**: Mar, Bosque y Atardecer, cada uno en claro y oscuro.
- **Tarjetas para comunicar** a pantalla completa, editables.
- **Mis cosas**: fotos, frases y cosas que ayudan. "Mi lugar seguro" muestra las fotos lento.
- **Cómo me siento**: escala de 5 colores con historial privado de 28 días.
- **Ayuda de una persona**: llamar o enviar un mensaje a la persona de confianza, y números de emergencia.
- **Ajustes**: sonido y vibración (apagados por defecto), movimiento, colores, tamaño de letra, velocidad de respiración, anclaje preferido, copia de datos y borrar todo.

## Novedades (Fase 1: prevenir, anticipar, calmar, recuperarse)

- **Mi batería**: registro diario de energía, qué descarga y qué recarga, con gráfico de 7 días.
- **Sonidos**: ruido marrón, lluvia, olas y latido lento, generados sin internet. Siguen sonando al cambiar de pantalla.
- **Lugares seguros**: guarda lugares tranquilos; muestra el más cercano y la ruta caminando. También está en el Modo crisis.
- **Enviar mi ubicación** a la persona de confianza por mensaje o WhatsApp (solo cuando se toca el botón).
- **Medir el ruido** con el micrófono, sin grabar. Avisa con calma si el ruido se mantiene alto.
- **Mi plan de crisis y pasaporte** para mostrar a otras personas.
- **Después de la crisis**: cuidarse primero y, si se quiere, anotar qué pasó para ver patrones.
- **Voz en las tarjetas**: interruptor debajo del texto de cada tarjeta, apagado por defecto.

Nota: la ubicación y el micrófono solo funcionan con HTTPS (por ejemplo GitHub Pages), no en la vista previa de Claude.

## Novedades (Fase 2: Ancla aprende de ti)

- **Lo que Ancla aprendió**: patrones simples (días con batería baja, hora de las crisis, qué ayuda más), con gráficos. Todo se calcula en el teléfono.
- **Modo crisis personalizado**: si hay datos suficientes, muestra "Lo que más te ha ayudado antes" debajo de las 4 opciones (que no cambian de lugar).
- **Mi agenda**: actividades con plantillas, paso a paso (historia social), qué llevar y qué hacer si hay sobrecarga. Se pueden agregar al calendario del teléfono para que avise antes.
- **Temporizador visual** para transiciones.
- **Práctica diaria de 2 minutos** (opcional, "Hoy no" sin culpa). Cada día de práctica suma una flor al jardín.
- **10 sonidos** generados y **Mis sonidos**: subir un archivo o grabar un sonido propio.
- **Sonido de los juegos**: se elige al empezar cada juego (apagado por defecto).
- **8 juegos con etapas (124 etapas)**: Memoria 20, Mandala 16, Laberinto 20, Rompecabezas 16, Ordenar 15, Atrapa estrellas 15, Patrones 15, Encajar formas 12. Nuevo juego libre: Caleidoscopio.

## Rediseño (como una app)

- Portada al abrir con "Entrar" y "Estoy en crisis".
- Barra inferior con 5 secciones: Inicio, Calma, Jugar, Comunicar y Yo.
- Inicio más limpio: botón de crisis, una sola tarjeta "Para hoy" y 4 accesos rápidos.
- Modo simple para personas que necesitan más apoyo: 4 botones grandes con dibujos y Ajustes protegidos.
- Tarjetas con dibujos grandes y tarjetas de necesidades básicas. Nuevo: "Primero y después".

## Novedades (Fase 3)

- **Mi burbuja**: escudo sensorial. Pantalla casi negra, una luz que respira, y si la persona quiere, su sonido y una vibración suave.
- **Mi cuerpo**: tocar dónde se siente algo y cómo; Ancla sugiere qué puede ayudar.
- **Preparar Ancla**: lista para dejar todo listo (para la persona o sus cuidadores).
- **Fotos propias en las tarjetas** (por ejemplo, el baño de la casa).
- **Decir el nombre de los botones** en voz alta e **ignorar toques repetidos** (Ajustes → Accesibilidad).
- **Atajos desde el ícono** en Android: mantener presionado el ícono de Ancla.

## Novedades (Fase 4: voz y sensibilidad)

- **Voz para comunicar**: femenina, masculina, una voz exacta del teléfono o **mi propia voz** grabada en cada tarjeta. Velocidad lenta o normal.
- **Mi perfil sensorial**: 4 preguntas que ajustan sonido, luz, movimiento y vibración.
- **Pantalla suave**: menos brillo y tono cálido para sensibilidad a la luz.

## Novedades (Fase 5)

- Al inicio se elige **cómo quiere que Ancla le hable** (mujer, hombre o palabras neutras): frases y voz quedan de acuerdo.
- **Voz arreglada** y botones más claros: "Hablar en voz alta" y "Repetir en voz alta".
- **Fondos** para elegir (también animados muy suaves): aurora, olas, estrellas, burbujas, liso.
- **Solo mirar**: 8 escenas relajantes (acuario, gatito, luciérnagas, pétalos, nubes, aurora, lava y tus propias fotos).

## Probarla en el computador

La app necesita un pequeño servidor. Si abres `index.html` con doble clic, no funciona.

```powershell
cd C:\proyectos\ancla
npx serve .
```

Después abre en el navegador la dirección que aparece (por ejemplo `http://localhost:3000`).

## Publicarla gratis en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `ancla`).
2. Sube todos los archivos de esta carpeta.
3. En el repositorio ve a **Settings → Pages**, elige la rama `main` y la carpeta `/ (root)`, y guarda.
4. En 1 o 2 minutos tendrás un link como `https://TU-USUARIO.github.io/ancla/`. Ese link se abre en cualquier teléfono.

## Cuando cambies algo

Sube el número en `service-worker.js` (por ejemplo `ancla-v1` → `ancla-v2`). Así los teléfonos reciben la versión nueva la próxima vez que abran la app.
Si agregas un archivo nuevo, agrégalo también a la lista `FILES` del mismo archivo.

## Privacidad

No hay cuentas, servidor, analytics ni publicidad. Todo se guarda solo en el teléfono (localStorage e IndexedDB).

Ancla no es un tratamiento médico y no reemplaza a profesionales de la salud.
