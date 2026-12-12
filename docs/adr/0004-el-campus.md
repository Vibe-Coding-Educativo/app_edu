# 4. El campus: el repositorio para recorrerlo andando

Fecha: 2026-12-08 (la plaza, 2026-12-09) · Estado: aceptado

## Contexto

El repositorio enseña sus recursos (388 el 08-12-2026) en una lista de fichas con buscador y filtros. Sirve a quien
sabe lo que busca, pero no invita a mirar: todas las fichas son iguales y las áreas de conocimiento, que son las del
formulario, no dicen qué hay dentro. Juanjo pidió otra forma de verlo, como un campus que se recorre, sin quitar la
que hay.

## Decisión

`campus/` es una segunda vista del mismo repositorio, en
<https://vibe-coding-educativo.github.io/app_edu/campus/>. La lista sigue igual y cada una enlaza a la otra.

- **Una calle, edificios, pasillos y aulas.** Cada edificio es un tema, cada aula un apartado y cada pared un grupo
  de aplicaciones parecidas; cada aplicación es un cuadro con su captura. Los temas son los que busca la gente
  («Organizar la clase», «Jugar y participar», «Matemáticas»…), no las áreas del formulario.
- **Se anda como en un sitio real**: se avanza, se gira, se da la vuelta y se sale por la puerta. La calle se puede
  ver entera en un plano (1.21.0), que sustituye a la antigua vista desde lejos. Los edificios tienen volumen y los
  espacios, mobiliario.
- **Tres formas de llegar a una aplicación**: andando; por la lista de edificios o de aulas, que está siempre a la
  vista; y con el buscador, que dice de cada resultado en qué edificio y aula está y lleva hasta su cuadro.
- **Quien lo visita ve a las demás personas** que están en el campus, como figuras de colores (1.19.0): ADR 0005.
- **Se entra por una plaza** (1.16.0, 09-12-2026). En medio hay un poste con un cartel por calle: arriba, el de todo
  el campus, y debajo, uno por nivel educativo, en flechas a izquierda y derecha, con cuántas aplicaciones tiene cada
  uno. La calle de un nivel es la misma calle, solo con lo de ese nivel. Al fondo de la calle, detrás de quien entra,
  una verja lleva de vuelta a la plaza: se llega dándose la vuelta y andando, o con el botón «Plaza». Lo pidió Juanjo
  («hacer calles por niveles»); se descartó una calle distinta por nivel, porque 323 de las 389 aplicaciones sirven
  para varios y las calles serían casi iguales. El poste sustituye al desplegable de niveles que había arriba a la
  derecha, que no se veía como un sitio y duplicaría la elección.
  **1.17.0.** La primera plaza era un dibujo fijo, y Juanjo pidió que se moviera como el resto («algo más realista»).
  Ahora es una escena en perspectiva como la calle: una plaza cuadrada con seto, el poste en medio, las tres calles
  (delante, a la izquierda y a la derecha) con edificios de volumen en los colores de los temas y, detrás de donde se
  empieza, un arco con el nombre del campus. Se anda con la rueda, el dedo o las flechas, se gira arrastrando y se da
  la vuelta; no se sale de la plaza ni se atraviesa el poste. Al pulsar un cartel se va hasta el poste, se gira hacia
  la calle de ese cartel y se camina hacia ella. El poste tiene cuatro caras con los mismos carteles, una hacia cada
  camino, y en cada una las flechas apuntan a donde queda cada calle vista desde allí (1.30.0; antes eran dos y de lado
  no se leía: ver «El poste de cuatro caras»).
  Lo que queda a la espalda de quien mira (y la cara del poste que no le mira) no se dibuja, y el suelo va en
  baldosas para poder quitar las de detrás: el WebKit de las pruebas pinta en espejo, encima de lo demás, lo que
  queda detrás del ojo. Ese WebKit tampoco dibuja el suelo ni de la plaza ni de la calle, y en la calle pinta en
  espejo la verja de atrás: es anterior a la plaza y sigue sin comprobarse en un Safari de verdad.
  **1.18.0.** Juanjo la vio vacía y demasiado simétrica, también en las calles: «edificios ligeramente diferentes aparte
  del color es lo normal». La plaza tiene ahora edificios alrededor, detrás del seto, y a lo largo de las tres calles;
  árboles, bancos, macetas y farolas, repartidos sin simetría. Cada edificio, de la plaza y de las calles, tiene su alto,
  su fondo, su ancho, sus columnas de ventanas (cuadradas o alargadas), su cornisa y su tono, y en la calle unos llevan
  toldo y otros no; los árboles, farolas y bancos de la acera tampoco siguen un patrón. Todo sale de un azar con semilla
  (el nombre del edificio): cambia de un edificio a otro, pero no de una visita a otra. Juanjo pidió también ver el
  poste más lejos al llegar y poder acercarse: se llega a unos 950 píxeles (antes, 700) y se puede andar hasta 240
  (antes, 340). Como ya hubo problemas de memoria en su móvil, se midió con la pantalla de su móvil (317 × 566,
  densidad 3,4) y la condición fue no gastar más que la 1.17.0: los edificios de la plaza solo tienen las tres caras que
  se ven, y lo que más gastaba eran los árboles y bancos, que se dejaron en los justos. Medido con `cc/tile_memory`: la
  plaza reserva de 8 a 22 MB según hacia dónde se mire (antes, de 10 a 21), la calle de 12 a 21 (antes, de 14 a 24) y la
  vista desde lejos 28 (antes, 32).
- **El semáforo de privacidad** (ADR 0002) es un punto de color en cada cuadro y un apartado en la ficha, con los
  mismos textos que en la lista. Una aplicación en rojo se abre como las demás (desde la 1.24.0; antes no tenía enlace, ADR 0002).
- **Cada sitio tiene su dirección** (`?nivel=primaria#matematicas/numeros/<clave>`), para compartir un edificio, un
  aula o una aplicación. Sin nada detrás, la dirección es la plaza; `?nivel=todos`, la calle de todo el campus. Un
  enlace de antes de la plaza con solo el edificio (`#matematicas`) lleva a ese edificio con todos los niveles.
- **Dirección corta de cada aplicación** (1.32.0): `#<clave>`, solo con el número de la aplicación (las cifras de su
  fecha de alta). Busca dónde cuelga, también en «Novedades», y deja la dirección completa. La pone el bot en el anuncio
  de «¡Comparte tu App!» (ADR 0068 del bot): al darla de alta, la aplicación pasa de «Novedades» a su aula en unos
  segundos, y la dirección completa cambiaría; esta vale siempre, también si un día se cambia de pared.
- **Sin motor gráfico ni bibliotecas**: elementos normales de la página colocados con las transformaciones 3D de CSS.
  Así los rótulos son texto, se llega a todo con el teclado y no hay nada que descargar de terceros. La letra
  (Lexend, licencia OFL) va en `campus/fuentes/`.
- **Se llega por fuera** (1.20.0, 09-12-2026): por el camino, delante del arco de la entrada, con el poste de la plaza
  a la vista a través de él. Por fuera, el arco lleva el escudo del grupo, que enlaza con la web de Vibe Coding
  Educativo, y la bienvenida («Te damos la bienvenida al Campus de Vibe Coding Educativo»); por dentro, el nombre del
  campus. Se entra pulsando el arco o andando. Lo pidió Juanjo; dónde se llega depende del ancho de la pantalla, para
  que la bienvenida quepa entera. Una dirección con un sitio sigue llevando a ese sitio, y «Plaza» lleva a la plaza.
