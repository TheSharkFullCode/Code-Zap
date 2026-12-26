// Efectos de sonido del juego, creados con código (no hay archivos de audio).
import { abrirAudio, silenciar } from './contexto'
import { golpear, tocar } from './notas'

type Salida = NonNullable<ReturnType<typeof abrirAudio>>

const melodia = (s: Salida, t: number, notas: number[], paso: number, dura: number) =>
  notas.forEach((frecuencia, i) => tocar(s, 'efectos', t + i * paso, { frecuencia, onda: 'square', volumen: 0.22, dura, filtro: 3200 }))

const EFECTOS = {
  disparo: (s: Salida, t: number) =>
    tocar(s, 'efectos', t, { frecuencia: 1500 + Math.random() * 300, hasta: 320, onda: 'sawtooth', volumen: 0.13, dura: 0.09, filtro: 4200 }),
  explosion: (s: Salida, t: number) => {
    golpear(s, 'efectos', t, { volumen: 0.75, dura: 0.55, filtro: 3200, hasta: 90 })
    tocar(s, 'efectos', t, { frecuencia: 170, hasta: 38, onda: 'sine', volumen: 0.7, dura: 0.4, eco: 0.25 })
  },
  fallo: (s: Salida, t: number) => tocar(s, 'efectos', t, { frecuencia: 150, hasta: 95, onda: 'square', volumen: 0.2, dura: 0.16, filtro: 900 }),
  escudo: (s: Salida, t: number) => {
    tocar(s, 'efectos', t, { frecuencia: 900, hasta: 110, onda: 'triangle', volumen: 0.5, dura: 0.6 })
    golpear(s, 'efectos', t, { volumen: 0.35, dura: 0.35, filtro: 2600, tipo: 'bandpass' })
  },
  ciudad: (s: Salida, t: number) => {
    golpear(s, 'efectos', t, { volumen: 1, dura: 1.3, filtro: 1800, hasta: 45, eco: 0.5 })
    tocar(s, 'efectos', t, { frecuencia: 110, hasta: 26, onda: 'sine', volumen: 0.95, dura: 1.1 })
  },
  alarma: (s: Salida, t: number) => [0, 0.17].forEach((pausa) =>
    tocar(s, 'efectos', t + pausa, { frecuencia: 720, hasta: 980, onda: 'square', volumen: 0.14, dura: 0.13, filtro: 2400 })),
  combo: (s: Salida, t: number) => melodia(s, t, [523, 659, 784, 1047], 0.06, 0.13),
  /** Sube durante lo mismo que tarda la carga. */
  carga: (s: Salida, t: number) => {
    for (const [desde, hasta] of [[60, 720], [90, 1090]]) tocar(s, 'efectos', t, { frecuencia: desde, hasta, onda: 'sawtooth', volumen: 0.3, dura: 0.9, filtro: 2400, entrada: 0.6, eco: 0.3 })
    golpear(s, 'efectos', t, { volumen: 0.25, dura: 0.9, filtro: 300, hasta: 7000 })
  },
  superdisparo: (s: Salida, t: number) => {
    golpear(s, 'efectos', t, { volumen: 1, dura: 1.9, filtro: 6000, hasta: 40, eco: 0.7 })
    tocar(s, 'efectos', t, { frecuencia: 125, hasta: 22, onda: 'sine', volumen: 1, dura: 1.7, eco: 0.4 })
    for (const pausa of [0, 0.09, 0.2]) tocar(s, 'efectos', t + pausa, { frecuencia: 2100, hasta: 90, onda: 'sawtooth', volumen: 0.3, dura: 0.5, filtro: 5200, eco: 0.5 })
  },
  /** Chasquido eléctrico seguido de trueno. */
  cadena: (s: Salida, t: number) => {
    for (const pausa of [0, 0.05, 0.11]) golpear(s, 'efectos', t + pausa, { volumen: 0.5, dura: 0.09, filtro: 5200, tipo: 'bandpass' })
    golpear(s, 'efectos', t + 0.05, { volumen: 0.7, dura: 1.1, filtro: 900, hasta: 60, eco: 0.6 })
  },
  reparar: (s: Salida, t: number) => melodia(s, t, [784, 988, 1175, 1568, 1976], 0.05, 0.22),
  /** El rugido del jefe: graves sucios que caen y un golpe de ruido. */
  rugido: (s: Salida, t: number) => {
    for (const [desde, hasta] of [[95, 34], [101, 37], [143, 48]]) tocar(s, 'efectos', t, { frecuencia: desde, hasta, onda: 'sawtooth', volumen: 0.5, dura: 1.9, filtro: 620, eco: 0.6 })
    golpear(s, 'efectos', t, { volumen: 0.6, dura: 1.7, filtro: 900, hasta: 120, eco: 0.6 })
  },
  /** Al pasar por encima de un planeta: dos notas suaves. */
  planeta: (s: Salida, t: number) => {
    for (const [i, frecuencia] of [659, 988].entries()) tocar(s, 'efectos', t + i * 0.07, { frecuencia, onda: 'sine', volumen: 0.09, dura: 0.3, eco: 0.5 })
  },
  cuenta: (s: Salida, t: number) => tocar(s, 'efectos', t, { frecuencia: 440, onda: 'square', volumen: 0.2, dura: 0.14, filtro: 2000 }),
  salida: (s: Salida, t: number) => tocar(s, 'efectos', t, { frecuencia: 880, onda: 'square', volumen: 0.25, dura: 0.35, filtro: 3000 }),
  victoria: (s: Salida, t: number) => melodia(s, t, [523, 523, 659, 784, 1047, 1319, 1568], 0.12, 0.3),
  derrota: (s: Salida, t: number) => melodia(s, t, [392, 349, 311, 233], 0.22, 0.4),
} as const

export type NombreEfecto = keyof typeof EFECTOS

export function sonar(nombre: NombreEfecto): void {
  const salida = abrirAudio()
  if (salida) EFECTOS[nombre](salida, salida.ctx.currentTime)
}

export const silenciarEfectos = (mudo: boolean): void => silenciar('efectos', mudo)
