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
   alturas y anchos distintos; los carteles, a la escala de las personas (hubo un indicador con el nombre de cada calle y se quitó en la 1.43.0: no hacía falta). En el móvil y la tableta, cada grupo empieza con su cartel.
7. **Un sitio, no una página con dibujos.** Lo que se maneja o se ve en la portada es un objeto creíble de ese lugar y a
   su escala. Entre los edificios hay caminos de tierra, a la medida de las personas: hubo una calzada, y se quitó porque
   no cabía un coche. El idioma se elige en el panel de información (punto 14). Los enlaces a la lista y al 3D son también objetos del prado (punto 14).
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
11. **La cuerda** (1.38.0; corta desde la 1.43.0; `calle/cuerda.js` y `cuerda.css`). Cuelgan de ella una tela, donde se
   busca; cuatro etiquetas, una por tipo de filtro, que se quedan de color si hay uno puesto; y la mochila de «Mi lista»,
   que se llena al apuntar recursos. En la portada ancha va sobre el tablón de novedades, entre dos postes clavados en el
   suelo, en los huecos que lo separan de los edificios; en lo demás, en la cabecera. Es siempre el mismo campo, que
   `tiende()` coloca: al escribir en la portada se pasa a los resultados sin perder el cursor. Se descartaron un quiosco
   al que preguntar, que no estaría dentro de los edificios, y un globo.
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
14. **Sin pie: lo que decía está en el prado** (1.42.0; agrupado en la 1.43.0). Un mirador, una tarima con un atril que
   lleva a la lista y una maqueta que lleva al 3D (desde la 1.55.0; antes, un catalejo); y un panel con los cinco idiomas arriba y, debajo, la autoría, la
   privacidad, la versión y las licencias, que abren los detalles. En la portada están en la ladera; dentro de un edificio
   y en el móvil, en una franja de prado al final. Antes eran cuatro objetos sueltos (con un poste para los idiomas) y
   había demasiados, sobre todo en el centro. Lo que se pierde: en el móvil hay que bajar hasta el final para cambiar de
   idioma. Lo que dice de privacidad distingue las tres vistas, porque no tratan los mismos datos: si una cambia, se cambia
   ese texto (`inf_priv_t`, en `calle/textos.js`). La versión sale del `?v=` de `calle.js`.
15. **El título, en el cartel de la entrada** (1.43.0), con el escudo, la comunidad y el total de recursos. En la 1.42.0
   iba con el buscador en una pancarta que cruzaba la pantalla: medida con la gente que pasea, tenía unos 45 metros, y
   parecía una barra de menús disfrazada. Se descartaron partirla en dos y un arco de entrada en la colina, que no
   llevaría a ningún camino. En el móvil el cartel va al principio de la página.
   Son dos enlaces (1.43.1): de la línea hacia arriba, al grupo de Telegram; hacia abajo, a todos los recursos. Al señalar
   uno se ilumina solo esa parte.
16. **Las personas se giran sin saltos** (1.42.0 y 1.43.0). Estrechar el dibujo hasta voltearlo dejaba ver que es plano, y
   cambiar de una postura a otra de golpe tampoco era natural. Una postura es una lista de números (`postura()`), y al
   girar, al pararse y al arrancar se pasa de una a otra poco a poco: cada pie da su paso, el cuerpo se funde de una vista a
   la siguiente y la velocidad sube y baja, con el paso a la par para que el pie no resbale.
17. **La gente lee el tablón** (1.43.0). Quien pasa por delante se para ante una hoja, o dos, en un sitio libre, y sigue
   hacia donde iba. En el móvil hay un camino al pie del tablón para eso.
18. **Las fichas son objetos del campus** (1.43.0). La información es el panel del prado visto de cerca; la ficha de un
   recurso y la de compartir, un tablón con tejadillo del color del edificio y una hoja clavada, de papel claro también de
   noche. Lo que se desplaza es la hoja: los botones, en el corcho, quedan siempre a la vista.

19. **La página de cada autor** (1.44.0), `#autor/<nombre>`: todos sus recursos, con los filtros puestos, para compartirla
   con un enlace o un QR. Se llega pulsando su nombre en cualquier ficha. La dirección sale del nombre sin mayúsculas ni
   tildes, así que un nombre escrito de otra forma sería otra página: las firmas distintas de una misma
   persona se unen a mano en `UNE` (`calle.js`), con el visto bueno de Juanjo, y sus direcciones llevan a la página unida. En
   las fichas no cambia la firma. Un recurso de varios autores está en la de cada uno.
20. **Los paseantes llevan la carpeta de un autor** (1.44.0). Casi todo en la escena se pulsa, y ellos parecían incompletos.
   Al señalar a uno, o tocarlo, se para, mira de frente y dice de quién son los recursos que lleva y cuántos (punto 22); al pulsar se abre la
   página del autor. Se sortean sin dar más peso a quien tiene más, y cambian al salir de la pantalla. El paseante lleva la
   carpeta, no es el autor: no se le pone una cara inventada a una persona real. Es un adorno con función: a lo mismo se
   llega por las fichas, también con el teclado. Con el dedo se sigue el toque (`pointerdown` y `pointerup`), porque la
   figura se mueve y el `click` cae en lo de detrás. Se descartaron un recurso al azar, que hicieran de guías y que cada
   uno fuera un visitante real, que obligaría a registrar visitas.
