# 5. La gente del campus: quien lo visita ve a las demás personas

Fecha: 2026-12-09 · Estado: aceptado

## Contexto

El campus (ADR 0004) se recorre a solas. Juanjo preguntó si quien lo visita podría ver a las demás personas que están
en él («en las casas, pasillos, calles o plaza») y pidió hacerlo entero desde el principio, diciendo al entrar cuánta
gente hay, y vigilar después cómo funciona por si hay que afinarlo.

El campus está en GitHub Pages, que solo sirve archivos: para que dos navegadores sepan uno del otro hace falta un
programa en algún sitio que reciba dónde está cada uno y se lo diga a los demás.

## Decisión

- **Un programa pequeño en el hosting de bilateria.org** (`campus/servidor/gente.php`, desplegado en
  `https://bilateria.org/app/vce-campus/gente.php`). Cada navegador le dice dónde está y recibe quién más hay en ese
  mismo sitio, cuánta gente hay en todo el campus y cuántos segundos esperar hasta el siguiente aviso. Ese hosting no
  admite conexiones abiertas, así que es pregunta y respuesta.
- **El ritmo lo marca el servidor**: cada 2 segundos quien tiene a alguien en su mismo sitio y cada 5 quien está solo;
  al cambiar de sitio se avisa al momento. Si las peticiones previstas pasan de 25 por segundo, alarga el plazo a todo
  el mundo en proporción. Los plazos, ese tope y los demás límites son constantes al principio de `gente.php`: se
  afinan allí, sin publicar una versión del campus. Si el servidor falla, el navegador insiste cada vez más despacio
  (10 segundos, 20, 40… hasta 2 minutos) y el campus sigue como si no hubiera nadie.
- **Sitios**: la plaza, cada calle (la de todo el campus, la de cada nivel y las dos de los niveles), y el pasillo de
  cada edificio y cada aula según la calle por la que se entró: `calle-<nivel>`, `p-<nivel>-<edificio>` y
  `a-<nivel>-<edificio>-<aula>`, con `todos` como nivel de la calle de todo el campus (1.29.0). Hasta la 1.28.0 la calle
  era una sola, sea cual sea el nivel, y el pasillo y el aula no llevaban el nivel: así se decidió cuando el campus tenía
  una sola calle que se filtraba por nivel, y quedó anticuado cuando cada nivel pasó a tener su calle (1.23.0). Juanjo
  se encontraba a una persona en cualquier calle a la que fuera, delante del mismo edificio. El servidor no cambia:
  compara el sitio tal cual. En la plaza se dice la posición; en una calle o un pasillo, delante de qué edificio o aula se está y a
  qué distancia, porque la calle de un nivel tiene las puertas en otro sitio que la de todo el campus; en un aula, qué
  pared se mira (la primera aplicación que cuelga en ella).
- **Las figuras** (`campus/gente.js`): una por persona, desde la 1.28.0 con el dibujo de las personas de IES Bilateria
  (`jjdeharo.github.io`, `dibujos/piezas.mjs`), pintado una sola vez en un lienzo pequeño de tamaño fijo y con el
  contorno oscuro del resto del campus (ver «Las personas de IES Bilateria»). Miran siempre a quien las ve. Cada una
  sale distinta (altura, ropa, piel, color de pelo, nueve peinados, gafas, barba, falda, zapatos, postura de los brazos)
  y siempre igual para todo el mundo: su semilla son las seis primeras cifras del número de su persona. Entre un aviso y el
  siguiente se deslizan hasta su nuevo sitio. Se dibujan 12 como mucho (8 en una pantalla estrecha).
  **1.20.1.** Juanjo pidió figuras «menos cuadradas y un poquito más reales», si la memoria lo permitía: cabeza ovalada,
  hombros redondeados, cuello, brazos con mano y zapatos. Las esquinas no se redondean con `border-radius`, que obliga
  al navegador a pintar cada pieza como imagen, sino con dos rectángulos lisos cruzados por pieza (uno más estrecho y
  otro más bajo), con el contorno igual por detrás: el borde sale escalonado, como en un dibujo de píxeles grandes. Así
  fueron hasta la 1.27.0.
- **Quien llega a un sitio o se va de él** (1.20.1, lo pidió Juanjo y dejó decidir la forma): aparece o desaparece
  dentro de una nubecilla, siete círculos blancos que se hinchan y se desvanecen en algo más de medio segundo, mientras
  la figura se enciende o se apaga. Dentro del mismo sitio no hay nube: se desliza. No hay nube para quien ya estaba
  cuando llega quien mira, ni cuando lo que falla es el servidor, ni para quien queda a la espalda. Con las
  animaciones reducidas en el sistema, aparece y desaparece sin más.
