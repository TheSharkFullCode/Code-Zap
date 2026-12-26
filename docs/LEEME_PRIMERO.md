# ☄️ Léeme primero

<p align="center">🚀 &nbsp; ☄️ &nbsp; 🐧 &nbsp; ⌨️ &nbsp; 🏙️ &nbsp; 🏆</p>
<p align="center"><img src="../public/imagenes/piloto.png" alt="El piloto" width="420"></p>

## ✨ Qué es

Un juego de defensa espacial para ganar velocidad escribiendo **código de verdad**. Está inspirado en el Comet Zap de Tux Typing, el juego de Linux: ciudades con escudo, cometas que caen y un rayo que los destruye.

## 🎮 Cómo se juega

- Cada cometa trae un trozo de código. La primera letra que escribes elige el cometa; si hay varios, va al más bajo.
- Cada tecla correcta dispara. La última destruye el cometa y su trozo encaja en el programa.
- El primer impacto rompe el escudo de la ciudad. El segundo la destruye. Sin ciudades, se pierde.
- El código que se pierde **vuelve a caer**: solo se gana escribiéndolo todo.
- `Enter` lanza la onda de choque cuando está cargada: empuja los cometas hacia arriba.
- `Retroceso` suelta el cometa. `Esc` pausa.

⭐ por ganar · ⭐ por llegar al 95 % de precisión · ⭐ por salvar todas las ciudades.

## 🪐 Los 5 mundos

| Mundo | Contenido | Jefe |
|---|---|---|
| ❄️ Glaciar JS | Variables, funciones, flecha, if | El calificador |
| 🌿 Selva Bucle | for, while, for...of, if en bucle | FizzBuzz |
| 🪐 Desierto Array | forEach, map, filter, find | El carrito (reduce) |
| ⚛️ Estación React | Componente, props, useState, input | Lista de usuarios |
| 🌋 Volcán Proyecto | Contador, lista, formulario, API | App con API |

El primer nivel de cada mundo está siempre abierto. Los demás se abren al superar el anterior.

## 🍳 Recetas

**Añadir un nivel.** En `src/data/mundos/<mundo>.ts`, copia un nivel y cambia sus datos. Cada línea es `['código', 'explicación']`. Si se ejecuta en consola, pon `salida`; si es React, `resultado`. Después, `npm test`: ejecuta el código y comprueba que da esa salida. No uses acentos graves, `^` ni `~`: son teclas muertas en el teclado español.

**Añadir un mundo.** Crea su archivo en `src/data/mundos/` y ponlo en la lista de `index.ts`. El último nivel lleva `jefe: true`.

**Cambiar la dificultad.** Todo está en `src/data/ajustes.ts`: palabras por minuto, caída, energía y puntos.

**Cambiar una imagen.** Deja el archivo en `public/imagenes/` con el nombre de `docs/IMAGENES.md`. El juego quita el fondo liso y separa los dibujos solo.

**Cambiar colores.** `src/styles/variables.css`. El canvas lee de ahí el acento y los colores del código. Los cielos dibujados tienen su paleta en `render/fondo.ts`.

**Cambiar la música.** `src/data/canciones.ts`: acordes, arpegio y melodía de cada mundo.
