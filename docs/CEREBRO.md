# 🧠 CEREBRO — Code Zap

<p align="center">🚀 &nbsp; ☄️ &nbsp; 🐧 &nbsp; ⌨️ &nbsp; 🏆 &nbsp; ✨</p>

## 📍 Estado
v1 jugable: 5 mundos, 25 niveles, 5 jefes, música, guía de dedos y entrenamiento. De las imágenes, está puesta `piloto.png` (versión pequeña); el resto se dibuja con código hasta que lleguen.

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
| cómo se parte el código en cometas | `src/lib/trocear.ts` | batalla, entrenamiento |
| estrellas, precisión, ppm | `src/lib/puntos.ts` | marcador, resultado, mapa |
| teclado y dedos | `src/data/teclado.ts`, `src/lib/teclas.ts` | guía, entrenamiento, ritmo |
| rayo, explosiones, humo | `render/particulas.ts` | batalla |
| pingüino | `render/heroe.ts` | batalla; portada con `inicio/Piloto.tsx` |
| cometas, ciudad, jefe | `render/cuerpos.ts` | batalla |
| fondos y galaxias | `render/fondo.ts` | batalla y todos los menús |
| imágenes de Gemini | `src/data/imagenes.ts`, `public/imagenes/` | batalla y menús |
| música | `src/data/canciones.ts`, `src/services/audio/musica.ts` | batalla |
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
| 2026-12-26 | Progreso en el navegador | Se juega sin registrarse; preparado para pasar a Supabase |

## 🎫 Tickets abiertos
- T-02 · 🎨 · Poner `piloto.png` en grande y las otras 7 imágenes de `docs/IMAGENES.md` · `public/imagenes/` · se comprueba jugando un nivel normal y un jefe.

---

## 🗣️ Cambios que pide Oscar
_(apuntar aquí)_

## 🟢 De dónde sale
Mecanografía con emoción de batalla como en Tux Typing; niveles desde lo básico de JS hasta React y APIs; aprender a usar todos los dedos; colores para distinguir lo que se aprende; imágenes hechas por Oscar con Gemini.

## 🔑 Variables de entorno
Ninguna.

<p align="center">Hecho por <b>Oscar Rodríguez</b></p>
