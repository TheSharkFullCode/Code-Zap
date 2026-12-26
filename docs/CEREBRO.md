# 🧠 CEREBRO — Code Zap

<p align="center">🚀 &nbsp; ☄️ &nbsp; 🐧 &nbsp; ⌨️ &nbsp; 🏆 &nbsp; ✨</p>

## 📍 Estado
**Finalizado (v1.8).** Reto de memoria con huecos y explicación de cada línea al completarla. Además, en cada desafío el villano lanza el código del nivel en dos o tres asteroides gigantes, ventisca de nieve en la portada, villano de lava que mueve los brazos, ruge y lanza asteroides gigantes con funciones completas, batalla a pantalla completa con código y teclado en una franja pequeña, tres formas de escribir (minúsculas, con mayúsculas, código completo), solo vocabulario de programación, cometas desde todo el cielo en grupos de hasta cinco, 30 canciones (una por nivel, elegibles y con favoritas), 15 planetas que cambian al azar, palabras fáciles mezcladas en todos los modos, Titán por piezas con 8 gestos de éxito, superdisparo, explosiones y relámpagos animados, 5 mundos, 25 niveles, 5 jefes, supervivencia, 3 pilotos, rangos, racha, récords, música de tensión, guía de dedos y entrenamiento. Todas las imágenes de Oscar están puestas.

## ✨ Qué es
Juego de defensa espacial para ganar velocidad escribiendo código JavaScript y React.
🧰 React 19 + TypeScript + Vite + Canvas 2D + Web Audio · ▶️ `npm install` la primera vez y `npm run dev` → http://localhost:5180

