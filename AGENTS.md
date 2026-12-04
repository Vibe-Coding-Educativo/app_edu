# Agent Notes

- Mantener el número de versión del pie de página (`index.html`) siempre sincronizado con la última release publicada.
- `index.html` pide `script.js` y `estilos.css` con `?v=<versión>`: al publicar una versión, cambiar también ese número. GitHub Pages deja guardar los archivos 10 minutos en el navegador; sin él, una página nueva puede usar el programa de la versión anterior (27-10-2026: la 1.8.1 se vio vacía por eso).
- Los recursos están en `datos/recursos.json` (ADR 0003): lo escriben el bot y el semáforo desde el NAS, con un commit por cambio. Antes de tocarlo a mano, `git pull`: el bot puede haber escrito hace un minuto. Tiene que seguir siendo JSON válido, con todos los campos de cada recurso; si no, la web se queda vacía.
- La hoja de cálculo de Google ya no se usa (queda como archivo). `gas/api.js` (copia en `api.gs`) solo manda correos; se despliega con `clasp push` y `clasp deploy -i <id>` para que el bot siga usando la misma dirección.