- **En cinco idiomas** (1.20.0): castellano, català, galego, euskara e inglés. Al abrir sale el del navegador, y el
  elegido se guarda en el dispositivo con la misma clave que la lista (`lang`), así que cambiarlo en una vista lo
  cambia en la otra. Se elige en un tablón delante del arco, con la lengua activa resaltada, y en la ventana de
  información. Los textos están en `campus/textos.js`: los de la página, en una tabla por idioma, y los nombres de
  la clasificación (zonas, niveles, tipos, edificios, frases, aulas y paredes), en una tabla con una fila por nombre.
  Un nombre que no esté en ella sale en castellano. Los títulos y las descripciones de las aplicaciones no se
  traducen, porque son de quien las hizo, ni sus nombres cortos de `nombres`, que son nombres propios. Al cambiar de
  idioma se recarga la página, para rehacer todo con los textos nuevos, y se vuelve al mismo sitio.
- **De día o de noche** (1.20.0): al abrir, el tema del sistema; el elegido a mano, en el mismo poste o en la
  ventana de información, se mantiene, también al recargar, hasta que el sistema cambie el suyo, y entonces manda el
  del sistema. Lo fijó Juanjo: «Cuando hay cambio del sistema se cambia solo pero mientras se mantiene el del
  usuario». Se guarda en `sessionStorage` con el tema del sistema de aquel momento, así que otra visita empieza con el
  del sistema.

### Los datos

El campus lee `datos/recursos.json` (ADR 0003), el mismo archivo que la lista, y `campus/clasificacion.json`:

```json
{
 "edificios": [{"id": "…", "nombre": "…", "zona": "…", "color": "#…", "frase": "…",
                "aulas": [{"id": "…", "nombre": "…", "paredes": [{"rotulo": "…", "apps": ["20251210195649238"]}]}]}],
 "nombres": {"20251210195649238": "Bingo Mates"},
 "sin_captura": {"20250709085314895": "cuenta"}
}
```

- La **clave** de un recurso son las cifras de su fecha de alta, que no cambia aunque cambie su enlace.
- `nombres` trae el nombre corto del cuadro cuando no vale el que sale del título (el título hasta el primer
  «:», «-» o paréntesis).
- La captura de un recurso es `campus/capturas/<clave>.webp`, de 640 × 400. La tiene todo recurso colocado que no
  esté en `sin_captura`, que dice por qué no: `cuenta` (solo se ve con una cuenta), `revisada` (se decidió a mano que
  no la tenga) o `pendiente` (está por hacer).
- Lo que esté en el repositorio y no en la clasificación sale en un edificio de **«Novedades»**, al principio de la
  calle, y lo que esté en la clasificación y ya no en el repositorio no se dibuja. Así el campus no se rompe si los
  dos archivos no van a la par.

### Quién coloca lo nuevo

El Bot de IA Educativa (su ADR 0067), como decidió Juanjo el 08-12-2026 («que lo haga el bot»): al dar de alta un
recurso, el modelo que hace la ficha elige su pared y su nombre corto, y el contenedor del semáforo, que tiene
navegador, le hace la captura. Cada noche hace las que falten y quita de la clasificación y de las capturas lo que se
haya dado de baja. Cada cambio es un commit («Campus: …»).

La estructura (qué edificios, aulas y paredes hay) no la toca el bot: se cambia a mano en el archivo. Mover una
aplicación es cambiar su clave de pared. Una pared con muchas más de 15 aplicaciones pide partirla.

Un aula no se llena: si las aplicaciones de una pared no caben en ella con los cuadros a un tamaño legible, el campus
la parte en varias paredes seguidas («Cálculo mental 1 de 2») y el aula pasa a tener más lados. Cuántas caben depende
de la pantalla: unas 8 en un ordenador, 4-6 en un móvil. Desde la 1.15.2, el tamaño mínimo del cuadro en el móvil
deja dos columnas a partir de 300 píxeles de ancho; antes, a 317 cada pared se quedaba en un solo cuadro.

## Evidencia y riesgos

- **El reparto inicial lo hizo una IA** (Claude) a partir de la ficha de cada recurso, y Juanjo no lo ha revisado
  entero: habrá aplicaciones que estarían mejor en otra aula.
- **Dirección y jefatura** (09-12-2026). Lo de gestionar el centro (guardias, sustituciones, horarios, conservatorios
  y calidad) era un aula de «Organizar la clase» y no se encontraba: alguien del grupo preguntó si convendría una
  categoría de dirección o jefatura de estudios. Pasó a un edificio propio, detrás de «Biblioteca», con 19
  aplicaciones en tres aulas. Un enlace antiguo a esa aula (`#organizar/centro/…`) lleva ahora al pasillo de «Organizar la clase».
- **Cómo coloca el bot**, medido el 08-12-2026 con 30 recursos ya colocados, quitando cada uno y pidiéndole su
  sitio: lo puso en la misma aula en 25 (el modelo de las fichas) y en 22 (el modelo de las consultas, más barato);
  los demás quedaron en sitios defendibles (un lanzador de dados, en «Sorteos» y no en «Probabilidad»). Se usa el
  primero: unos 0,03 USD por alta.
- **44 recursos sin captura** al empezar: los de Gemini y AI Studio, que piden cuenta, y otros que no se capturaron.
  Enseñan una lámina con su nombre.
- **Probado** en Chromium y Firefox, en ordenador, móvil y tableta, en claro y en oscuro. En Safari no se ha podido
  comprobar. El Firefox de pruebas, sin tarjeta gráfica, gira a saltos; el resultado final es correcto.
- La calle crece con cada edificio: con muchos más de 12 habría que agruparlos por zonas.
- **La calle, estrecha y alta.** En el móvil mide menos de la mitad que la altura de los edificios y da sensación de
  agobio. El 08-12-2026 se probó en local ensancharla (casi el doble), bajar los edificios y subir un poco el punto
  de vista, en dos grados; a Juanjo no le gustó ninguna de las dos y se deja como está.

### La memoria gráfica (1.15.1)

El mismo día de publicarlo, en un móvil con la pantalla densa y la letra ampliada (unos 317 × 566 píxeles de página,
3,4 de densidad) las fachadas cercanas de la calle desaparecían al avanzar. El navegador reserva memoria gráfica para
cada plano que se dibuja y, cuando no le llega, deja planos sin pintar. Medido en Chromium con esa pantalla
(`cc/resource_memory`, con el seguimiento de memoria de las herramientas de desarrollo): la calle pedía 154 MB, 70 del
suelo y 60 de las fachadas; con el límite puesto en 128 MB se reproducía el fallo.

**Decisión**: todo lo grande se dibuja con planos de un solo color, que el navegador pinta sin reservar memoria: el
camino y el bordillo de la calle (la hierba la pone el terreno), el muro, el contorno y el zócalo de cada cara de un
edificio, y el suelo, el techo y las paredes del pasillo. Solo se dibujan como imagen las piezas pequeñas (ventanas,
tejado, toldo, puertas, carteles), cada una en su plano, a 1-3 píxeles por delante del muro. La calle queda en 54 MB
y el pasillo en 20 (antes 55); con el límite en 96 MB ya no falta nada. Un plano deja de ser «de un solo color» en
cuanto lleva un degradado, un borde, una sombra o algo dentro: por eso no se vuelve a dibujar una fachada o un tramo
de suelo con franjas.

Se descartó partir las fachadas en tiras (medido: gasta más, 301 MB) y fijar la resolución con `will-change` (también
más).