- **Quien entra o sale por una puerta** (1.20.3, lo aprobó Juanjo): si alguien que está en la calle entra en un
  edificio, quien sigue en la calle ve su figura andar hasta la puerta de ese edificio y desvanecerse en ella; si sale
  a la calle, aparece en esa puerta y echa a andar. Igual en el pasillo de un edificio con las puertas de sus aulas. La
  nube queda para los saltos (el buscador, la dirección, volver a la plaza, cambiar de calle). Para eso el servidor
  dice, durante 8 segundos (`PASO`), de qué sitio viene quien acaba de llegar (quinto dato de cada persona en `o`) y a
  qué sitio ha ido quien acaba de irse (`i`); no guarda nada más de nadie. Las versiones anteriores del campus no leen
  esos datos y siguen funcionando igual.
- **Dónde se pone cada figura**: nunca justo donde está su persona, porque todo el mundo empieza en el mismo punto de
  la plaza y de cada calle y quedaría encima de quien mira. En la plaza va a unos pasos (de 560 a 900 píxeles) hacia el
  poste y algo a un lado, para que quien llega vea delante a quien acaba de llegar (1.19.1: con una dirección al azar,
  dos personas recién llegadas no se veían sin girarse), y fuera del camino entre la entrada y el poste, para no tapar
  sus carteles; en una
  calle o un pasillo, de 520 a 1000 píxeles más adelante y arrimada a un lado; en un aula, en un rincón de la pared que
  mira. No se dibuja a quien queda a la espalda o a menos de 400 píxeles.
- **El rótulo de la gente** (`#gente`), bajo el título, a la izquierda; en un móvil, a la derecha (a la izquierda
  tapaba el primer cartel de la calle) y, en la plaza, abajo, sobre el botón de dar la vuelta (1.19.1): en la plaza dice «N personas en el campus» o «Ahora solo estás
  tú»; en lo demás, el número. Al pulsarlo explica qué son las figuras, que es totalmente anónimo (1.19.2, lo
  pidió Juanjo) y qué se envía, y tiene el botón «No ver ni que me vean».
- **Sin datos de nadie**. De cada visitante hay, mientras está, un número al azar que su navegador inventa en cada
  visita (no se guarda en ningún sitio) y su sitio en el campus; a los 12 segundos sin avisar se borra. El programa no
  usa la dirección IP ni cookies, y las peticiones van sin credenciales y sin remitente. Al cerrar la pestaña, al
  dejarla en segundo plano o tras 3 minutos sin tocar nada, el navegador se despide y deja de avisar. Lo único que se
  recuerda en el navegador es la elección de no ver ni ser visto (`campus-gente` en `localStorage`).
- **Para vigilarlo**, sumas por hora en `data/horas.tsv`, en UTC: peticiones, cuántas encontraron compañía, el máximo
  de personas a la vez, el máximo en un mismo sitio, cuántas se frenaron por carga y el mayor tiempo de proceso. Se
  conservan 90 días. No cuenta visitas ni guarda nada de nadie. La carpeta `data` no se sirve.
- **En el plano** (1.21.0, ADR 0004): las demás personas salen como puntos. Al abrirlo, el navegador hace un aviso
  más con `mapa=1` y recibe, en `m`, el sitio, la puerta y el nivel de cada una, sin su número ni nada que la
  distinga. Para colocar en el plano a quien está en una calle, cada navegador manda ahora también el nivel de su
  calle (`n`); el servidor lo guarda con lo demás y lo olvida igual, a los 12 segundos. Es una petición por cada vez
  que se abre el plano, que no cambia la carga.
  **1.29.0.** Juanjo pidió que destacaran más, porque en el móvil costaba verlas, y propuso ondas. Cada punto es algo
  mayor, lleva un halo fijo de su color y, al abrir el plano, salen de él tres ondas (unos 7 segundos); ni los puntos
  ni el de quien mira encogen al alejar el plano, hasta 2,4 veces su tamaño. Ondas sin parar se descartaron por lo que
  cuestan: con la pantalla de su móvil, el plano entero, seis personas y el procesador frenado a la sexta parte
  (fotogramas por segundo, tres medidas de 5 s), sin nada animado 55-60, con el latido de quien mira 51-52, con una
  onda continua 22-26 y con dos 20-24; con las tres ondas al abrir, 19-22 mientras duran y 47-54 después. Con
  movimiento reducido, solo el halo.
