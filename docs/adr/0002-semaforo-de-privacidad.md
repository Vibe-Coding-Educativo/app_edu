# 2. Semáforo de privacidad de cada recurso

Fecha: 2026-11-24 · Estado: aceptado

## Contexto

La [Guía de privacidad de herramientas educativas](https://guia-privacidad-edu.github.io/)
evalúa cada aplicación de este repositorio con los criterios del anexo I de las
*Orientaciones* del INTEF (v3.0, junio de 2026). Abre cada aplicación en un navegador
y anota con qué servidores conecta, qué les manda, qué cookies pone y si pide iniciar
sesión o datos personales. El resultado es un semáforo: verde (no trata datos
personales), amarillo (los trata) o rojo (seguimiento con analítica comercial).

Juanjo quiso que el semáforo se viera también aquí, y que la evaluación fuera una sola
para los dos sitios.

## Decisión

- **La base común es la hoja del repositorio**, la misma que escribe el Bot de IA
  Educativa y que lee esta web. Tiene tres columnas nuevas: «Semáforo de privacidad»
  (`VERDE`, `AMARILLO`, `ROJO`, `VERDE/AMARILLO` si depende de usarla con registro o
  sin él, o `SIN EVALUAR` si el enlace no lleva a una aplicación que se pueda abrir),
  «Motivo del semáforo» y «Fecha del semáforo».
- **Las escribe el semáforo del Bot de IA Educativa** (su ADR 0053): al dar de alta un
  recurso, con el resto de la ficha, y cada noche, con la acción `semaforos` de `api.gs`,
  en las filas que cambian. Hasta el 24-11-2026 por la mañana lo hacía la guía de
  privacidad, que desde entonces es solo del INTEF. La acción crea las columnas si faltan y no toca nada más de la fila.
  Al cambiar una ficha, `modificar` conserva las columnas que no recibe. Si un recurso
  cambia de enlace, el bot evalúa el nuevo y manda su color. Si no lo manda (el servicio
  no responde), `modificar` vacía las tres columnas: el semáforo del enlace antiguo ya
  no vale, y la fila queda pendiente hasta la noche.
- **En cada tarjeta**, una línea «Privacidad:» con el color y su nombre, que no
  depende solo del color. Al pulsarla se despliegan el motivo, la fecha, la aclaración
  de que es una evaluación técnica orientativa y no oficial, con «anexo I del INTEF» enlazado
  al PDF oficial de las *Orientaciones*, para quien quiera revisar el criterio (Juanjo,
  24-11-2026). La ayuda también lo enlaza. Al principio llevaba también
  un enlace a la ficha de la guía; se quitó al pasar la guía a ser solo del INTEF. Se despliega al tocarla, sin depender de pasar
  el ratón, para que funcione en el móvil. Si la fila aún no tiene semáforo, sale
  «Pendiente de evaluar», con la explicación de que se evalúa cada noche.
- **Las rojas se abren como las demás** (Juanjo, 09-12-2026: «he cambiado de opinión, que cada uno actúe en
  conciencia»). Del 24-11 al 09-12-2026 la tarjeta de una roja salía con «Enlace desactivado» en lugar de «Visitar
  recurso». Ahora el color, el motivo y la línea «Con alumnado: no debe usarse» bastan para que cada cual decida:
  desactivar el enlace era decidir por quien lee, y no protegía a nadie en casos como IAGuar, que es para el equipo
  directivo y no la usa el alumnado. Desde el mismo día el bot también admite altas rojas, con su color (ADR 0053 del
  bot). El motivo de las que Juanjo revisó a mano sigue empezando por «Admitida tras revisión manual»; ya no cambia
  nada en la web. La ayuda lo dice en los cinco idiomas.
- **`avisar_correo {url, asunto, texto}`**: escribe al correo con que se dio de alta un
  recurso en el antiguo formulario, para avisar a su autor si no usa el bot. El bot no ve
  la dirección.
- **La franja de arriba de cada tarjeta lleva el color del semáforo** (Juanjo, 24-11-2026):
  verde, amarillo o rojo; gris si está pendiente o sin evaluar; mitad verde y mitad amarilla
  si depende de usarla con registro o sin él. Antes, su color salía del nombre del autor
  y no significaba nada para quien miraba. La ayuda lo explica.
- **Qué significa cada color y cómo usarla con el alumnado** (Juanjo, 24-11-2026: «en algún
  lado debería explicar lo que significa cada color»; «en el mismo desplegable debería estar
  la recomendación de cómo usarlo con alumnado»). El desplegable de cada ficha empieza por el
  significado del color y una línea «Con alumnado:», según el criterio del semáforo del
  INTEF: verde, sin datos personales; amarillo, con permiso del centro y sin datos reales;
  rojo, no. Debajo de los botones del filtro hay una leyenda con los cuatro colores.
- **Un filtro «Semáforo de privacidad»** con los colores en orden fijo. Un recurso
  `VERDE/AMARILLO` aparece en los dos. En la dirección para compartir se llama
  `privacy`.
- El motivo está solo en castellano, como el resto de las fichas. Los rótulos están en
  los cinco idiomas de la web.

## Alternativas descartadas

- **Que esta web leyera la lista de la guía (`vce-evaluadas.json`)**: habría dos fuentes
  que casar por el enlace, y el repositorio dependería de otra web.
- **Que el bot evaluara cada recurso al darlo de alta**: lee las páginas sin navegador,
  así que no ve qué servidores llama una aplicación al abrirse.

## Consecuencias

- El color se ve desde el momento del alta. Si el servicio del semáforo no responde,
  el recurso sale como «pendiente» hasta la noche.
- Más adelante habrá que ver si la hoja se sustituye por un JSON (Juanjo, 24-11-2026).
  Entonces, el semáforo pasaría con lo demás.
- Despliegue de la API: `clasp push` y `clasp deploy -i <id>`, como en el ADR 0001.
