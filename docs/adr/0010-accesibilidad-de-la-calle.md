# 10. Opciones de accesibilidad en la calle

Fecha: 2026-12-31 · Estado: aceptado

## Contexto

La calle (ADR 0008) tiene textos pequeños y muchas cosas en movimiento. El navegador permite ampliar y el sistema, pedir
menos movimiento, pero mucha gente no sabe dónde. Juanjo pidió una opción «como en la Escuela Bilateria que permitiese
aumentar el tamaño del texto, parar las animaciones, etc.».

## Decisión

1. **Un globo en el cielo**, con la figura de accesibilidad, a la vista en todas las páginas de la calle. Abre un panel que
   no se cierra al elegir, para ver el efecto y probar otra opción. Se cierra con Escape, con el globo o pulsando fuera.
2. **Tamaño del texto, en cuatro pasos** (×1, ×1,15, ×1,3 y ×1,5), con el normal siempre a la vista. Los títulos crecen un
   tercio de eso, y los rótulos dibujados, como mucho un 15 %: van dentro de edificios de tamaño fijo.
3. **Más espacio en el texto**: entre líneas, letras y palabras.
4. **Sin movimiento**: cada paseante se queda donde está, y al quitarlo sigue desde ahí. Hace lo mismo que la preferencia
   del sistema; si el sistema ya lo pide, la opción no sale. El código mira `ACCESIBLE.CALMA`, que une las dos cosas.
5. **Ver como catálogo** (la lista; idea de Juanjo): la versión más sencilla de leer, que abre lo mismo que se está viendo (ADR 0009).
6. **Se guarda en el navegador** (`calleAccesible`), solo lo que no es lo normal, y se aplica antes de pintar. Lo dice el
   apartado de privacidad.

## Alternativas descartadas

- **Agrandar toda la página**: ya lo hace el navegador, y aquí cortaría rótulos y sacaría edificios de la pantalla.
- **Otra letra o más contraste**: la página ya usa Lexend, pensada para leer con facilidad.
- **Ponerlo en el panel de idiomas**: en el móvil queda al pie, lejos de donde se necesita.

## Consecuencias

- Un texto nuevo lleva su tamaño multiplicado por `var(--tam)`, `var(--tam-t)` si es un título grande o `var(--tam-e)` si
  va dibujado en la escena. Lo que se mueva por programa pregunta a `ACCESIBLE.CALMA.matches`.
- Las opciones valen en la calle, no en la lista ni en el 3D.

## Validación

31-12-2026, en Chromium, Firefox y WebKit, a 1840, 1366, 810, 412 y 317 píxeles, con el texto normal y con el más grande y
espaciado: sin desborde horizontal, y el movimiento para y sigue. Los cinco idiomas, a 1366, 1120 y 317. Con diez paseantes en vez de ocho, el
programa pasa de un 3,7 % a un 4,3 % del tiempo de procesador, de media. No se ha probado con un lector de pantalla real.
