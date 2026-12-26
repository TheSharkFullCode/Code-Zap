# 🏗️ Arquitectura

<p align="center">🧠 &nbsp; ⚙️ &nbsp; 🎨 &nbsp; 🎵 &nbsp; 💾</p>

**Stack:** React 19 · TypeScript · Vite · CSS normal · Canvas 2D · Web Audio. Sin librerías de juegos ni archivos de audio.

## 🔁 La idea en una línea

`tecla → motor (reglas) → sucesos → escena (dibujo) + sonido + React (marcador)`

El **motor** no sabe nada de pantalla ni de sonido: recibe tiempo y teclas, cambia el estado y devuelve una lista de sucesos («acierto», «destruido», «escudo»…). Los demás reaccionan a esa lista. Por eso las reglas se prueban con tests sin abrir el navegador.

## 📁 Carpetas

```
src/
├── app/            qué pantalla se ve (App) y cómo se monta y se premia cada partida (partidas)
├── data/           contenido y números: mundos, ajustes, teclado, canciones, imágenes
├── lib/            cálculos puros, sin React ni navegador
│   └── motor/      reglas de la batalla: crear, avanzar, teclear, tipos
├── services/       lo de fuera: guardado (localStorage) y audio (Web Audio)
├── store/          progreso del jugador: único sitio donde cambia
├── components/     piezas compartidas: BarraRango, Cielo, Codigo, Estrellas, Opciones
├── features/
│   ├── inicio/     portada y dificultad
│   ├── mapa/       mapa de mundos y ficha de la misión
│   ├── batalla/    components (marcador, código, teclado) · hooks (bucle, sonidos) · render (canvas)
│   ├── resultado/  cifras y explicación línea a línea
│   └── dedos/      teclas flojas y entrenamiento
├── styles/         variables.css (todo el estilo) y global.css
└── types/          tipos del dominio
e2e/                robot que juega una partida entera
```

## 🎨 Dibujo (`features/batalla/render`)

| Archivo | Qué hace |
|---|---|
| `escena.ts` | Junta todo: recibe sucesos y pinta cada fotograma |
| `cuerpos.ts` | Ciudad, cometa, jefe y estrellas vivas |
| `terreno.ts` | Dónde está cada cosa y por dónde caen los cometas |
| `piloto.ts` | Lo que la escena le pide a cualquier piloto |
| `titan.ts` | Titán por piezas: el fusil gira hacia el cometa. Decide cuándo gesticula y cuándo vuela |
| `gestos.ts` | Poses de cuerpo entero (`data/poses.ts`): duración, salto, giro, temblor de rabia |
| `heroe.ts` | Pilotos por posturas enteras |
| `fuego.ts` | Llama de la mochila |
| `destellos.ts` | Rayo del arma, explosión animada, relámpagos, energía de carga y destello |
| `particulas.ts` | Chispas, humo, pedazos, ondas y carteles |
| `laminas.ts` | Corta las láminas de efectos y las tiñe del color del mundo |
| `etiquetas.ts` | El código de cada cometa, sin que se tapen |
| `fondo.ts` · `rocas.ts` · `ciudades.ts` | Dibujan con código lo que no tenga imagen |
| `recursos.ts` · `recortar.ts` | Cargan las imágenes, quitan el fondo y separan los dibujos |

La escena trabaja con 720 de alto; el ancho depende de la pantalla.

## ⚖️ Ritmo de los cometas

Los cometas salen en grupos (`lib/motor/grupos.ts`). El tiempo de caída cuenta lo que se tarda en escribir **todo el grupo** a las palabras por minuto de la dificultad, más un margen; los símbolos con Mayús o AltGr cuentan 1,6. Los tests simulan todos los niveles, en las cuatro velocidades y los dos modos de escritura: a ese ritmo se gana siempre y cae como mucho un cometa. El final del nivel va un 12 % más rápido y los jefes, un 5 % más. En supervivencia acelera un 2 % con cada cometa.

En modo palabras, `lib/palabras.ts` saca las letras de cada línea y guarda los símbolos en `antes` y `despues` para que el panel los enseñe.

## ⚡ Superdisparo

`Enter` con la energía llena → el motor pone `carga` (0,85 s): los cometas se paran y no se castigan las teclas → suceso `super` → `destellos.ts` y `titan.ts` lo dibujan. No suma combo; los dorados que destruye sí dan su premio. El destello es uno solo y se suaviza si el sistema pide menos movimiento.

## 🎵 Música que da miedo

Se crea con código, paso a paso, en `instrumentos.ts`. La **tensión** (0 a 2) decide qué suena: siempre hay zumbido grave, coro oscuro, latidos y campanas; con peligro entran batería y melodía; a punto de perder, los latidos se aceleran y chirrían los violines. Un eco de sala grande lo envuelve todo.

## 💾 Datos guardados

En `localStorage`, clave `code-zap:progreso`:
`{ version: 1, marcas: { nivel: { estrellas, puntos, ppm, precision } }, teclas: { a: { bien, mal } }, dificultad, escritura, heroe, xp, racha: { dias, ultimo }, musica, efectos, teclado }`

Solo lo toca `services/guardado.ts`, que revisa los datos al leerlos. Para pasarlo a Supabase se cambia ese archivo.

## 🧪 Pruebas

`npm run check` = tipos + reglas de código + tests + compilación. `npm run e2e` = un robot gana un nivel y juega una supervivencia. Los tests ejecutan el código de cada nivel de consola, comprueban que todo se puede teclear en español y simulan partidas completas en las cuatro dificultades.