**1.15.2.** No bastó: en ese móvil, al elegir un nivel desaparecían los carteles de la calle hasta tocar la pantalla.
Lo que limita no es la memoria en uso sino la que el navegador reserva contando lo que queda cerca de la vista
(`cc/tile_memory`): 98 MB en la calle, 49 de las ventanas, 23 de las puertas y 13 del tejado y el toldo. Con el límite
en 88 MB o menos, lo recién puesto tras cambiar de nivel se quedaba sin pintar hasta el siguiente movimiento. Ahora
cada ventana son dos planos lisos (marco y cristal), cada puerta cinco (marco, hueco, hoja, marco del cristal y
cristal) y el tejado dos; se pierden el degradado del cristal y el filete oscuro de las ventanas. La calle reserva
24 MB (11 en uso) y seis cambios de nivel seguidos salen completos con el límite en 40 MB. Son unos 800 planos más,
todos lisos; no se ha medido lo que cuestan al mover la escena en un móvil. Además, al cambiar de nivel (desde la
1.16.0, al ir de la plaza a una calle) la calle se vacía y se deja pasar dos fotogramas antes de montar la nueva, para que el navegador suelte lo
anterior. Lo que más reserva ahora son los árboles y los muebles (9 MB) y los carteles (3 MB).
Comprobado el 08-12-2026 en el móvil donde fallaba: con la 1.15.2 ya no desaparecen.

En esa misma pantalla la cabecera, los mandos y la lista de categorías no cabían. Ahora, por debajo de 520 píxeles de
ancho, el título baja a su propia línea cuando hay botón de volver; los mandos de moverse van abajo, sobre la barra
de categorías, y el nivel, bajo los botones de la cabecera; las categorías caben en tres columnas de 317 a 430
píxeles, y la vista desde lejos se encaja entre la cabecera y el botón de bajar, con rótulos de solo el nombre.
Probado en Chromium y Firefox a 317, 390, 820 y 1313 píxeles de ancho; falta verlo en el móvil donde falló.

### La llegada y los idiomas (1.20.0)

Medido en una pantalla de 317 × 566 con la densidad de un móvil: al llegar, delante del arco, se reservan 12 MB; en
la plaza y la calle, lo mismo que en la 1.19 (hasta 24). Los edificios del borde de la plaza que dan al camino de la
entrada llevan también su cara de atrás, con ventanas, para que no se vean huecos al llegar: unos 10 planos más.

Probado en Chromium, Firefox y WebKit, en escritorio y móvil, y a 317 píxeles: llegar, cambiar de idioma y de tema,
entrar por el arco y andando, dar la vuelta, ir a una calle, a un edificio, a un aula y abrir una ficha, en
castellano, catalán e inglés. En catalán, «de» se apostrofa ante vocal («Carrer d’Infantil»). El WebKit de las
pruebas no pinta el suelo de la plaza, como ya pasaba antes; falta verlo en un iPhone.

**1.20.2.** El poste del idioma y del día o la noche tapaba parte de la entrada (lo vio Juanjo). Ahora es un tablón
bajo, en el camino, colocado tan cerca de donde se llega que su borde de arriba queda por debajo del pie del arco y
por encima de los botones de abajo: no tapa el arco ni lo que se ve a través de él. Para eso se llega algo más lejos
del arco cuando la pantalla es baja. A un lado del arco se probó y no cabía en casi ninguna pantalla sin quedar
diminuto. Andando, el tablón se rodea por su derecha; al pulsar el arco, también. Los árboles del camino no se ponen
a menos de 600 de donde se llega, para que no tapen nada. De noche hay estrellas, que son, como las nubes de día,
puntos fijos del fondo, sin piezas nuevas en la escena; también en las ventanas de los pasillos. El campus tiene su
propio icono de pestaña (`campus/icono.svg`, con copias en PNG): el arco verde con el camino, distinto del de la
lista. Probado en Chromium, Firefox y WebKit a 317, 412, 820, 1024, 1366 y 1920 píxeles de ancho.

**1.20.4.** Un cartel en medio del camino no es real (Juanjo: «A la derecha sobre el césped tienes espacio y lo puedes
poner con un poco de ángulo»). El tablón va ahora sobre el césped, a la derecha del camino, girado 30° hacia quien
llega, por delante de los edificios de ese lado (que llegan hasta 1010) y justo a la derecha del arco tal como se ve
al llegar. Su ancho se calcula para que quepa entero teniendo en cuenta que, girado, su extremo derecho queda más
cerca: apaisado si hay sitio (desde unos 1300 píxeles de ancho) y, si no, alto y estrecho, con las placas una debajo
de otra (unos 1000 a 1300). En una pantalla más estrecha, con el arco a lo ancho, no cabe al lado sin quedar
ilegible: queda a la derecha, fuera de la vista, y el aviso de la llegada dice que está allí y que se ve deslizando
el dedo hacia la izquierda. Ya no hay que rodearlo al andar. Probado en Chromium y Firefox a 317, 412, 820, 1024,
1180, 1366 y 1920 píxeles de ancho.

**1.20.5.** Desde la plaza, al darse la vuelta, el arco se ve como por fuera pero de espaldas: el escudo, la banda a
la misma altura con el nombre del campus y, al otro lado del camino, el dorso de madera del tablón (lo pidió Juanjo:
«debería verse lo mismo pero de espaldas»). Al cruzar el arco hacia fuera se sigue andando solo hasta donde se llega
al abrir el campus: pegado al arco, al darse la vuelta solo se veía la plaza por el hueco y parecía que no se había
salido. Y el hueco del seto deja pasar por todo su ancho: antes, a más de 200 del centro, se chocaba con una pared
que no se veía. Probado en Chromium y Firefox, en escritorio y móvil, con la rueda y arrastrando.

### El plano (1.21.0)

La vista desde lejos solo enseñaba la calle en la que se estaba, y desde la plaza o la entrada no se podía abrir.
Juanjo: «o bien dibuja el campus entero (y la opción sale siempre que estemos en la calle) o bien se elimina esa
opción… Yo preferiría ver el campus entero a vista de pájaro». Se ha quitado la vista desde lejos con todo lo que solo
servía para ella (el vuelo de la cámara, los rótulos encima de las azoteas, las azoteas, sus textos y sus teclas) y en
su lugar está el botón «Plano», abajo a la izquierda, siempre a mano: en la entrada, en la plaza, en las calles, en los
edificios y en las aulas.

El plano es un dibujo plano, no la escena 3D vista desde arriba: con 13 edificios por calle y nueve calles, la escena
entera no cabe en la memoria gráfica de un móvil (ver «La memoria gráfica»). Sigue el orden del poste de la plaza: al
norte, la avenida de todo el campus; a cada lado de la plaza, una calle que reparte los niveles, con un ramal por
nivel, los pares a la izquierda y los impares a la derecha, cada uno con sus edificios a los dos lados y en el orden
en que salen andando; al sur, el camino de la entrada con el arco y el tablón. Cada edificio lleva su color y su
nombre, y la plaza, el arco, los edificios y las calles se pueden pulsar: llevan allí como el buscador (por la
dirección), el arco, a donde se llega, y una calle, al punto de ella que se ha tocado (1.29.0, lo pidió Juanjo: antes
solo llevaban a una calle los rótulos con su nombre). Un punto rojo marca dónde está quien mira. Se abre centrado en ese punto, a un tamaño en que se
leen los nombres; «Ver todo» enseña el campus entero; se mueve arrastrando y se acerca con los botones, pellizcando o
con la rueda. Las demás personas salen como puntos en su sitio (ADR 0005), pintados una vez al abrirlo.

Salir: en la plaza, el botón de volver de arriba a la izquierda dice «Entrada» y saca andando por el arco hasta donde
se llega; en la entrada dice «Lista» y lleva al repositorio en forma de lista, como el resto de botones de volver
llevan al sitio anterior.

Probado en Chromium y Firefox en escritorio, móvil y tableta y a 317 píxeles, de día y de noche y en los cinco
idiomas: abrir el plano, «Ver todo», acercar con la rueda, ir a un edificio pulsando (en el móvil, con el dedo), a la
plaza y salir con «Entrada» y «Lista»; con cinco visitantes simulados, sus puntos salen en su calle, su edificio o la
plaza.

**1.21.1.** Lo que vio Juanjo en el plano:
- La entrada costaba de pulsar: el arco era una raya de pocos píxeles. Ahora se pulsa en todo su tramo, del arco a
  donde se llega, con el tablón dentro, y su nombre dice que allí se elige el idioma y el día o la noche.
