# 7. La Biblioteca digital de ChatGPT-IA-edu en el campus

Fecha: 2026-12-11 · Estado: aceptado

## Contexto

Juanjo preguntó si la Sala de lectura de la Biblioteca digital de ChatGPT-IA-edu
(https://chatgpt-ia-edu.github.io/biblioteca/) podía estar en uno de los edificios
vacíos de la plaza; después pidió que fuese incrustada, «así se aprovecha toda su
potencia», y con «una clase por categoria y en cada una la sala incrustada y con el
filtro aplicado». Con ello el campus pasa a ser de los dos grupos.

## Decisión

1. **Nombre y escudos.** «Campus virtual de Vibe Coding Educativo y ChatGPT-IA-edu»
   en los cinco idiomas (`campus_bien` y `campus` de `textos.js`), en el título y en
   las fichas de instalación (nombre corto, «Campus virtual»). En el arco, por fuera y
   por dentro, los dos escudos ligeramente solapados, cada uno con el enlace a la web
   de su grupo (`logo-chatgpt-ia-edu.webp`, 240 px). Más pequeños que cuando era uno:
   `es = ha × 0,27` (antes 0,36), a petición de Juanjo.
2. **El edificio.** En la fila de delante de la plaza, a la derecha de la avenida, un
   edificio distinto de los demás: de piedra, con tres escalones, columnas (seis, o
   cuatro si es estrecho), un friso con «Biblioteca digital · ChatGPT-IA-edu» y un
   frontón con un libro abierto; detrás, el cuerpo, más alto, con la puerta. Su ancho
   es el que cabe entre el camino de la avenida y la esquina de la plaza
   (`min(640, P − Ac − 20)`). Va todo en un grupo (`.pl-bib`) que se recorta entero
   si queda a la espalda. Los edificios de esa fila que caerían encima, y los árboles
   o bancos ante su puerta, se calculan igual pero no se ponen, para que el resto de
   la plaza salga como antes; las farolas que quedarían entre quien llega a la plaza
   y la biblioteca se giran alrededor del poste.
3. **Cómo se entra.** Un hueco en el seto ante la puerta: se anda por él hasta los
   escalones y, al cruzarlo, se entra (`compruebaUnion`). Tocar el edificio, o su
   cartel del poste, lleva andando hasta el hueco y dentro. El poste tiene en cada
   cara un cartel de la biblioteca, debajo de los de las calles, con la flecha girada
   hacia donde queda vista desde esa cara. Al salir se aparece en la plaza, unos
   pasos por delante del hueco y de espaldas a ella. También está en el plano y el
   buscador encuentra el edificio y sus aulas.
4. **Dentro, el pasillo de siempre**, con un aula por tema de la Sala y su número de
   documentos. Las aulas salen de la propia Sala (`fuente/temas.json` y
   `datos/libros.json`, que GitHub Pages sirve con CORS), así que se ponen al día
   solas; el objeto `BIB` no entra en `E` ni en `TODO`. Sus direcciones no llevan
   nivel: `#biblioteca-digital`, `#biblioteca-digital/<tema>` y, con la Sala abierta,
   `#biblioteca-digital/<tema>/sala`. Los nombres de los temas tienen su fila en
   `NOMBRES`, en los cinco idiomas. La Sala también está en los cinco (ADR 11 de la
   Sala) y abre en el idioma del campus, que le pasa `&lang=<idioma>` (1.33.1).
5. **En cada aula**, frente a la puerta, una pared con la estantería de la Sala
   dibujada con sus datos: una, dos o tres baldas según los libros, cada lomo con el
   grueso que le dan sus páginas. Al entrar en el aula se carga la Sala de verdad en
   un `iframe` oculto (`?aula=<tema>&tema=dark|light&lang=<idioma>`, ADR 10 y 11 de la Sala). Al tocar la
   pared, la vista se acerca hasta que la llena y aparece la Sala, a pantalla
   completa. Su botón «Volver al aula» avisa con `postMessage` y la vista se aleja.
   El `iframe` se quita al dejar el aula.
6. **En local**, el campus pide la Sala al puerto 8766 de la misma máquina: fuera de
   `github.io` no hay otra forma de probar la Sala sin publicarla.

## Alternativas descartadas

- Una captura de la Sala en la pared, sacada con un automatismo: había que hacerla
  y ponerla al día; dibujada con sus datos se pone al día sola y no toca el NAS.
- La Sala en 3D dentro de la pared: en Firefox desaparecía al aplanar la pared, y en
  Chromium no recibía los toques; por eso va fuera del 3D, encima de todo.
- Abrir la Sala en otra ventana: se perdía el recorrido por el campus.

## Consecuencias

- El buscador del campus no encuentra los documentos: se buscan en la Sala de cada
  aula. Lo leído dentro del campus queda aparte de lo leído en la Sala abierta
  directamente (el navegador separa los datos de una página incrustada). Juanjo lo
  sabe y lo acepta.
- Si la Sala no responde, el edificio se ve igual y al entrar se avisa de que no se
  ha podido abrir.

## Validación

Con la Sala en local: en Chromium y Firefox, escritorio y móvil, de día y de noche,
sin errores, de la plaza se entra al pasillo (11 aulas, 139 documentos), al aula de
«Ética y pensamiento crítico», a su Sala (15 documentos, sin botones de tema, con el
tema del campus) y se vuelve al aula, al pasillo y a la plaza, con la dirección al
día en cada paso. En el móvil de Juanjo, la Sala y su ficha se abren dentro del
campus. El WebKit de las pruebas en Linux no dibuja bien el 3D del campus (como
antes de este cambio) ni recibe el toque en la pared: falta verlo en un iPhone.
