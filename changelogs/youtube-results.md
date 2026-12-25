# Changelog

## [1.12.0] - 25-12-2026

### Agregado

- Función `selectVideoMenu` para seleccionar el item del menu del video seleccionado debajo del
  cursor del mouse.
  - Reemplaza a `AddToQueue` y `HideVideo` al elegir el ítem según el `label`.

## [1.11.0] - 25-12-2026

### Agregado

- Función `HideVideo` para ocultar el video bajo el cursor.
  - Copié el código de `AddToQueue`
  - Labels de los botones según la página, en los demás no aparece la opción:
    - Suscripciones: `"Ocultar"`, puesto por defecto
    - Videos: `"No me interesa"`

## [1.10.2] - 04-07-2026

### Arreglado

- Ahora el valor por defecto de `addtoQueueSelector` en `AddToQueue` es `yt-list-item-view-model button`
- `AddToQueue` en un video ahora solo toma `yt-lockup-view-model:hover` como parámetro

## [1.10.1] - 14-02-2026

### Arreglado

- `AddToQueue` no andaba en `/watch` porque seleccionaba el botón de agregar a "Ver
  más tarde" en lugar del botón del menú, ahora simula el click al botón de "Agregar a la cola" que
  está sobre la vista previa del video.
  - Ahora el tercer argumento puede ser `null` para no activar el timeout, en `/watch` no es
    necesario porque el botón de "Agregar a la cola" está sobre la vista previa del video y no hay
    que abrir el menú.
  - Nuevo selector para `/watch`: Usa el Aria label del botón: `[aria-label='Añadir a la cola']`

## [1.10.0] - 09-10-2025

### Modificado

- Ahora `AddToQueue` acepta los selectores de los elementos como parámetros, con valores por
  defecto:
  - `menuSelector`, por defecto `"button"`
  - `addToQueueSelector`, por defecto `"yt-list-item-view-model"`
- Para los videos ahora se usa el selector `"yt-lockup-view-model:hover"`

## [1.9.7] - 18-08-2025

### Modificado

- Cambié el código para cuando se está en la página inicial de Youtube y ahora se usa un interval
  para cambiarse automáticamente a la página de suscripciones. Uso el selector `"[title='Suscripciones']"` para detectar la presencia del enlace.

## [1.9.6] - 30-03-2025

### Arreglado

- Arreglado el selector de `AddToQueue` que hacía reproducir el video cuando se realizaba la acción
  sobre un video en la lista de suscripciones

## [1.9.5] - 14-01-2025

### Agregado

- Objeto `locator` para determinar la página dentro del sitio

### Arreglado

- `AddToQueue` ahora agrega los videos del perfil de un canal

## [1.9.4] - 20-12-2024

### Cambiado

- Cambié los atajos del orden de las búsquedas a `Alt+N` para fecha de subida y `Alt+B` para número
  de visualizaciones

## [1.9.3] - 17-11-2024

### Borrado

- Loggeo de `AddQueue` debido a que la estructura de nodos del video cambia entre páginas entonces
  puede causar que no se ejecuté debido a una excepción de elemento no encontrado

## [1.9.2] - 28-10-2024

### Agregado

- Hotkey Q para agregar videos a la cola en la página de un canal
- Mensaje de loggeo en `AddQueue`

## [1.9.1] - 28-10-2024

### Modificado

- Modifiqué los atajos de teclado para los shorts para mover el tiempo del video en 5 y 10 segundos.

## [1.9.0] - 05-09-2024

### Agregado

- Adelantar o atrasar el video 10 segundos con las flechas de izquierda y derecha en un video de
  Shorts. Usé la función `getVideo` de **Videos**.

## [1.8.2] - 01-08-2024

### Modificado

- Agregar video a la cola desde la lista de videos recomendados en una página de videos.

## [1.8.1] - 24-07-2024

### Modificado

