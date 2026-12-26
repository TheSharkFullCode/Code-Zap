# 🎨 Imágenes del juego

<p align="center">🐧 &nbsp; ☄️ &nbsp; 🏙️ &nbsp; 👹 &nbsp; 🪐</p>

Están en `public/imagenes/`, recortadas y en WebP. Los originales de Gemini, en `originales/` (fuera de Git). Si falta una, el juego dibuja la suya con código.

| Archivo | Qué es | Dónde sale |
|---|---|---|
| `heroe-armadura` | Titán: quieto, apuntando, corriendo, fusil en alto | Batalla, inicio |
| `titan-piezas` | Cuerpo, cabeza y brazos con fusil | Titán disparando |
| `titan-combate` | En guardia, gritando, cargando, superdisparo | Titán |
| `titan-emociones` | Golpe, malherido, furioso, victoria | Titán |
| `heroe-pistolero` | Forajido: quieto, dos pistolas, pistola en alto, brazos cruzados | Batalla, inicio |
| `heroe-consola` | Hacker: tecleando, tecleando enfadado, celebrando, asustado | Batalla, inicio |
| `cometas` | 4 meteoritos | Batalla |
| `pedazos` | 6 trozos de cada meteorito, cortados de `cometas` | Al destruir |
| `explosion` | 6 momentos, 3 × 2, fondo negro | Al destruir |
| `rayos` | 6 momentos de un relámpago, fondo negro | Combos, jefes, supervivencia |
| `superrayo` | Fino, eléctrico, espirales, chispas, fondo negro | Disparo y superdisparo |
| `ciudad` · `ciudad-hielo` | Intacta, dañada, destruida | Batalla, según el mundo |
| `jefe` | Monstruo de lava | Niveles de jefe |
| `fondo-hielo` · `fondo-volcan` · `fondo-jefe` | Fondos de Oscar | Mundo 1, mundo 5, jefes |
| `fondo-tecno` | El planeta roto | Mundo 4 y supervivencia |
| `fondo-selva` · `fondo-dorado` | Los de hielo y volcán con otro color | Mundos 2 y 3 |
| `portada` | Titán en el hielo | Inicio |
| `mapa-cielo` | El cielo del mapa, sin planetas | Mapa |
| `planeta-*` | Los 5 planetas recortados, uno por archivo | Mapa |

**Para cambiar una:** mismo nombre, en `.webp`. Las láminas de luz van sobre negro puro y en blanco azulado: el juego las tiñe. Las hojas llevan fondo transparente o liso (el juego lo quita) y los dibujos separados, en el orden de la tabla.

**Villano por piezas.** `jefe-cuerpo.webp` y `jefe-brazos.webp` salen de `jefe.webp`, cortado por los codos. Los tres tienen el mismo tamaño: el brazo izquierdo ocupa la mitad izquierda de `jefe-brazos` y el derecho, la otra. Si falta alguna pieza, se usa `jefe.webp` entero y sin gestos.
