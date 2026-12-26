# 🧠 CEREBRO — Code Zap

<p align="center">🚀 &nbsp; ☄️ &nbsp; 🐧 &nbsp; ⌨️ &nbsp; 🏆 &nbsp; ✨</p>

## 📍 Estado
v1.3 jugable: modo solo palabras, cometas lentos en grupo, Titán por piezas con 8 gestos de éxito, superdisparo, explosiones y relámpagos animados, 5 mundos, 25 niveles, 5 jefes, supervivencia, 3 pilotos, rangos, racha, récords, música de tensión, guía de dedos y entrenamiento. Todas las imágenes de Oscar están puestas.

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
| cometas de dos en dos, el rápido | `src/lib/motor/grupos.ts`, `GRUPOS` en `src/data/ajustes.ts` | batalla |
| gestos de Titán | `src/data/poses.ts`, `render/gestos.ts` | batalla |
| modo solo palabras | `src/lib/palabras.ts` | batalla, entrenamiento |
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
| planetas del mapa | `src/features/mapa/MapaPage.tsx`, `PLANETAS` en `src/data/imagenes.ts` | mapa |
| cometas, ciudad, jefe | `render/cuerpos.ts` | batalla |
| fondos y galaxias | `render/fondo.ts` | batalla y todos los menús |
| imágenes de Gemini | `src/data/imagenes.ts`, `public/imagenes/` | batalla y menús |
| música | `src/data/canciones.ts`, `src/services/audio/instrumentos.ts` | batalla y menús |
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