- El tablón se dibujaba girado al revés. Ahora va en su sitio y con su ancho, de cara a quien llega: el extremo
  derecho queda más cerca de él, como en la escena.
- Al arrastrar el plano con el ratón se seleccionaba el texto de los rótulos y a veces se arrastraba en vez de mover
  el plano. Ahora el plano no deja seleccionar ni arrastrar texto.

En pantallas anchas, los botones de la derecha van en dos filas: arriba, «Buscar», la información y la pantalla
completa; debajo, «Plano» y «Dar la vuelta». Antes iban en tres filas de anchos distintos.

Probado en Chromium y Firefox, en escritorio y móvil: pulsar la entrada con el plano entero a la vista y acercado,
pulsar un edificio con el ratón y con el dedo, y arrastrar empezando sobre un rótulo.

### Todo el campus se recorre andando (1.22.0)

Juanjo preguntó si el recorrido del plano se podía hacer andando, sin pulsar carteles, y pidió «que se pueda recorrer
todo andando». Antes solo se iba andando de la entrada a la plaza y hacia atrás (de un edificio a su calle y de una
calle a la plaza); a una calle se iba con el poste, y a un edificio o un aula, pulsando su cartel.

- **De la plaza se sale por sus cuatro caminos.** El de delante lleva a la avenida (la calle de todo el campus); los de
  los lados, a la calle de los niveles de ese lado: la del oeste, con los niveles que el poste pone a la izquierda
  (Infantil, Secundaria, FP, Personas adultas), y la del este, con los de la derecha. Pasado el seto unos 380, se
  llega a la calle. Al volver por la verja de una calle se aparece en la boca de su camino, de cara al poste. El
  poste sigue llevando a cada calle de un toque.
- **La calle de los niveles** es una calle más, con una bocacalle por nivel en lugar de edificios, a un lado y al otro
  como las puertas, y su nombre en un letrero sobre un poste, en la esquina. Entre una bocacalle y la siguiente del
  mismo lado hay un edificio sin puerta. Por la bocacalle se entra en la calle de ese nivel, y andando hacia atrás
  desde el principio de la calle de un nivel se vuelve a la de los niveles, delante de su bocacalle (también el botón de volver, que allí dice «Niveles»). Su dirección es
  `?calle=niveles-oeste` o `?calle=niveles-este`; para la gente (ADR 0005) es el sitio `cruce-oeste` o `cruce-este`.
- **Se entra en un edificio, un aula o una bocacalle girándose hacia ella y avanzando.** Basta estar girado unos 37°
  o menos hacia un lado: se entra por la puerta más cercana de ese lado (en un margen de casi un paso; las del mismo
  lado están a dos pasos, así que no hay confusión). Hace falta empujar un poco, para no entrar sin querer al
  girarse. Los carteles siguen sirviendo para ir de un toque. Las pistas lo dicen.
- **El plano dibuja las calles de los niveles como se recorren:** las bocacalles alternan a un lado y al otro, en el
  mismo orden, y su nombre, al final de cada una, lleva allí.

El aula no se recorre: es una sala en la que se gira para ver sus paredes, y se sale por su puerta o con el botón de
volver.

Probado en Chromium y Firefox, en escritorio y móvil, con el teclado y arrastrando: salir de la plaza por el norte y
por el oeste, entrar en un edificio, en un aula y en la calle de un nivel girándose y avanzando, y volver por las
verjas hasta la boca de cada camino.

### Cada calle se ve desde la otra tal como es (1.22.1)

En la 1.22.0, al asomarse a una bocacalle se veía una calle genérica (fachadas lisas con ventanas y un edificio al
fondo), y desde la calle de un nivel, de espaldas, solo el seto y una verja: no coincidía con lo que había al entrar.
Ahora:

- **Por cada bocacalle se ven los primeros cuatro edificios de su calle**, los mismos (forma, color, puerta y
  cartel) que al entrar, porque se dibujan con la misma función y la misma semilla. Cada bocacalle es tan ancha
  como una calle, así que en la calle de los niveles la distancia entre bocacalles crece con el ancho de la pantalla
  (`pasoCruce`) y se vuelve a montar al cambiarlo.
- **La calle de un nivel empieza a 300 px de la orilla de la de los niveles**, y de espaldas se ve esa calle: su
  suelo, sus edificios a menos de 2,6 pasos, las bocacalles vecinas con sus dos primeros edificios y el letrero de
  su fondo. Ya no hay verja ni seto detrás; se vuelve andando hacia atrás o con el botón. No se dibuja la verja de
  la plaza, al otro extremo: queda lejos y Chrome la pintaba encima de los edificios que la tapan.
- **El cartel de cada bocacalle va en su esquina del fondo**: en la de delante, en el móvil, quedaba encima de
  quien empieza la calle. Árboles, farolas y bancos no se ponen en la entrada de una bocacalle.
- **El plano marca la posición real a lo largo de la calle**, no el edificio más cercano, y la gente de las calles
  se coloca igual, con la distancia a su puerta que da el servidor.

Lo que se ve de la otra calle son planos de un solo color, como el resto (ver «La memoria gráfica»). Medido con la
misma traza de memoria, a 317×566 y densidad 3,4: en la calle de los niveles, mirando una bocacalle, de 34 a 21 MB
con reserva (las fachadas con ventanas de la 1.22.0 gastaban más); en la calle de un nivel, de espaldas, de 19 a
16 MB. Probado en Chromium y Firefox, en escritorio y móvil: asomarse a una bocacalle, entrar, darse la vuelta y
volver andando, y el plano en la avenida a distintas alturas.

### Se va de una escena a otra andando, sin cortes (1.23.0)

Se pidió que la navegación fuera «suave y continuada, como Google Maps, sin esas verjas que separan calles». Había dos
caminos: un solo mundo con todo el campus a la vez, o mantener cada calle como una escena aparte y que el paso de una a
otra no se note. Se eligió el segundo: a la vista es lo mismo, se aprovecha lo que había y el móvil sigue dibujando solo
lo cercano. El primero suponía rehacer todo el exterior y un riesgo serio de ir a tirones en el móvil.

- **Uniones.** De la plaza salen la avenida y las dos calles de los niveles; de cada calle de los niveles, la de cada
  nivel. Cada unión dice dónde empieza la calle en la escena de la que sale, hacia dónde va y a qué escala se ve: la
  plaza y las calles tienen los ojos a distinta altura (en la plaza, el 53 % de su medida, que es el 44 % del alto de
  la pantalla, desde 1.33.2; en la calle, la mitad de su alto), así que la calle se dibuja en la plaza a la escala que
  iguala los ojos, y la plaza en la calle, a la inversa. Como el suelo de la plaza no está a la altura de sus ojos sino
  a su medida, la unión lleva también lo que hay que bajar la calle para que los dos suelos coincidan. La perspectiva (700 px) y la línea del horizonte son las mismas en las dos escenas. Con eso, quien cruza
  una unión queda en el mismo sitio y mirando a lo mismo en la escena nueva, que se monta en el acto, sin fundido.
- **Cada escena dibuja las de al lado tal como son**, con el mismo código: la plaza, sus tres calles enteras (con
  árboles, farolas, bancos, carteles y suelo); cada calle, la plaza a su espalda (una copia de la de verdad, que se
  recorta igual que ella según dónde estaría quien mira en la plaza) o la calle de los niveles; la calle de los
  niveles, los primeros edificios de cada bocacalle, y la calle entera por la que se entra. Ya no hay verjas, ni los
  edificios genéricos que la plaza ponía a los lados de sus caminos. Los caminos de la plaza son tan anchos como su
  calle, con su bordillo; la plaza crece si hace falta para que quede seto entre uno y otro (en pantallas grandes y
  altas), y las calles empiezan a 650 de su seto, pasados los edificios que la rodean.