- Solo se aceptan peticiones que vienen del campus publicado (cabecera `Origin`) o de un servidor local en el puerto
  8377, para probar. Hay un tope de 400 personas apuntadas y de 16 devueltas por sitio.

### Caras que sonríen y parpadean (1.23.1)

Se pidió que las figuras tuvieran «caras simpáticas, con sonrisas», porque «parecen muy robóticas». La sonrisa son cinco
trazos lisos en escalera, más altos hacia las comisuras: piezas de pocos píxeles que no gastan memoria. Unas mejillas
sonrosadas se propusieron y no convencieron.

Los ojos parpadean de vez en cuando, cada figura a su ritmo (cada 4 a 9 segundos): un único reloj para todas pone un
instante, 0,2 s, un párpado del color de la piel delante de los ojos. Se midió en Chromium con el procesador frenado a
la sexta parte, con cinco figuras a la vista y la cámara quieta (fotogramas por segundo, tres medidas de 5 s, dos veces):

- sin parpadeo, 60;
- encogiendo los ojos con una animación de CSS siempre en marcha, unos 51 (se descartó);
- con el párpado que aparece y desaparece, sin animación, unos 55 (se aplica, menos a menudo que en la medida).

Cualquier cambio dentro de la escena en 3D obliga a recomponerla, por pequeño que sea: por eso se parpadea poco y no se
parpadea si quien mira ha pedido movimiento reducido, en el modo de reserva (`?seguro`) ni en un equipo que dice tener
2 GB de memoria o menos o dos núcleos o menos.

### Las personas de IES Bilateria (1.28.0)

Juanjo encontró las figuras «realmente feas» y pidió que parecieran más humanas, como las de IES Bilateria o
Vilamussol, sin gastar más procesador ni memoria. Las piezas lisas solo pueden ser rectángulos, y redondearlas como
imagen a la medida de la pantalla costaba cerca de 1 MB por figura. Se toma el dibujo de las personas de IES Bilateria
(el mismo autor y la misma licencia) y se pinta una sola vez en un lienzo de 170 × 350 píxeles (2,5 por unidad del
dibujo), que el navegador estira a lo que mida la figura en la escena:

- El dibujo se pasa a imagen, se pinta con su contorno en un lienzo de trabajo común a todas y se traspasa al lienzo de
  la figura sin copia (`transferToImageBitmap`): así cada figura guarda una sola imagen. El primer prototipo, que
  pintaba directamente en el lienzo de cada figura y con un lienzo propio para el contorno, gastaba casi 1 MB por
  figura, porque el navegador guarda dos copias de cada lienzo. Sin `OffscreenCanvas` (navegadores antiguos) se pinta
  como en ese prototipo.
- El contorno es la silueta en el color del trazo, desplazada en doce direcciones alrededor del dibujo.
- Los párpados siguen siendo dos planos lisos del color de la piel delante de los ojos, con el mismo reloj.
- La sonrisa y los ojos van en el dibujo; las piezas escalonadas, los cinco trazos de la sonrisa y los ojos sueltos
  desaparecen.
- De muy cerca, en un móvil denso, la figura se ve algo menos nítida que los carteles: el lienzo se estira. Se aceptó
  a cambio de la memoria.
- En un rincón del aula, la pared de al lado tapa un trozo de la figura, como ya pasaba con las de antes.

No se miró Vilamussol: el modelo son las personas de IES Bilateria.

### De frente si te ve, de espaldas si no (1.34.0)

Juanjo vio que las figuras salían siempre de frente y preguntó si podían tener también espalda, «así sabemos si nos
ven o no». Girar la figura hacia donde mira su persona habría engañado: la figura no está donde está su persona, sino a
unos pasos (en la plaza, hacia el poste; en una calle, más adelante) para no aparecer encima de nadie ni tapar los
carteles, así que podría salir de frente sin que esa persona te viera.

**Decisión**: una figura sale de frente si su persona tiene tu figura en su pantalla y de espaldas si no. Es
exactamente lo que se quería saber, y su navegador ya sabe qué figuras tiene delante.

- Con cada aviso, el navegador manda también a quién tiene en su pantalla (`v`): las figuras que se ven, aunque sea en
  parte, en el sitio desde el que avisa, con las seis primeras cifras de su número, las mismas que recibe. No viaja
  nada más ni nada personal.
