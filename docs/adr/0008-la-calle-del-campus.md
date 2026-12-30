# 8. La calle: el campus visto de frente

Fecha: 2026-12-30 · Estado: aceptado

## Contexto

El campus en 3D (ADR 0004) es vistoso, pero hay que recorrerlo para llegar a un recurso. Juanjo pidió una vista más
práctica, con un aspecto parecido (no igual) al de su Escuela Bilateria: «el campus virtual está muy bien pero no es
práctico, es llamativo pero con poca usabilidad».

## Decisión

1. **Una página nueva, `calle/`**, en este mismo repositorio: dos calles de edificios vistas de frente, uno por tema.
   Se pulsa un edificio y salen sus recursos, por apartados. Tiene buscador, filtros (nivel, tipo, semáforo e idioma) y
   una ficha por recurso.
2. **La lista sigue siendo la portada.** Su botón grande, que llevaba al campus en 3D, lleva ahora a la calle. El campus
   en 3D no cambia de dirección, porque el bot ha publicado enlaces a él; se entra desde la calle. Desde un edificio de
   la calle se pasa al mismo edificio en 3D (`campus/#<edificio>`).
3. **Los mismos datos.** Lee `datos/recursos.json` y `campus/clasificacion.json` cada vez que se abre: lo que el bot da
   de alta aparece solo, sin tocar nada aquí. Lo que aún no tiene sitio sale en «Todos los recursos», como novedad, y al
   buscar. `#<número>` es la dirección corta de un recurso, igual que en el 3D; es la que se comparte, porque vale
   aunque el recurso cambie de sitio.
4. **Los cinco idiomas.** El idioma, el tema y los nombres de edificios, aulas, niveles y tipos los da
   `campus/textos.js`; los textos propios están en `calle/textos.js`.
5. **«Mi lista».** Se apuntan recursos, se ordenan, se les pone un nombre y se comparten con un enlace, un código QR o
   una hoja impresa con el QR de cada uno. Se guarda en el navegador (`calleLista`) y la lista compartida viaja entera en
   el enlace (`#lista/<nombre>/<claves en base 36>`): no hay servidor. Es una sola lista por navegador, y es aparte de los
   favoritos de la vista de lista.
6. **Los dibujos son propios**, no los de la Escuela Bilateria. Son SVG hechos con programa: `calle/dibujar.mjs` escribe
   `calle/dibujos.js`. Lo que se decidió al verlos: el interior a la vista, sin puertas ni ventanas ni objetos al pie;
   alturas y anchos distintos; el panel de guías, a la escala de las personas; el nombre de cada calle, en un indicador
   junto a la escalinata. En el móvil y la tableta, cada grupo empieza con su cartel.

## Consecuencias

- Un edificio nuevo en `clasificacion.json` aparece con un dibujo de reserva hasta que tenga el suyo en `dibujar.mjs`
  (`S`, el interior; `F`, el tejado; `MED`, las medidas). Los de la zona «Materias» van en la calle de abajo.
- `campus/textos.js` lo usan las dos páginas: al cambiarlo hay que mirar las dos.
- La calle no se instala ni se abre sin conexión, como sí hace el 3D (ADR 0006).

## Validación

Probada el 30-12-2026 con Playwright en Chromium, Firefox y WebKit, en escritorio y móvil: recuento de cada edificio,
apuntar, ordenar, enlace y QR de la lista, vaciar y deshacer, búsqueda, filtros, tema, los cinco idiomas, dirección
corta y paso al mismo edificio en 3D. Sin desborde horizontal a 1920, 1366, 810 y 317 píxeles de ancho.
