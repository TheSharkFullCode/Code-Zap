# ☄️ Léeme primero

<p align="center">🚀 &nbsp; ☄️ &nbsp; 🐧 &nbsp; ⌨️ &nbsp; 🏙️ &nbsp; 🏆</p>
<p align="center"><img src="../public/imagenes/heroe-armadura.webp" alt="Titán en sus cuatro posturas" width="640"></p>

## ✨ Qué es

Un juego de defensa espacial para ganar velocidad escribiendo **código de verdad**. Está inspirado en el Comet Zap de Tux Typing, el juego de Linux: ciudades con escudo, cometas que caen y un rayo que los destruye.

## 🎮 Cómo se juega

- Cada cometa trae un trozo de código. La primera letra que escribes elige el cometa; si hay varios, va al más bajo.
- **🔤 minúsculas** (por defecto): se escriben solo las letras, todo en minúscula, y los símbolos se ponen solos. **🔠 Con mayúsculas**: igual, pero `useState` lleva su mayúscula. **{ } Código completo**: se escribe todo.
- Los cometas llegan de dos en dos o de tres en tres, lentos. A veces cae uno solo y rápido.
- Un fallo quita la mitad del combo, no todo.
- Cada tecla correcta dispara. La última destruye el cometa y su trozo encaja en el programa.
- El primer impacto rompe el escudo de la ciudad. El segundo la destruye. Sin ciudades, se pierde.
- Cada desafío va en **dos o tres partes**: primero caen piezas sueltas y luego el **villano** lanza un asteroide gigante con esa parte del código entera. Al destruirlos todos, has construido el programa.
- Al completar cada línea sale **qué hace**.
- Al superar una misión se abre su **🧠 reto de memoria**: el mismo código con palabras que faltan. Tras dos fallos te enseña la letra.
- El código que se pierde **vuelve a caer**: solo se gana construyéndolo todo. Un gigante vuelve por donde ibas.
- El cometa **dorado** repara un escudo. Destruir uno en el último momento da puntos de más.
- `Enter` suelta el **superdisparo** cuando la energía está llena: Titán despega, el tiempo se para y revientan todos los cometas a la vez. A un gigante le completa una línea.
- El rayo engorda con el combo: con 8 lleva electricidad y con 18, espirales. Cada cometa atrae un relámpago. Con x2 (8), el rayo salta de vez en cuando a otro cometa y lo destruye gratis.
- Titán hace un gesto distinto con cada cometa. Si repites palabra, lo celebra **enfurecido**.
- `Retroceso` suelta el cometa. `Esc` pausa.

⭐ por ganar · ⭐ por llegar al 95 % de precisión · ⭐ por salvar todas las ciudades.

## 🔥 Lo que engancha

- **Rangos:** de Recluta a Leyenda, con la experiencia de todas las partidas.
- **Racha:** días seguidos jugando.
- **Récords:** por nivel y en supervivencia.
- **💀 Supervivencia:** todo mezclado, cada vez más rápido, y el villano asoma cada 18 cometas con una función entera.
- **Pilotos:** Titán, Forajido y Hacker.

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

**Añadir un gesto de Titán.** Una línea en `src/data/poses.ts`: hoja, dibujo, de dónde sale el rayo y cómo se mueve.

**Cambiar la dificultad.** Todo está en `src/data/ajustes.ts`: palabras por minuto, caída, energía y puntos.

**Cambiar una imagen.** Deja el archivo en `public/imagenes/` con el nombre de `docs/IMAGENES.md`.

**Añadir un piloto.** Pon su hoja con 4 posturas en `public/imagenes/` y su ficha en `src/data/heroes.ts`: qué dibujo es cada postura y dónde está la punta del arma. Añade su nombre a `IdHeroe` en `src/types/juego.ts`. Si además tiene cuerpo, cabeza y brazo por separado, rellena `esqueleto` y podrá apuntar como Titán.

**Cambiar colores.** `src/styles/variables.css`. El canvas lee de ahí el acento y los colores del código. Los cielos dibujados tienen su paleta en `render/fondo.ts`.

**Cambiar la música.** `src/data/musica/`: cada canción es una ficha con acordes, bajo, campanas, melodía, voz y batería. Para añadir una, copia una ficha en `misterio.ts`, `terror.ts` o `accion.ts`; aparece sola en la pantalla de música. Qué canción toca en cada nivel: `index.ts`.

**Añadir un planeta.** `src/data/paisajes.ts`: una línea con la imagen y, si se quiere, `espejo` (del revés) y `tono` (otra luz).

**Añadir palabras fáciles.** `src/data/vocabulario.ts`: las cortas, de 2 a 6 letras; las largas, hasta 8. Siempre de programación.
