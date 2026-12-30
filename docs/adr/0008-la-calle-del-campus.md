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
   alturas y anchos distintos; los carteles, a la escala de las personas; el nombre de cada calle, en un indicador
   junto a la escalinata. En el móvil y la tableta, cada grupo empieza con su cartel.
7. **Un sitio, no una página con dibujos.** Lo que se maneja o se ve en la portada es un objeto creíble de ese lugar y a
   su escala. Entre los edificios hay caminos de tierra, a la medida de las personas: hubo una calzada, y se quitó porque
   no cabía un coche. El idioma se elige en un poste con cinco tablas sin punta (no señalan ningún sitio), junto a la escalinata (son botones); dentro de un
   edificio y en el móvil está también al pie. Los enlaces a la lista y al 3D son también objetos del prado (punto 14).
8. **Movimiento realista, y con medida.** Lo hace `calle/movimiento.js`. Fuera, la gente pasea por los caminos, sube y
   baja la escalinata, se para, conversa, y a veces pasa una bici. Las piernas se calculan a partir del pie, que mientras
   apoya no se desliza por el suelo, y los pies van por la parte baja del camino para no tapar los nombres. Dentro solo se
   mueve el edificio señalado con el ratón o el teclado (en una pantalla táctil, el que queda en medio), porque los
   catorce a la vez distraen. Ese edificio, además, enciende sus luces.
9. **Se puede parar.** Con «reducir el movimiento» en el sistema, la gente sale quieta. En un equipo lento (más del 40 %
   de los cuadros por debajo de 40 por segundo) se paran solas las nubes, los árboles y las estrellas.
10. **Iconos antes que texto en los botones** (1.36.1), con su nombre al señalarlos y para el lector de pantalla. El de
   volver es una miniatura de la calle con una flecha. Desde la 1.39.0, también los de la ficha y los de compartir, y cada
   recurso se puede compartir desde fuera, sin abrirlo.
11. **La cuerda** (1.38.0, `calle/cuerda.js` y `cuerda.css`). Arriba, entre dos postes clavados en el prado, cuelgan una
   pancarta, donde se busca; cuatro etiquetas, una por tipo de filtro, que se quedan de color si hay uno puesto; y la
   mochila de «Mi lista», que se llena al apuntar recursos. Son el campo y los botones de antes, en el mismo sitio en
   toda la página. Se descartaron un quiosco al que preguntar, que no estaría dentro de los edificios, y un globo.
12. **El tablón de novedades y el cartel del total** (1.40.0). El tablón enseña tres recursos recientes, uno por autor (un
   solo autor puede dar de alta muchos el mismo día), y lleva a `#novedades`: lo de los últimos 30 días o, si son menos de
   nueve, los nueve últimos. En la lista y en el 3D se ven los mismos (`de=novedades` y `solo`, ADR 0009). El cartel del
   césped dice cuántos recursos hay en total, sin filtros. El tablón ocupa el sitio del panel de guías, que se quitó: la
   guía «Vibe coding en marcha» es ahora un recurso más, en la Biblioteca y en Tecnología y programación. Se descartó que
   las novedades las llevaran las personas que pasean: habría que perseguirlas.
13. **El rótulo del edificio en la ficha** (1.41.0). En novedades, en las búsquedas y en «Todos los recursos» se mezclan
   recursos de varios edificios, y una etiqueta de texto por ficha costaba de leer. Cada una lleva una franja con el
   color, el dibujo y el nombre de su edificio, y el apartado, aparte. El color solo no basta: hay edificios de tonos
   parecidos. Si el recurso está en otro edificio más, a la derecha va el dibujo del segundo, que lleva a él.
14. **Sin pie: lo que decía está en el prado** (1.42.0). Un atril con una relación lleva a la lista; un catalejo de
   mirador, al 3D; y un panel dice la autoría, la privacidad, la versión y las licencias, y abre los detalles. En la
   portada están en la ladera; dentro de un edificio y en el móvil, en una franja de prado al final. Lo que dice de
   privacidad distingue las tres vistas, porque no tratan los mismos datos: si una cambia, se cambia ese texto
   (`inf_priv_t`, en `calle/textos.js`). La versión sale del `?v=` de `calle.js`.
15. **La pancarta lleva también el título** (1.42.0). Es una sola tela, con el escudo y el título impresos y el buscador
   en un parche cosido. En pantallas estrechas no cabe y son dos, cada una en su cuerda.
16. **Al girarse, las personas no se ponen de canto** (1.42.0). Estrechar el dibujo hasta voltearlo dejaba ver que es
   plano. Ahora pasan por la postura intermedia: de perfil, de frente y de perfil hacia el otro lado, sin avanzar.

## Consecuencias

- Un edificio nuevo en `clasificacion.json` aparece con un dibujo de reserva hasta que tenga el suyo en `dibujar.mjs`
  (`S`, el interior; `F`, el tejado; `MED`, las medidas) y su movimiento en `movimiento.js` (`ESCENA`). Los de la zona «Materias» van en la calle de abajo.
- `campus/textos.js` lo usan las dos páginas: al cambiarlo hay que mirar las dos.
- La calle no se instala ni se abre sin conexión, como sí hace el 3D (ADR 0006).

## Validación

Probada el 30-12-2026 con Playwright en Chromium, Firefox y WebKit, en escritorio y móvil: recuento de cada edificio,
apuntar, ordenar, enlace y QR de la lista, vaciar y deshacer, búsqueda, filtros, tema, los cinco idiomas, dirección
corta y paso al mismo edificio en 3D. Sin desborde horizontal a 1920, 1366, 810 y 317 píxeles de ancho.

La versión 1.36.0 se probó el mismo día en los tres navegadores: lo anterior, fotogramas de la marcha y de los catorce
interiores, el poste de idiomas, que ninguna cabeza tape un nombre y que nada se mueva con el movimiento reducido. En
Firefox sin tarjeta gráfica iba a 20-37 cuadros por segundo; con el modo para equipos lentos, a 59-61.