- `gente.php` lo guarda con el sitio de cada uno y, a cada persona, le dice de cada una de las demás si la tiene en su
  pantalla: 1 o 0, como sexto dato de `o`. Quien tenga abierto un campus de antes no lo manda, y entonces el dato va
  vacío y su figura sale de frente, como siempre; con el `gente.php` de antes, igual. Por eso daba igual qué se
  publicaba primero.
- La figura de espaldas es la misma persona sin cara, con el pelo por detrás (la coleta, al otro lado; el calvo, con
  pelo en la nuca), una costura en la espalda y los brazos cambiados de lado. Se pinta en el mismo lienzo que la de
  frente, así que no gasta más memoria. Al cambiar, la figura se estrecha hasta una raya, cambia de cara y se vuelve a
  ensanchar (0,3 s; sin animación con movimiento reducido). De espaldas no parpadea.
- El cambio llega con el aviso siguiente de cada uno: con alguien en el mismo sitio se avisa cada 2 segundos, así que
  una figura tarda como mucho unos 4 segundos en darse la vuelta. No se avisa antes al girar para no subir las
  peticiones al servidor.
- En la explicación del rótulo se dice qué significa (frente o espaldas) y que se manda qué figuras se tienen en
  pantalla, en los cinco idiomas.

Validación: `gente.php` funcionando en local y dos visitantes a la vez, en Chromium, Firefox y WebKit: en la plaza, al
principio se ven de frente; cuando uno se da la vuelta, el otro lo ve de espaldas, y al volver a mirarlo, otra vez de
frente. Lo mismo en una calle (Chromium). En un móvil, en la plaza, los dos quedan fuera de la pantalla del otro y se
ven de espaldas, como debe ser. Los siete peinados de espaldas, revisados en una hoja de dibujos. Publicado el servidor,
comprobado con dos visitantes de prueba que contesta 0 y 1 como en local.

## Alternativas descartadas

- **Un servicio de terceros de tiempo real**: mete a otro en la página y le da las direcciones de quien visita.
- **El NAS de Juanjo**: su dirección quedaría escrita en una web pública.
- **Conexión directa entre navegadores**: necesita igualmente un servidor para presentarlos y enseña a cada visitante
  la dirección IP de los demás.
- **Empezar solo por la plaza y la calle**: fue la propuesta inicial de la IA; Juanjo prefirió hacerlo entero.
- **Nombres o chat**: obligarían a moderar y a tratar datos de las personas.
- **Dibujar las figuras como una imagen a la medida de la pantalla** (un SVG por persona, como los árboles): con la
  pantalla de un móvil denso, cada una reservaría alrededor de 1 MB de memoria gráfica, y la calle ya va justa
  (ADR 0004). Desde la 1.28.0 se dibujan como imagen, pero en un lienzo de tamaño fijo, que no crece con la pantalla.

## Evidencia y riesgos

- **Lo que aguanta el hosting**, medido el 09-12-2026 con un prototipo igual de sencillo y visitantes simulados desde
  una sola conexión: 60 visitantes avisando cada 2 segundos (30 peticiones por segundo), 600 de 600 bien, con 0,1 s de
  ida y vuelta; 100 cada 2 segundos (50 por segundo), 700 de 700 bien, con alguna respuesta de 3 s; 100 cada segundo
  (80 por segundo), más de la mitad con error 500 o 503. El proceso en el servidor tarda medio milisegundo. De ahí el
  tope de 25 por segundo. **Sin comprobar**: si el corte es por dirección de origen o de todo el hosting, y si el blog
  del mismo hosting se resiente durante la saturación (con 50 por segundo respondía igual que siempre).
- **Memoria gráfica**, con la pantalla del móvil de Juanjo (317 × 566, densidad 3,4) y `cc/tile_memory`, con figuras y
  sin ellas: plaza 7,0 y 7,0 MB (5 figuras); calle 11,4 y 10,9 (5); pasillo 15,7 y 15,2 (3); aula 24,8 y 24,8 (4).
  **Figuras de la 1.20.1**, con las mismas personas simuladas y medido dos veces: con las esquinas en `border-radius`,
  plaza 9,4 MB (antes 6,5), calle 17,3 (11,9), pasillo 19,4 (16,2) y aula 28,6 (24,8 a 26,1), y por eso se descartó;
  con rectángulos cruzados, plaza 6,5, calle 11,9, pasillo 15,2 y aula 24,8, lo mismo que las figuras de cajas o algo
  menos. Tienen el doble de piezas (unas 45 por figura): no se ha medido lo que cuestan al mover la escena en un móvil.
