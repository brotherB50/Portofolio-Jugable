# Señor 00 — Mi mundo en código

Portfolio interactivo de Badis Dadoush. Se puede explorar el estudio con el Señor 00 o leer las fichas y el contacto directamente en `#proyectos`.

## Ejecutarlo en VS Code

1. Descomprime el ZIP y abre la carpeta `senor-00` en VS Code.
2. En la terminal integrada, ejecuta `python -m http.server 3000` desde esa carpeta. En Windows, también puedes usar `py -m http.server 3000`.
3. Abre `http://localhost:3000`. También puedes usar la extensión Live Server y abrir `index.html`. La web usa HTML, CSS, JavaScript y Canvas, sin proceso de compilación.

Usa WASD o las flechas para moverte y E para interactuar. En dispositivos táctiles, usa la cruceta y el botón «Interactuar». La ficha de EREBO se puede abrir antes de jugar. Durante la misión, activa el terminal y llega a la salida evitando el cono del centinela. Si te detecta, vuelves a la entrada y el terminal se reinicia.

## Personalizarlo

- Edita `datos.js` para actualizar el perfil, las tecnologías, las fichas y los enlaces. Añade las URLs reales a `links.repository` y `links.demo` en cada proyecto y completa `profile.links` según corresponda. Los enlaces vacíos se ocultan.
- Completa la descripción original, el reto, tu aportación y la tecnología de TunningGarage y Click Fast! Las interacciones que se pueden probar aquí son muestras del portfolio. En EREBO puedes añadir los nombres de nodos, señales o scripts del juego original a `missionNotes`.
- Sustituye `assets/senor-00.png` por tu sprite con fondo transparente y «00» visible en la cara. Es una tira horizontal de **96 × 28 px** con cuatro fotogramas de **24 × 28 px**. El primero es de reposo y los tres siguientes son de marcha. El personaje se ancla cerca de los pies, en la coordenada (12, 25) de cada fotograma. Actualiza también `assets/icon.png` si quieres cambiar el icono de la pestaña.

## Publicar en GitHub Pages

1. Sube el contenido de `senor-00` a la raíz del repositorio, incluido `index.html`, `assets/` y `.nojekyll`.
2. En **Settings → Pages**, elige **Deploy from a branch** y selecciona **main / (root)**, o la rama donde subiste el proyecto.
3. Cuando Pages indique la URL, pruébala en una ventana privada. En LinkedIn puedes compartir la URL base para invitar a explorar o añadir `#proyectos` para abrir directamente las fichas.
