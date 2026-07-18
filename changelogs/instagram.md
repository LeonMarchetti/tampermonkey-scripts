# Changelog

## [1.5.2] - 18-07-2026

### Arreglado

- La navegación de galería hacía que no se pudiera navegar la página principal con las flechas de
  arriba y abajo porque el selector coincidía con los botones de flechas de los posts, modifiqué el
  selector para que solo coincida las flechas en la búsqueda con
  `"[role='presentation'] [action='${action}']"`

## [1.5.1] - 14-07-2026

### Arreglado

- La navegación de galería hacía fallar la navegación de historias porque no dejaba que las flechas
  de arriba y abajo hagan navegar las historias por cuentas. Moví el código a la función
  `navGallery` y uso un flag para bloquear la acción por defecto del listener si ĺos botones no se
  encuentran

## [1.5.0] - 11-07-2026

### Agregado

- Listeners para las flechas de arriba y abajo para recorrer la galería de imágenes de un post.
  - Selectores:
    - Derecha/Siguiente: `"article [aria-label='Siguiente']"`
    - Izquierda/Volver: `"article [aria-label='Volver']"`

## [1.4.1] - 10-02-2026

### Arreglado

* Se arregló el selector para obtener el nombre descriptivo de la cuenta para obtener el resumen:
  `header section:nth-child(2) > div > div:nth-child(2)`

## [1.4.0] - 23-08-2025

### Agregado

- Función `GetIDNote` para devolver un string con el identificador de una cuenta en formato `IG: ${id}`

## [1.3.1] - 09-08-2025

### Arreglado

- Arreglé el regex que matchea con el link `wa.me/` para que detecte el código de país:
  `/^(?:549)?(2323|11)/`

## [1.3.0] - 02-08-2025

### Agregado

- Obtener resumen de cuenta en formato CSV parseando elementos del DOM
  - **address**: Saco la dirección completa pero le saco de la primera coma en adelante
  - **notes**: Saco el texto en gris que está abajo del nombre
  - **whatsapp**: Saco el link y si empieza con `wa.me/` lo anoto como número de WhatsApp, sino como
    el enlace del sitio web

| dato             | elemento                                        |
| ---------------- | ----------------------------------------------- |
| id               | `h2`                                            |
| name             | `header :nth-child(4) > div > div > span`       |
| notes            | `header :nth-child(4) > div > div:nth-child(3)` |
| address          | `h1`                                            |
| website/whatsapp | `.x3nfvp2.x193iq5w`                             |

## [1.2.0] - 18-07-2025

### Eliminado

- Eliminé los estilos CSS

## [1.1.0] - 29-01-2025

### Agregado

- Estilos CSS para rellenar el ancho de la página de cuentas sugeridas, formando una grilla.
  También afecta las búsquedas

## [1.0.0] - 21-08-2024

Creación del script.

### Agregado

- Función `ToggleMute` para simular un click en el botón de silenciar para alternar entre silenciado o no
  de los posts con sonido.
