# 9. Lo mismo en la calle, en la lista y en el 3D

Fecha: 2026-12-30 · Estado: aceptado

## Contexto

Los mismos recursos se ven de tres formas: la lista (la portada), la calle (ADR 0008) y el campus en 3D (ADR 0004). Al
pasar de una a otra se perdía lo que se estaba viendo, y desde el 3D no había forma de volver a la calle. Juanjo:
«cuando voy a la lista como cuando voy al 3d, debo ver lo mismo que veo en la calle».

## Decisión

1. **Las tres entienden la misma dirección.** Tras «#», el sitio: `#<edificio>/<aula>`. En la consulta, `b` (la
   búsqueda) y `fv`, `fp`, `fs`, `fi` (nivel, tipo, semáforo e idioma, separados por «|»).
2. **`solo` lleva los recursos a los que se reduce lo que se ve** (sus números en base 36), cuando hay búsqueda, filtros o
   es «Mi lista», la página de un autor (`de` y `t`, de qué lista viene y su nombre). Las tres buscan de forma distinta; con esto enseñan
   exactamente los mismos sin tener que copiar la búsqueda de una en otra.
3. **El 3D** no monta lo que no está en `solo`, dice en la cabecera qué filtro hay y deja quitarlo, y lo mantiene en la
   dirección mientras se anda. Desde la portada de la calle se llega a la calle del 3D (`?nivel=todos`), no a la entrada.
   Se vuelve con una miniatura de la calle, siempre a la vista, al edificio o el aula en que se esté.
4. **La lista** enseña el edificio con sus apartados en el mismo orden, y su botón del campus devuelve al mismo sitio. Sin
   nada en la dirección, es la de siempre.
5. **Día o noche.** Lo elegido en la calle o en el 3D vale en la lista durante la visita. Lo elegido en la lista, que se
   guarda (`theme`), vale en las otras dos si en la visita no se ha elegido otra cosa.

## Alternativas descartadas

- Que cada vista repita la búsqueda con su propia regla: los resultados no coinciden.
- Pasar los recursos por el almacén del navegador: no vale al abrir en otra pestaña ni al compartir el enlace.

## Consecuencias

- Con muchos recursos la dirección es larga: unos 12 caracteres por recurso, menos de 5.000 con los 403 actuales.
- La lista lee `campus/clasificacion.json` y `campus/textos.js` solo si se llega con un sitio o un filtro.
- Los filtros de la lista que la calle no tiene (área, autor y palabra clave) no pasan a la calle.
- La búsqueda dentro del 3D, con un filtro puesto, solo encuentra lo filtrado.

## Validación

Probado el 30-12-2026 con Playwright en Chromium, Firefox y WebKit, en escritorio, móvil y tableta: portada, edificio,
aula, búsqueda, filtros, «Mi lista» y noche, de ida y vuelta entre las tres, con el mismo número de recursos en cada una.
