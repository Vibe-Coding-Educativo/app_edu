# 3. El repositorio en un archivo JSON, no en una hoja de cálculo

Fecha: 2026-12-04 · Estado: aceptado (sustituye la parte de datos del ADR 0001)

## Contexto

Desde que se cerró el formulario (27-10-2026), la hoja de cálculo de Google era solo un almacén intermedio: el bot
escribía en ella con la API de Apps Script (`api.gs`, ADR 0001) y la web, las estadísticas y el semáforo de
privacidad la leían publicada en CSV. Eso suponía depender de Google para los datos de la comunidad, una pieza más
que podía fallar (el 27-10-2026 la web se quedó vacía unos 20 minutos por un cambio en la hoja), redesplegar el
Apps Script con cada cambio y no tener un historial práctico de lo que se daba de alta, se cambiaba o se quitaba.
Juanjo lo planteó el 24-11-2026 («habrá que ver si esa hoja de cálculo se sustituye por un json») y pidió hacerlo
el 04-12-2026.

## Decisión

Los recursos están en `datos/recursos.json`, en este repositorio:

```json
{
 "recursos": [
  {
   "fecha": "2025-06-28T06:04:23.700Z",
   "autor": "…", "titulo": "…", "url": "…", "descripcion": "…", "plataforma": "…",
   "tipo": ["…"], "niveles": ["…"], "areas": ["…"], "idiomas": ["…"], "palabras_clave": ["…"],
   "licencia": "…",
   "semaforo": "VERDE", "motivo_semaforo": "…", "fecha_semaforo": "2026-12-04"
  }
 ]
}
```

- `fecha` es la de alta, en UTC (la misma «Marca temporal» que tenía la hoja); los recursos van en orden de alta y
  los nuevos, al final. Todos llevan todos los campos, en ese orden, para que cada cambio se vea limpio en el
  historial.
- Las listas son listas. La web y las estadísticas las juntan con comas, como venían de la hoja.
- El correo de quien usó el antiguo formulario no está: el archivo es público.

Quién escribe:

- El Bot de IA Educativa (altas, cambios y bajas) y el semáforo de privacidad (el color de cada noche), desde el NAS,
  con la API de contenidos de GitHub y un token de grano fino que solo puede escribir en este repositorio. Cada
  cambio es un commit («Alta: …», «Cambio: …», «Baja: …», «Semáforo de privacidad: N recursos»). Si dos escriben a la
  vez, GitHub rechaza al segundo y este vuelve a leer y a aplicar su cambio. El código está en el bot
  (`scripts/catalogo_datos.py` de jjdeharo/bot-chatgpt-ia-edu, su ADR 0063), con las mismas reglas que tenía
  `api.gs`: no hay dos recursos con el mismo enlace, un cambio conserva la fecha de alta y, si cambia el enlace,
  el semáforo vuelve a «pendiente».
- Un cambio a mano también vale: se edita el archivo en GitHub y el bot lo verá en menos de un minuto.

Quién lee: la web (`script.js`) y las cuatro páginas de estadísticas (`est_apl*.html`), con `recursos.js`, que pide
el archivo con `cache: 'no-cache'` (el navegador pregunta siempre si hay versión nueva); el bot y el semáforo, por la
API de GitHub. Cada commit vuelve a publicar la web con GitHub Actions en menos de un minuto.

Los correos del antiguo formulario (326 enlaces de 41 personas) están en el bot, en el NAS
(`datos/correos_formulario.json`, privado). Para escribirles (el código de `/misrecursos` y los avisos del
semáforo) sigue haciendo falta la cuenta de Juanjo, así que el Apps Script se queda con una sola acción, `correo`,
que solo escribe a las direcciones de ese formulario y no toca la hoja (`gas/api.js`).

La hoja de cálculo queda como archivo, sin cambios desde el 04-12-2026. El script de limpieza (`limpieza.gs`,
`gas/Código.js`) sigue en el proyecto de Apps Script, porque quitarlo dejaría su activador diario fallando, pero solo
trabaja sobre esa hoja archivada.

## Consecuencias

- La web ya no depende de Google ni de PapaParse, y los datos tienen historial y se pueden recuperar.
- El JSON ocupa unos 550 KB; la API de contenidos lo da entero hasta 1 MB y, por encima, el bot lo lee como blob.
- Cada cambio tarda en verse en la web lo que tarda GitHub Actions en publicar (menos de un minuto); antes, la
  hoja publicada tardaba hasta cinco.

## Validación

04-12-2026, antes del cambio:

- Las 383 fichas de la hoja pasaron al JSON con los mismos valores en todos los campos y las mismas fechas, y
  ningún correo.
- La web nueva, servida en local, y la publicada, que leía la hoja, mostraron lo mismo: las 383 tarjetas con su
  texto, los 90 botones de filtro y los colores del semáforo (Chromium, con todos los recursos en una página). En
  Chromium, Firefox y WebKit, en escritorio, móvil y tableta, sin errores.
- Las cuatro páginas de estadísticas dan las mismas cifras y los mismos gráficos. Solo cambia la nube de palabras,
  que se baraja al azar en cada visita, porque ahora sí ordena por fecha (la de la hoja, «04/12/2026 9:00:00», no la
  entendía el navegador).
- En una rama de pruebas, con GitHub de verdad, el bot dio de alta, cambió la licencia, puso el semáforo, cambió el
  enlace (con el semáforo vuelto a «pendiente») y borró un recurso, con un commit cada vez, y el archivo quedó
  idéntico al de partida. Las pruebas del bot simulan además dos escrituras a la vez.
