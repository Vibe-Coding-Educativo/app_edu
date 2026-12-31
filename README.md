# Repositorio de recursos educativos digitales

Este proyecto es un repositorio de recursos educativos digitales (aplicaciones, webs, juegos, asistentes…) creados por la comunidad de Vibe Coding Educativo. El objetivo es centralizar y facilitar el acceso a herramientas digitales para el ámbito educativo.

## Características principales

* **Búsqueda universal**: Permite buscar por cualquier término en todos los campos de las aplicaciones (título, autor, descripción, etc.).
* **Filtrado avanzado**: Ofrece la posibilidad de filtrar las aplicaciones por múltiples criterios como área de conocimiento, nivel educativo, tipo de recurso o plataforma.
* **Gestión de favoritos**: Los usuarios pueden marcar sus aplicaciones preferidas para acceder a ellas fácilmente. Los favoritos se guardan localmente en el navegador.
* **Compartir vistas**: Permite generar y compartir una URL con los filtros aplicados o una lista de favoritos.
* **La calle del campus**: Es lo que se abre al entrar ([ADR 0011](docs/adr/0011-la-calle-es-la-vista-inicial.md)). La misma colección en [`calle/`](https://vibe-coding-educativo.github.io/app_edu/calle/), con un edificio por tema visto de frente, buscador, filtros y «Mi lista», para llevar unos recursos a una clase o una formación con un enlace, un código QR o una hoja impresa ([ADR 0008](docs/adr/0008-la-calle-del-campus.md)).
* **El campus en 3D**: La misma colección para recorrerla andando, en [`campus/`](https://vibe-coding-educativo.github.io/app_edu/campus/): una calle con un edificio por tema, aulas por apartado y un cuadro por aplicación, con buscador, entrada por nivel educativo y el semáforo de privacidad ([ADR 0004](docs/adr/0004-el-campus.md)).
* **Interfaz clara y adaptable**: El diseño es intuitivo y se adapta a diferentes tamaños de pantalla.

## ¿Cómo usar el repositorio?

1.  **Encontrar una aplicación**:
    * Utiliza la **barra de búsqueda principal** para una búsqueda rápida.
    * Para una búsqueda más precisa, despliega el panel de **Filtros** y selecciona las categorías que te interesen.
    * También puedes hacer clic en el nombre del autor, el nivel o el área directamente en la tarjeta de una aplicación para aplicar un filtro rápido.

2.  **Gestionar tus favoritos**:
    * Haz clic en el icono del corazón (♡) en una tarjeta para añadirla a tus favoritos.
    * Pulsa el botón **Favoritos** para ver únicamente las aplicaciones que has guardado.

3.  **Entender la tarjeta de una aplicación**:
    * El **borde de color** indica la plataforma principal de la aplicación (por ejemplo, morado para Gemini).
    * El **título**, el **autor**, el **nivel** y el **área** son campos informativos y filtros rápidos.
    * Las **palabras clave** son etiquetas descriptivas que también funcionan como filtros.
    * El botón **Visitar Aplicación** te redirige a la herramienta.

## ¿Quieres añadir tu propia aplicación?

Este es un proyecto colaborativo. Si has creado una aplicación educativa y quieres que forme parte de este repositorio, únete al grupo de Telegram [Vibe Coding Educativo](https://t.me/vceduca) y envía su enlace al [Bot de IA Educativa](https://t.me/IAEducativa_bot): lee tu aplicación, prepara su ficha y, cuando le des el visto bueno, la publica. Con `/misrecursos` puedes cambiarla o quitarla más adelante.

## Tecnologías utilizadas

* **Frontend**: HTML5, CSS3, JavaScript.
* **Frameworks y librerías**:
    * [TailwindCSS](https://tailwindcss.com/): Para el diseño de la interfaz.
* **Datos**: Los recursos están en [`datos/recursos.json`](datos/recursos.json), en este mismo repositorio, con el historial de cada alta, cambio y baja. Los escriben el Bot de IA Educativa y el semáforo de privacidad, con un commit por cambio; la web y las estadísticas los leen con `recursos.js` ([ADR 0003](docs/adr/0003-el-repositorio-en-un-json.md)). Hasta el 04-12-2026 estaban en una hoja de cálculo de Google, que queda como archivo; `api.gs` solo manda los correos a quienes usaron el antiguo formulario.

## Licencia

- Código fuente: GNU AGPL v3 (consulta `LICENSE.txt`).
- Contenidos (texto/imágenes): Creative Commons BY-SA 4.0.