- **En la calle de los niveles se entra en una bocacalle girándose hacia ella y andando**, y al pasar de su orilla se
  está en su calle; andando hacia atrás desde el principio de una calle se vuelve a la escena de la que sale. Para no
  cambiar de escena una y otra vez en el mismo sitio, se pasa a la calle un poco después de su principio y se vuelve
  un poco antes. El cambio se hace al acabar cada paso, para no cortar su movimiento.
- **Pulsar el suelo lleva hasta ese punto.** El punto sale de la perspectiva (dónde se ha pulsado por debajo del
  horizonte y la altura de los ojos). En la plaza se va hasta él; en una calle o un pasillo, a lo largo de ellos. Si
  está en otra calle (una que sale de la plaza, una bocacalle) se va hasta su unión y se sigue por ella; si queda
  detrás del principio de la calle, se vuelve a la escena de la que sale. Arrastrar y la rueda siguen igual, y el
  arrastre se escucha en todo el lienzo, no en cada escena, para poder pasar de una a otra sin soltar. Los carteles
  siguen llevando de un toque: los del poste, andando por su camino (y, para un nivel, por su bocacalle).
- Lo que sigue llevando de un salto, con fundido, es lo que no se hace andando: el plano, el buscador, la dirección y
  el botón de volver.

Comprobado comparando la imagen justo antes y justo después de cada cambio de escena, en el mismo sitio: plaza y
avenida, plaza y calle de los niveles, calle de los niveles y calle de un nivel, en los dos sentidos, en Chromium y
Firefox, en escritorio y móvil. Fuera de los rótulos de arriba y la barra de abajo, la diferencia es del 0 al 0,5 % de
los píxeles. No se dibuja la plaza dentro de la calle de los niveles vista desde la calle de un nivel: quedaría al fondo
de lado, y al cruzar se mira hacia la bocacalle.

Memoria gráfica medida en Chromium (en uso / con reserva): la plaza pasa de 14/20 a 24/31 MB, porque dibuja sus tres
calles enteras; las calles quedan como estaban (avenida 11/15, calle de los niveles 9/13, calle de un nivel 9/14, de
espaldas 8/27). Se probó a dibujar desde la plaza solo los seis primeros edificios de cada calle (17/23 MB), pero al
entrar en la avenida su fondo aparecía de golpe, y se descartó: 31 MB sigue siendo poco para un móvil.

### La imagen para las redes (1.23.2)

Al compartir el enlace del campus o del repositorio, las redes no mostraban ninguna imagen: no había etiquetas Open Graph.
Se eligió entre seis capturas del campus (la plaza, la avenida, la entrada, la plaza y la entrada de noche y un aula) la
de la entrada de día, porque es la única que dice qué es (el rótulo de bienvenida) y lleva el logotipo. Es
`campus/redes.jpg`, de 1200 × 630, sacada del propio campus sin los botones. Las dos páginas la usan, con su título y su
descripción. Si el campus cambia mucho de aspecto, se vuelve a sacar igual.

### Las placas para compartir (1.25.0)

Juanjo quería poder compartir un edificio o un aula, y que se hiciera dentro del mundo virtual, sin más botones: «no
quiero mas botones». Cada sitio ya tenía su dirección, pero solo se podía copiar de la barra del navegador.

- **Una placa con el código QR del sitio en cada puerta**: en la de cada edificio de la calle («Comparte este
  edificio») y en la de cada aula del pasillo («Comparte esta aula»). Se descartó un botón «Compartir» en la cabecera.
  La placa va en la hoja de la puerta, debajo de la ventanita, como el rótulo de un aula. Se probó primero en la pared,
  junto a la puerta, pero en el pasillo pisaba las taquillas y los tablones, que van a 300 píxeles de cada puerta.
  Va aparte de la puerta, porque un botón no puede ir dentro de otro, y se esconde al abrirse la puerta.
- **Al tocarla**: en una pantalla táctil, el menú de compartir del sistema (Telegram, WhatsApp, correo…), con el título
  «Aula · Edificio · Campus de Vibe Coding Educativo»; en el ordenador, el enlace se copia y sale «Enlace copiado». La
  dirección lleva el nivel por el que se va (`?nivel=secundaria#matematicas/numeros`), para enseñar lo mismo que se ve.
  El QR también sirve para escanearlo de una pantalla proyectada.