- **Figuras de la 1.28.0**, con la pantalla del móvil de Juanjo y las personas simuladas, contando además la memoria de
  los lienzos (`canvas` y `gpu/shared_images`, que `cc/tile_memory` no incluye): cada figura, unos 0,2 MB (plaza, de
  15,2 a 17,0 MB con 7; pasillo, de 7,1 a 8,2 con 5), más 0,45 MB fijos del lienzo de trabajo. Con el máximo de 8
  figuras, unos 2 MB. **Fluidez**, andando adelante y atrás 5 s por la calle con 8 personas delante, en Chromium sin
  tarjeta gráfica (tres veces): sin gente, de 28 a 29 fotogramas por segundo; con las figuras de piezas (unas 50 por
  figura), 20; con las de la 1.28.0 (una pieza por figura más los párpados), de 26 a 28. El tiempo del hilo principal,
  igual en los tres casos. Las de la 1.28.0 se probaron en Chromium, Firefox y WebKit, en ordenador, móvil y tableta,
  en la plaza, la calle, un pasillo y un aula, sin errores.
- **Cada persona en su calle** (1.29.0), probado con `gente.php` funcionando en local y siete visitantes a la vez: dos
  en la calle de Primaria se ven entre sí y no los ven quien está en la de Secundaria ni en la de todo el campus; dos
  en el pasillo de Matemáticas entrando por Primaria se ven y no los ve quien está en el de Matemáticas de Secundaria;
  el rótulo cuenta a los siete. Quien tenga abierta una versión anterior sigue mandando el sitio de antes hasta que
  recargue: no coincide con nadie nuevo y en el plano sale en su sitio.
- **Las puertas** (1.20.3), probadas con dos navegadores (Chromium y Firefox): entrar en un edificio desde la calle y
  salir a ella, entrar en un aula desde el pasillo y salir a él, y saltar a la plaza desde el pasillo (con nube). Quien
  recarga la página es otra visita, con otro número: desaparece con nube y vuelve a aparecer con nube.
- **Probado** con dos navegadores a la vez (Chromium y Firefox): se ven en la plaza, en la calle, en el mismo pasillo
  entrando por calles de distinto nivel y en la misma aula; la figura se mueve cuando la otra persona anda; al pedir
  no ser visto, al cerrar la pestaña o al cambiar de sitio, desaparece en el siguiente aviso. Capturas en Chromium,
  Firefox y WebKit, en ordenador, móvil y tableta, sin errores. No se ha probado en un móvil de verdad con el dedo.
- **Safari** sigue sin comprobarse (ADR 0004). En el WebKit de las pruebas el aula ya salía mal antes de esto (en
  blanco en ordenador, en espejo en móvil) y las figuras salen igual de mal que las paredes.
- En un móvil, donde la pared ocupa casi toda la pantalla, la figura de un rincón tapa el borde del cuadro más
  cercano. No impide pulsarlo: las figuras no reciben pulsaciones.
- El hosting, como cualquier servidor web, puede llevar su propio registro técnico de accesos, igual que GitHub Pages
  con el campus; no se ha comprobado qué guarda. El programa no lee ni apunta la dirección de nadie.
- Quien conozca la dirección del programa puede mandar visitantes falsos con otra herramienta: la cabecera de origen
  solo frena a otras webs. Lo acotan los topes; si pasa, se verá en el registro por horas.
- **Despliegue**: `gente.php` se copia a `app/vce-campus/` del hosting y `htaccess-de-data.txt`, como `.htaccess`, a
  su carpeta `data/`. No hay claves. Si el hosting cambia, basta con cambiar `SERVIDOR` en `gente.js`.
- **Incidencia del 09-12-2026.** El campus decía que no podía saber cuánta gente había porque `bilateria.org` y
  `www.bilateria.org` rechazaban las conexiones seguras; también cayó el blog del mismo dominio. No parecía exceso de
  peticiones: el blog no recibe ninguna del contador, y este iba a menos de dos por segundo en la hora punta. El
  certificado figuraba como válido en el panel del hosting; se volvió a emitir desde su apartado «Dominios y SSL»
  (gratis y repetible) y todo volvió a responder con el certificado nuevo. Lo más probable es que el servidor no
  cargara el anterior; no se puede descartar que el proveedor lo arreglara a la vez. Si vuelve a salir ese aviso,
  mirar primero el certificado del dominio.