## 🗺️ Mapa del código
| Si Oscar habla de… | Archivo(s) | Lo usan (impacto) |
|---|---|---|
| colores, letra, tamaños | `src/styles/variables.css` | TODA la app y el canvas |
| niveles, código, explicaciones | `src/data/mundos/*.ts` | mapa, misión, batalla, resultado, entrenamiento |
| dificultad, velocidad, vidas, puntos | `src/data/ajustes.ts` | motor, marcador, resultado, inicio |
| reglas: qué pasa al escribir o al caer | `src/lib/motor/` | batalla |
| azar repetible | `src/lib/azar.ts` | dibujos y tests |
| cuántos cometas salen juntos, el rápido | `src/lib/motor/grupos.ts`, `GRUPOS` en `src/data/ajustes.ts` | batalla |
| gestos de Titán | `src/data/poses.ts`, `render/gestos.ts` | batalla |
| palabras fáciles mezcladas | `src/data/vocabulario.ts`, `src/lib/faciles.ts`, `MEZCLA_FACILES` en `src/data/ajustes.ts` | todos los modos |
| planetas que cambian | `src/data/paisajes.ts`, `render/viaje.ts`, `VIAJE` en `src/data/ajustes.ts` | batalla |
| se queda pegado, va a tirones | `render/calidad.ts` | batalla |
| villano: gestos, furia, vida | `render/jefe.ts`, `FURIAS` en `src/data/ajustes.ts` | niveles de jefe y supervivencia |
| cómo se monta un desafío: qué cometas caen y en cuántas partes va el código | `src/lib/desafio.ts`, `DESAFIO` en `src/data/ajustes.ts` | todos los niveles |
| asteroides gigantes de supervivencia: qué código llevan | `src/data/megas.ts` | supervivencia |
| reto de memoria: qué se esconde | `src/lib/memoria.ts`, `MEMORIA` en `src/data/ajustes.ts` | desafíos, motor y cartel |
| explicación al completar una línea | `notaDe` en `src/lib/megas.ts`, `pintarNota` en `render/libreto.ts` | batalla |
| nieve de la portada: velocidad y copos | `src/features/inicio/Nieve.tsx` | portada |
| nieve de la portada: cuánto dura la calma, la ventisca y el rato sin nevar | `FASES` en `src/features/inicio/ventisca.ts` | portada |
| asteroide gigante: reglas, tiempo, daño | `src/lib/megas.ts`, `src/lib/motor/grupos.ts`, `MEGA` en `src/data/ajustes.ts` | motor |
| asteroide gigante: cartel | `render/libreto.ts` | batalla |
| a qué ciudad van los cometas | `elegirCiudad` en `src/lib/motor/grupos.ts`, `PUNTERIA` en `src/data/ajustes.ts` | motor |
| franja de abajo con código y teclado | `src/features/batalla/Batalla.css` (`.consola`) | batalla |
| de dónde salen los cometas | `render/terreno.ts` | batalla |
| minúsculas, mayúsculas, solo palabras | `src/lib/palabras.ts`, `render/etiquetas.ts`, `Escritura` en `src/types/juego.ts` | batalla, entrenamiento |
| cómo se parte el código en cometas | `src/lib/trocear.ts` | batalla, entrenamiento |
| estrellas, precisión, ppm | `src/lib/puntos.ts` | marcador, resultado, mapa |
| teclado y dedos | `src/data/teclado.ts`, `src/lib/teclas.ts` | guía, entrenamiento, ritmo |
| rayo del arma, explosión, relámpagos, energía | `render/destellos.ts` | batalla |
| chispas, humo, pedazos, textos | `render/particulas.ts` | batalla |
| Titán: apuntar, gritos, vuelo | `render/titan.ts`, `esqueleto` en `src/data/heroes.ts` | batalla |
| superdisparo: reglas | `src/lib/motor/teclear.ts`, `cargaSuper` en `src/data/ajustes.ts` | batalla |
| pilotos: posturas, arma, tamaño | `src/data/heroes.ts` | batalla e inicio |
| Forajido y Hacker: animación | `render/heroe.ts` | batalla |
| rangos y experiencia | `src/lib/rangos.ts` | inicio, mapa, resultado |
| racha de días | `src/lib/racha.ts` | inicio, mapa, resultado |
| supervivencia, premios, récords | `src/app/partidas.ts` | batalla, resultado |
| planetas del mapa: hover, giro, luz, aros | `src/features/mapa/Planeta.tsx`, `Planeta.css` | mapa |
| dónde está cada planeta y su dibujo | `PLANETAS` en `src/data/imagenes.ts` | mapa |
| nieve, hojas, arena, código y brasas de los planetas | `src/features/mapa/Particulas.css` | mapa |
| estrellas y fugaces del mapa | `src/features/mapa/CieloVivo.tsx` | mapa |
| ruta de puntos entre planetas | `src/features/mapa/Ruta.tsx` | mapa |
| cometas, ciudad | `render/cuerpos.ts` | batalla |
| fondos y galaxias | `render/fondo.ts` | batalla y todos los menús |
| imágenes de Gemini | `src/data/imagenes.ts`, `public/imagenes/` | batalla y menús |
| canciones y cuál toca en cada nivel | `src/data/musica/` | batalla, menús y pantalla de música |
| cómo suenan: instrumentos, voces, baterías | `src/services/audio/{instrumentos,voces,baterias}.ts` | toda la música |
| elegir música, favoritas | `src/features/musica/`, `src/lib/elegirCancion.ts`, `src/store/disco.ts`, `src/components/Tocadiscos.tsx` | inicio, batalla, pausa |
| efectos de sonido | `src/services/audio/efectos.ts` | batalla |
| progreso guardado | `src/services/guardado.ts`, `src/store/progreso.ts` | TODA la app |

(`render/` = `src/features/batalla/render/`)

## 📏 Reglas propias
- El motor no importa nada de React, canvas ni audio.
- El código de los niveles no lleva teclas muertas del teclado español.
- Todo nivel de consola declara su `salida`, y el test la comprueba ejecutándolo.
- Si falta una imagen, el juego tiene que seguir funcionando.
- El personaje es un pingüino original, no Tux.