21. **Cada autor, con su aspecto** (1.45.0). La gente se dibuja por piezas en el navegador (`figuras.js`): diez peinados, la piel, la
   chaqueta, el pantalón y un complemento. La ropa, el complemento y la carpeta salen del nombre del autor y no cambian; el pelo
   y la piel se sortean cada vez que entra, porque quien pasea no es el autor (punto 22). Al salir uno de la pantalla entra otro autor, y no se repite ninguno hasta que han salido todos; los que ya
   han salido se guardan en el navegador (`calleAutores`), para seguir en la próxima visita. Quien
   entra evita la chaqueta, el peinado y la mezcla de piel y pelo de los que ya se ven. Hay los mismos paseantes a la vez que antes. El nombre sale solo al señalar o tocar: siempre a la vista, la calle se llenaría de letreros en movimiento.

22. **Quien pasea aprende con el autor** (1.46.0; hasta la 1.49.1 decía «Soy fan de X», idea de Juanjo). Al señalarlo o tocarlo dice en un bocadillo «Aprendo con X. ¿Quieres ver sus
   N recursos?», en lugar de enseñar solo el nombre. Así su aspecto no se confunde con el del autor, y no hay que adivinar el
   sexo por el nombre ni quitar del sorteo la barba o el velo. Se descartó asignar el sexo por el nombre: muchos no lo dicen y
   un fallo recae en una persona real.
   «Aprendo con» (1.50.0) es más propio de un campus que «fan». Se descartaron «alumno» y «discípulo», que obligan a elegir
   el sexo de cada figura, y «voy a clase de», que da por hecho que todos los autores dan clase.
23. **Cuantos más recursos, más carga** (1.47.0). Con un recurso lleva una hoja; de 2 a 9, una carpeta; de 10 a 24, una pila de
   carpetas sobre los dos brazos; con 25 o más, un carrito lleno de papeles del que tira (1.48.0, idea de Juanjo). Por la
   escalinata, en la bici y con el crío no va nadie con carrito: ese autor le toca a otro paseante. Cuenta los mismos que dice el bocadillo, con los filtros puestos. Se descartó decirlo con la
   edad del paseante: no se entendería, él no es el autor y habría menos variedad.
24. **Diez paseantes en todos los tamaños** (1.49.0, a petición de Juanjo; antes, ocho, y cuatro en la tableta). En el
   ordenador, los dos nuevos miran edificios, uno por cada camino. En la tableta y el móvil se reparten por los caminos, en
   sentido contrario al que ya pasea y con las paradas en otro tramo, para que no se junten.
25. **La accesibilidad la abre un globo en el cielo**, junto al sol. Qué ofrece y por qué, en el ADR 0010.
26. **En la escalinata, cada uno por su derecha** (1.49.1): quien sube y quien baja se cruzan sin atravesarse.
27. **El panel son dos tablas en los mismos postes** (1.51.0): la de los idiomas, crema, y la de la información, azul, con
   la «i». En una sola parecían nueve botones iguales. En vertical no caben entre el camino y los tejados.
28. **La gente ocupa el ancho del camino** (1.51.0, a petición de Juanjo: antes iban todos por el borde de abajo). Cada uno
   anda a una altura que cambia poco a poco, y quien está más cerca pasa por delante. No llegan a la orilla de arriba, y donde
   se paran van por el lado de fuera, para no tapar los rótulos más que de paso.
29. **Siete frases para hablar del autor** (1.52.0, idea de Juanjo): aprendo con, conoces a, me gusta lo que hace, acabo de
   descubrir a, me han hablado muy bien de, vengo de probar algo de y te recomiendo a. Quien entra toma la que menos digan los
   demás y la mantiene mientras se le ve. La pregunta es siempre la misma, para saber qué pasa al pulsar. Todas valen para un
   autor con un solo recurso, no dicen su sexo ni dan por hecho que dé clase.
30. **Los edificios de arriba van seguidos y el tablón, al final** (1.53.0, idea de Juanjo). Entre la Biblioteca y Dirección y
   jefatura, el tablón y los postes dejaban a este último como si fuera de otra calle.
31. **El cartel dice «Campus del Repositorio de recursos educativos digitales»** (1.54.0, a petición de Juanjo), con «Campus»
   en grande y el resto algo más pequeño, para que quepa y se entienda de un vistazo dónde se está.
32. **Una maqueta para el 3D y la palabra «Catálogo» en el atril** (1.55.0, a petición de Juanjo). El catalejo que llevaba al 3D
   hacía pensar en mirar de lejos. La maqueta es el mismo campus en volumen, y sus edificios se levantan al señalarla. Se
   descartaron las gafas de dos colores y el visor, que parecen exigir un aparato, y el cubo, ajeno a la escena. El atril dice
   «Catálogo» y no «Lista», que no se entendía y se confundía con «Mi lista».
33. **Las etiquetas y la mochila dicen qué son, y se quita el quiosco** (1.57.0, a petición de Juanjo). De cada objeto cuelga
   un cartoncillo, «Filtros» y «Mi lista»; en catalán, gallego y euskera la palabra es más corta que en el resto de la
   página, para que quepa. No se dice «Favoritos», que en el catálogo son otra cosa. El edificio «Todos los recursos»
   repetía lo que ya abre el cartel de la entrada: en su sitio va la escalinata, que así no toca los edificios. En el móvil
   y la tableta, los edificios que quedan solos en la última fila van centrados.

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

La versión 1.43.0 se probó el 31-12-2026 en los tres navegadores, a 1840, 1366, 810, 412 y 317 píxeles: sin desborde
horizontal, búsqueda desde la portada, filtros, los cinco idiomas y las fichas. En 25 minutos simulados de paseo por cada
tamaño (1840, 810 y 412), todos los que se pararon en el tablón siguieron en su sentido y nadie ocupó el sitio de otro. En un
giro, ninguna parte del cuerpo se mueve más de 3,2 unidades (de 102 que mide una persona) entre dos cuadros.
