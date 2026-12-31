# 0011. La calle es la vista inicial del repositorio

- Fecha: 2026-12-31
- Estado: aceptada

## Contexto

Hay tres formas de ver los recursos: el campus visto de frente (`calle/`), el catálogo (`index.html`) y el campus en 3D
(`campus/`). La dirección del repositorio, `/app_edu/`, abría el catálogo: cientos de fichas que no dicen por dónde empezar.

## Decisión

1. `/app_edu/`, sin nada más, abre `calle/`. Lo hace un guion corto al principio de `index.html`, con `location.replace`,
   para que «atrás» no devuelva a la misma página.
2. **Los enlaces de siempre no cambian**: con cualquier consulta o sitio en la dirección (`?search=`, `?ids=`, `?solo=`,
   `#matematicas`…) se abre el catálogo. El catálogo sin filtros es `?vista=catalogo`, y así lo enlazan las otras dos vistas.
3. **Se recuerda lo último que se elige**: al pasar de la calle o del 3D al catálogo se guarda `vistaInicial` en el
   navegador, y la dirección sola abre el catálogo; al pulsar «Entra en el campus», se borra. Abrir un enlace de otra persona
   no cambia nada.
4. La imagen y el texto de la dirección en redes son los de la calle.
5. La flecha de salida del 3D lleva a la calle, y no al catálogo.
6. Un letrero en la tarima, «Otras formas de ver el repositorio», dice qué son el atril del catálogo y la maqueta del 3D.

## Alternativas descartadas

- **Mover el catálogo a otra carpeta** y poner la calle en la raíz: rompería los enlaces compartidos, o pediría redirigirlos.
- **El 3D de entrada**: hay que aprender a moverse, y para encontrar algo es la vista más lenta.
- **Enseñar una página para elegir**: un paso más para todo el mundo.

## Consecuencias

- Un enlace al catálogo sin filtros tiene que llevar `?vista=catalogo`.
- Sin JavaScript no hay redirección, pero el catálogo tampoco funciona sin él.
- El Bot de IA Educativa y los mensajes fijados del grupo Vibe Coding Educativo enlazan a estas direcciones: si cambian, hay que ponerlos al día.

## Validación

El 31-12-2026, en Chromium, Firefox y WebKit: dirección sola, «atrás», paso al catálogo, recarga, visita posterior, vuelta al
campus, enlaces con búsqueda, nivel, filtros de la calle y edificio, «Ver todas» y enlace desde el 3D. Con una conexión de
móvil simulada (4 Mbit/s), la calle está lista en 1,7 s y el catálogo en 1,5 s (una medida de cada una).