## 📜 Decisiones
| Fecha | Decisión | Por qué |
|---|---|---|
| 2026-12-26 | Proyecto nuevo en carpeta propia, separado de `Reat-The-Game` | Oscar quiere distinguirlos; el viejo está hecho para un solo cometa |
| 2026-12-26 | Puerto 5180 | Para que los dos juegos puedan estar abiertos a la vez |
| 2026-12-26 | Canvas 2D sin librería de juegos | Suficiente para la escena y cero dependencias |
| 2026-12-26 | Música y efectos creados con código | Sin licencias ni descargas |
| 2026-12-26 | El código perdido vuelve a caer | Si no, un nivel corto se ganaba sin escribir |
| 2026-12-26 | Imágenes ya recortadas en WebP; los originales en `originales/`, fuera de Git | Pesan mucho menos y el juego carga antes |
| 2026-12-26 | Solo palabras por defecto y todo más lento | Con símbolos Oscar fallaba mucho y no llegaba a los poderes |
| 2026-12-26 | Un fallo quita medio combo, no todo | Para que los poderes se puedan alcanzar |
| 2026-12-26 | Destellos: dos por segundo como mucho | Más seguidos marean |
| 2026-12-26 | La cámara lenta ya no salta al salvar un cometa por los pelos | A quien escribe despacio le pasaba mucho y parecía que el juego se quedaba pegado |
| 2026-12-26 | Al cambiar de canción en la pausa, la nueva suena | Para poder elegirla escuchándola |
| 2026-12-26 | En minúsculas, el cometa enseña la palabra en minúscula; el panel conserva el código real | Lo que se ve es lo que se pulsa, y el código se sigue viendo bien escrito |
| 2026-12-26 | En los modos de palabras, lo que va entre comillas se escribe solo | Oscar quiere teclear solo programación |
| 2026-12-26 | Código completo es el modo principal: en sus niveles no hay palabras de regalo, solo el código del programa | Oscar: es el juego de verdad; los demás son más flexibles |
| 2026-12-26 | Los cometas nacen por el centro del cielo y se abren hacia los lados | En las esquinas no se veía el cometa, solo las letras |
| 2026-12-26 | Con más de dos ciudades los cometas caen al azar; después van a por las que quedan | Lo pidió así Oscar: la tensión sube al final |
| 2026-12-26 | Los gigantes de un desafío son el código del nivel; si caen, vuelven por donde ibas. En supervivencia no vuelven | Son el ejercicio: no se gana sin construirlo entero |
| 2026-12-26 | En los desafíos caen como mucho 8 piezas distintas por parte y el resto se escribe en el gigante | Para no escribir el programa dos veces |
| 2026-12-26 | El superdisparo le completa una línea al gigante en vez de destruirlo | Destruirlo se saltaba el ejercicio |
| 2026-12-26 | En un gigante, el espacio entre palabras no cuenta como fallo y Enter al acabar una línea no gasta el superdisparo | Son el gesto natural y gastaban el superdisparo o contaban como fallo |
| 2026-12-26 | El reto de memoria tiene su medalla 🧠 y no cambia estrellas ni récord | Es otra prueba, no una forma de subir la marca |
| 2026-12-26 | Tras dos fallos en una letra escondida, se enseña | Que nadie se quede atascado |
| 2026-12-26 | Cada letra bien escrita da energía | Para que el superdisparo llegue aunque se escriba despacio |
| 2026-12-26 | Los destellos se encienden y apagan con el botón ✨, no con el ajuste del sistema | Si Windows tenía las animaciones apagadas, no se veían |
| 2026-12-26 | El superdisparo sustituye a la onda de choque | Oscar quiere un disparo que lo destruya todo |
| 2026-12-26 | No se usa el código del pingüino SVG de Gemini | Se maneja con ratón y se ve peor que Titán; se aprovechan sus ideas: brazo que apunta, fuego, vuelo y ráfaga |
| 2026-12-26 | Progreso en el navegador | Se juega sin registrarse; preparado para pasar a Supabase |

## 🎫 Tickets abiertos
_(ninguno)_

---

## 🗣️ Cambios que pide Oscar
_(apuntar aquí)_

## 🟢 De dónde sale
Mecanografía con emoción de batalla como en Tux Typing; niveles desde lo básico de JS hasta React y APIs; aprender a usar todos los dedos; colores para distinguir lo que se aprende; imágenes hechas por Oscar con Gemini.

## 🔑 Variables de entorno
Ninguna.

<p align="center">Hecho por <b>Oscar Rodríguez</b></p>