- **El QR, negro sobre blanco también de noche**, porque los lectores no reconocen bien los invertidos. Lo calcula
  [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 (Kazuhiko Arase, MIT), copiado sin
  cambios en `campus/vendor/qrcode-generator/` con su licencia: el mismo que usa el Generador de códigos QR de Juanjo.
  Se dibuja como un SVG de un solo trazo.
- **Quedan fuera** las aplicaciones sueltas, la plaza y las calles: no tienen puerta.
- **Cómo se sabe que existe**: lo explica «Qué es el campus», en los cinco idiomas.

**Validación.** Probado en Chromium y Firefox, en ordenador y en móvil, de día y de noche: el QR de una captura se lee
con OpenCV y da la dirección del aula; tocar la placa copia el enlace en el ordenador y abre el menú de compartir en
el móvil (Chromium; el Firefox de las pruebas no simula el dedo y se probó con clic, que copia). Memoria gráfica en la
pantalla del móvil de Juanjo (317 × 566, densidad 3,4), reservada con `cc/tile_memory`, antes y después: calle, de 13 a
16 MB; calle tras tres pasos, de 21 a 23; pasillo, de 19 a 24; pasillo tras dos pasos, de 40 a 37 (la medida varía
unos MB de una vez a otra). Lejos de los 88 MB en que fallaba.

**1.25.1.** El tablón del idioma y del día o la noche es siempre alto y estrecho, con las placas una debajo de otra:
Juanjo lo vio así en la imagen para redes y lo prefirió al apaisado, que salía en las pantallas de más de unos 1300
píxeles y, fuera de la vista, en las estrechas («me gusta mas el vertical»). Su ancho es el de antes en esa forma (165
como mucho); en el móvil y la tableta sigue a la derecha, y se ve al girarse. Probado en Chromium y Firefox en
ordenador, tableta y móvil.

**1.25.2.** En el móvil y la tableta el tablón también se ve al llegar, junto al arco: Juanjo no veía motivo para que
quedara fuera y propuso que quien llega esté algo más lejos («basta con que al entrar uno esté un poco más alejado»).
La distancia de llegada se busca para cada pantalla: la menor con la que el tablón cabe a la derecha del arco con su
letra de al menos 5,25 píxeles en pantalla. La primera prueba exigía 10,5, y en su móvil (317 píxeles de ancho) hacía
falta llegar desde casi cinco veces más lejos, con un tablón enorme cuyo borde de arriba quedaba bajo el título y un
arco de un tercio de la pantalla; Juanjo pidió el tablón a la mitad («con la mitad de tamaño es suficiente y asi se
puede hacer de mas cerca»). Así, en su móvil se llega desde unos 2500 píxeles del arco (antes, unos 1300) y el arco
ocupa algo más de la mitad del ancho. En el ordenador y en las tabletas de 800 píxeles o más nada cambia o cambia
poco: allí ya cabía con el tablón de siempre. Al alejarse la llegada, el camino de la entrada se alarga hasta 1600
píxeles por detrás de quien llega, para que al darse la vuelta se vea como antes, y no se ponen árboles a la derecha
entre quien llega y el tablón, que lo tapaban. Validación: capturas en Chromium y Firefox a 317 × 566 (densidad 3,4),
360, 375, 390 y 412 de ancho, tableta vertical y apaisada, y ordenador de 1366 y 1920; en 317, el toque en «Català» y
en «Nit» cambia el idioma y el tema (cada placa mide unos 40 × 13 píxeles en pantalla).

**1.25.3.** En el móvil, la lista de abajo de la calle y de los pasillos (una pastilla por edificio, calle o aula) va
plegada en una sola fila que se desplaza con el dedo, con un botón al final, «Ver todo», que la despliega entera en la
rejilla de tres columnas de antes; desplegada, el mismo botón, «Ver menos», la vuelve a plegar. Juanjo vio que en la
calle de todo el campus sus trece categorías tapaban media pantalla y quería que se siguieran viendo pero se pudieran
esconder («me interesa que se sigan viendo pero que de alguna forma se puedan esconder»; dejó la forma al agente). Se
eligió la fila plegada de serie porque deja a la vista las primeras y deja claro que hay más, y ocupa 56 píxeles en vez
de 225 en su móvil. Lo elegido se recuerda en el navegador («campus-guia»). El botón solo sale en pantallas de 640
píxeles o menos y si las pastillas no caben en la fila; en la tableta y el ordenador la lista sigue entera. Validación:
Chromium a 317 × 566 (densidad 3,4) y Firefox a 390, en la calle de todo el campus y en un pasillo de noche, plegar,
desplegar, recargar (se mantiene) y volver a plegar, sin errores.

**1.25.4.** La lista de abajo sale desplegada de serie, como antes de 1.25.3, y se pliega con «Ver menos»; si se pliega,
se recuerda (Juanjo: «por defecto desplegado»). El cambio entre las dos formas es suave: al desplegar, la rejilla sube
desde abajo como un cajón y las pastillas aparecen poco a poco; al plegar, baja hasta el alto de la fila y la fila
aparece; la flecha del botón gira, y los botones de encima suben y bajan con la lista. Juanjo pidió suavizarlo y que las
transiciones se hagan siempre así sin que tenga que pedirlo. Con «movimiento reducido» en el sistema, el cambio es
inmediato. Validación: alto de la lista medido cada 15 ms al plegar y desplegar en Chromium y Firefox a 317 de ancho,
sin saltos (antes, en Chromium, volvía un instante al alto entero al acabar de plegar).

**1.25.5.** Ocultar la lista se puede también con el móvil apaisado, donde las trece categorías tapaban casi toda la
escena (Juanjo, con una captura: «Mira como queda con el movil horizontal. Se puede hacer lo mismo?»): el botón sale en
pantallas de 640 píxeles de ancho o menos, o de 500 de alto o menos, si la lista ocupa más de una fila. Oculta, ya no
queda una fila de pastillas: queda solo el botón, que dice qué lista muestra y cuántos tiene («Edificios 13», «Calles»,
«Aulas»), porque Juanjo pidió que al minimizar no saliera ninguna categoría y que el botón dijera lo que es. Con la lista
a la vista, el botón dice «Ocultar». Validación: Chromium a 317 × 566 y a 915 × 412, y Firefox a 915 × 412, de noche,
ocultar y mostrar en la calle de todo el campus y en la de Primaria; alto medido en cada fotograma, sin saltos; en el
ordenador, sin botón.

**1.25.6.** Pulsar el tablón de la entrada desde fuera, en cualquier parte que no sea una de sus placas (el marco, un
rótulo, las patas), lleva andando hasta delante de él, de cara y a la distancia a la que cabe entero en la pantalla y se
lee. Juanjo vio que al pulsarlo se iba por detrás («Si hago clic en el cartel desde fuera debo ir delante para leerlo»):
el tablón no hacía nada con la pulsación, y la que el navegador daba al fondo de la escena (en una escena en 3D el
navegador no siempre acierta qué hay debajo del dedo) se tomaba como pulsar el suelo, y el suelo de ese punto queda
detrás del tablón. Ahora, lo que cae dentro del tablón tal como se ve en pantalla, con sus patas, cuenta como pulsarlo.
Las placas siguen eligiendo el idioma o el tema sin moverse. Validación: toques en el rótulo y en una pata a 317 × 566
y clic en el rótulo y en una pata en Chromium y Firefox (390), ordenador y móvil apaisado: se queda delante, centrado; un
toque en una placa cambia el idioma y no mueve.

**1.25.7.** Desde fuera, pulsar el poste de los carteles de las calles, que se ve a través del arco, lleva andando
hasta delante de él, para leerlo, como pulsar el arco. Juanjo vio que al pulsarlo se iba a la calle de enfrente y, al
llegar a su principio, volvía a avanzar («Si hago clic en el cartel desde fuera debo ir delante para leerlo»): el plano
del arco tapa su hueco, así que la pulsación le llegaba al arco y no al cartel, y se tomaba como pulsar el suelo de
detrás, que queda en la calle de enfrente; al llegar a su principio, se seguía por ella hasta ese punto. Ahora, desde
fuera, pulsar el arco en cualquier parte (también su hueco) entra hasta delante del poste, y si un cartel recibe la
pulsación desde fuera, también: primero se lee, y desde allí, pulsar un cartel lleva a su calle. (En 1.25.6 se había
entendido que hablaba del tablón del idioma; lo hecho allí se mantiene, porque también estaba bien: «lo que has hecho
ya está bien, dejalo».) Validación: clic en «Todo el campus» desde fuera en Chromium y Firefox de ordenador y toque en
el móvil a 317 × 566: se queda en la plaza delante del poste; después, pulsar el cartel lleva a la calle de todo el
campus.

**1.25.8.** Las placas se ven casi siempre de lado, en perspectiva, y así los lectores de QR no las reconocen. Juanjo
preguntó qué señal pondría para que la gente se pusiera delante; se descartó la señal (habría que leerla y luego
colocarse) y se propuso que la placa lo hiciera sola. Juanjo descartó que hicieran falta dos toques («dos toques para
copiar, no, eso lo complica») y pidió que el aviso fuera más visible, en la propia placa, y que dijera que el código es
de verdad («la gente igual se piensa que no son de verdad»); el texto es suyo («puedes escanearlo»). Así queda:

- Un toque en la placa copia el enlace y lleva andando hasta delante de ella, de cara a la puerta. En el móvil ya no se
  abre el menú de compartir del sistema, que tapaba la placa: se copia, como en el ordenador.
- En el sitio del rótulo de la placa, sin taparle el código ni alargarla, aparece «Enlace copiado» y «Este código es
  real: puedes escanearlo», que se va solo a los 6 segundos; aparece y se va con suavidad. Una franja debajo de la placa
  se probó primero, y en el móvil quedaba tapada por los botones de moverse.
- Las placas están a la altura de los ojos, donde iría una de verdad: de frente, el código queda en medio de la pantalla.
- La distancia es la menor con la que la placa cabe entera, con margen, entre la cabecera y lo de abajo (la lista y, en el
  móvil, los botones de moverse), sin que el código pase del 40 % del sitio libre: más grande se ve borroso. En una calle
  estrecha del móvil no cabe ni desde la otra acera con la lista desplegada: entonces la lista se pliega mientras se mira
  la placa, con la misma animación, sin cambiar lo elegido, y vuelve en cuanto se anda o se gira.

Validación: en Chromium a 317 × 566 (densidad 3,4) y a 1366 × 768, en la calle de todo el campus y en el pasillo de un
edificio, de día y de noche, un lector de QR (OpenCV) lee el enlace en la captura hecha tras el toque, y el portapapeles
lo tiene; la lista plegada vuelve al girarse. En Firefox, con el ratón quieto sobre la placa, también: se pone de frente
y el código se lee (en el Firefox de las pruebas el portapapeles está cerrado y el enlace sale en el aviso de abajo, que
es lo que hace la página si no puede copiar).

**1.25.9.** Con la vista pegada al código no se reconocía que la placa está en una puerta («se debe reconocer que es una
puerta, a ver si la gente se pensará que es solo un qr»), y a la altura de los ojos tapaba el cristal («tapando la
ventana no, mejor más abajo»). Así queda:

- Las placas van justo debajo del cristal de la puerta, con el pomo al lado.
- Al tocar una, los ojos bajan a la altura de su código, que queda recto y en medio de la pantalla, y se retrocede lo
  bastante para ver la puerta entera, sin que el código baje de 120 píxeles. Siempre de frente: se probó a mirar un poco
  de lado en las calles estrechas para que entrara más puerta, pero el código torcido se lee peor y el aviso se
  emborronaba. En una calle estrecha del móvil se mira desde la otra acera y se ven el pomo y el cristal.
- Al andar o girarse, la vista vuelve a la altura de siempre.

Validación: en Chromium a 317 × 566 (densidad 3,4) y a 1366 × 768, en la calle y en un pasillo, dos lectores de QR
(OpenCV y ZXing) leen el enlace en la captura hecha tras el toque.

**1.25.10.** Juanjo pidió que el aviso de la placa dijera también cómo entrar («Pulsa sobre la puerta para entrar») y
que dijera «este QR» en vez de «este código», más corto. Con una línea más, el aviso empieza donde el rótulo de la placa y
baja más allá de ella si no cabe; la distancia y la altura de la vista cuentan con lo que ocupa (se prepara antes de
moverse), y si por abajo no cabe, la vista baja un poco para que la placa suba por el hueco de arriba. En una calle se
puede retroceder hasta la otra acera, de espaldas a la pared; en un pasillo, solo hasta los muebles de enfrente. Se
corrigió además que el aviso no se colocaba donde debía: tomaba la medida de la imagen del código, que no la tiene.

Validación: en Chromium a 317 × 566 (densidad 3,4) y a 1366 × 768, en la calle y en un pasillo, el aviso se ve entero
encima de los botones y dos lectores de QR (OpenCV y ZXing) leen el enlace en las capturas.

**1.26.0.** Las placas con el código QR pasan de las puertas al interior, a propuesta de Juanjo («y si ponemos el qr por
dentro? ya no habrá el problema de la distancia»). En las calles estrechas del móvil no había sitio para ponerse delante
de una puerta y ver a la vez la puerta y el código; dentro siempre lo hay, y el código para compartir un sitio queda donde
ya se está. Así queda:

- La placa del edificio va en medio de la pared del fondo del pasillo, entre el rótulo con su nombre y la ventana, que se
  hace más baja. Se ve desde la entrada. Al tocarla, se copia el enlace y se anda hasta ella, de frente y sin apartarse
  del centro del pasillo, hasta la distancia con la que cabe entera con su aviso (con los mismos topes que antes: el
  código, entre 120 píxeles y el 40 % del sitio libre). Se probó primero a la derecha de la ventana: para tenerla de
  frente había que acercarse a la pared, y en el móvil se acababa dentro de las taquillas.
- La placa del aula va en la esquina de arriba de la pizarra, junto al nombre del aula. Al lado de la pizarra no cabía:
  en el móvil, la pared de la puerta ya va justa con la puerta y la pizarra. Al tocarla, se copia el enlace, se gira hacia
  esa pared y se acerca la vista con el código en medio del hueco entre la cabecera y la lista, sin que asome el techo.
- Las puertas de las calles y de los pasillos quedan sin placa, y el aviso pierde «Pulsa sobre la puerta para entrar»:
  dentro ya no hace falta.
- De muy cerca y mirando hacia arriba o hacia abajo, Chromium dibujaba a veces el techo (o el suelo) del aula delante de
  la pared, que quedaba en blanco. Ahora el techo y el suelo se esconden cuando, de tan cerca, ya no pueden verse; vale
  también para el zoom con los dedos.

Validación: en Chromium a 317 × 566 (densidad 3,4), 1366 × 768 y 915 × 412 apaisado, y en Firefox a 390 × 844 en inglés,
al tocar cada placa el enlace queda copiado, sale el aviso y dos lectores de QR (ZXing y OpenCV) leen el enlace en las
capturas, sin errores de JavaScript.

**1.27.0.** Cada edificio tiene una salida de emergencia que lleva directamente a la entrada del campus, a petición de
Juanjo («en cada edificio puedes poner una salida de emergencia que lleve directamente a la entrada?»). Desde el fondo de
un pasillo, volver a la plaza obligaba a deshacer todo el camino: el pasillo, la calle y, en las de los niveles, la de
cada nivel. Así queda:

- Es una puerta más del pasillo, al final, en la pared donde tocaría la siguiente aula y a 170 píxeles de la pared del
  fondo: la del fondo ya tiene el rótulo, la placa con el código y la ventana. Lleva una hoja de metal claro con la barra
  roja para empujar y, encima, la señal verde con una persona que corre hacia una puerta y «Salida de emergencia» en el
  idioma elegido, para que se distinga de las aulas y de la salida a la calle. Por la puerta abierta se ve el exterior.
- Al tocarla, se anda hasta ella, se gira, se abre y se pasa, como en las aulas, y se aparece en la plaza junto al seto de
  la entrada, de cara al poste: el sitio desde el que se elige otra calle. Es el mismo paso que el de volver a la plaza
  desde la dirección o el plano.
- Es un botón con su nombre para el teclado y los lectores de pantalla.

Validación: en Chromium, Firefox y WebKit, en escritorio, móvil y tableta, de día y de noche, se llega a la plaza sin
errores; la señal cabe en los cinco idiomas (medida la anchura de su texto).

### El poste de cuatro caras (1.30.0)

El poste de la plaza era un tablero plano con dos caras, hacia la entrada y hacia la avenida. Desde las calles de los
niveles, que salen por los lados de la plaza, y al rodearlo, se veía de canto y no se leía. Juanjo: «Cuando se ve de
perfil el cartel de la plaza no se ve. Como se podria arreglar?».

**Decisión**: cuatro caras, una hacia cada camino (entrada, avenida y las dos calles de los niveles), cada una con
todos los carteles. En cada cara la flecha dice hacia dónde queda la calle mirando el poste desde ese lado: de frente
(↑), a la izquierda o a la derecha (los carteles en flecha de siempre) o detrás (el icono de dar la vuelta, el mismo
del botón). A la izquierda van los que quedan a la izquierda o de frente; a la derecha, los de la derecha o detrás.
Se ve solo la cara que mira hacia quien está (la del lado de la plaza en que se encuentra: entrada, avenida, este u
oeste), también en la plaza que se ve al fondo desde una calle; al cruzar al lado opuesto, las dos un momento, como
antes. Solo la de la entrada es para el teclado y los lectores de pantalla.

**Alternativas descartadas**: que el cartel gire siempre hacia quien mira, como las figuras de la gente: las flechas
apuntarían a calles equivocadas. Dos tableros cruzados: el que queda de canto cortaría por la mitad al que se lee, y
Chrome ordena mal los planos que se cortan; por eso tampoco se ven a la vez dos caras contiguas, que se cortarían en
el poste.

Validación: en Chromium con la pantalla de su móvil (317 × 566, densidad 3,4), desde las cuatro bocas de la plaza y
desde la calle de los niveles del este mirando a la plaza, se ve la cara que toca y las flechas apuntan bien; la
memoria de las teselas queda en 31-37 MB (antes, 35-37). Dando la vuelta al poste a 700 píxeles, cada 15°, se ve una
sola cara y cambia a los 45°. En Firefox y WebKit, de cada lado, la cara que toca y sin errores; el WebKit de las
pruebas sigue sin dibujar la plaza al llegar de una calle de lado, como antes del cambio.

### El campus de los dos grupos y su Biblioteca digital (1.33.0)

Pasa a llamarse «Campus virtual de Vibe Coding Educativo y ChatGPT-IA-edu», con los dos escudos en el arco, y tiene
en la plaza el edificio de la Biblioteca digital de ChatGPT-IA-edu, con su cartel en el poste: decisión, alternativas
y validación en el ADR 0007.

### La Sala en el idioma del campus (1.33.1)

La Sala de lectura ya está en los cinco idiomas (su ADR 11). Al abrirla en un aula, el campus le pasa el suyo con
`&lang=<idioma>`, así que sale en el mismo idioma que el campus.

### Los ojos, a la altura de una persona en toda la plaza (1.33.2)

Juanjo vio que al llegar a la biblioteca «se entra como si la persona midiese 3m de altura», y pidió revisar la altura
de la vista en todo el campus. Medido con la puerta como referencia: en los pasillos, las aulas y las calles los ojos
están a dos tercios de la altura de una puerta (la del pasillo es el 74 % del alto y los ojos, la mitad), como los de
una persona de 1,5 a 1,6 m ante una puerta de 2,2 m. En la plaza no: los ojos estaban a la medida con que se dibuja
todo («G», el 44 % del alto de la pantalla), y la puerta de la biblioteca medía 0,78·G, por debajo de ellos. Tomando
esos ojos como de 1,5 m, las columnas medían 1,7 m, los escalones 7 cm, los portales de los edificios 0,75 m, el arco
de la entrada 2,4 m y las farolas y los árboles, de 1,6 a 2,5 m. Bien estaban solo los bancos, las macetas y las
calles vistas desde la plaza, que ya iban a la escala de sus ojos.

**Decisión**: en la plaza los ojos bajan al 53 % de G (`OJOS_P`), y todo lo demás sigue igual: la cámara baja G − E
y las calles que salen de la plaza se dibujan a la escala de esos ojos, bajadas lo mismo para que su suelo coincida con
el de la plaza (`dy` en la unión), así que se sigue cruzando de una a otra sin corte. Con eso, la puerta de la
biblioteca mide 2,2 m, las columnas 3,1, los escalones 14 cm, el arco 4,5 m, las farolas de 3,4 a 3,9 y los árboles
de 3 a 4,8; la plaza parece el doble de grande (de unos 9 m de lado a unos 18), y se cruza en el mismo tiempo. Además,
los portales de los edificios de la plaza crecen a 0,78·G (2,2 m) y sus filas de ventanas son una por piso, por encima
del portal. Con los ojos más bajos el arco se alza más sobre ellos, y de cerca su remate quedaba bajo la cabecera y
el aviso, que tapaban la bienvenida: ahora quien llega se queda lo bastante lejos para que quepa también a lo alto.
Se descartó agrandar solo la biblioteca: habría quedado el doble de alta que los edificios de al lado, en una plaza
que seguiría siendo de casas de muñecas.

En las calles, a petición suya («por algunas calles los arboles y las farolas aparecen muy pequeñas»): los árboles
medían como mucho el 60 % del alto (menos que una puerta) y las farolas, el 70 %, y en una pantalla estrecha, la
mitad. Ahora un árbol mide del 100 al 125 % (de 3 a 3,75 m) y una farola, el 117 % (3,5 m), en cualquier pantalla.
Donde un árbol taparía más de dos quintos de la calle (la estrecha del móvil y de la tableta en vertical, que es un
callejón) se pone una maceta a su tamaño. Cada árbol de la calle es un solo plano de cara a la calle, no dos
cruzados: de lado, que es cuando se ve el segundo, casi no se mira, y la memoria gráfica lo pagaba.

Validación: capturas en Chromium y Firefox, en escritorio, móvil y tableta, de la llegada, la plaza, el paso andando
a la avenida (sin corte, como antes), el camino hasta la biblioteca, el tablón de la entrada y las calles. Memoria
gráfica en Chromium (en uso / con reserva), antes y después: en escritorio (1366 × 800), llegada 32/33 → 27/28 MB,
plaza 44/78 → 66/108, avenida 13/20 → 13/18, calle de los niveles 14/21 → 22/25; en el móvil de la pantalla densa
(317 × 566, 3,4 de densidad), llegada 12/13 → 11/13, plaza 13/27 → 23/28, avenida 5/8 → 5/7, niveles 4/6 → 4/6. Con
los árboles cruzados la plaza de escritorio pedía 86/152; en el móvil no cambia nada, porque allí van macetas.

### Salir andando hacia atrás y llegar a la última puerta (1.33.3)

Juanjo vio que de un edificio solo se salía dándose la vuelta: «si el usuario camina hacia atras también debe poder
salir, esto deberia aplicarse a todas las puertas». En el pasillo se salía solo de cara a la puerta y nunca con el
dedo (el arrastre no contaba), y del aula, solo pulsando la puerta o con Escape.

**Decisión**: por todas las puertas por las que se ha entrado se sale también andando hacia atrás.

- En un pasillo (de un edificio o de la biblioteca), quien sigue andando hacia la entrada sale por ella, de cara o de
  espaldas, con la rueda, las flechas o el dedo: hace falta empujar 30 píxeles pasada la entrada, como para entrar por
  una puerta. Quien sale de espaldas no se da la vuelta y, fuera, aparece de cara a la puerta por la que ha salido (en
  la plaza, de cara a la biblioteca).
- En el aula, donde la rueda acerca y aleja, alejarse más allá de donde se ve el aula entera es andar hacia atrás: con
  la rueda o el gesto de dos dedos del panel táctil (cuenta lo que se empuja con el aula entera y pasados 400 ms desde
  el último cambio, para que la inercia al volver de cerca no saque a nadie), con la flecha de bajar o deslizando el
  dedo hacia arriba, como en el pasillo. Se sale sin girarse hacia la puerta. El pellizco no saca: al alejar con dos
  dedos desde cerca es fácil pasarse.
- La calle no tiene puerta y la plaza ya se dejaba andando hacia atrás: no cambian.

A la vez señaló que «no se puede llegar al final de las calles por lo que no se puede entrar caminando a las ultimas
puertas, solo pulsando», y que en los edificios pasaba lo mismo. Se podía andar hasta Z0 antes de la última puerta
(640 en la calle, 520 en el pasillo), y para entrar andando hay que estar a menos de 0,95 pasos de ella. Ahora se anda
hasta delante de ella; el fondo sigue a 700 (calle) o 560 (pasillo) más allá.

Validación: en Chromium y Firefox, en escritorio y móvil, se sale de un pasillo hacia atrás con la rueda y con el dedo
(se aparece en la calle ante su puerta), de un aula con la rueda, la flecha y el dedo, y acercarse y alejarse seguido
con la rueda no saca del aula; en escritorio se llega andando hasta la última puerta de la avenida y la del pasillo, y
se entra por ellas girándose y avanzando. Sin errores en Chromium, Firefox y WebKit.

### Las ventanas de la plaza, dentro de su fachada (1.33.4)

Juanjo vio que «en la plaza del campus se ven ventanas en el aire en mas de un edificio». Con la 1.33.2 cada fila de
ventanas pasó a ser un piso entero, más alto que antes, y cada ventana tomaba su alto de la fila (el 72 %) y su ancho de
ese alto (3:4). En los edificios estrechos esa ventana era más ancha que su columna; la rejilla, de columnas que ceden
a lo que llevan dentro, se ensanchaba y las ventanas de la derecha se salían por el costado del edificio y quedaban
flotando delante de él o en el cielo. Al medirlo, todas las fachadas de la plaza tenían alguna fuera (16 de 16 en
escritorio).

**Decisión**: el alto de cada ventana se calcula al montar la plaza, el que cabe en su casilla a lo alto (72 %, o 62 %
las cuadradas) y a lo ancho (78 %), y las columnas y filas de la rejilla ya no crecen con su contenido.

Validación: en Chromium, Firefox y WebKit, en escritorio, móvil y tableta, ninguna ventana queda fuera de su fachada
(antes, todas las fachadas tenían alguna), y capturas de la plaza en Chromium y Firefox, en escritorio y móvil.
