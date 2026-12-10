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