- Ahora `AddToQueue` recibe el elemento que representa al video a agregar a la cola como parámetro,
  permitiendo que se use un selector distinto correspondiente a la página de YouTube:
  - `ytd-video-renderer:hover` para la página de búsqueda.
  - `ytd-rich-item-renderer:hover` para el feed de suscripciones de usuario.

## [1.8.0] - 24-07-2024

### Agregado

- Función `AddToQueue` para agregar un video de la lista de suscripciones a la cola, apretando la
  tecla `H`.

## [1.7.2] - 31-01-2024

### Arreglado

- En `changeToVideo()` cambié la expresión regular a `[^/]*$` porque extraía mal el ID de video cuando éste tenía símbolos como los guiones.

### Eliminado

- La referencia al archivo en disco.

## [1.7.1] - 21-11-2023

### Agregado

- Función `downloadPlaylistVideoList()`, para armar el archivo en formato CSV y descargarlo.

### Arreglado

- En `getVideosList()`, había un error al obtener el ID de los videos de la playlist, ya que el
  script tambien recoge las sugerencias que aparecen debajo de la lista que no pertenecen al
  playlist y por lo tanto no coincidia el regex anterior. Ahora uso la API de `UrlSearchParams` para
  obtener el parámetro `v` de cada elemento y ahora uso la query
  `ytd-playlist-video-renderer.ytd-playlist-video-list-renderer` para obtener la lista de elementos
  de la playlist.

### Modificado

- A la función `getVideosList()` le dejé solo el código para armar la lista de objetos con los datos
  de los videos y dejar la descarga en otro lado.

## [1.7.0] - 09-09-2023

### Agregado

- Función `changeToVideo()` para redirigir desde un video de Shorts a una página común. Para usar
  desde el menú contextual de Tampermonkey.

## [1.6.0] - 07-09-2023

### Agregado

- Agregué código para detectar si se está en la página principal de Youtube se mueva automáticamente
  a la página de suscripciones. Esto es porque Youtube dejó de mostrar recomendaciones de videos si
  no se activa el historial de reproducciones.

## [1.5.0] - 15-10-2022

### Agregado

- Agregué items del menú de contexto de Tampermonkey para ejecutar las funciones del script con `GM_registerMenuCommand()`.
- Agregué las funciones `changeSortOrder_fecsub` y `changeSortOrder_numvis` para ejecutar la función `changeSortOrder` con el criterio de orden respectivo con el menú y los atajos del teclado.

## [1.4.0] - 10-10-2022

### Agregado

- Función `download()` para descargar un string como archivo.

### Modificado

- Modifiqué la función `printVideos()` para construir un archivo CSV con la lista de videos y descargarlo.
    - Primero armo la lista como un arreglo de objetos con los atributos `Canal`, `ID` y `Nombre`.

### Notas

- La función `GM_download()` no funcionó.

## [1.3.1] - 29-07-2022

### Arreglado

- En `getVideoSummary()` cambié el query para buscar el elemento con el nombre del canal del video.
    - El query pasa a ser `"#upload-info.ytd-video-owner-renderer .yt-formatted-string"`.
    - Antes el query hacía coincidir con múltiples elementos con nombres de otros canales y mostraba uno que no era el del video en reproducción.

## [1.3.0] - 28-10-2021

### Cambiado

- Ahora uso `e.code` para identificar mejor las teclas para los eventos. Las letras usan `"KeyA"` y los números `"Digit1"`.

### Agregado

- Agregué la función para imprimir la lista de reproducciones en la consola, copiada de "YouTube Playlist".

## [1.1.0] - 21-09-2021

### Agregado

- Ahora el script se activa en cualquier página de YouTube, por si se inicia en un video ya que después no se activa el script si se realiza una búsqueda.

## [1.0.0] - 20-09-2021

- Creación del script

### Agregado

- Agregué las combinaciones de tecla "CTRL+ALT+1" y "CTRL+ALT+2" para cambiar el orden de las búsquedas.
