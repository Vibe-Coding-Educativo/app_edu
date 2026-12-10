# 6. El campus, instalable y sin conexión

Fecha: 2026-12-10 · Estado: aceptado

## Contexto

Juanjo preguntó si el campus (ADR 0004) se podía hacer instalable y, vista la propuesta, pidió hacerlo. El campus ya
tenía icono, título y una página adaptada al móvil; le faltaban la ficha de instalación y una copia en el dispositivo.

## Decisión

1. **La ficha de instalación**, en los cinco idiomas: `campus/manifest.<idioma>.webmanifest`. La página enlaza la
   castellana y `textos.js` la cambia por la del idioma de la página, también al elegir otro. Todas tienen el mismo
   `id` (`./`), así que es una sola aplicación. Iconos de 192 y 512 píxeles hechos con `rsvg-convert` a partir de
   `icono.svg`, y uno de 512 «maskable» (el arco reducido al 80 % sobre cielo y hierba hasta los bordes), para que
   Android lo recorte sin comerse el dibujo. El color de la barra (`theme-color`) sigue al tema: `#cfe6f5` de día y
   `#0a1230` de noche, el `--fondo` de cada uno.
2. **La copia, en `campus/sw.js`** (un *service worker*), con su alcance en `campus/`:
   - La página y los JSON (`../datos/recursos.json`, `clasificacion.json`) se piden **primero a la red**. La copia
     solo se usa si no hay red o si la red tarda más de 4 segundos. Así, con conexión, el campus instalado es el mismo
     que el de la web: cada versión y cada aplicación nueva llegan al momento, sin avisos de actualización.
   - Lo que lleva versión en la dirección (`?v=`) se sirve de la copia, porque no cambia nunca. Al guardar una
     versión nueva se borra la anterior del mismo archivo.
   - Lo demás (capturas, iconos, letra, escudo) se sirve de la copia y se pone al día por detrás. Las capturas se
     guardan a medida que se ven, no todas de golpe: son unas 345 y pesan unos 6 MB.
   - Solo se guarda lo que se pide con GET al propio sitio. La gente del campus (bilateria.org, ADR 0005) y las
     aplicaciones de cada cuadro van siempre a la red.
   - En la primera visita, la página ya se ha cargado cuando la copia empieza a funcionar. Por eso `campus.js` le
     manda la lista de lo cargado (`performance.getEntriesByType('resource')` y los iconos), y la copia lo guarda.
     Así, desde la segunda vez, el campus se abre sin red.
   - El nombre de la copia (`campus-1`) solo cambia si cambia su forma. Al activarse una copia con otro nombre,
     se borran las anteriores.
3. **Sin botón de instalar**: basta el del navegador, porque Juanjo no quiere más botones en el campus (09-12-2026).
   En la ventana «Qué es el campus» hay una línea (`cred_instalar`) que dice cómo instalarlo y que sin conexión
   también se abre.

## Consecuencias

- Se instala desde Chrome y Edge (Android, Windows, Linux, macOS) y en iPhone con «Añadir a pantalla de inicio».
  Firefox de escritorio no instala webs, pero también usa la copia, así que sin red el campus se abre igual.
- Sin conexión se recorre con lo último que se vio: los datos de la última visita y las capturas que ya se
  hayan mirado. Lo no visto sale sin captura, y abrir una aplicación sigue necesitando red.
- Al publicar una versión no hay nada más que tocar: las `?v=` de `index.html` bastan. `sw.js` solo se cambia si
  cambia la forma de la copia, y entonces se sube el nombre de `CACHE`.
- Al probar en local hace falta el servidor de siempre (puerto 8377): `localhost` admite la copia como si fuera https.

## Validación

Probado con Playwright el 10-12-2026, en Chromium de escritorio y de móvil y en Firefox, con el servidor local:

- Chromium da la ficha sin errores y la página por instalable (`Page.getInstallabilityErrors` vacío).
- Tras una visita con red, sin conexión la página se abre con sus 389 aplicaciones, sin el aviso de fallo y sin
  errores de JavaScript, también en Firefox.
- Un aula visitada con red («El día a día» de «Organizar la clase») se vuelve a abrir sin red con sus 11 capturas.
- `probar-web` en móvil y escritorio, en Chromium y Firefox, sin errores ni desbordamiento.

Sin comprobar todavía en un móvil de verdad: la instalación desde Chrome de Android y desde Safari de iPhone.
